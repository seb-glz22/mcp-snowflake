![MCP + Snowflake + Antigravity CLI — Governed Vibe Coding sobre Datos Empresariales](./assets/diagrams/00-hero-banner.svg)

<p align="center">
  <a href="https://seb-glz22.github.io/mcp-snowflake/guide/"><img src="https://img.shields.io/badge/GitHub%20Pages-Gu%C3%ADa%20Interactiva%20Web-FFC700?style=flat-square&labelColor=14171D" alt="GitHub Pages — Guía Interactiva Web" /></a>
  <a href="./papers/scientific-research-paper.md"><img src="https://img.shields.io/badge/Paper%20(EN)-Scientific%20Research-4F46E5?style=flat-square&labelColor=14171D" alt="Paper (EN) — Scientific Research" /></a>
  <a href="./papers/documentacion-zero-black-box.md"><img src="https://img.shields.io/badge/Documentaci%C3%B3n%20(ES)-Zero--Black--Box-0284C7?style=flat-square&labelColor=14171D" alt="Documentación (ES) — Zero-Black-Box" /></a>
  <a href="#evidencia-real-caso-práctico-validado-en-snowflake"><img src="https://img.shields.io/badge/Security-RSA--2048%20%7C%20sqlglot%20RO-059669?style=flat-square&labelColor=14171D" alt="Security — RSA-2048 | sqlglot RO" /></a>
</p>

<p align="center">
  <strong>Resumen Ejecutivo y Tesis de Negocio</strong><br/>
  <a href="#la-oportunidad-por-qué-las-mejores-ideas-de-negocio-se-estancan">Tesis de Negocio</a> ·
  <a href="#ecosistema-multi-herramienta-qué-desbloquea-mcp-en-cada-vertical">Casos de Uso</a> ·
  <a href="#evidencia-real-caso-práctico-validado-en-snowflake">Caso Probado</a> ·
  <a href="#replicación-en-5-pasos-en-cualquier-pc">Replicar en 5 Pasos</a> ·
  <a href="#conclusión-y-horizonte-cloudflare-code-mode">Cloudflare Code Mode</a> ·
  <a href="#documentación-del-repositorio-y-recursos">Documentos &amp; Web</a>
</p>

---

> [!IMPORTANT]
> **Resumen Ejecutivo (TL;DR):** Las áreas de negocio conocen mejor que nadie dónde se pierde margen, qué procesos frenan al cliente y qué hipótesis merecen validarse hoy; sin embargo, carecen de un entorno seguro para prototipar con datos reales y dependen al 100 % de un backlog técnico saturado. Este repositorio demuestra y entrega una **arquitectura abierta, replicable y gobernada** que conecta **Antigravity CLI (`agy`)** con **Snowflake** mediante **Model Context Protocol (MCP)**, cifrado **RSA-2048 PKCS#8**, passphrase solo en **RAM** y reglas de **solo lectura por defecto (`sqlglot`)**. El resultado: **Governed Vibe Coding** — negocio prototipa en minutos sobre un sandbox real y TI conserva el 100 % del control sobre producción, seguridad y costes.

---

## La oportunidad: por qué las mejores ideas de negocio se estancan

En la mayoría de las organizaciones, la innovación operativa tropieza con una asimetría estructural:

- **Quien tiene la visión global del negocio** (dirección, managers de vertical, finanzas, operaciones, comercial) detecta oportunidades transversales de alto impacto, pero **no dispone de un sandbox seguro** para explorar datos vivos ni validar un prototipo funcional por sí mismo.
- **Quien controla el acceso técnico** (ingeniería de datos, TI, arquitectura) opera bajo presión legítima de estabilidad, deuda técnica y seguridad. Su revisión —aunque técnicamente rigurosa— introduce de forma natural un **sesgo de prioridad técnica** que rara vez refleja la urgencia ni el contexto completo del negocio.

El coste invisible no es solo el tiempo en cola: son las hipótesis que **mueren en una diapositiva** antes de tocar un dato real y las horas de ingeniería invertidas en construir requerimientos mal entendidos.

![Del Cuello de Botella al Prototipado Gobernado (Governed Vibe Coding)](./assets/diagrams/01-vibe-coding-governance-loop.svg)

### Qué cambia el *Governed Vibe Coding* con MCP

| Dimensión | Modelo tradicional (dependencia 100 % TI) | *Governed Vibe Coding* (`agy` + MCP + Sandbox) |
| :--- | :--- | :--- |
| **Tiempo hasta primera validación** | Semanas entre ticket, priorización y sprint | **Minutos** sobre datos reales en esquema sandbox |
| **Quién lidera la exploración** | Traducción indirecta desde requerimientos en papel | **Perfil de negocio** con visión global y agente guiado por skills |
| **Calidad de la conversación con TI** | Discusión abstracta sobre supuestos y presentaciones | Revisión sobre **evidencia real, SQL probado y ROI medible** |
| **Superficie de riesgo** | Baja por parálisis (o alta con *shadow IT* en Excels) | **Controlada por diseño:** RSA PKCS#8, RAM-only, solo lectura AST + RBAC |
| **Gobierno de producción y costes** | Exclusivo de TI | **Sigue siendo 100 % de TI** (el sandbox no toca producción) |

> [!TIP]
> **Gobernar no es bloquear; es pavimentar un carril seguro.** Cuando negocio prototipa dentro de un sandbox de solo lectura con auditoría nativa por usuario técnico, desaparece el incentivo del *shadow IT* (descargas manuales de CSV sin control) y TI dedica su talento a industrializar soluciones ya validadas.

---

## Ecosistema multi-herramienta: qué desbloquea MCP en cada vertical

El valor estratégico del **Model Context Protocol (MCP)** es que actúa como un **estándar abierto único** entre cualquier cliente agéntico local (`agy`, Claude Code, Codex, IDEs) y los sistemas corporativos. Configurar un cliente una vez abre la puerta a conectar múltiples plataformas bajo la misma disciplina de mínimo privilegio:

![Un Estándar Abierto (MCP), Todo el Ecosistema Empresarial](./assets/diagrams/02-business-mcp-ecosystem.svg)

### Oportunidades concretas por vertical empresarial

| Sistema conectado vía MCP | Vertical beneficiada | Prototipo de negocio alcanzable en minutos (en modo solo lectura / sandbox) |
| :--- | :--- | :--- |
| **Snowflake** *(Validado en este repo)* | Dirección, Datos, Operaciones | Validar calidad de datos, detectar duplicados/anomalías, construir vistas analíticas y alertas automatizadas sin re-escanear ficheros masivos en S3 |
| **AWS** *(S3, Athena, Cost Explorer)* | FinOps, Tecnología, Operaciones | Auditar picos de coste por proyecto, verificar capas de datos en S3 y diagnosticar permisos IAM sin acceder a consola ni SSH |
| **Odoo** | Operaciones, Compras, Finanzas | Cruzar roturas de stock, pedidos pendientes y márgenes reales por SKU para simular decisiones de reposición |
| **Microsoft 365** *(SharePoint, Excel, Teams)* | Dirección, RRHH, Legal, PMO | Sintetizar políticas dispersas, contrastar KPIs de hojas ejecutivas con el data warehouse y generar borradores de seguimiento |
| **ERPs** *(SAP, Microsoft Dynamics)* | Finanzas, Supply Chain | Conciliar desviaciones entre facturas, órdenes de compra y entregas para acelerar cierres mensuales |
| **CRMs** *(Salesforce, HubSpot)* | Comercial, Marketing, Customer Success | Identificar cuentas con riesgo temprano de *churn* cruzando actividad comercial con uso real del producto |

---

## Evidencia real: caso práctico validado en Snowflake

Este repositorio no parte de un concepto teórico: documenta y empaqueta una **integración real verificada de principio a fin** entre **Antigravity CLI (`agy`)** en Windows y **Snowflake Cloud** mediante `snowflake-labs-mcp`.

| Pilar validado | Implementación verificada | Beneficio tangible para negocio y seguridad |
| :--- | :--- | :--- |
| **Autenticación sin contraseñas** | Par de claves **RSA-2048 PKCS#8 cifrado** (PBES2 / AES-256-CBC) + `SNOWFLAKE_JWT` | Elimina contraseñas estáticas y tokens permanentes en disco |
| **Cero secretos en archivos** | Passphrase inyectada solo en RAM (`$env:SNOWFLAKE_PRIVATE_KEY_FILE_PWD`) | Si el repositorio se comparte en GitHub, no existe nada sensible que filtrar |
| **Doble barrera de permisos** | Middleware AST **`sqlglot`** (solo lectura por defecto) + **RBAC** en Snowflake | Impide `DROP`, `DELETE`, `UPDATE` o `ALTER` accidentales incluso ante un prompt impreciso |
| **Caso de datos real verificado** | Pipeline *Cities* (**148.071 filas**, 192 países) con integración **Snowflake ↔ S3** | Validación de contrato por metadatos (**0 bytes escaneados en S3**), doble huella **SHA-256** (física + lógica) y alertas nativas por correo |
| **Cierre seguro y control FinOps** | Script de limpieza de RAM + deshabilitación de servidor/usuario + tasks en `SUSPENDED` | Cero consumo ocioso de créditos al finalizar cada sesión |

---

## Replicación en 5 pasos (en cualquier PC)

Todo el software, scripts sanitizados y plantillas viven en [`stack/`](./stack/STACK.md) y [`toolkit/`](./toolkit/README.md). Además, si abres este repositorio con **`agy`** (o cualquier agente compatible con `.agents/skills/`), el agente descubrirá automáticamente **9 skills operativas** para guiarte o ejecutar la puesta en marcha paso a paso (ver [AGENTS.md](./AGENTS.md)).

### Prerrequisitos mínimos

- **Python 3.11+** *(validado en 3.12.10)*, **Git**, **Antigravity CLI (`agy`)** y una cuenta **Snowflake**.
- Detalle completo de versiones y librerías en [stack/STACK.md](./stack/STACK.md).

### Puesta en marcha rápida (Windows PowerShell)

```powershell
# 1. Clonar el repositorio e instalar el stack reproducible del puente MCP
git clone https://github.com/seb-glz22/mcp-snowflake.git
cd mcp-snowflake
python -m pip install -r stack/requirements.txt

# 2. Generar tu par de claves RSA-2048 cifrado (la passphrase nunca se guarda en disco)
python toolkit/scripts/make_keys.py
python toolkit/scripts/export_pubkey_oneline.py
```

3. **Registrar el usuario técnico en Snowflake (en MAYÚSCULAS):** pega la salida de una sola línea en [`toolkit/sql/01_create_mcp_user.sql`](./toolkit/sql/01_create_mcp_user.sql) y ejecútalo en Snowsight con un rol de mínimo privilegio.
4. **Activar la política de solo lectura y registrar el servidor MCP:**
   - Copia [`toolkit/configs/snowflake_mcp_service_config.readonly.yaml`](./toolkit/configs/snowflake_mcp_service_config.readonly.yaml) a `~/.snowflake/keys/snowflake_mcp_service_config.yaml`.
   - Adapta [`toolkit/configs/mcp_config.example.json`](./toolkit/configs/mcp_config.example.json) con tu cuenta Snowflake y guárdalo en `~/.gemini/config/mcp_config.json` *(sin secretos)*.
5. **Validar, arrancar en RAM y ejecutar el smoke-test:**

```powershell
# Comprobar entorno y ausencia de fugas de secretos
python toolkit/scripts/verify_env.py

# Cargar passphrase solo en RAM de esta consola y lanzar agy
.\toolkit\scripts\start_agy_mcp.ps1
```

Una vez dentro de `agy`, ejecuta las consultas de [`toolkit/sql/02_smoke_test_readonly.sql`](./toolkit/sql/02_smoke_test_readonly.sql). Al terminar tu sesión, cierra de forma segura con:

```powershell
.\toolkit\scripts\close_session_mcp.ps1 -DisableServer
```

---

## Conclusión y horizonte: Cloudflare Code Mode

Conectar agentes a bases de datos y aplicaciones corporativas mediante **MCP clásico** resuelve de forma excelente la primera ola de adopción (pocos servidores, herramientas acotadas, gobernanza clara). Sin embargo, cuando una organización escala hacia ecosistemas completos —ERPs, CRMs o nubes con cientos o miles de endpoints—, el modelo tradicional encuentra un límite físico: **la inflación de contexto (*tool-definition bloat*)**.

> **Ejemplo de frontera real:** Exponer una API corporativa completa de más de 2.500 endpoints como herramientas MCP individuales supera el **1,17 millones de tokens** solo en definiciones antes de procesar la primera pregunta del usuario.

Como evolución natural de esta práctica para una próxima iteración, destacamos el patrón **Cloudflare Code Mode** (`@cloudflare/codemode`):

- Reduce la superficie expuesta al modelo a **dos únicas herramientas** (`search()` y `execute()`), comprimiendo el consumo de definiciones en **~99,9 %** (de ~1,17M a **~1.000 tokens fijos**).
- Permite al agente buscar solo los endpoints relevantes y ejecutar pequeñas piezas de código en un **sandbox V8 aislado sin acceso libre a internet**, encadenando llamadas en un único viaje y devolviendo únicamente el resultado consolidado.

Para el negocio, combinar **MCP gobernado hoy** con **Code Mode mañana** significa pasar de prototipos aislados a una capa corporativa de automatización escalable, auditable y económicamente viable.

---

## Documentación del repositorio y recursos

Este repositorio organiza el conocimiento en **formatos complementarios** diseñados para audiencias distintas, todos respaldados por el mismo código reproducible:

| Documento | Enfoque y audiencia | Acceso | Estado |
| :--- | :--- | :--- | :--- |
| **Resumen Ejecutivo y Tesis de Negocio** | Dirección, managers y perfiles de negocio: ROI, *Governed Vibe Coding*, casos multi-ecosistema y quickstart | [`README.md`](./README.md) *(este documento)* | **Publicado (ES)** |
| **Paper (EN) — Scientific Research** | Investigadores, arquitectos e ingeniería: marco teórico MCP, criptografía RSA/JWT, AST `sqlglot`, incidentes empíricos y análisis de Cloudflare Code Mode | [`papers/scientific-research-paper.md`](./papers/scientific-research-paper.md) | **Publicado (EN)** |
| **Documentación Zero-Black-Box (ES)** | Perfiles no técnicos y aprendizaje pedagógico: explicación exhaustiva con analogías cotidianas, criterio práctico (*cuándo importa y cuándo no*) y recorrido guiado sin copiar a ciegas | [`papers/documentacion-zero-black-box.md`](./papers/documentacion-zero-black-box.md) | **Publicado (ES)** |
| **Guía Visual Interactiva Web (GitHub Pages)** | Acompañamiento visual para leer antes, durante o después de la Documentación Zero-Black-Box: puente animado `agy ↔ Snowflake`, anatomía RSA/RAM, minijuego Aduana `sqlglot` (banco de 20 casos en bloques de 5), mapa visual en 6 estaciones, embudo S3 de 3 filtros y comparador Cloudflare Code Mode *(archivo histórico v1 en [`guide/v1/`](./guide/v1/))* | [Abrir Web Interactiva](https://seb-glz22.github.io/mcp-snowflake/guide/) · [`guide/index.html`](./guide/index.html) | **Publicado (Web v2)** |

### Navegación rápida del repositorio

- **Stack y dependencias exactas:** [`stack/STACK.md`](./stack/STACK.md) · [`stack/requirements.txt`](./stack/requirements.txt)
- **Scripts, configuraciones y SQL sanitizados:** [`toolkit/README.md`](./toolkit/README.md)
- **Skills portables para agentes (`agy`, Claude Code, Codex):** [`.agents/skills/README.md`](./.agents/skills/README.md) · [`AGENTS.md`](./AGENTS.md)
- **Catálogo de diagramas vectoriales SVG:** [`assets/diagrams/README.md`](./assets/diagrams/README.md)
