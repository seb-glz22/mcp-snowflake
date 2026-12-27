# Toolkit Replicable — Conexión MCP (`agy` ↔ Snowflake)

Este directorio reúne todos los scripts, plantillas de configuración y ficheros SQL sanitizados (sin credenciales ni claves privadas) para replicar el puente **Model Context Protocol (MCP)** entre **Antigravity CLI (`agy`)** y **Snowflake** en cualquier equipo.

## Contenido

### Scripts (`toolkit/scripts/`)
- [`make_keys.py`](./scripts/make_keys.py): Genera un par RSA de 2048 bits en formato PKCS#8 cifrado (`rsa_key.p8` y `rsa_key.pub`) pidiendo la passphrase por `getpass` sin exponerla en disco ni historial.
- [`export_pubkey_oneline.py`](./scripts/export_pubkey_oneline.py): Extrae el contenido Base64 de una sola línea de `rsa_key.pub` (sin cabeceras `BEGIN`/`END`) listo para `CREATE USER ... RSA_PUBLIC_KEY`.
- [`verify_env.py`](./scripts/verify_env.py): Verifica entorno local (Python, paquetes, existencia de claves sin imprimir secretos, validez de YAML y ausencia de secretos en `mcp_config.json`).
- [`start_agy_mcp.ps1`](./scripts/start_agy_mcp.ps1): Solicita la passphrase de forma segura en Windows PowerShell (`Read-Host -AsSecureString`), la carga únicamente en RAM (`$env:SNOWFLAKE_PRIVATE_KEY_FILE_PWD`) y valida/lanza `agy`.
- [`close_session_mcp.ps1`](./scripts/close_session_mcp.ps1): Limpia la variable de entorno en RAM y deshabilita opcionalmente el servidor MCP en `agy`.

### Configuraciones sanitizadas (`toolkit/configs/`)
- [`mcp_config.example.json`](./configs/mcp_config.example.json): Plantilla sin secretos para copiar a `~/.gemini/config/mcp_config.json` sustituyendo los placeholders.
- [`snowflake_mcp_service_config.readonly.yaml`](./configs/snowflake_mcp_service_config.readonly.yaml): Política por defecto de solo lectura estricta (`sqlglot` AST guardrail).
- [`snowflake_mcp_service_config.controlled_ddl.yaml`](./configs/snowflake_mcp_service_config.controlled_ddl.yaml): Política temporal para pruebas DDL controladas (`Create: true`, operaciones destructivas bloqueadas).

### SQL Snowflake (`toolkit/sql/`)
- [`01_create_mcp_user.sql`](./sql/01_create_mcp_user.sql): Creación de usuario técnico en MAYÚSCULAS (`AGY_MCP_USER`) y patrón de rol de mínimo privilegio.
- [`02_smoke_test_readonly.sql`](./sql/02_smoke_test_readonly.sql): Pruebas de humo de solo lectura tras conectar vía MCP.
- [`03_secure_close.sql`](./sql/03_secure_close.sql): Deshabilitación/revocación segura en Snowflake y verificación FinOps de tasks suspendidas.
