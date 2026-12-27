# Diagramas Vectoriales UX (`assets/diagrams/`)

Todos los diagramas de esta serie de papers se construyen como **archivos `.svg` vectoriales autocontenidos** (nunca como bloques Mermaid ni código sin renderizar), garantizando visualización nativa, nítida e idéntica tanto en **GitHub.com** como en **GitHub Pages (Jekyll)**, móviles y exportaciones.

## Estándar técnico obligatorio para compatibilidad GitHub / GitHub Pages

1. **SVG 1.1 puro y sanitizado:**
   - Sin `<script>`, sin `<foreignObject>`, sin `@import` externos ni fuentes remotas (el sanitizador de imágenes de GitHub los bloquea).
   - Uso exclusivo de primitivas vectoriales (`<rect>`, `<path>`, `<circle>`, `<line>`, `<polygon>`, `<text>`, `<tspan>`, `<defs>`, `<clipPath>`) e iconos vectoriales embebidos.
2. **Legibilidad garantizada en Light Mode y Dark Mode:**
   - Cada SVG incluye un lienzo/marco explícito de alto contraste para evitar texto ilegible cuando un lector usa GitHub en modo oscuro.
3. **Incrustación Markdown estándar:**
   - Desde `README.md`: `![Descripción](./assets/diagrams/nombre-diagrama.svg)`
   - Desde `papers/*.md`: `![Descripción](../assets/diagrams/nombre-diagrama.svg)`
4. **Verificación visual obligatoria antes de cada commit:**
   - Validación XML, auditoría de etiquetas prohibidas por GitHub y renderizado headless con Playwright (Light `#FFFFFF` y Dark `#0D1117`).

## Inventario de diagramas

| ID | Archivo | Documento | Estado | Propósito |
| :--- | :--- | :--- | :--- | :--- |
| D0 | [`00-hero-banner.svg`](./00-hero-banner.svg) | Resumen Ejecutivo (README) | **Verificado (Light + Dark)** | Cabecera visual ejecutiva del repositorio (`agy` ↔ `MCP` ↔ `Snowflake`) |
| D1 | [`01-vibe-coding-governance-loop.svg`](./01-vibe-coding-governance-loop.svg) | Resumen Ejecutivo (README) | **Verificado (Light + Dark)** | Comparativa de flujo tradicional frente a *Governed Vibe Coding* con sandbox MCP |
| D2 | [`02-business-mcp-ecosystem.svg`](./02-business-mcp-ecosystem.svg) | Resumen Ejecutivo (README) | **Verificado (Light + Dark)** | Ecosistema multi-plataforma: `agy` + MCP hacia Snowflake (validado), AWS, Odoo, M365, ERPs y CRMs |
| D3 | [`03-mcp-architecture-security.svg`](./03-mcp-architecture-security.svg) | Paper (EN) · Scientific Research | **Verificado (Light + Dark)** | Arquitectura técnica completa: PowerShell RAM-only → `agy` (`stdio`/JSON-RPC 2.0) → `snowflake-labs-mcp` (`sqlglot`) → `SNOWFLAKE_JWT` → Snowflake |
| D4 | [`04-rsa-jwt-auth-handshake.svg`](./04-rsa-jwt-auth-handshake.svg) | Paper (EN) · Scientific Research | **Verificado (Light + Dark)** | Ciclo criptográfico RSA-2048 PKCS#8 (PBES2/AES-256-CBC) + normalización JWT (`user.upper()`) e Incidente #1 |
| D5 | [`05-mcp-vs-cloudflare-codemode.svg`](./05-mcp-vs-cloudflare-codemode.svg) | Paper (EN) · Scientific Research | **Verificado (Light + Dark)** | Comparativa arquitectónica: MCP clásico (*tool bloat*) vs. Cloudflare Code Mode (`search()` + `execute()` en V8 isolates) |
| D6 | [`06-analogia-puente-mcp.svg`](./06-analogia-puente-mcp.svg) | Documentación Zero-Black-Box (ES) | **Verificado (Light + Dark)** | Mapa visual por analogías: asistente coordinador, enchufe USB-C, candado abierto/llave y reglamento del museo |
| D7 | [`07-guia-paso-a-paso-roadmap.svg`](./07-guia-paso-a-paso-roadmap.svg) | Documentación Zero-Black-Box (ES) | **Verificado (Light + Dark)** | Hoja de ruta visual en 6 hitos verificables con checkpoints desde cero hasta la primera consulta segura |
| D8 | [`08-que-importa-semaforo-criterio.svg`](./08-que-importa-semaforo-criterio.svg) | Documentación Zero-Black-Box (ES) | **Verificado (Light + Dark)** | Semáforo de criterio práctico: qué es innegociable, qué conviene entender y qué delegar al toolkit |
