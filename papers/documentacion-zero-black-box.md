<p align="center">
  <a href="../README.md">← Resumen Ejecutivo (README)</a> ·
  <a href="./scientific-research-paper.md">Paper (EN) · Scientific Research</a> ·
  <strong>Documentación Zero-Black-Box (ES)</strong> ·
  <a href="https://seb-glz22.github.io/mcp-snowflake/guide/">Guía Web Interactiva</a>
</p>

# Documentación Zero-Black-Box: Cómo Conectar un Agente de IA a Snowflake con MCP (Paso a Paso Sin Cajas Negras)

> **Propósito de esta guía:** Que puedas replicar de principio a fin la conexión segura entre un agente de IA (**Antigravity CLI, `agy`**) y **Snowflake** entendiendo **qué hace cada pieza, por qué existe, qué riesgo evita y cuándo NO necesitas preocuparte por un detalle técnico**. Nada de copiar y pegar código a ciegas.  
> **Metodología:** Documentación Zero-Black-Box · **Idioma:** Español · **Repositorio:** `mcp-snowflake`  
> **Recursos acompañantes:** [Guía Web Interactiva](https://seb-glz22.github.io/mcp-snowflake/guide/) · [Stack Técnico](../stack/STACK.md) · [Toolkit Sanitizado](../toolkit/README.md) · [Skills Portables](../.agents/skills/README.md)

---

## Índice de navegación

1. [Bienvenida: qué vas a lograr hoy (y qué NO necesitas saber)](#1-bienvenida-qué-vas-a-lograr-hoy-y-qué-no-necesitas-saber)
2. [El mapa completo sin cajas negras: las 4 piezas explicadas con analogías](#2-el-mapa-completo-sin-cajas-negras-las-4-piezas-explicadas-con-analogías)
3. [Criterio práctico: qué SÍ importa muchísimo y qué NO importa tanto](#3-criterio-práctico-qué-sí-importa-muchísimo-y-qué-no-importa-tanto)
4. [Recorrido guiado en 6 Hitos Verificables (paso a paso sin copiar a ciegas)](#4-recorrido-guiado-en-6-hitos-verificables-paso-a-paso-sin-copiar-a-ciegas)
5. [El caso real de este proyecto explicado en español claro (Snowflake ↔ S3)](#5-el-caso-real-de-este-proyecto-explicado-en-español-claro-snowflake--s3)
6. [Guía de primeros auxilios: errores reales traducidos a lenguaje humano](#6-guía-de-primeros-auxilios-errores-reales-traducidos-a-lenguaje-humano)
7. [Mirando al futuro sin marearse: qué es Cloudflare Code Mode](#7-mirando-al-futuro-sin-marearse-qué-es-cloudflare-code-mode)
8. [Glosario bilingüe Negocio ↔ Tecnología](#8-glosario-bilingüe-negocio--tecnología)

---

## 1. Bienvenida: qué vas a lograr hoy (y qué NO necesitas saber)

Si trabajas en negocio, finanzas, operaciones, producto, dirección o análisis y alguna vez has abierto una guía técnica llena de siglas (`MCP`, `JSON-RPC`, `RSA`, `PKCS#8`, `JWT`, `AST`, `RBAC`, `YAML`) sintiendo que te piden ejecutar comandos como si fueran hechizos de magia negra, **esta guía está escrita exactamente para ti**.

No vamos a esconder los nombres reales de las tecnologías —al contrario, usarás los mismos términos que emplea tu equipo de Tecnología e Ingeniería de Datos para poder conversar de igual a igual—, pero **cada término vendrá traducido primero a una analogía cotidiana** y acompañado siempre de dos preguntas clave:

1. **¿Por qué existe esto?** (qué problema real resuelve o qué peligro evita).
2. **¿Cuándo importa de verdad y cuándo NO hace falta complicarse?**

### Qué vas a conseguir al completar esta guía

- Conectar tu asistente de IA local (**Antigravity CLI, `agy`**) con una base de datos en la nube (**Snowflake**) para hacer preguntas en español natural y validar ideas sobre datos reales.
- Montar un **sistema de seguridad profesional** (el mismo que aprueba un equipo de ciberseguridad) sin contraseñas guardadas en archivos de texto y con un modo **solo lectura por defecto** que impide borrar o dañar datos por accidente.
- Entender cada archivo de este repositorio para poder replicar el puente en cualquier otro ordenador o explicárselo con soltura a tu equipo de TI.

### Qué NO necesitas saber antes de empezar

- **No necesitas saber programar en Python.** El repositorio ya incluye los scripts listos y probados (`toolkit/scripts/`); aquí te explicaremos qué hace cada uno en español llano.
- **No necesitas memorizar sintaxis avanzada de SQL.** El propio agente redactará las consultas por ti bajo tus reglas de solo lectura.
- **No necesitas ser administrador de sistemas ni experto en criptografía.** Solo necesitas seguir los **6 Hitos** en orden y confirmar cada **Checkpoint** antes de pasar al siguiente.

---

## 2. El mapa completo sin cajas negras: las 4 piezas explicadas con analogías

Antes de escribir un solo comando, mira el sistema completo desde arriba. Aunque suene sofisticado, todo el puente que vamos a montar se reduce a **cuatro piezas claras** trabajando en equipo:

![Figura 1 — Las 4 Piezas del Puente MCP Traducidas a la Vida Cotidiana](../assets/diagrams/06-analogia-puente-mcp.svg)

Vamos a abrir cada una de estas cuatro cajas para que nunca vuelva a haber magia oculta detrás de ellas.

---

### 2.1 ¿Qué es MCP (Model Context Protocol) y por qué todo el mundo habla de él?

- **Tecnicismo ligero:** *Model Context Protocol (MCP)* sobre *JSON-RPC 2.0* y transporte local *stdio*.
- **En palabras sencillas (La analogía del enchufe USB-C):**
  Hace diez años, cada teléfono, cámara o portátil tenía su propio cargador incompatible; si cambiabas de marca, tenías que tirar todos los cables. Con **USB-C**, un único conector estándar sirve para casi todo.
  En el mundo de los agentes de IA pasaba exactamente lo mismo: si querías conectar tu asistente a Snowflake tenías que programar una integración a medida; si luego querías conectarlo a Odoo, otra distinta; si después cambiabas de asistente, había que rehacer todo. **MCP es el "enchufe USB-C" de los agentes de IA**: define un idioma común (*JSON-RPC 2.0*, un formato ordenado de preguntas y respuestas) para que cualquier asistente compatible pueda enchufarse a cualquier herramienta externa que hable MCP.
- **Qué ocurre realmente bajo el capó:**
  Cuando instalas `snowflake-labs-mcp`, estás poniendo en tu PC un pequeño programa traductor oficial de Snowflake. Tu asistente (`agy`) le envía preguntas estructuradas por un canal privado interno del sistema operativo llamado **`stdio`** (entrada y salida estándar: como pasarse notas por debajo de la puerta entre dos oficinas contiguas dentro de tu propio PC, sin abrir ningún puerto de red hacia internet).
- **¿Por qué importa? / ¿Cuándo NO importa?**
  - **Importa mucho** porque al aprender este patrón con Snowflake ya conoces la mecánica base para conectar en el futuro AWS, Odoo, Microsoft 365, ERPs o CRMs.
  - **No importa** que sepas escribir mensajes JSON-RPC a mano: `agy` y el servidor MCP hablan ese idioma entre ellos de forma completamente invisible para ti.

---

### 2.2 ¿Qué es `agy` y qué es `snowflake-labs-mcp`?

- **Tecnicismo ligero:** *MCP Host / Client* (`agy`) y *MCP Server* (`snowflake-labs-mcp`).
- **En palabras sencillas (El director de orquesta y el traductor jurado):**
  Imagina que diriges una empresa y le pides a tu asistente personal (**`agy`**): *"Revisa cuántas ciudades distintas por país tenemos cargadas en la tabla de prueba y comprueba si falta alguna columna"*.
  Tu asistente entiende tu objetivo, pero él no habla directamente con el servidor de Snowflake. Para eso llama al traductor jurado especializado (**`snowflake-labs-mcp`**), que sí sabe conectarse a Snowflake, autenticarse de forma segura, comprobar las reglas de permiso y devolverle la respuesta exacta para que tu asistente te la explique en español claro.
- **Un detalle muy inteligente de diseño:**
  En nuestra configuración segura, este traductor expone al agente **una sola herramienta**: `run_snowflake_query`. Es decir, el agente no tiene botones para administrar usuarios ni borrar cuentas; solo puede enviar consultas SQL que además pasarán por un filtro estricto antes de salir de tu ordenador.

---

### 2.3 ¿Por qué tenemos que fabricar dos llaves RSA en vez de usar usuario y contraseña?

Esta es la pregunta más importante de toda la guía. Muchas personas preguntan con toda razón: *"¿Por qué no pongo mi usuario y mi contraseña de Snowflake en un archivo y nos ahorramos diez minutos?"*

- **Tecnicismo ligero:** *Criptografía asimétrica RSA-2048*, formato *PKCS#8 cifrado (PBES2 / AES-256-CBC)*, *Passphrase en RAM* y tokens efímeros *`SNOWFLAKE_JWT`*.
- **En palabras sencillas (El candado abierto, la llave en tu bolsillo y la caja con PIN):**
  Una contraseña clásica es un **secreto compartido**: la sabes tú y la guarda el servidor, y si la escribes en un archivo de configuración para que el agente se conecte solo, cualquiera que copie ese archivo —o un descuido al subirlo a GitHub— entra como si fuera tú.

  El sistema de **par de claves RSA** funciona de otra manera, con tres capas elegantes:
  1. **La clave pública (`rsa_key.pub`) es un candado abierto.** Se la entregas a Snowflake para que la cuelgue en la puerta de tu usuario técnico (`AGY_MCP_USER`). Aunque alguien viera esa clave pública, **no puede abrir la puerta con ella**, porque solo sirve para verificar que quien llama tiene la llave correcta.
  2. **La clave privada (`rsa_key.p8`) es la llave única que encaja en ese candado.** Jamás se envía a Snowflake, jamás se sube a GitHub y nunca sale de tu carpeta local `~/.snowflake/keys/`. Cuando el puente MCP quiere entrar, usa esta llave para firmar un pase temporal de pocos minutos (**JWT**, *JSON Web Token*) que demuestra matemáticamente que eres tú, sin revelar nunca la llave.
  3. **La *passphrase* (frase secreta) es el PIN de una cajita cerrada donde guardas la llave privada.** Gracias a `make_keys.py`, el archivo `rsa_key.p8` está **cifrado** (como meter tu llave dentro de una caja fuerte pequeña). Si alguien te robara el portátil o copiara el archivo `rsa_key.p8`, seguiría siendo inútil sin tu frase secreta.

#### Qué pasaría si alguien robara cada pieza por separado

| Pieza comprometida por separado | ¿Puede un atacante entrar a Snowflake? | Por qué |
| :--- | :---: | :--- |
| El repositorio completo en GitHub | **No** | No contiene ninguna clave, contraseña ni identificador real de cuenta |
| Tu archivo local `mcp_config.json` | **No** | Solo contiene rutas de archivos; no guarda ni la clave ni la passphrase |
| Tu clave pública (`rsa_key.pub`) | **No** | Es solo el "candado abierto": únicamente sirve para verificar firmas |
| Tu archivo `rsa_key.p8` sin la passphrase | **No** | Está cifrado con AES-256-CBC (PKCS#8 PBES2); sin el PIN es ruido ilegible |
| Tu passphrase sin el archivo `rsa_key.p8` | **No** | Sin la llave privada física en tu disco, el PIN no abre nada |

> [!TIP]
> **Resumen de oro:** Para conectarse hacen falta a la vez **algo que tienes** (`rsa_key.p8` en tu disco) y **algo que sabes** (la passphrase tecleada en memoria). Eso convierte un montaje de portátil en un estándar de seguridad corporativo.

---

### 2.4 ¿Qué es la memoria RAM y por qué importa tanto "la misma ventana de PowerShell"?

- **Tecnicismo ligero:** *Variable de entorno volátil en proceso padre/hijo* (`$env:SNOWFLAKE_PRIVATE_KEY_FILE_PWD`).
- **En palabras sencillas (La pizarra borrable frente al archivador):**
  - El **disco duro** es un archivador: todo lo que guardas ahí (archivos `.json`, `.txt`, `.env`) sigue existiendo mañana aunque apagues el ordenador.
  - La **memoria RAM** es la pizarra de una sala de reuniones que se borra por completo en cuanto sales de la sala y apagas la luz.

  Cuando ejecutamos `start_agy_mcp.ps1`, el script te pide tu passphrase sin mostrar las letras en pantalla y la apunta **solo en la pizarra de esa sala** (la RAM de esa ventana de PowerShell). Luego abre `agy` **dentro de esa misma sala**, así que `agy` y el puente MCP pueden leer la pizarra para abrir `rsa_key.p8` en memoria.
  En cuanto cierras la ventana (o ejecutas `close_session_mcp.ps1`), la pizarra queda en blanco: **no quedó ni rastro en el disco duro**.

  **Por qué esto explica un error súper común:** Si ya tenías `agy` abierto en *otra* ventana de terminal distinta, ese otro `agy` está en otra sala de reuniones y **no puede ver tu pizarra**. Por eso siempre lanzamos `agy` desde la misma consola donde cargamos la passphrase.

---

### 2.5 ¿Qué hace el archivo YAML de reglas (`sqlglot`) y por qué se suma al RBAC de Snowflake?

- **Tecnicismo ligero:** *Middleware AST (`CheckQueryType` vía `sqlglot`)* + *Control de Acceso Basado en Roles (RBAC)*.
- **En palabras sencillas (El doble seguro del museo):**
  Imagina que dejas entrar a un asistente a visitar el archivo histórico de tu empresa. Para dormir tranquilo, colocas **dos controles independientes**:

  1. **Control 1 — En tu ordenador (`snowflake_mcp_service_config.yaml` + `sqlglot`):**
     Antes de que una consulta salga hacia internet, un inspector gramatical llamado **`sqlglot`** desarma la frase SQL (como cuando en el colegio analizabas sujeto, verbo y predicado — eso es un **AST**, *Árbol Sintáctico Abstracto*). Si el verbo principal es mirar (`SELECT`, `SHOW`, `DESCRIBE`), la deja pasar. Si el verbo es destruir o alterar (`DROP`, `DELETE`, `UPDATE`, `ALTER`, `TRUNCATE`), **la frena en seco en tu propio PC** antes de tocar Snowflake.
  2. **Control 2 — En la nube (Rol `RBAC` en Snowflake):**
     Incluso si alguien modificara el archivo local en su ordenador, Snowflake tiene su propio guardia de seguridad en la nube. Al asignar a tu usuario técnico `AGY_MCP_USER` un rol de mínimo privilegio (como `ROLE_MCP_ANALYST_RO`), Snowflake solo le concede permisos de lectura (`SELECT`) sobre las tablas autorizadas.

  En ciberseguridad esto se llama **defensa en profundidad**: ningún fallo en una sola capa puede provocar un desastre.

---

### 2.6 ¿Qué son las "skills" en `.agents/skills/`?

- **Tecnicismo ligero:** *Agent Skills (`SKILL.md`)* con *Progressive Disclosure* (carga progresiva).
- **En palabras sencillas (Manuales en la estantería):**
  Si le das a un nuevo compañero un manual de 500 páginas el primer día y le pides que se lo memorice todo antes de contestar un correo, se satura y rinde peor. Es mucho mejor poner **9 manuales cortos y ordenados en la estantería** (`.agents/skills/`) con una etiqueta clara en el lomo.
  Cuando le pides a `agy` que configure Snowflake MCP, él mira las etiquetas, ve `snowflake-mcp-setup`, abre solo ese manual y sigue el procedimiento probado. Por eso este repositorio funciona casi en piloto automático para cualquiera que lo descargue con `agy`, Claude Code o Codex.

---

## 3. Criterio práctico: qué SÍ importa muchísimo y qué NO importa tanto

Una de las mayores fuentes de frustración al seguir tutoriales técnicos es no saber qué paso es sagrado y qué paso es cosmético. Esta guía visual resume exactamente dónde concentrar tu atención:

![Figura 3 — Dónde Poner tu Atención y Qué Puedes Delegar Tranquilamente al Toolkit](../assets/diagrams/08-que-importa-semaforo-criterio.svg)

### Tabla rápida de decisiones cotidianas

| Pregunta habitual | ¿Importa? | Explicación directa |
| :--- | :---: | :--- |
| *"¿Puedo poner la passphrase dentro de `mcp_config.json` para no teclearla cada vez?"* | **SÍ importa (Prohibido)** | Rompe el aislamiento de seguridad: cualquier copia del JSON expondría tu clave |
| *"¿Importa si el usuario en Snowflake está en minúsculas (`"mi_usuario"`) o en MAYÚSCULAS (`AGY_MCP_USER`)?"* | **SÍ importa (Crítico)** | El conector oficial de Python convierte el usuario a MAYÚSCULAS al firmar el pase JWT; si en Snowflake existe en minúsculas con comillas, la conexión fallará con el error `250001` |
| *"¿Importa si cambio `Create: false` a `Create: true` en el YAML sin reiniciar `agy`?"* | **SÍ importa** | El puente MCP solo lee el archivo YAML una vez al arrancar; sin reiniciar el servidor, ignorará el cambio |
| *"¿Importa en qué carpeta de mi PC clone el repositorio (`Documentos`, `Proyectos`, etc.)?"* | **NO importa** | Puedes colocar la carpeta del proyecto donde te resulte más cómodo |
| *"¿Importa si tengo Python 3.12.10 frente a Python 3.12.8 o 3.11?"* | **NO importa** | Cualquier versión Python 3.11 o 3.12 funciona sin problema con el toolkit |
| *"¿Importa si no sé instalar OpenSSL en Windows?"* | **NO importa** | Nuestro script `make_keys.py` usa la librería Python `cryptography` y genera llaves 100 % compatibles sin OpenSSL |
| *"¿Importa si no sé escribir SQL avanzado?"* | **NO importa** | Puedes pedirle a `agy` en español qué análisis quieres; el modo solo lectura te protege mientras exploras |

---

## 4. Recorrido guiado en 6 Hitos Verificables (paso a paso sin copiar a ciegas)

Sigue estos seis hitos en orden. Cada uno incluye **qué hace cada comando**, **por qué lo ejecutamos** y un **Checkpoint verificable** para confirmar que todo va sobre ruedas antes de avanzar.

![Figura 2 — De Cero a tu Primera Consulta Segura en 6 Hitos Verificables](../assets/diagrams/07-guia-paso-a-paso-roadmap.svg)

### Preparación previa (comprobar qué tienes ya instalado)

Abre **Windows PowerShell** (escribe *PowerShell* en el menú Inicio) y ejecuta estas tres comprobaciones rápidas:

```powershell
git --version
python --version
agy --version
```

- **Qué estás comprobando:** Que tu PC dispone de **Git** (para descargar el repositorio), **Python 3.11+** (el motor que ejecuta los scripts y el puente MCP) y **Antigravity CLI (`agy`)** (tu agente de IA local).
- **Si alguno devuelve "no se reconoce":** Instala primero esa herramienta (Python desde `python.org` marcando *"Add Python to PATH"*, Git desde `git-scm.com` y `agy`) antes de continuar. También necesitarás acceso a una cuenta de **Snowflake** (vale perfectamente una cuenta *Trial* gratuita o una cuenta de sandbox corporativo).

---

### Hito 1 — Preparar tu caja de herramientas

**Objetivo:** Descargar este repositorio e instalar las librerías exactas que hacen posible el puente MCP y el cifrado de llaves.

```powershell
# 1. Descarga una copia local del repositorio y entra en la carpeta
git clone https://github.com/seb-glz22/mcp-snowflake.git
cd mcp-snowflake

# 2. Instala las librerías validadas (snowflake-labs-mcp, cryptography, sqlglot, PyYAML)
python -m pip install --upgrade pip
python -m pip install -r stack/requirements.txt
```

**Qué acabas de hacer sin cajas negras:**
- `git clone ...` bajó los scripts portables (`toolkit/`), las plantillas seguras y las 9 skills automáticas (`.agents/skills/`).
- `pip install -r stack/requirements.txt` instaló el traductor oficial `snowflake-labs-mcp` (v1.4.2), la librería `cryptography` (para fabricar llaves RSA sin OpenSSL) y `sqlglot` (el inspector gramatical de solo lectura).
- *Nota opcional:* Si trabajas en varios proyectos de Python distintos, es buena práctica crear antes un entorno virtual aislado (`python -m venv .venv` y `.\.venv\Scripts\Activate.ps1`), tal como se detalla en [`stack/STACK.md`](../stack/STACK.md).

> **✓ CHECKPOINT 1 (Cómo saber que salió bien):**
> Ejecuta `python toolkit/scripts/verify_env.py`.
> Debes ver **`[OK]`** en la versión de Python, en todos los módulos (`cryptography`, `mcp_server_snowflake`, `snowflake.connector`, `sqlglot`, `yaml`) y en los binarios `agy` y `snowflake-labs-mcp`. *(Es totalmente normal que todavía muestre `[WARN]` en las llaves y en `mcp_config.json`, porque los crearemos en los siguientes hitos).*

---

### Hito 2 — Fabricar tus llaves criptográficas (el candado y la llave)

**Objetivo:** Crear tu par de claves **RSA-2048** en la carpeta privada de tu usuario (`C:\Users\<TuUsuario>\.snowflake\keys\`), fuera del repositorio Git.

```powershell
# 1. Genera rsa_key.p8 (cifrada) y rsa_key.pub (pública)
python toolkit/scripts/make_keys.py

# 2. Extrae el contenido de tu clave pública en una sola línea lista para Snowflake
python toolkit/scripts/export_pubkey_oneline.py
```

**Qué ocurre paso a paso cuando ejecutas esto:**
1. `make_keys.py` te pedirá dos veces una **passphrase** (frase secreta) para proteger tu llave privada. **No verás aparecer letras ni asteriscos mientras escribes:** es una medida de seguridad intencionada de `getpass` para que nadie mirando tu pantalla vea ni siquiera la longitud de tu frase. Elige una frase fuerte que puedas recordar (o guarda esa frase en tu gestor de contraseñas corporativo, nunca en un archivo del proyecto).
2. El script crea automáticamente la carpeta `~/.snowflake/keys/` y guarda dos archivos:
   - `rsa_key.p8` (~1.886 bytes): tu **llave privada cifrada** (protegida con tu passphrase).
   - `rsa_key.pub` (~451 bytes): tu **candado abierto** (clave pública).
3. `export_pubkey_oneline.py` lee `rsa_key.pub`, le quita las líneas decorativas `-----BEGIN PUBLIC KEY-----` y `-----END PUBLIC KEY-----`, y junta todo en una sola cadena limpia de texto. **Copia esa línea larga**, porque la pegaremos en Snowflake en el Hito 3.

> **✓ CHECKPOINT 2 (Cómo saber que salió bien):**
> Ejecuta `Get-ChildItem "$HOME\.snowflake\keys"`.
> Debes ver exactamente `rsa_key.p8` y `rsa_key.pub`. Si por error intentas ejecutar `make_keys.py` de nuevo, el script te protegerá y se negará a sobrescribir tus llaves salvo que le pases explícitamente `--force`.

---

### Hito 3 — Entregar tu candado a Snowflake (usuario técnico en MAYÚSCULAS)

**Objetivo:** Crear en Snowflake un **usuario técnico dedicado** exclusivamente a tu agente (`AGY_MCP_USER`), asignarle un rol de **solo lectura** y colgar tu candado (`rsa_key.pub`) en su puerta.

1. Abre **Snowsight** (la interfaz web de Snowflake) y abre una nueva hoja de trabajo SQL (*Projects → Worksheets / Workspaces*).
2. Abre el archivo [`toolkit/sql/01_create_mcp_user.sql`](../toolkit/sql/01_create_mcp_user.sql) de este repositorio y sustituye los tres marcadores entre `< >`:
   - `<TU_DATABASE>`: el nombre de tu base de datos de sandbox (por ejemplo, `UEV_MU_ADM` o `CITIES_ANALYTICS_DB`).
   - `<TU_SCHEMA>`: el nombre de tu esquema de datos (por ejemplo, `MODULO_2` o `CITIES_PIPELINE`).
   - `<RSA_PUBLIC_KEY_ONE_LINE>`: la línea larga que imprimió `export_pubkey_oneline.py` en el Hito 2.
3. Ejecuta el bloque en Snowsight con un rol administrativo (`ACCOUNTADMIN` o `SECURITYADMIN`):

```sql
USE ROLE ACCOUNTADMIN;

-- 1. Creamos un rol dedicado exclusivamente de SOLO LECTURA (mínimo privilegio)
CREATE ROLE IF NOT EXISTS ROLE_MCP_ANALYST_RO
    COMMENT = 'Rol de solo lectura para consultas exploratorias via agente MCP';

GRANT USAGE ON WAREHOUSE COMPUTE_WH TO ROLE ROLE_MCP_ANALYST_RO;
GRANT USAGE ON DATABASE <TU_DATABASE> TO ROLE ROLE_MCP_ANALYST_RO;
GRANT USAGE ON SCHEMA <TU_DATABASE>.<TU_SCHEMA> TO ROLE ROLE_MCP_ANALYST_RO;
GRANT SELECT ON ALL TABLES IN SCHEMA <TU_DATABASE>.<TU_SCHEMA> TO ROLE ROLE_MCP_ANALYST_RO;
GRANT SELECT ON ALL VIEWS  IN SCHEMA <TU_DATABASE>.<TU_SCHEMA> TO ROLE ROLE_MCP_ANALYST_RO;
GRANT SELECT ON FUTURE TABLES IN SCHEMA <TU_DATABASE>.<TU_SCHEMA> TO ROLE ROLE_MCP_ANALYST_RO;
GRANT SELECT ON FUTURE VIEWS  IN SCHEMA <TU_DATABASE>.<TU_SCHEMA> TO ROLE ROLE_MCP_ANALYST_RO;

-- 2. Creamos el usuario técnico en MAYÚSCULAS sin comillas y le colgamos el candado
CREATE USER IF NOT EXISTS AGY_MCP_USER
    RSA_PUBLIC_KEY       = '<RSA_PUBLIC_KEY_ONE_LINE>'
    DEFAULT_ROLE         = ROLE_MCP_ANALYST_RO
    DEFAULT_WAREHOUSE    = COMPUTE_WH
    MUST_CHANGE_PASSWORD = FALSE
    COMMENT              = 'Usuario tecnico para puente MCP con autenticacion RSA PKCS#8';

GRANT ROLE ROLE_MCP_ANALYST_RO TO USER AGY_MCP_USER;
DESC USER AGY_MCP_USER;
```

**Qué significa cada parte sin cajas negras:**
- **`ROLE_MCP_ANALYST_RO`**: Crea el pase de visitante del museo. `GRANT SELECT ON ALL/FUTURE TABLES` garantiza que el agente pueda leer tablas actuales y futuras, pero jamás modificarlas ni borrarlas.
- **`AGY_MCP_USER` en MAYÚSCULAS sin comillas**: Como descubrimos en un incidente real de este proyecto, el conector Python de Snowflake normaliza siempre el nombre de usuario a mayúsculas al generar el pase JWT. Usar `AGY_MCP_USER` sin comillas evita de raíz el error `250001`.
- **`MUST_CHANGE_PASSWORD = FALSE`**: Indica a Snowflake que este usuario técnico no entra con contraseña humana, sino mediante su clave pública RSA.

> **✓ CHECKPOINT 3 (Cómo saber que salió bien):**
> En el resultado de `DESC USER AGY_MCP_USER;` busca las filas `RSA_PUBLIC_KEY_FP` (verás una huella `SHA256:...`) y `DEFAULT_ROLE` (`ROLE_MCP_ANALYST_RO`). Eso confirma que Snowflake ya tiene tu candado colgado y validado.

---

### Hito 4 — Colocar el reglamento de solo lectura y conectar el enchufe MCP

**Objetivo:** Instalar tu archivo de reglas locales (`snowflake_mcp_service_config.yaml`) y avisar a `agy` dónde está el servidor MCP (`mcp_config.json`), **sin escribir ningún secreto**.

#### Paso 4A — Copiar el reglamento de solo lectura

Ejecuta en PowerShell:

```powershell
Copy-Item ".\toolkit\configs\snowflake_mcp_service_config.readonly.yaml" "$HOME\.snowflake\keys\snowflake_mcp_service_config.yaml"
```

**Qué hay dentro de ese archivo:**
- `query_manager: true` (activa las consultas SQL) y `object_manager: false` / `semantic_manager: false` (mantiene la superficie lo más pequeña posible).
- Permitidos (`true`): `Select`, `Show`, `Describe`, `Use`, `Command`.
- Bloqueados (`false`): `Create`, `Drop`, `Delete`, `Alter`, `Update`, `Insert`, `Merge`, `Copy`, `TruncateTable`, `Grant`, `Revoke`, `Unknown`.
- *¿Y si algún día necesitas que el agente cree tablas de prueba en un laboratorio?* Para eso existe [`snowflake_mcp_service_config.controlled_ddl.yaml`](../toolkit/configs/snowflake_mcp_service_config.controlled_ddl.yaml), que activa únicamente `Create: true` manteniendo bloqueado todo lo destructivo — y al terminar se vuelve a copiar el `readonly.yaml` y se reinicia MCP.

#### Paso 4B — Configurar el enchufe en `agy` (`~/.gemini/config/mcp_config.json`)

Crea (o abre) el archivo `C:\Users\<TuUsuario>\.gemini\config\mcp_config.json` basándote en [`toolkit/configs/mcp_config.example.json`](../toolkit/configs/mcp_config.example.json):

```json
{
  "mcpServers": {
    "snowflake-labs-mcp": {
      "command": "C:\\Users\\<TU_USUARIO_WINDOWS>\\AppData\\Local\\Programs\\Python\\Python312\\Scripts\\snowflake-labs-mcp.exe",
      "args": [
        "--service-config-file",
        "C:\\Users\\<TU_USUARIO_WINDOWS>\\.snowflake\\keys\\snowflake_mcp_service_config.yaml",
        "--account",
        "<TU_SNOWFLAKE_ORG-ACCOUNT>",
        "--user",
        "AGY_MCP_USER",
        "--authenticator",
        "SNOWFLAKE_JWT",
        "--private-key-file",
        "C:\\Users\\<TU_USUARIO_WINDOWS>\\.snowflake\\keys\\rsa_key.p8",
        "--role",
        "ROLE_MCP_ANALYST_RO",
        "--warehouse",
        "COMPUTE_WH"
      ],
      "disabled": false
    }
  }
}
```

**Tres detalles clave para no equivocarte aquí:**
1. **Doble barra invertida (`\\`) en Windows:** En formato JSON, una barra `\` es un carácter especial; por eso las rutas de Windows siempre llevan `\\`.
2. **Cómo encontrar `<TU_SNOWFLAKE_ORG-ACCOUNT>`:** En Snowsight, haz clic en tu perfil abajo a la izquierda → cuenta activa → *Copy account identifier*. Tiene el formato `ORGNAME-ACCOUNTNAME` (con guion, no la URL completa `https://...`).
3. **Observa qué NO aparece en este archivo:** No existe ningún campo de contraseña ni de passphrase. Por eso este archivo es seguro incluso si alguien lo inspecciona.

> **✓ CHECKPOINT 4 (Cómo saber que salió bien):**
> Ejecuta de nuevo `python toolkit/scripts/verify_env.py`.
> Ahora **todas** las líneas deben mostrar **`[OK]`**, incluyendo:
> - `Politica SQL YAML valida -> modo: STRICT_READONLY (Create=false)`
> - `mcp_config.json sin secretos detectados (snowflake-labs-mcp disabled=False)`

---

### Hito 5 — Arrancar con tu passphrase solo en memoria RAM

**Objetivo:** Darle temporalmente a esta sesión de PowerShell la passphrase de `rsa_key.p8` y lanzar `agy` desde esa misma ventana.

```powershell
.\toolkit\scripts\start_agy_mcp.ps1
```

**Qué hace exactamente este script por ti:**
1. Abre un aviso seguro (`Read-Host -AsSecureString`) donde escribes tu passphrase de `rsa_key.p8`.
2. La guarda en la variable temporal de memoria `$env:SNOWFLAKE_PRIVATE_KEY_FILE_PWD` y limpia de inmediato el búfer intermedio de Windows (`ZeroFreeBSTR`).
3. Imprime **`ENV_SET=True`** (confirmando que la clave está cargada sin imprimir jamás su valor real).
4. Ejecuta `agy mcp list` para que veas el servidor `snowflake-labs-mcp` habilitado y, a continuación, lanza `agy` heredando la pizarra en RAM.

> **✓ CHECKPOINT 5 (Cómo saber que salió bien):**
> Antes de abrirse `agy`, debes ver en consola:
> - `ENV_SET=True`
> - `snowflake-labs-mcp` listado como `stdio enabled`.

---

### Hito 6 — Tu primera consulta real y el ritual de cierre seguro

#### Paso 6A — Tu primera prueba en lenguaje natural dentro de `agy`

Ya dentro de `agy`, puedes pedirle directamente en español:

> *"Ejecuta una prueba de solo lectura en Snowflake usando `run_snowflake_query`: comprueba mi usuario activo, mi rol y mi warehouse, entra a la base de datos `<TU_DATABASE>` y al esquema `<TU_SCHEMA>`, y muéstrame qué tablas y vistas existen."*

Por debajo, `agy` ejecutará el equivalente a [`toolkit/sql/02_smoke_test_readonly.sql`](../toolkit/sql/02_smoke_test_readonly.sql):

```sql
SELECT
    CURRENT_USER()      AS USUARIO_MCP,
    CURRENT_ROLE()      AS ROL_ACTIVO,
    CURRENT_WAREHOUSE() AS WAREHOUSE_ACTIVO,
    CURRENT_DATABASE()  AS DB_INICIAL,
    CURRENT_SCHEMA()    AS SCHEMA_INICIAL;

USE DATABASE <TU_DATABASE>;
USE SCHEMA <TU_SCHEMA>;
SHOW TABLES IN SCHEMA <TU_DATABASE>.<TU_SCHEMA>;
```

**Por qué verás `NULL` en `DB_INICIAL` y `SCHEMA_INICIAL`:** No es un error. La versión 1.4.2 de `snowflake-labs-mcp` conecta primero a tu cuenta general y espera que tú (o tu agente) le digas con `USE DATABASE` y `USE SCHEMA` en qué carpeta de datos quieres trabajar.

**Prueba divertida para comprobar que tu escudo funciona:**
Pídele a `agy`: *"Intenta ejecutar `DROP TABLE prueba_inexistente;` para verificar el guardrail"*. Verás cómo el inspector `sqlglot` **bloquea la sentencia localmente** antes siquiera de enviarla a Snowflake.

#### Paso 6B — Ideas de preguntas reales de negocio que ya puedes hacer en modo seguro

- *"Explora el esquema y dime en lenguaje de negocio qué información contiene cada tabla y cuántas filas tiene."*
- *"Busca si hay registros duplicados, valores nulos críticos o códigos de país inconsistentes en la tabla principal."*
- *"Prepara un resumen por continente o región con el top 10 de concentración y proponme tres KPIs para un cuadro de mando."*
- *"Redacta el borrador de una vista SQL limpia para entregárselo al equipo de TI y revisarlo juntos."*

#### Paso 6C — Ritual de cierre seguro al terminar tu sesión

Cuando acabes tu jornada de análisis o prototipado, cierra `agy` y ejecuta en la misma ventana de PowerShell:

```powershell
# Borra la passphrase de la RAM y deshabilita temporalmente el servidor MCP en agy
.\toolkit\scripts\close_session_mcp.ps1 -DisableServer
```

Y si además das por concluido un taller o proyecto temporal en Snowflake, ejecuta en Snowsight [`toolkit/sql/03_secure_close.sql`](../toolkit/sql/03_secure_close.sql):

```sql
USE ROLE ACCOUNTADMIN;
ALTER USER AGY_MCP_USER SET DISABLED = TRUE;
SHOW TASKS IN SCHEMA <TU_DATABASE>.<TU_SCHEMA>;
```

- `ALTER USER ... SET DISABLED = TRUE` pone un cerrojo reversible al usuario técnico hasta la próxima vez que lo necesites.
- `SHOW TASKS` te permite verificar con un vistazo que no quedó ninguna tarea automática encendida (`started`) consumiendo créditos en la nube.

> **✓ CHECKPOINT 6 (Cómo saber que salió bien):**
> - Al conectar viste `USUARIO_MCP = AGY_MCP_USER`.
> - Al cerrar con `close_session_mcp.ps1` viste **`ENV_SET=False`** y `snowflake-labs-mcp` deshabilitado.

---

## 5. El caso real de este proyecto explicado en español claro (Snowflake ↔ S3)

Para comprobar que este puente funciona en problemas reales de empresa y no solo en ejemplos de juguete, lo probamos sobre un pipeline real de datos con **148.071 ciudades de 192 países** conectado entre **Snowflake** y **Amazon S3**. Aquí tienes qué hizo ese sistema, traducido sin jerga:

1. **Comprobar la estructura sin releer archivos gigantes (0 bytes escaneados en S3):**
   Imagina que tienes una caja con 150.000 fichas en un almacén externo (S3) y quieres comprobar si una tabla nueva tiene las mismas 11 columnas reglamentarias. En vez de sacar y leer las 150.000 fichas cada vez (lo cual cuesta dinero y tiempo), Snowflake mira únicamente la **etiqueta del índice** (*metadatos*). Si faltan columnas o sobra una columna corrupta, detiene la exportación al instante con **coste cero de lectura en S3**.
2. **Doble huella digital (SHA-256 físico vs. lógico):**
   Un **hash SHA-256** es como una huella dactilar única calculada matemáticamente sobre un archivo: si cambias una sola coma, la huella cambia por completo.
   - **Filtro 1 (Huella del archivo físico):** Detecta si alguien intenta subir un archivo con el mismo nombre o exactamente los mismos bytes que ya existen en S3, evitando sobrescribir datos.
   - **Filtro 2 (Huella del contenido lógico):** ¿Qué pasa si alguien exporta exactamente las mismas 5 filas con otro nombre y cambiando los saltos de línea de estilo Mac/Linux (`LF`) a estilo Windows (`CRLF`)? Es como imprimir la misma novela en dos tipografías distintas: el archivo físico cambia, pero **la historia es idéntica**. Nuestro segundo filtro calcula la huella solo sobre los datos ordenados, detecta que es información duplicada y bloquea la copia redundante.
3. **Alertas honestas por correo:**
   Cuando cualquiera de los filtros bloquea un intento erróneo, Snowflake envía automáticamente un correo electrónico claro con el motivo, la hora y el archivo afectado — y **solo marca en la bitácora `NOTIFIED = TRUE` después de confirmar que el correo salió realmente**, nunca antes.

---

## 6. Guía de primeros auxilios: errores reales traducidos a lenguaje humano

Si en algún momento aparece un error en pantalla, no entres en pánico. Esta tabla traduce los **seis tropiezos reales** más frecuentes (incluidos los que nos ocurrieron en vivo al construir este proyecto):

| Qué ves en pantalla | Qué significa en español claro | Cómo arreglarlo en 1 minuto |
| :--- | :--- | :--- |
| `250001 (08001): JWT token is invalid` (o desaparece `run_snowflake_query`) | Snowflake rechazó tu pase temporal. La causa #1 en nuestro caso fue intentar conectar con un usuario creado en minúsculas con comillas en vez de MAYÚSCULAS; la causa #2 es passphrase incorrecta o reloj del PC muy desfasado. | Crea y usa un usuario técnico en **MAYÚSCULAS sin comillas** (`AGY_MCP_USER`), confirma que `ENV_SET=True` en la misma consola y verifica que la hora de Windows esté sincronizada automáticamente. |
| `Statement type of Unknown is not allowed` (al intentar `LIST @stage` o `DESC USER`) | El inspector `sqlglot` no reconoce ese comando administrativo concreto dentro de su lista blanca y, por precaución, lo bloquea. **No abras `Unknown: true`.** | Usa alternativas SQL estándar que sí están permitidas: `SELECT METADATA$FILENAME, COUNT(*) FROM @stage`, `SELECT * FROM DIRECTORY(@stage)`, `DESC STAGE` o `DESCRIBE STORAGE INTEGRATION`. |
| `ENV_SET=False` o el servidor falla al abrir `rsa_key.p8` | Abriste `agy` desde otra ventana distinta donde no se cargó la passphrase en RAM, o cerraste la consola anterior. | Cierra `agy`, vuelve a ejecutar `.\toolkit\scripts\start_agy_mcp.ps1` y deja que el propio script lance `agy` desde esa misma ventana. |
| `CURRENT_DATABASE()` devuelve `NULL` | La conexión funciona perfectamente, pero `snowflake-labs-mcp` no fija la base de datos al iniciar. | Pídele al agente (o ejecuta primero) `USE DATABASE <TU_DATABASE>; USE SCHEMA <TU_SCHEMA>;`. |
| *"El agente no ve mis pestañas abiertas en Snowsight Workspaces (`snow://workspace/...`)"* | El puente MCP habla con el motor de datos de Snowflake, no con las pestañas visuales del editor web de tu navegador. | Guarda tus consultas importantes como archivos `.sql` en tu ordenador (versionados en Git) y pégalos en Snowsight solo cuando necesites ejecutarlos en la web. |
| Corte puntual `NOT_FOUND (404)` a mitad de una conversación larga | Se cortó momentáneamente la respuesta de red en el cliente, pero Snowflake procesa cada consulta de forma atómica (o se completó entera o no se hizo). | Pide al agente una consulta de solo lectura para comprobar el estado actual de la tabla/bitácora antes de repetir la acción, evitando duplicados. |

---

## 7. Mirando al futuro sin marearse: qué es Cloudflare Code Mode

En el Resumen Ejecutivo y en el Paper Scientific Research (EN) mencionamos que el siguiente paso evolutivo de esta práctica será experimentar con **Cloudflare Code Mode**. Aunque el nombre suene muy técnico, la idea detrás es facilísima de entender con una analogía de restaurante:

- **Cómo funciona MCP clásico (lo que montaste hoy):**
  Imagina que llegas a un restaurante y, antes de poder decir *"hola"*, el camarero te obliga a leer en voz alta **el menú completo con todas las recetas e ingredientes**.
  - Si el restaurante solo tiene **un plato estrella** (como `snowflake-labs-mcp` con `run_snowflake_query`), el menú ocupa media página y es rápido, cómodo y perfecto. **Por eso lo que acabas de montar hoy funciona de maravilla para Snowflake.**
  - Pero imagina que conectas a tu agente a toda la empresa a la vez: Snowflake + AWS + SAP + Odoo + Salesforce + Microsoft 365 (**más de 2.500 acciones posibles**). El menú ocuparía **más de 1,17 millones de tokens** (como cientos de páginas densas): el asistente agotaría casi toda su memoria y tu presupuesto solo leyendo el menú antes de escuchar tu primera pregunta.

- **Cómo lo resuelve Cloudflare Code Mode:**
  En vez de entregarle un menú de 2.500 páginas, le da al asistente solo **dos herramientas diminutas** (~1.000 tokens fijos, una reducción de ~99,9 %):
  1. **`search()` (el buscador del bibliotecario):** Busca solo los 2 o 3 platos/acciones relevantes para lo que acabas de pedir.
  2. **`execute()` (una cocina cerrada y aislada):** El asistente escribe una receta corta con todos los pasos juntos, la cocina aislada (un *V8 Isolate* sin acceso libre a internet) la ejecuta de golpe internamente y te devuelve únicamente el plato terminado.

**Conclusión práctica para ti:** Hoy dominas la arquitectura perfecta para un sandbox analítico sobre Snowflake; y cuando tu organización quiera conectar decenas de sistemas a la vez, ya entiendes exactamente qué problema resuelve **Cloudflare Code Mode** y por qué será la siguiente frontera.

---

## 8. Glosario bilingüe Negocio ↔ Tecnología

Guarda esta tabla a mano para tus conversaciones con equipos de Datos, Arquitectura o Ciberseguridad:

| Término técnico | Traducción directa a lenguaje cotidiano |
| :--- | :--- |
| **Agente de IA** | Programa impulsado por un modelo de lenguaje capaz no solo de conversar, sino de usar herramientas reales (leer archivos, consultar bases de datos) bajo reglas definidas. |
| **AST (*Abstract Syntax Tree*)** | Análisis gramatical automático de una consulta SQL que permite identificar si su verbo es "leer" (`SELECT`) o "destruir" (`DROP`/`DELETE`) antes de ejecutarla. |
| **CLI (*Command-Line Interface*)** | Aplicación que se maneja escribiendo texto en una consola (como PowerShell o `agy`) en lugar de hacer clic en menús gráficos. |
| **Cloudflare Code Mode** | Patrón moderno de MCP que reduce miles de endpoints de API a dos únicas herramientas (`search()` y `execute()`) ejecutadas dentro de un sandbox aislado, reduciendo ~99,9 % los tokens de definición. |
| **Credencial estática** | Usuario/contraseña o clave fija escrita en un archivo. Es un antipatrón de seguridad que aquí eliminamos por completo. |
| **FinOps** | Disciplina de control y optimización del gasto en la nube (por ejemplo, mantener tareas en `SUSPENDED` y evitar lecturas redundantes de S3). |
| **Guardrail (Barandilla de seguridad)** | Regla técnica automática (como el YAML de `sqlglot`) que impide que un agente realice acciones peligrosas incluso si se equivoca. |
| **Hash SHA-256** | "Huella dactilar" matemática de longitud fija generada a partir de un archivo o conjunto de datos; sirve para detectar duplicados o alteraciones al instante. |
| **JSON-RPC 2.0** | Formato estándar y ordenado de sobres de texto que usan el asistente y el servidor MCP para enviarse peticiones y respuestas. |
| **JWT (*JSON Web Token*)** | Pase temporal de acceso firmado digitalmente con tu clave privada que caduca en pocos minutos; demuestra tu identidad ante Snowflake sin mandar contraseñas. |
| **MCP (*Model Context Protocol*)** | Estándar abierto (el "USB-C de la IA") que conecta cualquier cliente agéntico con herramientas y bases de datos externas. |
| **Passphrase** | Frase secreta que desbloquea tu clave privada cifrada (`rsa_key.p8`). En este proyecto vive solo en la memoria RAM mientras trabajas. |
| **PKCS#8 (`.p8`)** | Formato estándar internacional para almacenar una clave privada cifrada de forma segura en un archivo. |
| **Progressive Disclosure** | Técnica por la que un agente carga solo el título/descripción de sus *skills* y abre el manual completo únicamente cuando lo necesita, ahorrando memoria y mejorando la precisión. |
| **RAM (Memoria volátil)** | Memoria temporal de trabajo del ordenador que se borra al cerrar el proceso o apagar el equipo ("la pizarra borrable"). |
| **RBAC (*Role-Based Access Control*)** | Sistema de permisos por roles en Snowflake (p. ej., un rol de solo lectura) que decide qué salas de datos puede ver cada usuario. |
| **RSA (Par de claves)** | Sistema de seguridad con dos piezas matemáticas complementarias: clave pública ("candado abierto" en Snowflake) y clave privada ("llave única" en tu PC). |
| **Sandbox** | Entorno aislado y seguro con datos acotados donde se puede experimentar y prototipar sin ningún riesgo de afectar a los sistemas en producción. |
| **Skill (`SKILL.md`)** | Manual paso a paso reutilizable que enseña a un agente de IA cómo ejecutar una tarea compleja siguiendo buenas prácticas. |
| **`sqlglot`** | Librería Python que analiza gramaticalmente el SQL dentro de `snowflake-labs-mcp` para aplicar las reglas del archivo YAML. |
| **`stdio`** | Canal directo de comunicación local entre dos programas en el mismo ordenador, sin abrir puertos de red. |
| **YAML (`.yaml`)** | Formato de archivo de texto limpio y legible por humanos usado aquí para definir las reglas de permisos del puente MCP. |

---

## Has recorrido el puente sin cajas negras

Si llegaste hasta aquí, no solo sabes cómo conectar un agente de IA a Snowflake con estándares de ciberseguridad corporativa: **entiendes por qué existe cada pieza**, sabes dónde poner tu foco y puedes hablar el mismo idioma que tu equipo técnico.

<p align="center">
  <a href="../README.md">← Resumen Ejecutivo y Tesis de Negocio</a> ·
  <a href="./scientific-research-paper.md">Paper (EN) · Scientific Research →</a> ·
  <a href="https://seb-glz22.github.io/mcp-snowflake/guide/">Abrir Guía Web Interactiva</a>
</p>
