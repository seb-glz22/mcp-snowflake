-- =============================================================================
-- 02_smoke_test_readonly.sql
-- Validacion de solo lectura a traves de run_snowflake_query (MCP)
-- =============================================================================

-- 1. Identidad, rol y contexto inicial (CURRENT_DATABASE/SCHEMA arrancan en NULL)
SELECT
    CURRENT_USER()      AS USUARIO_MCP,
    CURRENT_ROLE()      AS ROL_ACTIVO,
    CURRENT_WAREHOUSE() AS WAREHOUSE_ACTIVO,
    CURRENT_DATABASE()  AS DB_INICIAL,
    CURRENT_SCHEMA()    AS SCHEMA_INICIAL;

-- 2. Fijar contexto explicito (snowflake-labs-mcp 1.4.2 no acepta --database/--schema por CLI)
USE DATABASE <TU_DATABASE>;
USE SCHEMA <TU_SCHEMA>;

SELECT CURRENT_DATABASE() AS DB_ACTIVA, CURRENT_SCHEMA() AS SCHEMA_ACTIVO;

-- 3. Inspeccion no intrusiva de objetos
SHOW TABLES IN SCHEMA <TU_DATABASE>.<TU_SCHEMA>;
SHOW VIEWS  IN SCHEMA <TU_DATABASE>.<TU_SCHEMA>;
