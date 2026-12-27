---
name: snowflake-mcp-setup
description: >-
  Configura, verifica, diagnostica y cierra de forma segura una conexión Model
  Context Protocol (MCP) entre Antigravity CLI (agy) u otro cliente MCP stdio y
  Snowflake usando snowflake-labs-mcp, autenticación RSA PKCS#8 cifrada
  (SNOWFLAKE_JWT), guardrails AST de sqlglot y passphrase solo en RAM. Úsala al
  montar, replicar o depurar el puente MCP con Snowflake desde este repositorio.
---

# Snowflake MCP Setup & Operations (`agy` ↔ `snowflake-labs-mcp`)

Runbook completo y reproducible para desplegar el puente **MCP** sobre **Snowflake** usando el toolkit sanitizado de este repositorio (`stack/` y `toolkit/`).

## 1. Requisitos previos y verificación inicial

1. Verifica Python 3.11+ (validado en 3.12.10), `agy` CLI y dependencias:
   ```powershell
   python -m pip install -r stack/requirements.txt
   python toolkit/scripts/verify_env.py
   ```
2. Confirma que `snowflake-labs-mcp.exe` (o `snowflake-labs-mcp` en macOS/Linux) queda accesible en el entorno Python elegido.

## 2. Generación segura de claves RSA PKCS#8 (sin exponer passphrase)

1. Ejecuta el generador portable:
   ```powershell
   python toolkit/scripts/make_keys.py
   ```
   - Crea `~/.snowflake/keys/rsa_key.p8` (cifrada con PBES2 / PBKDF2-HMAC-SHA256 / AES-256-CBC) y `rsa_key.pub`.
   - **Regla inviolable:** Nunca copies `rsa_key.p8` ni `rsa_key.pub` dentro de un repositorio Git ni escribas la passphrase en archivos o argumentos CLI.
2. Extrae la clave pública en una sola línea (sin cabeceras PEM):
   ```powershell
   python toolkit/scripts/export_pubkey_oneline.py
   ```

## 3. Alta del usuario técnico en Snowflake (MAYÚSCULAS obligatorias)

Ejecuta [`toolkit/sql/01_create_mcp_user.sql`](../../toolkit/sql/01_create_mcp_user.sql) en Snowsight con `ACCOUNTADMIN`/`SECURITYADMIN`:

- **Regla crítica (`JWT_TOKEN_INVALID_USER_IN_ISSUER`):** El identificador del usuario técnico **debe crearse en MAYÚSCULAS sin comillas** (p. ej. `AGY_MCP_USER`). El conector `snowflake-connector-python` (`auth/keypair.py`) normaliza `user.upper()` al emitir los claims `iss`/`sub` del JWT; si el usuario existe con identificador literal en minúsculas (p. ej. `"usuario_x"`), Snowflake rechaza el token con error `250001 (08001) / 394300`.
- **Principio de mínimo privilegio:** Usa un rol dedicado de solo lectura (`ROLE_MCP_ANALYST_RO`) por defecto; reserva roles elevados únicamente para laboratorios aislados bajo supervisión.

## 4. Guardrails SQL (`sqlglot`) y configuración global MCP

1. Copia [`toolkit/configs/snowflake_mcp_service_config.readonly.yaml`](../../toolkit/configs/snowflake_mcp_service_config.readonly.yaml) a `~/.snowflake/keys/snowflake_mcp_service_config.yaml`.
   - Por defecto: `query_manager: true`, `object_manager: false`, `semantic_manager: false`, `Create: false` y todas las operaciones destructivas (`Drop`, `Delete`, `Alter`, `Update`, `TruncateTable`, `Grant`, `Revoke`, `Unknown`) en `false`.
   - Si una fase controlada requiere crear objetos, cambia temporalmente a [`snowflake_mcp_service_config.controlled_ddl.yaml`](../../toolkit/configs/snowflake_mcp_service_config.controlled_ddl.yaml) (`Create: true`) y **reinicia el servidor MCP** (el YAML se lee una sola vez en `SnowflakeService.__init__()`).
2. Adapta [`toolkit/configs/mcp_config.example.json`](../../toolkit/configs/mcp_config.example.json) y guárdalo en `~/.gemini/config/mcp_config.json` (sin secretos ni variables `env` con contraseñas).

## 5. Arranque con passphrase exclusivamente en RAM (Windows PowerShell)

Ejecuta [`toolkit/scripts/start_agy_mcp.ps1`](../../toolkit/scripts/start_agy_mcp.ps1) desde la **misma** ventana donde correrá `agy`:
- Solicita la passphrase vía `Read-Host -AsSecureString`, la asigna a `$env:SNOWFLAKE_PRIVATE_KEY_FILE_PWD`, libera el BSTR inmediatamente y lanza `agy` como proceso hijo para heredar la variable en memoria.
- **Nota de procesos en Windows:** Si `agy` estaba abierto en otra consola previa, no heredará la variable hasta reiniciarse desde la consola donde fue cargada.

## 6. Smoke-test y trampas conocidas en operación

Ejecuta [`toolkit/sql/02_smoke_test_readonly.sql`](../../toolkit/sql/02_smoke_test_readonly.sql) a través de `run_snowflake_query`:

| Síntoma / Limitación | Causa raíz verificada | Solución recomendada |
| :--- | :--- | :--- |
| `CURRENT_DATABASE()` y `CURRENT_SCHEMA()` arrancan en `NULL` | `snowflake-labs-mcp` 1.4.2 no expone flags CLI `--database` ni `--schema` | Ejecutar `USE DATABASE ...; USE SCHEMA ...;` o calificar objetos (`DB.SCHEMA.OBJ`) |
| `Statement type of Unknown is not allowed` en `LIST @stage` o `DESC USER` | Clasificación AST de `sqlglot` con `Unknown: false` | Usar alternativas soportadas: `SELECT METADATA$FILENAME, COUNT(*) FROM @stage`, `SELECT * FROM DIRECTORY(@stage)`, `DESC STAGE`, `DESCRIBE STORAGE INTEGRATION` |
| `250001 (08001): JWT token is invalid` | Usuario creado con comillas en minúsculas, desfase de reloj o passphrase errónea | Confirmar usuario técnico en MAYÚSCULAS (`AGY_MCP_USER`), verificar clock skew (< 60 s) y validar `ENV_SET=True` |
| No se ven hojas de Snowsight Workspaces (`snow://workspace/...`) | El servidor MCP solo ejecuta SQL contra el motor, no consume la API del editor web | Trabajar con ficheros `.sql` locales versionados en Git y pegar el script maestro en Snowsight cuando se requiera |
| Corte transitorio HTTP/transporte en pruebas encadenadas | Caída de respuesta del cliente; las sentencias confirmadas en Snowflake son atómicas | Ejecutar verificación de solo lectura sobre logs/stages antes de reintentar de forma idempotente |

## 7. Cierre seguro al finalizar la sesión

1. Revertir `~/.snowflake/keys/snowflake_mcp_service_config.yaml` a modo solo lectura (`Create: false`).
2. Ejecutar `.\toolkit\scripts\close_session_mcp.ps1 -DisableServer` (limpia RAM y ejecuta `agy mcp disable snowflake-labs-mcp`).
3. Ejecutar [`toolkit/sql/03_secure_close.sql`](../../toolkit/sql/03_secure_close.sql) en Snowsight (`ALTER USER AGY_MCP_USER SET DISABLED = TRUE;` y revisar `SHOW TASKS` en estado `suspended`).
