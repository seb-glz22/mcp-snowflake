-- =============================================================================
-- 01_create_mcp_user.sql
-- Creacion de usuario tecnico MCP (MAYUSCULAS obligatorias para SNOWFLAKE_JWT)
-- Ejecutar en Snowsight con SECURITYADMIN / ACCOUNTADMIN
-- =============================================================================

USE ROLE ACCOUNTADMIN;

-- 1. Recomendado en produccion/sandbox empresarial: rol de minimo privilegio
CREATE ROLE IF NOT EXISTS ROLE_MCP_ANALYST_RO
    COMMENT = 'Rol de solo lectura para consultas exploratorias via agente MCP';

GRANT USAGE ON WAREHOUSE COMPUTE_WH TO ROLE ROLE_MCP_ANALYST_RO;
GRANT USAGE ON DATABASE <TU_DATABASE> TO ROLE ROLE_MCP_ANALYST_RO;
GRANT USAGE ON SCHEMA <TU_DATABASE>.<TU_SCHEMA> TO ROLE ROLE_MCP_ANALYST_RO;
GRANT SELECT ON ALL TABLES IN SCHEMA <TU_DATABASE>.<TU_SCHEMA> TO ROLE ROLE_MCP_ANALYST_RO;
GRANT SELECT ON ALL VIEWS  IN SCHEMA <TU_DATABASE>.<TU_SCHEMA> TO ROLE ROLE_MCP_ANALYST_RO;
GRANT SELECT ON FUTURE TABLES IN SCHEMA <TU_DATABASE>.<TU_SCHEMA> TO ROLE ROLE_MCP_ANALYST_RO;
GRANT SELECT ON FUTURE VIEWS  IN SCHEMA <TU_DATABASE>.<TU_SCHEMA> TO ROLE ROLE_MCP_ANALYST_RO;

-- 2. Usuario tecnico en MAYUSCULAS sin comillas (evita incidente JWT_TOKEN_INVALID_USER_IN_ISSUER)
-- Obtener <RSA_PUBLIC_KEY_ONE_LINE> ejecutando: python toolkit/scripts/export_pubkey_oneline.py
CREATE USER IF NOT EXISTS AGY_MCP_USER
    RSA_PUBLIC_KEY       = '<RSA_PUBLIC_KEY_ONE_LINE>'
    DEFAULT_ROLE         = ROLE_MCP_ANALYST_RO
    DEFAULT_WAREHOUSE    = COMPUTE_WH
    MUST_CHANGE_PASSWORD = FALSE
    COMMENT              = 'Usuario tecnico para puente MCP con autenticacion RSA PKCS#8';

GRANT ROLE ROLE_MCP_ANALYST_RO TO USER AGY_MCP_USER;

-- Verificacion
DESC USER AGY_MCP_USER;
SHOW GRANTS TO USER AGY_MCP_USER;
