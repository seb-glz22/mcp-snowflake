# Instrucciones para Agentes de IA en este Repositorio

Este repositorio contiene el ecosistema replicable para conectar un cliente MCP como **Antigravity CLI (`agy`)** con **Snowflake** mediante **`snowflake-labs-mcp`** y autenticación criptográfica **RSA PKCS#8 (`SNOWFLAKE_JWT`)**, acompañado de su Resumen Ejecutivo, Paper Scientific Research (EN), Documentación Zero-Black-Box (ES) y Guía Interactiva Web.

## Skills disponibles para montaje y operación (`.agents/skills/`)

Si has clonado este repositorio para desplegar o auditar la integración MCP + Snowflake en un equipo local, activa las skills incluidas en `.agents/skills/`:

- `snowflake-mcp-setup`: Procedimiento paso a paso para generar claves RSA PKCS#8, configurar `snowflake-labs-mcp`, aplicar guardrails SQL (`sqlglot`), cargar la passphrase solo en RAM, validar y cerrar sesión de forma segura.
- `mcp-builder`: Diseño, construcción y evaluación de servidores MCP (FastMCP / TypeScript) y patrones avanzados de escalado (incluyendo referencia a Cloudflare Code Mode).
- `snowflake-development`: Buenas prácticas de Snowflake SQL, Dynamic Tables, Streams + Tasks, Snowpark Python y prevención de antipatrones.
- `snowflake-rbac`: Diseño de jerarquías RBAC de mínimo privilegio para cuentas y usuarios técnicos de Snowflake.
- `snowflake-s3-integration`: Integración segura Amazon S3 <-> Snowflake (`STORAGE INTEGRATION`, External Stages, Snowpipe SQS).
- `snowflake-error-handler`: Patrón estructurado de captura de errores en procedimientos almacenados de Snowflake.

## Reglas de seguridad obligatorias

1. **Nunca** guardes `rsa_key.p8`, `rsa_key.pub`, passphrases, identificadores reales de cuenta o credenciales AWS en archivos rastreados por Git.
2. Mantén `snowflake_mcp_service_config.yaml` en modo **solo lectura** (`Create: false`) por defecto; eleva permisos solo de forma temporal y explícita.
3. Carga `SNOWFLAKE_PRIVATE_KEY_FILE_PWD` únicamente en memoria de sesión (`Read-Host -AsSecureString` en PowerShell o equivalente seguro) y límpiala al finalizar.
4. Para diagramas publicados en Markdown/GitHub Pages, usa exclusivamente gráficos vectoriales `.svg` autocontenidos en `assets/diagrams/` (sin bloques Mermaid sin renderizar ni `<script>`/`<foreignObject>`).
