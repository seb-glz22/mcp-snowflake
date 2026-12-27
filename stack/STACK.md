# Stack Tecnológico y Requisitos para Replicación Local

Esta matriz documenta el stack exacto validado en el caso práctico real para replicar la conexión MCP entre **Antigravity CLI (`agy`)** y **Snowflake** en cualquier equipo Windows (y sus equivalentes en macOS/Linux).

## 1. Sistema Operativo, Runtimes y Herramientas CLI

| Capa | Herramienta / Runtime | Versión validada | Rol en el sistema | Obligatorio |
| :--- | :--- | :--- | :--- | :--- |
| Sistema Operativo | Windows 10/11 | Windows + PowerShell 5.1 / 7+ | Host local y contenedor en RAM de la passphrase | Sí (adaptable a macOS/Linux) |
| Cliente Agéntico (Host MCP) | Google Antigravity CLI (`agy`) | Instalación local `agy.exe` | Cliente MCP que descubre y ejecuta herramientas `stdio` | Sí (intercambiable por cualquier cliente MCP) |
| Intérprete Python | CPython | **3.12.10** (compatible 3.11+) | Ejecuta `make_keys.py`, `verify_env.py` y `snowflake-labs-mcp` | Sí |
| Gestor de paquetes Python | `pip` | Incluido con Python 3.12 | Instala dependencias del servidor MCP y criptografía | Sí |
| Control de versiones | Git | **2.56.1** | Versionado local y sincronización con GitHub | Sí |
| Entorno Node.js *(opcional)* | Node.js / npm | **26.15.1** | Necesario si se extienden servidores MCP en TypeScript o Cloudflare Code Mode | Opcional |
| Plataforma Cloud destino | Snowflake Cloud | Edición estándar / Enterprise / Trial | Motor SQL destino (`SNOWFLAKE_JWT`, Warehouses, RBAC) | Sí |

## 2. Librerías Python del Puente MCP y Criptografía

Versiones exactas verificadas en el entorno de referencia (ver [requirements.txt](./requirements.txt)):

| Paquete | Versión validada | Función crítica |
| :--- | :--- | :--- |
| `snowflake-labs-mcp` | `1.4.2` | Servidor MCP oficial de Snowflake (`snowflake-labs-mcp.exe`); expone `run_snowflake_query` vía transporte `stdio` |
| `snowflake-connector-python` | `3.18.1` | Conector nativo TLS 443 con soporte `SNOWFLAKE_JWT` (par de claves RSA) |
| `snowflake.core` | `1.15.0` | API de objetos de Snowflake empleada por el ecosistema oficial |
| `mcp` | `1.30.0` | Implementación oficial Python del Model Context Protocol (JSON-RPC 2.0) |
| `fastmcp` | `2.14.7` | Framework ligero de servidores MCP empleado por `snowflake-labs-mcp` |
| `cryptography` | `46.0.0` | Generación RSA-2048 y cifrado PKCS#8 (PBES2 / PBKDF2-HMAC-SHA256 / AES-256-CBC) sin depender de `openssl` |
| `sqlglot` | `29.0.1` | Parser AST SQL que alimenta el middleware `CheckQueryType` (allowlist/denylist del YAML) |
| `PyYAML` | `6.0.4` | Lectura de `snowflake_mcp_service_config.yaml` |
| `pydantic` | `2.14.4` | Validación de esquemas de entrada/salida de herramientas MCP |

## 3. Dependencias de Desarrollo y QA Visual *(solo para autores de los papers)*

| Paquete | Versión validada | Uso editorial |
| :--- | :--- | :--- |
| `playwright` | `1.66.1` | Renderizado headless en Chromium para validar visualmente los diagramas SVG en modo claro y oscuro |
| `pillow` | `13.0.0` | Comprobación de dimensiones y márgenes en capturas de verificación |

## 4. Instalación rápida en un equipo nuevo

```powershell
# 1. Crear entorno virtual aislado (recomendado) o instalar en Python 3.12+
python -m venv .venv
.\.venv\Scripts\Activate.ps1

# 2. Instalar stack reproducible del puente MCP
python -m pip install --upgrade pip
python -m pip install -r stack/requirements.txt

# 3. Verificar entorno previo a la generación de claves
python toolkit/scripts/verify_env.py
```
