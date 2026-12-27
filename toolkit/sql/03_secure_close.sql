-- =============================================================================
-- 03_secure_close.sql
-- Procedimiento de cierre seguro en Snowflake y control FinOps al terminar
-- =============================================================================

USE ROLE ACCOUNTADMIN;

-- Opcion A (reversible): deshabilitar temporalmente el usuario tecnico MCP
ALTER USER AGY_MCP_USER SET DISABLED = TRUE;

-- Opcion B (rotacion o baja definitiva): revocar la clave publica RSA
-- ALTER USER AGY_MCP_USER UNSET RSA_PUBLIC_KEY;

-- Higiene FinOps: confirmar que ninguna task queda en estado STARTED consumiendo creditos
SHOW TASKS IN SCHEMA <TU_DATABASE>.<TU_SCHEMA>;
