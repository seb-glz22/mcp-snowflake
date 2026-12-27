---
name: snowflake-s3-integration
description: >-
  Configura, valida y diagnostica integraciones seguras entre Amazon S3 y
  Snowflake (STORAGE INTEGRATION, IAM Role con ExternalId, External Stages,
  File Formats Parquet, COPY INTO, Snowpipe con SQS y resolución de errores
  sts:AssumeRole / KMS / regiones). Skill local del workspace basada en la
  documentación oficial de Snowflake y el Módulo 2.
---

# Integración Segura Amazon S3 ↔ Snowflake (`STORAGE INTEGRATION`)

Guía operativa para conectar capas `curated/` de Amazon S3 en formato Apache Parquet con Snowflake aplicando principio de mínimo privilegio (sin credenciales estáticas).

## 1. Arquitectura de Confianza Bidireccional (Handshake AWS ↔ Snowflake)

1. **Política IAM de solo lectura sobre el prefijo `curated/`:**
   - `s3:ListBucket` + `s3:GetBucketLocation` en `arn:aws:s3:::<bucket>` con condición `StringLike` sobre `s3:prefix`.
   - `s3:GetObject` y `s3:GetObjectVersion` en `arn:aws:s3:::<bucket>/<prefix>/curated/*`.
   - Si el bucket usa cifrado **SSE-KMS**, añadir `kms:Decrypt` (y `kms:GenerateDataKey` si se escribe) sobre el ARN de la clave KMS.
2. **Rol IAM dedicado** en AWS (sin usuario IAM ni Access Keys) con la política anterior adjunta.
3. **`CREATE STORAGE INTEGRATION` en Snowflake** (ejecutado con `ACCOUNTADMIN` o rol con privilegio `CREATE INTEGRATION`), referenciando `STORAGE_AWS_ROLE_ARN` y `STORAGE_ALLOWED_LOCATIONS` (siempre prefijos terminados en `/`).
4. **`DESC STORAGE INTEGRATION <nombre>;`** para extraer exactamente:
   - `STORAGE_AWS_IAM_USER_ARN`
   - `STORAGE_AWS_EXTERNAL_ID`
5. **Actualizar la Trust Policy del Rol IAM en AWS** con `Principal.AWS = <STORAGE_AWS_IAM_USER_ARN>`, `Action = sts:AssumeRole` y `Condition.StringEquals."sts:ExternalId" = <STORAGE_AWS_EXTERNAL_ID>`.
6. **Crear el `EXTERNAL STAGE`** enlazado a `STORAGE_INTEGRATION` + `URL = 's3://<bucket>/<prefix>/'` y validar con `LIST @<stage>;` y `SELECT SYSTEM$VALIDATE_STORAGE_INTEGRATION(...)`.

## 2. Reglas Críticas y Trampas Comunes

- **No usar `CREATE OR REPLACE STORAGE INTEGRATION` a la ligera:** recrear la integración regenera un nuevo `STORAGE_AWS_EXTERNAL_ID` (y potencialmente un nuevo `STORAGE_AWS_IAM_USER_ARN`), rompiendo la Trust Policy existente en AWS hasta volver a actualizarla.
- **Validar `LIST @stage` viendo `s3://...`:** si `LIST` devuelve rutas locales sin `s3://`, el stage fue creado accidentalmente como *Internal Stage*.
- **Verificar STS regional en AWS:** en regiones *opt-in* (ej. `eu-south-2`), activar STS en *IAM → Account settings → Security Token Service (STS)*.
- **Probar `COPY INTO` manual antes de Snowpipe:** `COPY INTO` con transformación `SELECT` asigna columnas **por posición**; validar primero contra la tabla destino y luego envolver en `CREATE PIPE ... AUTO_INGEST = TRUE` + `DESC PIPE` (`notification_channel`) → S3 Event Notification hacia **SQS** (nunca SNS directo por riesgo de reenvíos duplicados).
- **Cero Access Keys estáticas en producción:** evitar `CREDENTIALS = (AWS_KEY_ID='...' AWS_SECRET_KEY='...')`; si se usan de emergencia en laboratorio descartable, restringir a un usuario IAM de solo lectura y desactivar/eliminar la clave inmediatamente al terminar.

## 3. Checklist Rápido de Diagnóstico (`sts:AssumeRole` / `AccessDenied`)

1. `DESC STORAGE INTEGRATION <nombre>;` → comparar carácter por carácter `STORAGE_AWS_IAM_USER_ARN`, `STORAGE_AWS_EXTERNAL_ID` y `STORAGE_AWS_ROLE_ARN` contra AWS IAM (sin espacios ocultos ni caracteres Unicode de copiar/pegar).
2. `SELECT CURRENT_REGION();` → confirmar región Snowflake y estado activo de STS en AWS IAM *Account settings*.
3. Revisar *SCPs*, *Permissions Boundaries* y *S3 Block Public Access* / *Bucket Policy* (buscar `Deny` explícitos).
4. Ejecutar `SELECT SYSTEM$VALIDATE_STORAGE_INTEGRATION('<integracion>', 's3://<bucket>/<prefijo>/', '<archivo_existente>', 'read');` y `LIST @<db>.<schema>.<stage>;`.
