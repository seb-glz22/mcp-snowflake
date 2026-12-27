<p align="center">
  <a href="../README.md">← Executive Summary (README)</a> ·
  <strong>Paper (EN) · Scientific Research</strong> ·
  <a href="./documentacion-zero-black-box.md">Documentación Zero-Black-Box (ES) →</a> ·
  <a href="https://seb-glz22.github.io/mcp-snowflake/guide/">Interactive Web Guide</a>
</p>

# Defense-in-Depth Agentic Data Access via the Model Context Protocol: Cryptographic Authentication, AST-Level SQL Guardrails, Empirical Failure Analysis on Snowflake, and the Cloudflare Code Mode Scaling Frontier

> **Document Classification:** Scientific & Technical Research Paper · Reproducible Systems Case Study  
> **Language:** English · **Repository:** `mcp-snowflake`  
> **Companion Artifacts:** [Pinned Software Stack](../stack/STACK.md) · [Sanitized Replication Toolkit](../toolkit/README.md) · [Portable Agent Skills](../.agents/skills/README.md)

---

## Abstract

Connecting autonomous Large Language Model (LLM) agents directly to enterprise cloud data warehouses introduces two coupled engineering challenges: the combinatorial *M × N* integration overhead across heterogeneous hosts and backends, and the operational hazard of granting probabilistic language models live SQL execution capabilities. This paper presents a defense-in-depth architecture and empirical case study integrating a local agentic CLI (**Antigravity CLI, `agy`**) with **Snowflake Cloud** through the **Model Context Protocol (MCP)** using the official `snowflake-labs-mcp` (v1.4.2) `stdio` server. Security is enforced across three distinct trust boundaries: (1) volatile RAM-only passphrase injection in Windows PowerShell (`Read-Host -AsSecureString` with immediate `BSTR` zeroing), (2) asymmetric **RSA-2048 PKCS#8** encrypted key-pair authentication (`PBES2` / `PBKDF2-HMAC-SHA256` / `AES-256-CBC`) minting ephemeral `RS256` **JSON Web Tokens (`SNOWFLAKE_JWT`)**, and (3) pre-execution Abstract Syntax Tree (AST) SQL filtering via **`sqlglot`** (`CheckQueryType` middleware) paired with cloud-side Snowflake Role-Based Access Control (RBAC).

We validate this architecture empirically on a governed Snowflake–Amazon S3 data pipeline (*Cities*, 148,071 rows across 192 countries), demonstrating metadata-only schema contract enforcement (**0 bytes scanned in S3**), dual physical (`FILE_SHA256`) and logical (`CONTENT_HASH`) deduplication across `LF`/`CRLF` variants, and truthful email alerting. Crucially, we report four real operational failure modes encountered during implementation—most notably an authentication rejection (`250001 / 394300`, `JWT_TOKEN_INVALID_USER_IN_ISSUER`) caused by mandatory `user.upper()` claim normalization inside `snowflake-connector-python` against quoted lowercase Snowflake user identifiers—alongside verified resolutions and a complete reproducible toolkit containing zero persisted secrets. Finally, we evaluate the scaling boundary of classical static MCP tool-schema exposure against **Cloudflare Code Mode** (`@cloudflare/codemode`), analyzing how collapsing thousands of endpoints into two primitives (`search()` and `execute()`) inside isolated V8 sandboxes reduces upfront schema token overhead by ~99.9 % (reported ~1.17M to ~1,000 tokens) and defines the target Phase-2 architecture for federated multi-platform enterprise deployments.

**Keywords:** Model Context Protocol (MCP), JSON-RPC 2.0, Snowflake, RSA PKCS#8, JWT Authentication, AST SQL Guardrails, `sqlglot`, Defense-in-Depth, Reproducible Data Engineering, Cloudflare Code Mode.

---

## Table of Contents

1. [Introduction and Research Questions](#1-introduction-and-research-questions)
2. [Theoretical Framework of the Model Context Protocol (MCP)](#2-theoretical-framework-of-the-model-context-protocol-mcp)
3. [Defense-in-Depth Security Architecture and Cryptographic Foundations](#3-defense-in-depth-security-architecture-and-cryptographic-foundations)
4. [Reproducible Experimental Methodology and Verified Stack](#4-reproducible-experimental-methodology-and-verified-stack)
5. [Empirical Case Study and Operational Incident Taxonomy](#5-empirical-case-study-and-operational-incident-taxonomy)
6. [Threat Model, Methodological Limitations, and Production Hardening](#6-threat-model-methodological-limitations-and-production-hardening)
7. [Architectural Scaling Frontier: Classical Static MCP vs. Cloudflare Code Mode](#7-architectural-scaling-frontier-classical-static-mcp-vs-cloudflare-code-mode)
8. [Conclusions and Future Work](#8-conclusions-and-future-work)
9. [Reproducibility, Ethics, and AI-Assistance Disclosure](#9-reproducibility-ethics-and-ai-assistance-disclosure)
10. [References](#10-references)

---

## 1. Introduction and Research Questions

Modern data-driven organizations increasingly embed LLM-powered coding and analytical agents into daily technical and business workflows. Historically, integrating *M* distinct AI host applications (CLI agents, IDEs, desktop copilots, web orchestrators) with *N* enterprise data platforms and operational systems required bespoke, brittle glue code—producing an *O(M × N)* maintenance burden with inconsistent authentication, logging, and error-handling semantics [1].

The **Model Context Protocol (MCP)**, introduced by Anthropic in November 2024 as an open standard [1, 2], reduces this topology toward an *O(M + N)* ecosystem by decoupling AI hosts from external tool providers over a standardized **JSON-RPC 2.0** wire contract [2, 3]. Yet protocol standardization alone does not solve **operational safety**. Unlike read-only web search or static document retrieval, connecting an autonomous agent to a production-grade cloud data warehouse such as **Snowflake** exposes high-impact primitives: arbitrary SQL execution, schema mutation (`DDL`), destructive state modification (`DROP`, `DELETE`, `TRUNCATE`), credential leakage through configuration files, and unintended cloud compute credit expenditure (*FinOps* drift).

This study designs, implements, empirically validates, and critically evaluates a reproducible, defense-in-depth MCP bridge between **Antigravity CLI (`agy`)** and **Snowflake Cloud**. We structure the investigation around four concrete research questions:

- **RQ1 (Trust-Boundary Isolation):** How can a local CLI agent invoke live Snowflake SQL queries via MCP `stdio` while ensuring zero plaintext credentials, passphrases, or private keys ever touch repository configs or persistent environment profiles?
- **RQ2 (Cryptographic & AST Failure Modes):** What concrete protocol, cryptographic, and parser-boundary failure modes occur in practice when combining RSA PKCS#8 `SNOWFLAKE_JWT` authentication with `sqlglot`-based AST statement filtering, and how can they be eliminated systematically?
- **RQ3 (Pipeline Verification Under Governed MCP):** Can an MCP-driven workflow verify schema contracts, physical/logical deduplication, event-driven `Stream + Task` consumption, and truthful email alerting over a Snowflake–S3 pipeline without re-scanning raw cloud storage?
- **RQ4 (Scaling Frontier):** Under what conditions does classical upfront tool-schema exposure in MCP degrade in token efficiency and orchestration latency, and how does **Cloudflare Code Mode** reshape the design space for Phase-2 enterprise federation?

---

## 2. Theoretical Framework of the Model Context Protocol (MCP)

### 2.1 Host–Client–Server Topology and Primitives

The MCP specification defines a strict three-role architecture [2]:

1. **MCP Host:** The user-facing AI runtime (here, **Antigravity CLI, `agy`**) that manages the LLM conversation loop, user consent boundaries, local skill discovery, and lifecycle supervision of connected clients.
2. **MCP Client:** A protocol state machine instantiated 1:1 per server connection inside the Host, responsible for capability negotiation (`initialize` / `initialized`), schema discovery (`tools/list`), and request correlation.
3. **MCP Server:** A lightweight, domain-scoped service (here, **`snowflake-labs-mcp` v1.4.2** [8]) that wraps an external system and exposes bounded capabilities over three protocol primitives:
   - **`Tools`** *(model-controlled)*: Executable functions with typed JSON input schemas—e.g., `run_snowflake_query(statement: string)`—that the model invokes during reasoning loops.
   - **`Resources`** *(application-controlled)*: URI-addressable read-only context payloads (files, schemas, records).
   - **`Prompts`** *(user-controlled)*: Parameterized workflow templates surfaced to users.

### 2.2 JSON-RPC 2.0 Wire Contract and Transport Bindings

All MCP control and data messages are UTF-8 encoded **JSON-RPC 2.0** payloads [2, 3]:

- **Requests** carry `jsonrpc: "2.0"`, a unique non-null string or integer `id` (narrower than base JSON-RPC 2.0, which allows `null`), a `method` string, and optional `params`.
- **Responses** correlate via `id` and contain either a `result` object or a structured `error` payload.
- **Notifications** omit `id` and carry asynchronous signals such as `notifications/cancelled`.

The specification standardizes two transport bindings whose security and operational trade-offs directly govern deployment choice [2]:

| Dimension | `stdio` Transport *(Used in This Study)* | `Streamable HTTP` Transport *(Multi-User Cloud)* |
| :--- | :--- | :--- |
| **Process Model** | Host spawns server as a local OS child subprocess | Independent network service exposing a single HTTP endpoint (e.g., `/mcp`) |
| **Message Framing** | Newline-delimited JSON-RPC over `stdin`/`stdout`; diagnostics isolated on `stderr` | HTTP `POST` (`Accept: application/json, text/event-stream`) with single JSON or request-scoped SSE responses |
| **Lifecycle & State** | Tied 1:1 to Host process; terminates automatically on Host exit | Multi-session, stateless or session-header tracked; mirrors `MCP-Protocol-Version` in HTTP headers |
| **Secret Delivery** | Inherits volatile parent-process RAM environment variables directly | Requires TLS termination, OAuth 2.1 / Bearer tokens, and strict `Origin` header checks against DNS rebinding |
| **Primary Fit** | Single-operator local sandboxes, reproducible workshops, zero open network ports | Centralized enterprise MCP gateways serving teams and web clients |

Selecting `stdio` for the local workbench eliminates an entire class of local network attack surfaces (open localhost ports, cross-origin DNS rebinding, and persistent daemon state) while enabling direct RAM-only passphrase inheritance from the launching shell.

### 2.3 Progressive Disclosure via Portable Agent Skills

In addition to MCP tool definitions, modern coding agents adopt **Progressive Disclosure** through the open **Agent Skills** standard (`SKILL.md` directories under `.agents/skills/`) [13]. Rather than injecting thousands of tokens of procedural documentation into every system prompt upfront, the Host loads only concise `name` and `description` metadata at startup and reads full runbooks (`SKILL.md` and `references/`) on demand when a task matches a skill's trigger domain. In this repository, nine operational skills (e.g., `snowflake-mcp-setup`, `mcp-builder`, `snowflake-rbac`, `snowflake-query`, `snowflake-explore`) are decoupled from the MCP server itself, separating *procedural governance knowledge* from *runtime SQL execution*.

---

## 3. Defense-in-Depth Security Architecture and Cryptographic Foundations

Relying on a single control layer—whether prompt instructions, static passwords, or client-side filters alone—is insufficient for agentic database access. Figure 1 illustrates the three-boundary defense-in-depth architecture implemented and verified in this study.

![Figure 1 — Defense-in-Depth Architecture: Antigravity CLI (agy) to snowflake-labs-mcp to Snowflake](../assets/diagrams/03-mcp-architecture-security.svg)

### 3.1 Asymmetric RSA-2048 PKCS#8 Encryption and `SNOWFLAKE_JWT` (RFC 5958, RFC 8018, RFC 7519)

Password-based authentication (`username + password`) and long-lived static access tokens exhibit severe operational weaknesses in agentic setups: they must be stored in configuration files or passed repeatedly, lack cryptographic proof-of-possession per request, and complicate non-repudiation. Snowflake natively supports asymmetric key-pair authentication via `SNOWFLAKE_JWT` [7].

Our implementation generates a **2048-bit RSA key pair** (*e* = 65537) locally via Python's `pyca/cryptography` (v46.0.0) [10] using [`toolkit/scripts/make_keys.py`](../toolkit/scripts/make_keys.py), removing cross-platform OpenSSL binary inconsistencies on Windows:

- **Private key at rest (`rsa_key.p8`, ~1,886 bytes):** Serialized as an **Asymmetric Key Package (PKCS#8, RFC 5958)** [6] encrypted with `BestAvailableEncryption`, which applies **PBES2** (`1.2.840.113549.1.5.13`), **PBKDF2** (`1.2.840.113549.1.5.12`) with **HMAC-SHA256** (`1.2.840.113549.2.9`), and **AES-256-CBC** (`2.16.840.1.101.3.4.1.42`) in conformance with **PKCS #5 v2.1 (RFC 8018)** [5, 10].
- **Public key binding (`rsa_key.pub`, ~451 bytes):** Serialized as `SubjectPublicKeyInfo` (SPKI) PEM; PEM headers/newlines are stripped via [`export_pubkey_oneline.py`](../toolkit/scripts/export_pubkey_oneline.py) and bound to a dedicated technical Snowflake user (`AGY_MCP_USER`) via `RSA_PUBLIC_KEY`.
- **Ephemeral session tokens (RFC 7519):** At connection time, `snowflake-connector-python` (v3.18.1) decrypts `rsa_key.p8` strictly in process memory, computes the SHA-256 fingerprint of the DER-encoded public key, and signs a short-lived **`RS256` JSON Web Token** [4, 7] carrying:
  - `iss`: `<ACCOUNT_IDENTIFIER>.<UPPERCASE_USER>.SHA256:<PUBLIC_KEY_FP>`
  - `sub`: `<ACCOUNT_IDENTIFIER>.<UPPERCASE_USER>`
  - `iat` / `exp`: Issued-at and short expiration timestamps validated against UTC server time.

Figure 2 details this four-stage cryptographic handshake alongside the empirical issuer-normalization failure mode discovered during testing (Incident 1, analyzed in Section 5.3).

![Figure 2 — RSA-2048 PKCS#8 Authentication Lifecycle and JWT Issuer Normalization](../assets/diagrams/04-rsa-jwt-auth-handshake.svg)

### 3.2 Volatile Process-Memory Passphrase Isolation

Even an AES-256-CBC encrypted private key loses its protection if its decryption passphrase is stored adjacent to the key in `mcp_config.json`, `.env`, or shell history. To enforce zero persistence on disk:

1. `toolkit/scripts/make_keys.py` collects the passphrase exclusively via Python's `getpass.getpass()`, suppressing terminal echo and avoiding CLI argument exposure in OS process tables.
2. `toolkit/scripts/start_agy_mcp.ps1` prompts interactively with Windows PowerShell's `Read-Host -AsSecureString`, marshals the `SecureString` to a temporary `BSTR` to populate `$env:SNOWFLAKE_PRIVATE_KEY_FILE_PWD`, and immediately wipes the native buffer in a `finally` block via `[Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)`.
3. Because Windows environment blocks are inherited exclusively down the parent→child process tree, launching `agy` from that same PowerShell console transfers the volatile passphrase into the `snowflake-labs-mcp` `stdio` child process solely in RAM. Neither `~/.gemini/config/mcp_config.json` nor any Git-tracked file ever holds the passphrase.
4. Upon session teardown, `toolkit/scripts/close_session_mcp.ps1` clears `Env:SNOWFLAKE_PRIVATE_KEY_FILE_PWD` and disables the server entry in `agy`.

### 3.3 Pre-Execution AST SQL Guardrails (`CheckQueryType` via `sqlglot`)

To prevent accidental or prompt-injected destructive SQL before a query ever leaves the workstation, `snowflake-labs-mcp` (v1.4.2) interposes a `CheckQueryType` middleware (`mcp_server_snowflake/server_utils.py`) powered by **`sqlglot` (v29.0.1)** [8, 9]. Every SQL payload passed to `run_snowflake_query` is parsed into an Abstract Syntax Tree (AST), mapped to its normalized statement expression class (`validate_sql_type`), and checked against an explicit allowlist/denylist in `snowflake_mcp_service_config.yaml`.

| Policy Profile | Configuration Template | `Select / Show / Describe / Use / Command` | `Create` | `Drop / Delete / Alter / Update / Insert / Merge / Copy / TruncateTable / Grant / Revoke / Unknown` | Intended Phase |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **Strict Read-Only** *(Default)* | [`readonly.yaml`](../toolkit/configs/snowflake_mcp_service_config.readonly.yaml) | `true` | `false` | `false` | Everyday analytics, business exploration, audits |
| **Controlled DDL** *(Temporary)* | [`controlled_ddl.yaml`](../toolkit/configs/snowflake_mcp_service_config.controlled_ddl.yaml) | `true` | `true` | `false` | Supervised sandbox testing of `CREATE OR REPLACE` objects |

Two architectural invariants observed directly in `snowflake-labs-mcp` v1.4.2 must be respected by operators:
1. **Static startup parsing:** The YAML policy is loaded once during `SnowflakeService.__init__()`. Switching between `Create: false` and `Create: true` requires restarting the MCP `stdio` subprocess (e.g., reloading `/mcp` or restarting `agy`).
2. **Absent CLI context flags:** Version 1.4.2 accepts `--account`, `--user`, `--authenticator`, `--private-key-file`, `--role`, and `--warehouse`, but does **not** expose `--database` or `--schema` flags. Consequently, `CURRENT_DATABASE()` and `CURRENT_SCHEMA()` initialize to `NULL`, requiring either explicit `USE DATABASE / USE SCHEMA` statements or fully qualified object references (`<DB>.<SCHEMA>.<OBJECT>`).

### 3.4 Cloud-Side Least Privilege (Snowflake RBAC)

Client-side AST filtering is a high-value **safety net**, not a standalone security perimeter. In particular, permitting `Command: true` allows `CALL <procedure>()`—meaning that if a Snowflake role possesses broad privileges (such as `ACCOUNTADMIN`), a stored procedure invoked through `CALL` could execute privileged operations server-side outside the local AST parser's visibility. Therefore, production deployments **must** bind `AGY_MCP_USER` to a dedicated, least-privilege read-only role (e.g., `ROLE_MCP_ANALYST_RO` in [`01_create_mcp_user.sql`](../toolkit/sql/01_create_mcp_user.sql)), scoped strictly to approved schemas and warehouses, with `ACCOUNTADMIN` reserved exclusively for isolated academic or administrative labs.

---

## 4. Reproducible Experimental Methodology and Verified Stack

### 4.1 Verified Software Stack

All experiments were executed and verified on **Windows + Windows PowerShell 5.1** with the exact pinned package versions recorded in [`stack/requirements.txt`](../stack/requirements.txt) and [`stack/STACK.md`](../stack/STACK.md):

| Component | Exact Version Verified | Role |
| :--- | :--- | :--- |
| Python (CPython) | `3.12.10` | Runtime for key generation, verification scripts, and MCP server |
| `snowflake-labs-mcp` | `1.4.2` | Official Snowflake MCP `stdio` server exposing `run_snowflake_query` |
| `snowflake-connector-python` | `3.18.1` | TLS 443 transport and `SNOWFLAKE_JWT` RS256 signing (`auth/keypair.py`) |
| `cryptography` | `46.0.0` | RSA-2048 keygen and PKCS#8 PBES2/AES-256-CBC serialization |
| `sqlglot` | `29.0.1` | SQL dialect parser and AST statement classifier (`CheckQueryType`) |
| `mcp` / `fastmcp` | `1.30.0` / `2.14.7` | Core Python MCP JSON-RPC 2.0 SDK and server framework |
| `PyYAML` / `pydantic` | `6.0.4` / `2.14.4` | Policy parsing and strict MCP tool parameter schema validation |
| Antigravity CLI (`agy`) | Local CLI install | MCP Host discovering `.agents/skills/` and `~/.gemini/config/mcp_config.json` |

### 4.2 End-to-End Replication Protocol

Any researcher or engineer can reproduce the exact local bridge on a clean workstation without private credentials from the original workshop:

1. **Install pinned dependencies:**
   ```powershell
   git clone https://github.com/seb-glz22/mcp-snowflake.git
   cd mcp-snowflake
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   python -m pip install -r stack/requirements.txt
   ```
2. **Generate encrypted RSA-2048 PKCS#8 keys locally:**
   ```powershell
   python toolkit/scripts/make_keys.py
   python toolkit/scripts/export_pubkey_oneline.py
   ```
3. **Provision the uppercase technical user in Snowflake:** Substitute the single-line public key and target database/schema into [`toolkit/sql/01_create_mcp_user.sql`](../toolkit/sql/01_create_mcp_user.sql) and execute in Snowsight.
4. **Install strict read-only policy and secret-free MCP config:**
   - Copy [`toolkit/configs/snowflake_mcp_service_config.readonly.yaml`](../toolkit/configs/snowflake_mcp_service_config.readonly.yaml) to `~/.snowflake/keys/snowflake_mcp_service_config.yaml`.
   - Copy [`toolkit/configs/mcp_config.example.json`](../toolkit/configs/mcp_config.example.json) to `~/.gemini/config/mcp_config.json`, replacing placeholders (`<TU_USUARIO_WINDOWS>`, `<TU_SNOWFLAKE_ORG-ACCOUNT>`, `<TU_ROL_MINIMO_PRIVILEGIO>`).
5. **Run pre-flight integrity & secret-leak check:**
   ```powershell
   python toolkit/scripts/verify_env.py
   ```
   Confirms Python version, required modules, key presence (without printing key material), YAML mode (`STRICT_READONLY`), and absence of forbidden secret keys inside `mcp_config.json`.
6. **Launch with RAM-only passphrase and run read-only smoke test:**
   ```powershell
   .\toolkit\scripts\start_agy_mcp.ps1
   ```
   Inside `agy`, invoke [`toolkit/sql/02_smoke_test_readonly.sql`](../toolkit/sql/02_smoke_test_readonly.sql) to confirm `CURRENT_USER() = AGY_MCP_USER`, explicit `USE DATABASE / USE SCHEMA` context switching, and non-intrusive `SHOW TABLES / SHOW VIEWS`.
7. **Deterministic secure teardown:** Execute `.\toolkit\scripts\close_session_mcp.ps1 -DisableServer` locally and [`toolkit/sql/03_secure_close.sql`](../toolkit/sql/03_secure_close.sql) in Snowsight (`ALTER USER AGY_MCP_USER SET DISABLED = TRUE;` and verify `SHOW TASKS` confirms all tasks remain `suspended`).

---

## 5. Empirical Case Study and Operational Incident Taxonomy

### 5.1 System Under Test: Governed Snowflake ↔ AWS S3 Data Pipeline (`CITIES_PIPELINE`)

To evaluate the MCP bridge under realistic data-engineering complexity rather than trivial `SELECT 1` probes, we operated and verified a full end-to-end Snowflake–Amazon S3 pipeline (*Cities* dataset: **148,071 rows**, 192 countries, 11 contractual columns clustered via `CLUSTER BY (COUNTRY_CODE)`, joined against a 219-row `COUNTRY_ANNOTATION` dimension table) executed in an academic Snowflake account (region `eu-west-3.aws`, standardized schema name `CITIES_ANALYTICS_DB.CITIES_PIPELINE`).

To prevent redundant cloud storage reads over the raw `cities.csv` object in S3 while guaranteeing output integrity toward the write stage (`STG_S3_CITIES_SYNC`), the pipeline implements four verifiable controls inside `SP_CITIES_VALIDATE_AND_EXPORT` (Snowpark Python 3.11):

1. **Zero-Scan Metadata Schema Contract (Filter 0):** Extracts the 11 expected column identifiers directly from Snowflake's internal metadata for `CITIES` (`ID`, `NAME`, `STATE_ID`, `STATE_CODE`, `STATE_NAME`, `COUNTRY_ID`, `COUNTRY_CODE`, `COUNTRY_NAME`, `LATITUDE`, `LONGITUDE`, `WIKIDATAID`), rejecting structural drift with **0 bytes scanned in S3**.
2. **Physical Name & Byte-Hash Collision Guard (Filter 1 — `FILE_SHA256`):** Exports the candidate table as deterministic uncompressed CSV (`COMPRESSION = NONE`, eliminating non-deterministic GZIP timestamp headers) into an internal temporary stage (`STG_CITIES_TMP_HASH`), hashes exact file bytes via `SnowflakeFile.open(BUILD_SCOPED_FILE_URL(...))`, removes the temporary object inside a `finally` block, and checks against `CITIES_EXPORT_CATALOG` and live S3 stage listings.
3. **Logical Content Deduplication Guard (Filter 2 — `CONTENT_HASH`):** Computes a canonical SHA-256 over deterministically ordered rows (`ORDER BY ID ASC`) across all 11 contractual columns, invariant to target filename and line-ending encoding (`LF` vs. `CRLF`).
4. **Event-Driven Orchestration & Truthful Alerting:** Export requests enqueue into `CITIES_EXPORT_QUEUE` → `APPEND_ONLY` stream `STREAM_CITIES_EXPORT_QUEUE` → on-demand `TASK_CITIES_PROCESS_EXPORT_QUEUE` (kept `SUSPENDED` for FinOps hygiene) → `SP_CITIES_PROCESS_QUEUE` (advancing stream offset via `INSERT` into `CITIES_EXPORT_CONSUMED`). On any block, `SYSTEM$SEND_EMAIL` renders one of three parameterized templates from `CITIES_ALERT_TEMPLATES` *prior* to inserting into `CITIES_EVENT_LOG`, ensuring `NOTIFIED = TRUE` is recorded solely after confirmed delivery.

### 5.2 Controlled Verification Results

During the controlled validation phase (conducted under temporary `Create: true` with all destructive SQL classes kept `false`), four sequential verification experiments were executed via `agy` + `snowflake-labs-mcp` over 5-row transient test fixtures (`T_CITIES_TEST_1..3` / `T_TEST_AGY_1..3`):

| Test Case | Input Fixture & Variant | Target File | Observed Event Type | Cryptographic Filter Behavior | `NOTIFIED` | Verified S3 Stage Outcome |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| **1A — Initial Export via Stream + Task** | `T_TEST_AGY_1` (`STANDARD` LF, 5 rows) | `test-agy-1.csv` | `EXPORTED` | Recorded both `FILE_SHA256` (`417d8be5...`) and `CONTENT_HASH` (`ca5b882a...`); stream offset advanced (`SYSTEM$STREAM_HAS_DATA`: `TRUE → FALSE`); Task `SUCCEEDED` & remained `suspended` | `false` | **Copied** (6 lines = header + 5 rows) |
| **1B — Same Name / Byte-Hash Retry** | `T_TEST_AGY_1` (`STANDARD` LF) | `test-agy-1.csv` | `COLISION_NOMBRE_HASH` | Blocked at **Filter 1** on matching filename & `FILE_SHA256` (`417d8be5...`) before S3 write | `true` | **Blocked** (not overwritten) + Email Template 1 |
| **2 — Logical Redundancy Under Format Change** | `T_TEST_AGY_2` (`CRLF_VARIANT`, identical 5 rows) | `test-agy-2.csv` | `PREVENCION_REDUNDANCIA` | **Bypassed Filter 1** (new filename + distinct `FILE_SHA256 = c8df30bd...`), then **caught at Filter 2** by identical `CONTENT_HASH = ca5b882a...` | `true` | **Blocked** (absent in S3) + Email Template 2 |
| **3 — Schema Contract Corruption** | `T_TEST_AGY_3` (`-STATE_CODE, -WIKIDATAID, +ERROR`) | `test-agy-3.csv` | `PREVENCION_DANO_ESTRUCTURA` | Blocked at **Filter 0** via metadata diff (`CONTENT_SHA256 = ''`, no CSV generated, **0 bytes scanned in S3**) | `true` | **Blocked** (absent in S3) + Email Template 3 |

Post-test stage verification confirmed **0 residual objects** in the temporary internal stage (`STG_TMP_HASH_CHECK`), validating `finally`-block cleanup hygiene.

*Methodological note on event ordering:* Because `PIPELINE_EVENT_LOG.EVENT_ID` was defined as `IDENTITY NOORDER`, Snowflake allocated non-contiguous sequence blocks across distinct execution contexts (background Task worker vs. interactive MCP session—producing IDs `401`, `102`, `103`, `501`). Strict causal ordering was therefore verified using `EVENT_TS` timestamps rather than surrogate key magnitude.

### 5.3 Empirical Taxonomy of Real Operational Incidents

In accordance with transparent systems reporting, we document all four real defects and platform boundaries observed during end-to-end execution:

| ID | Observed Symptom | Diagnostic Evidence & Root Cause | Verified Resolution |
| :--- | :--- | :--- | :--- |
| **I-1** | `DatabaseError: 250001 (08001): JWT token is invalid` (code `394300`, `JWT_TOKEN_INVALID_USER_IN_ISSUER`) at MCP startup; `stdio` exited and `run_snowflake_query` disappeared from `agy`. | Ruled out passphrase/key mismatch (local decryption matched `rsa_key.pub` byte-for-byte) and clock skew (measured UTC delta vs. Snowflake HTTPS endpoint = **0.52 s**). Code inspection of `snowflake/connector/auth/keypair.py` revealed unconditional `user = user.upper()` normalization in JWT `iss`/`sub` claims, colliding with a quoted lowercase human Snowflake account (`SELECT CURRENT_USER()` returned lowercase). | Provisioned dedicated unquoted uppercase technical user **`AGY_MCP_USER`** with the RSA public key and updated `--user AGY_MCP_USER` in `mcp_config.json`. Auth succeeded immediately. |
| **I-2** | `Statement type of Unknown is not allowed` on `LIST @stage`, `DESC USER`, and `DESC INTEGRATION` under strict read-only policy. | `sqlglot` AST classification maps `LIST` and certain `DESC` variants to `Unknown` (blocked by `Unknown: false`), while mapping `SHOW`, `CALL`, `EXECUTE TASK`, and `CREATE STREAM/TASK` to `Command`, and `CREATE OR REPLACE TABLE/PROCEDURE/FILE FORMAT` to `Create`. | Kept `Unknown: false` intact; substituted compliant read-only SQL primitives (`SELECT METADATA$FILENAME, COUNT(*) FROM @stage`, `SELECT * FROM DIRECTORY(@stage)`, `DESC STAGE`, `DESCRIBE STORAGE INTEGRATION`). Enabled `Create: true` strictly for the bounded test window and reverted afterward. |
| **I-3** | Snowsight Workspace editor tabs (`snow://workspace/...`) were inaccessible through MCP. | `snowflake-labs-mcp` interfaces exclusively with Snowflake's SQL execution engine and does not expose Snowsight's web workspace editor API. | Adopted Git-versioned local `.sql` files as the single source of truth, exporting consolidated master scripts for manual import into Snowsight when required. |
| **I-4** | Transient client-side `NOT_FOUND (HTTP 404)` response drop mid-way through chained verification tests. | Transport-layer interruption in the client session; Snowflake commits each completed SQL statement atomically. | Executed a mandatory read-only reconciliation protocol (querying `EVENT_LOG`, S3 stage inventory, and temporary internal stage) to verify exact persisted state before idempotently resuming subsequent test cases with zero duplicate records. |

---

## 6. Threat Model, Methodological Limitations, and Production Hardening

### 6.1 Threat Model and Control Mapping

| Threat Vector | Attack / Failure Scenario | Implemented Control | Residual Risk & Production Mitigation |
| :--- | :--- | :--- | :--- |
| **T1 — Credential Leakage in VCS** | Developer pushes `mcp_config.json` or private key to GitHub | `.gitignore` blocks `*.p8`, `*.pub`, `mcp_config.json`; `verify_env.py` scans for secret keys; passphrase lives only in RAM | Local OS user with memory-read privileges on same workstation could inspect live process memory; mitigate via dedicated OS profile and immediate `close_session_mcp.ps1` teardown |
| **T2 — Prompt-Injected Destructive SQL** | Adversarial data row or ambiguous user prompt triggers `DROP TABLE` or `DELETE` | `CheckQueryType` (`sqlglot`) blocks `Drop`, `Delete`, `Alter`, `Update`, `TruncateTable`, `Unknown` before network dispatch | `Command: true` allows `CALL`; **mandatory** server-side Snowflake RBAC (`ROLE_MCP_ANALYST_RO`) must enforce read-only grants independently of the client |
| **T3 — Unbounded Cloud Compute Cost (FinOps)** | Agent triggers full-table scans on S3 or leaves scheduled Tasks `STARTED` | Metadata-only schema validation (0 B S3 scan); `AUTO_SUSPEND = 60` warehouse; all Tasks kept `SUSPENDED` and audited at teardown | Enforce Snowflake Resource Monitors with hard credit quotas on the sandbox warehouse |
| **T4 — Broad S3 Credential Exposure** | Static IAM keys in external stages over-scoped or leaked | Segregated read-only (`pol-sf`) vs. prefix-scoped write (`pol-snowflake-sync-rw` restricted to `snowflake sync/`) policies in workshop | Migrate from workshop Option A IAM keys to **Snowflake `STORAGE INTEGRATION` with AWS STS `sts:AssumeRole` + `ExternalId`** and revoke static IAM keys |

### 6.2 Methodological Limitations

Scientific honesty requires explicitly bounding what this study does and does not establish:

1. **Single-operator sandbox workload:** All empirical executions were conducted by a single local operator over `stdio`; multi-tenant concurrency, network latency under `Streamable HTTP`, and OAuth token refresh behavior were not benchmarked here.
2. **Academic lab role vs. production template:** During the original hands-on module validation, DDL creation of procedures, streams, and notification integrations required elevated privileges (`ACCOUNTADMIN` in the academic sandbox). The sanitized replication toolkit shipped in this repository explicitly hardens the default template ([`01_create_mcp_user.sql`](../toolkit/sql/01_create_mcp_user.sql)) to a least-privilege read-only role (`ROLE_MCP_ANALYST_RO`).
3. **Notification scope vs. continuous `CREATE ALERT`:** Real-time email notifications covered all procedure-level validation and export exceptions, whereas Snowpipe and Task health were audited on demand via `SYSTEM$PIPE_STATUS` and `INFORMATION_SCHEMA.TASK_HISTORY`. Unattended scheduled `CREATE ALERT` polling was intentionally deferred to production to prevent continuous background credit consumption in an evaluation account.
4. **No statistical performance benchmark of Cloudflare Code Mode:** Quantitative figures reported for Cloudflare Code Mode in Section 7 are cited directly from Cloudflare's published engineering benchmarks [11, 12] rather than re-measured in our local setup; implementing and benchmarking a live Code Mode wrapper is scoped explicitly as Phase-2 future work.

---

## 7. Architectural Scaling Frontier: Classical Static MCP vs. Cloudflare Code Mode

### 7.1 The Tool-Definition Context Bloat Problem

In our validated Snowflake deployment, classical static MCP performs cleanly because the server's tool surface is tightly bounded: `snowflake-labs-mcp` in query-manager-only mode exposes a single primary tool (`run_snowflake_query`), occupying negligible context tokens while delegating expressive power to SQL.

However, as organizations expand this exact pattern across heterogeneous enterprise platforms—cloud control planes (AWS), ERPs (SAP, Odoo), CRMs (Salesforce, HubSpot), and productivity suites (Microsoft 365)—classical static MCP hits two structural scaling walls:

1. **Upfront Schema Context Bloat (*O(N)*):** Standard MCP injects every exposed tool's name, description, and full JSON Schema into the LLM context window before the first user token is processed. At enterprise API scale—exemplified by Cloudflare's API spanning **2,500+ endpoints**—static per-endpoint exposure consumes **over 1.17 million tokens** purely for tool definitions, exceeding or saturating model context windows before reasoning even begins [12].
2. **Multi-Round-Trip Orchestration Overhead (*K* Hops):** Executing a *K*-step workflow (e.g., querying 20 records, filtering results, cross-checking another system) requires *K* sequential neural-network round-trips, repeatedly re-transmitting conversation history and raw intermediate payloads into context [11, 12].

### 7.2 Cloudflare Code Mode (`@cloudflare/codemode`)

Introduced by Varda and Pai (September 2025) [11] and quantified at full API scale by Carey (February 2026) [12], **Cloudflare Code Mode** reframes MCP interaction around a foundational insight: frontier LLMs are trained on vastly more real-world TypeScript/JavaScript code than synthetic JSON tool-calling schemas.

Instead of registering *N* static tools, Code Mode reduces any arbitrarily large API surface to **two constant-size primitives** (*O(1)* context footprint) [12]:

1. **`search()`**: Lets the agent query an indexed API specification server-side to retrieve only the exact endpoint signatures required for the current task.
2. **`execute()`**: Lets the agent emit a compact, self-contained **TypeScript/JavaScript orchestration script** that runs inside an **isolated V8 Worker sandbox** (Dynamic Worker Loader) with zero open internet egress and pre-bound authenticated API clients, executing loops, pagination, and data filtering locally before returning **only the final consolidated payload** to the LLM [11, 12].

Figure 3 contrasts both paradigms structurally and quantitatively.

![Figure 3 — Classical Static MCP vs. Cloudflare Code Mode (Context and Round-Trip Scaling)](../assets/diagrams/05-mcp-vs-cloudflare-codemode.svg)

### 7.3 Architectural Decision Matrix for Phase-1 vs. Phase-2 Adoption

| Evaluation Axis | Classical Static MCP *(Validated in This Study)* | Cloudflare Code Mode (`@cloudflare/codemode`) |
| :--- | :--- | :--- |
| **Context Schema Footprint** | Scales linearly *O(N)* with tool count (~1.17M tokens at 2,500+ endpoints [12]) | Constant *O(1)* (~1,000 fixed tokens — **~99.9 % reduction** [12]) |
| **Multi-Step Latency & Cost** | *K* sequential LLM round-trips; intermediate JSON pollutes context | Single compact script plan; loops/filters execute inside sandbox |
| **Security Enforcement Layer** | Pre-execution AST filter (`sqlglot`) + `SNOWFLAKE_JWT` + Snowflake RBAC | Isolated V8 Worker sandbox (no open internet) + typed capability bindings + downstream RBAC |
| **Operational Simplicity Today** | High for single-domain, high-expressiveness SQL servers (`run_snowflake_query`) | Requires sandboxed runtime host (Cloudflare Workers / Agents SDK `codeMcpServer()`) |
| **Recommended Enterprise Role** | **Phase 1 (Immediate):** Governed analytical sandboxes over Snowflake & targeted data stores | **Phase 2 (Federation):** Unified enterprise gateway wrapping Snowflake + AWS + ERP + CRM APIs |

Crucially, these architectures are **complementary rather than mutually exclusive**: a Phase-2 federated `codeMcpServer()` gateway can wrap multiple domain servers (including Snowflake, AWS, and ERP connectors) to solve context bloat at the LLM boundary while **retaining** cryptographic RSA/JWT authentication, `sqlglot` AST enforcement, and least-privilege RBAC unchanged at the database perimeter.

---

## 8. Conclusions and Future Work

This paper presented a rigorously documented, reproducible, and empirically validated architecture for governed agentic access to Snowflake via the Model Context Protocol. Addressing our four research questions:

- **RQ1:** Combining local `stdio` transport, secret-free JSON configuration, volatile RAM-only passphrase loading (`SecureString` → zeroed `BSTR`), and AES-256-CBC encrypted RSA-2048 PKCS#8 keys achieves complete separation between version-controlled project artifacts and cryptographic secrets.
- **RQ2:** Real-world deployment uncovered concrete implementation pitfalls invisible in synthetic tutorials—chiefly `snowflake-connector-python`'s mandatory `user.upper()` JWT claim normalization (requiring unquoted uppercase technical accounts like `AGY_MCP_USER`) and `sqlglot`'s classification of `LIST`/`DESC` variants as `Unknown`. Both were resolved cleanly without weakening read-only defaults.
- **RQ3:** Through the governed MCP bridge, we validated a 148,071-row Snowflake–S3 pipeline achieving 0-byte S3 metadata contract enforcement, dual physical/logical SHA-256 deduplication across `LF`/`CRLF` encodings, verified `Stream + Task` consumption, and truthful email alerting with zero residual temporary stage artifacts.
- **RQ4:** While single-tool SQL MCP servers operate comfortably within static context limits, scaling governed agentic workflows across multi-system enterprise stacks motivates adopting **Cloudflare Code Mode** (`search()` + `execute()` over isolated V8 sandboxes) in Phase 2 to bound schema overhead to ~1,000 tokens and collapse multi-hop orchestration.

### Roadmap for Future Work

1. **Phase-2 Cloudflare Code Mode Prototype:** Wrap `snowflake-labs-mcp` alongside an AWS FinOps connector and an ERP read-only API using `@cloudflare/codemode` (`codeMcpServer()`), empirically measuring end-to-end token usage, latency, and error rates against classical multi-server MCP.
2. **Multi-User `Streamable HTTP` Gateway:** Transition from single-operator local `stdio` to an enterprise `Streamable HTTP` MCP gateway enforcing OAuth 2.1, per-user Snowflake identity propagation, and DNS-rebinding `Origin` controls.
3. **Zero-Static-Key AWS Migration:** Replace workshop rotatable IAM stage keys with Snowflake `STORAGE INTEGRATION` using AWS STS `sts:AssumeRole` and `ExternalId`.
4. **Automated `CREATE ALERT` & FinOps Telemetry:** Benchmark lightweight serverless Snowflake Alerts paired with hard Resource Monitor quotas for continuous production observability.

---

## 9. Reproducibility, Ethics, and AI-Assistance Disclosure

- **Code, Skills, and Artifact Availability:** All sanitized replication scripts ([`toolkit/`](../toolkit/README.md)), pinned dependency manifests ([`stack/requirements.txt`](../stack/requirements.txt)), portable agent skills ([`.agents/skills/`](../.agents/skills/README.md)), and self-contained vector SVG diagrams ([`assets/diagrams/`](../assets/diagrams/README.md)) are publicly available in this repository (`https://github.com/seb-glz22/mcp-snowflake`).
- **Privacy and De-Identification:** All personal account locators, email addresses, local OS usernames, and cryptographic key material (`rsa_key.p8`, `rsa_key.pub`) were excluded from the tracked repository and verified via automated secret-leak scanning prior to publication.
- **AI-Assistance Accountability Disclosure:** Antigravity CLI (`agy`) was utilized both as the empirical MCP Host evaluated in this study and as a drafting/verification assistant for manuscript structuring, citation verification, and SVG diagram generation under direct human direction, editorial review, and final approval. All empirical logs, incident diagnostics, and technical claims were grounded exclusively in verified workshop artifacts and authoritative primary references.

---

## 10. References

1. **Anthropic.** (2024, November 25). *Introducing the Model Context Protocol*. Anthropic News. https://www.anthropic.com/news/model-context-protocol
2. **Model Context Protocol Contributors.** (2025–2026). *Model Context Protocol Specification (Architecture, Base Protocol, and Transports: `stdio` & `Streamable HTTP`)*. https://modelcontextprotocol.io/specification
3. **JSON-RPC Working Group.** (2010, updated 2013). *JSON-RPC 2.0 Specification*. https://www.jsonrpc.org/specification
4. **Jones, M. B., Bradley, J., & Sakimura, N.** (2015, May). *JSON Web Token (JWT)*. Internet Engineering Task Force (IETF), RFC 7519. https://datatracker.ietf.org/doc/html/rfc7519
5. **Moriarty, K. (Ed.), Kaliski, B., & Rusch, A.** (2017, January). *PKCS #5: Password-Based Cryptography Specification Version 2.1*. Internet Engineering Task Force (IETF), RFC 8018. https://datatracker.ietf.org/doc/html/rfc8018
6. **Turner, S.** (2010, August). *Asymmetric Key Packages (PKCS #8)*. Internet Engineering Task Force (IETF), RFC 5958. https://datatracker.ietf.org/doc/html/rfc5958
7. **Snowflake Inc.** *Key-pair authentication and key-pair rotation*. Snowflake Official Documentation. https://docs.snowflake.com/en/user-guide/key-pair-auth
8. **Snowflake-Labs.** *MCP Server for Snowflake (`snowflake-labs-mcp`)* — including `CheckQueryType` SQL validation middleware (`mcp_server_snowflake/server_utils.py`). GitHub Repository. https://github.com/Snowflake-Labs/mcp
9. **Mao, T., & SQLGlot Contributors.** *SQLGlot: Python SQL Parser, Transpiler, Optimizer, and Engine*. GitHub Repository. https://github.com/tobymao/sqlglot
10. **Python Cryptographic Authority (PyCA).** *Key Serialization (`BestAvailableEncryption`)*. Cryptography Documentation. https://cryptography.io/en/latest/serialization/
11. **Varda, K., & Pai, S.** (2025, September 26). *Code Mode: the better way to use MCP*. Cloudflare Blog. https://blog.cloudflare.com/code-mode/
12. **Carey, M.** (2026, February 20). *Code Mode: give agents an entire API in 1,000 tokens*. Cloudflare Blog. https://blog.cloudflare.com/code-mode-give-agents-an-entire-api-in-1000-tokens/
13. **Agent Skills Open Standard.** *Agent Skills Specification (`SKILL.md` Progressive Disclosure)*. https://agentskills.io

---

<p align="center">
  <a href="../README.md">← Executive Summary (README)</a> ·
  <a href="./documentacion-zero-black-box.md">Documentación Zero-Black-Box (ES) →</a> ·
  <a href="https://seb-glz22.github.io/mcp-snowflake/guide/">Interactive Web Guide</a>
</p>
