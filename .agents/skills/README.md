# Skills del Proyecto (`.agents/skills/`)

Este directorio contiene las **skills operativas de ejecución** empaquetadas en el repositorio para que **Antigravity CLI (`agy`)** o cualquier otro agente compatible con el estándar abierto [Agent Skills](https://agentskills.io) pueda instalar, configurar, asegurar, auditar y extender el puente **MCP ↔ Snowflake** al clonar este proyecto.

> **Separación de responsabilidades:** Las skills editoriales utilizadas internamente para redactar los tres papers y diseñar los diagramas SVG se mantienen fuera de este directorio (en `_authoring/skills/`, ignorado en Git) para no contaminar el contexto operativo de los agentes que consuman este repositorio.

## Inventario de Skills Empaquetadas

| Skill | Carpeta | Propósito operativo | Origen / Licencia |
| :--- | :--- | :--- | :--- |
| `snowflake-mcp-setup` | [`./snowflake-mcp-setup/SKILL.md`](./snowflake-mcp-setup/SKILL.md) | Montaje integral, RSA PKCS#8, guardrails `sqlglot`, passphrase en RAM, incidentes reales y cierre seguro (`agy` ↔ `snowflake-labs-mcp`) | Propia del proyecto (basada en caso real + `Snowflake-Labs/mcp`) |
| `mcp-builder` | [`./mcp-builder/SKILL.md`](./mcp-builder/SKILL.md) | Diseño, implementación y evaluación de servidores MCP (Python FastMCP / TypeScript) | [`anthropics/skills`](https://github.com/anthropics/skills) (`skills/mcp-builder`) |
| `snowflake-query` | [`./snowflake-query/SKILL.md`](./snowflake-query/SKILL.md) | Ejecución y patrones de consulta SQL segura vía Snowflake MCP | [`Snowflake-Labs/snowflake-ai-kit`](https://github.com/Snowflake-Labs/snowflake-ai-kit) (Apache-2.0) |
| `snowflake-explore` | [`./snowflake-explore/SKILL.md`](./snowflake-explore/SKILL.md) | Descubrimiento sistemático de solo lectura de bases de datos, esquemas y objetos en Snowflake vía MCP | [`Snowflake-Labs/snowflake-ai-kit`](https://github.com/Snowflake-Labs/snowflake-ai-kit) (Apache-2.0) |
| `snowflake-governance` | [`./snowflake-governance/SKILL.md`](./snowflake-governance/SKILL.md) | Gobernanza de datos, políticas de acceso/enmascaramiento y auditoría en Snowflake | [`Snowflake-Labs/snowflake-ai-kit`](https://github.com/Snowflake-Labs/snowflake-ai-kit) (Apache-2.0) |
| `snowflake-rbac` | [`./snowflake-rbac/SKILL.md`](./snowflake-rbac/SKILL.md) | Diseño de jerarquías RBAC de mínimo privilegio para roles funcionales y usuarios técnicos | [`Snowflake-Labs/coco-skills`](https://github.com/Snowflake-Labs/coco-skills) (`skills/rbac`) |
| `snowflake-error-handler` | [`./snowflake-error-handler/SKILL.md`](./snowflake-error-handler/SKILL.md) | Patrón estándar de registro y captura de errores en procedimientos almacenados de Snowflake | [`Snowflake-Labs/coco-skills`](https://github.com/Snowflake-Labs/coco-skills) (`skills/error-handler`) |
| `snowflake-development` | [`./snowflake-development/SKILL.md`](./snowflake-development/SKILL.md) | Patrones y antipatrones de Snowflake SQL, Dynamic Tables, Streams + Tasks y Snowpark Python | Comunidad / taller Snowflake |
| `snowflake-s3-integration` | [`./snowflake-s3-integration/SKILL.md`](./snowflake-s3-integration/SKILL.md) | Integración segura Amazon S3 ↔ Snowflake (`STORAGE INTEGRATION`, External Stages, Snowpipe SQS) | Propia del taller Snowflake |
