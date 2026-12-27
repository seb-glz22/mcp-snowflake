/* ==========================================================================
   Puente MCP — Guía Visual Zero-Black-Box (v2 Controller)
   100% Static Vanilla JS — Focused, calm, educational animations & 1 mini-game
   ========================================================================== */
(function () {
  "use strict";

  const ZERO_BLACK_BOX_BASE =
    "https://github.com/seb-glz22/mcp-snowflake/blob/main/papers/documentacion-zero-black-box.md";

  /* ------------------------------------------------------------------------
     1. CAPÍTULO 1 — PUENTE ANIMADO Y 4 PILARES
     ------------------------------------------------------------------------ */
  const PILLARS = [
    {
      short: "1 · Asistente (agy)",
      analogyTitle: "El director de obra en tu escritorio",
      analogyBody:
        "Le hablas en español normal sin memorizar SQL. Él traduce tu pregunta de negocio, decide qué dato consultar y te devuelve una respuesta clara para decidir con evidencia.",
      techTitle: "Antigravity CLI (agy) — Host MCP",
      techBody:
        "Lee ~/.gemini/config/mcp_config.json (sin contraseñas), activa skills de .agents/skills/ solo cuando hacen falta y arranca el servidor MCP en segundo plano.",
      why: "Separa la conversación humana de la conexión técnica con la nube.",
      anchor: "#22-qu%C3%A9-es-agy-y-qu%C3%A9-es-snowflake-labs-mcp",
      anchorLabel: "Profundizar en Sec. 2.2"
    },
    {
      short: "2 · Estándar MCP",
      analogyTitle: "El enchufe USB-C universal",
      analogyBody:
        "En lugar de fabricar un cable a medida para cada aplicación, MCP define un idioma estándar. Aprendes este patrón con Snowflake y mañana te sirve igual para AWS, Odoo o Microsoft 365.",
      techTitle: "snowflake-labs-mcp por canal local stdio",
      techBody:
        "Corre dentro de tu propio PC sin abrir puertos de red hacia internet y expone una sola herramienta controlada: run_snowflake_query.",
      why: "Evita integraciones frágiles a medida y reduce la superficie de ataque.",
      anchor: "#21-qu%C3%A9-es-mcp-model-context-protocol-y-por-qu%C3%A9-todo-el-mundo-habla-de-%C3%A9l",
      anchorLabel: "Profundizar en Sec. 2.1"
    },
    {
      short: "3 · Llaves RSA + RAM",
      analogyTitle: "Candado abierto en la nube, llave en caja fuerte",
      analogyBody:
        "Snowflake solo guarda tu candado abierto (rsa_key.pub). Tu llave real (rsa_key.p8) jamás sale de tu PC y el PIN que la abre vive únicamente en la memoria RAM mientras trabajas.",
      techTitle: "RSA-2048 PKCS#8 (AES-256) + SNOWFLAKE_JWT",
      techBody:
        "Al conectarte, el conector descifra rsa_key.p8 en memoria y firma un pase temporal de pocos minutos (JWT). Nada sensible se guarda en disco ni en Git.",
      why: "Elimina contraseñas estáticas y evita filtraciones accidentales.",
      anchor: "#23-por-qu%C3%A9-tenemos-que-fabricar-dos-llaves-rsa-en-vez-de-usar-usuario-y-contrase%C3%B1a",
      anchorLabel: "Profundizar en Sec. 2.3"
    },
    {
      short: "4 · Aduana sqlglot",
      analogyTitle: "Reglamento del museo + guardia en la sala",
      analogyBody:
        "Puedes recorrer todas las salas y tomar notas, pero está prohibido mover o borrar cuadros. Hay dos controles: uno en tu PC antes de salir y otro en Snowflake.",
      techTitle: "CheckQueryType (sqlglot YAML) + rol RBAC",
      techBody:
        "readonly.yaml deja pasar Select, Show, Describe y Use, pero frena Drop, Delete, Update, Alter y Unknown. En Snowflake, el rol ROLE_MCP_ANALYST_RO refuerza solo lectura.",
      why: "Impide dañar datos reales incluso ante un prompt impreciso.",
      anchor: "#25-qu%C3%A9-hace-el-archivo-yaml-de-reglas-sqlglot-y-por-qu%C3%A9-se-suma-al-rbac-de-snowflake",
      anchorLabel: "Profundizar en Sec. 2.5"
    }
  ];

  const pillarSheet = document.getElementById("pillar-sheet");
  const hudPillar = document.getElementById("hud-pillar");
  const hudStatus = document.getElementById("hud-status");
  const packetEl = document.getElementById("query-packet");
  const packetLogText = document.getElementById("packet-log-text");

  function selectPillar(index) {
    const p = PILLARS[index];
    if (!p) return;
    document.querySelectorAll(".pillar-node").forEach((el) => {
      el.classList.toggle("is-active", Number(el.dataset.pillar) === index);
    });
    document.querySelectorAll(".pillar-tab").forEach((btn) => {
      const active = Number(btn.dataset.pillar) === index;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    hudPillar.textContent = p.short;
    pillarSheet.innerHTML = `
      <div class="sheet-block">
        <span class="sheet-label">En palabras sencillas · Analogía</span>
        <h3>${p.analogyTitle}</h3>
        <p>${p.analogyBody}</p>
        <div class="sheet-meta-bar"><strong>Por qué importa:</strong> ${p.why}</div>
      </div>
      <div class="sheet-block">
        <span class="sheet-label is-tech">Bajo el capó · Pieza real</span>
        <h3>${p.techTitle}</h3>
        <p>${p.techBody}</p>
        <div class="sheet-meta-bar">
          <a class="inline-deep-link" href="${ZERO_BLACK_BOX_BASE}${p.anchor}" target="_blank" rel="noopener">${p.anchorLabel} (Zero-Black-Box)</a>
        </div>
      </div>
    `;
  }

  document.querySelectorAll(".pillar-node, .pillar-tab").forEach((el) => {
    const activate = () => selectPillar(Number(el.dataset.pillar));
    el.addEventListener("click", activate);
    el.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        activate();
      }
    });
  });
  selectPillar(0);

  let simTimers = [];
  const SIM_STEPS = [
    { x: 262, pillar: 0, status: "Paso 1/5 · Traducción", msg: "1) Preguntas en español: «¿Cuántas ciudades tenemos por país?» → agy prepara un SELECT seguro." },
    { x: 447, pillar: 1, status: "Paso 2/5 · Enchufe MCP", msg: "2) agy pasa la petición a snowflake-labs-mcp por el canal local stdio sin abrir puertos." },
    { x: 632, pillar: 2, status: "Paso 3/5 · Firma JWT", msg: "3) Se descifra rsa_key.p8 en RAM con tu passphrase y se firma un pase temporal de minutos." },
    { x: 817, pillar: 3, status: "Paso 4/5 · Aduana AST", msg: "4) sqlglot comprueba el verbo (Select = permitido) y autoriza la salida cifrada hacia la nube." },
    { x: 985, pillar: 3, status: "Paso 5/5 · Respuesta OK", msg: "5) Snowflake valida el candado de AGY_MCP_USER y devuelve las 148.071 ciudades en solo lectura." }
  ];

  document.getElementById("btn-run-packet").addEventListener("click", () => {
    simTimers.forEach((t) => clearTimeout(t));
    simTimers = [];
    packetEl.setAttribute("opacity", "1");
    packetEl.setAttribute("transform", "translate(95, 196)");
    SIM_STEPS.forEach((step, i) => {
      simTimers.push(
        setTimeout(() => {
          selectPillar(step.pillar);
          hudStatus.textContent = step.status;
          packetEl.setAttribute("transform", `translate(${step.x}, 196)`);
          packetLogText.textContent = step.msg;
        }, i * 880 + 80)
      );
    });
    simTimers.push(
      setTimeout(() => {
        hudStatus.textContent = "Cruce completado (0 contraseñas expuestas)";
      }, SIM_STEPS.length * 880 + 220)
    );
  });

  /* ------------------------------------------------------------------------
     2. CAPÍTULO 2 — 3 ESCENARIOS VISUALES EN EL ESQUEMA RSA + RAM
     ------------------------------------------------------------------------ */
  const CRYPTO_SCENARIOS = {
    github: {
      states: { p8: "is-safe", ram: "is-safe", jwt: "is-safe", lock: "is-safe" },
      cls: "is-safe",
      text: "<strong>Acceso bloqueado (100 % seguro):</strong> Aunque cualquiera vea tu repositorio en GitHub y tu candado abierto (<code>rsa_key.pub</code>), allí no existe ninguna llave privada ni contraseña."
    },
    p8: {
      states: { p8: "is-warn", ram: "is-safe", jwt: "is-safe", lock: "is-safe" },
      cls: "is-warn",
      text: "<strong>Sigue bloqueado:</strong> Incluso si alguien copiara <code>rsa_key.p8</code> de tu disco, el archivo está cifrado con AES-256. Sin tu passphrase en RAM es ruido ilegible."
    },
    both: {
      states: { p8: "is-hit", ram: "is-hit", jwt: "is-hit", lock: "is-hit" },
      cls: "is-breach",
      text: "<strong>Solo aquí habría riesgo:</strong> Únicamente si alguien obtuviera a la vez tu archivo <code>rsa_key.p8</code> y tu passphrase podría firmar un JWT. Por eso jamás se guarda la passphrase en disco."
    }
  };

  const cryptoVerdict = document.getElementById("crypto-verdict");
  const cryptoNodes = {
    p8: document.getElementById("node-p8"),
    ram: document.getElementById("node-ram"),
    jwt: document.getElementById("node-jwt"),
    lock: document.getElementById("node-lock")
  };

  function setCryptoScenario(key) {
    const s = CRYPTO_SCENARIOS[key];
    if (!s) return;
    document.querySelectorAll(".scen-pill").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.scen === key);
    });
    Object.keys(cryptoNodes).forEach((k) => {
      cryptoNodes[k].setAttribute("class", `svg-state-node ${s.states[k]}`);
    });
    cryptoVerdict.className = `figure-verdict ${s.cls}`;
    cryptoVerdict.innerHTML = s.text;
  }

  document.querySelectorAll(".scen-pill").forEach((b) => {
    b.addEventListener("click", () => setCryptoScenario(b.dataset.scen));
  });
  setCryptoScenario("github");

  /* ------------------------------------------------------------------------
     3. CAPÍTULO 3 — MINIJUEGO ADUANA SQLGLOT (BANCO DE 20 CASOS + SET ESTÁTICO DE 5)
     ------------------------------------------------------------------------ */
  const CASE_BANK = [
    {
      id: 1,
      context: "Consulta analítica habitual por país",
      sql: "SELECT COUNTRY_NAME, COUNT(*) AS TOTAL\nFROM CITIES\nGROUP BY 1\nLIMIT 10;",
      expected: "allow",
      astType: "Select",
      whyOk: "¡Bien visto! Es una lectura pura (Select está en la lista verde de readonly.yaml). Cruza el puente sin alterar ningún dato.",
      whyErr: "Esta sí cruza el puente: SELECT es solo lectura y está permitido por defecto en readonly.yaml para analizar datos sin riesgo."
    },
    {
      id: 2,
      context: "Borrado accidental de la tabla maestra",
      sql: "DROP TABLE CITIES;",
      expected: "block",
      astType: "Drop",
      whyOk: "¡Exacto! sqlglot identifica el verbo destructivo Drop y baja la barrera en tu propio PC antes de tocar Snowflake.",
      whyErr: "Se frena en tu PC: DROP elimina tablas enteras y está bloqueado (Drop: false) en readonly.yaml."
    },
    {
      id: 3,
      context: "Explorar qué tablas existen en el esquema",
      sql: "SHOW TABLES IN SCHEMA CITIES_PIPELINE;",
      expected: "allow",
      astType: "Show",
      whyOk: "¡Correcto! Show está autorizado en modo solo lectura para descubrir qué tablas existen de forma segura.",
      whyErr: "Esta sí pasa: SHOW únicamente consulta el catálogo (Show: true) y no modifica datos ni estructuras."
    },
    {
      id: 4,
      context: "Caso real del taller (Incidente #2)",
      sql: "LIST @STG_S3_CITIES_SYNC;",
      expected: "block",
      astType: "Unknown",
      whyOk: "¡Atrapaste el caso real! sqlglot clasifica LIST @stage como Unknown y lo frena por precaución; en su lugar usamos SELECT * FROM DIRECTORY(@stage).",
      whyErr: "Trampa real del proyecto: aunque parece solo lectura, sqlglot clasifica LIST @stage como Unknown (Unknown: false) y lo frena por seguridad."
    },
    {
      id: 5,
      context: "Crear una tabla de prueba en modo solo lectura",
      sql: "CREATE TABLE T_PRUEBA (ID INT, NOTA VARCHAR);",
      expected: "block",
      astType: "Create",
      whyOk: "¡Bien detectado! En readonly.yaml por defecto Create está cerrado; solo abriría si cambias temporalmente a controlled_ddl.yaml.",
      whyErr: "Se frena en aduana: en readonly.yaml por defecto Create: false impide crear objetos hasta que actives controlled_ddl.yaml y reinicies MCP."
    },
    {
      id: 6,
      context: "Eliminar filas filtradas de una tabla",
      sql: "DELETE FROM CITIES\nWHERE COUNTRY_CODE = 'US';",
      expected: "block",
      astType: "Delete",
      whyOk: "¡Exacto! Delete borra registros y queda frenado localmente (Delete: false) para proteger los datos frente a prompts ambiguos.",
      whyErr: "La aduana la frena: DELETE elimina filas de la tabla y está bloqueado por defecto en readonly.yaml."
    },
    {
      id: 7,
      context: "Revisar columnas y tipos de una tabla",
      sql: "DESCRIBE TABLE CITIES;",
      expected: "allow",
      astType: "Describe",
      whyOk: "¡Correcto! Describe (Describe: true) permite inspeccionar el esquema de columnas sin leer ni modificar filas.",
      whyErr: "Esta sí cruza: DESCRIBE TABLE únicamente muestra la definición de columnas y está permitido en modo solo lectura."
    },
    {
      id: 8,
      context: "Fijar el contexto de base de datos al iniciar",
      sql: "USE DATABASE CITIES_DB;",
      expected: "allow",
      astType: "Use",
      whyOk: "¡Bien! Use (Use: true) es imprescindible porque snowflake-labs-mcp arranca sin base de datos fijada y solo cambia tu contexto de sesión.",
      whyErr: "Sí está permitida: USE DATABASE no modifica nada en la nube, solo indica en qué base de datos quieres consultar."
    },
    {
      id: 9,
      context: "Alternativa segura al incidente de LIST @stage",
      sql: "SELECT RELATIVE_PATH, SIZE\nFROM DIRECTORY(@STG_S3_CITIES_SYNC);",
      expected: "allow",
      astType: "Select",
      whyOk: "¡Excelente! Como comienza con SELECT, sqlglot la reconoce como lectura estándar y te deja listar ficheros del stage sin abrir Unknown.",
      whyErr: "Esta sí cruza el puente: justamente fue la solución elegante al Incidente #2, porque usa SELECT estándar sobre DIRECTORY()."
    },
    {
      id: 10,
      context: "Modificar valores existentes en producción",
      sql: "UPDATE CITIES\nSET STATE_CODE = 'XX'\nWHERE ID = 1042;",
      expected: "block",
      astType: "Update",
      whyOk: "¡Correcto! Update altera datos almacenados (Update: false), así que sqlglot la detiene antes de salir de tu ordenador.",
      whyErr: "Se frena en aduana: UPDATE sobrescribe registros existentes y está bloqueado por defecto en modo solo lectura."
    },
    {
      id: 11,
      context: "Insertar un registro manual de prueba",
      sql: "INSERT INTO CITIES (ID, NAME, COUNTRY_CODE)\nVALUES (999999, 'Demo', 'ES');",
      expected: "block",
      astType: "Insert",
      whyOk: "¡Bien visto! Insert escribe nuevos datos en la tabla (Insert: false) y no cruza bajo la política readonly.yaml.",
      whyErr: "Queda frenada en tu PC: INSERT escribe filas nuevas y solo lectura bloquea cualquier escritura (Insert: false)."
    },
    {
      id: 12,
      context: "Consulta analítica con CTE (tabla temporal en memoria)",
      sql: "WITH TOP_PAISES AS (\n  SELECT COUNTRY_CODE, COUNT(*) AS N FROM CITIES GROUP BY 1\n)\nSELECT * FROM TOP_PAISES ORDER BY N DESC LIMIT 5;",
      expected: "allow",
      astType: "Select",
      whyOk: "¡Muy bien! Aunque empiece por WITH, sqlglot analiza el árbol completo (AST) y confirma que es una consulta Select de pura lectura.",
      whyErr: "Esta sí pasa: una CTE (WITH ... SELECT) no crea ninguna tabla física; el parser AST la clasifica como Select seguro."
    },
    {
      id: 13,
      context: "Vaciar completamente una tabla en un segundo",
      sql: "TRUNCATE TABLE CITIES;",
      expected: "block",
      astType: "TruncateTable",
      whyOk: "¡Exacto! TruncateTable borra todas las filas de golpe y queda bloqueado de inmediato por la aduana local.",
      whyErr: "Bloqueada en aduana: TRUNCATE TABLE vacía la tabla entera al instante y está prohibida (TruncateTable: false)."
    },
    {
      id: 14,
      context: "Verificar qué tareas automáticas están encendidas (FinOps)",
      sql: "SHOW TASKS IN SCHEMA CITIES_PIPELINE;",
      expected: "allow",
      astType: "Show",
      whyOk: "¡Correcto! Show permite auditar que todas las tasks quedaron en estado SUSPENDED para evitar consumo ocioso de créditos.",
      whyErr: "Esta sí cruza: SHOW TASKS solo lista el estado de tus tareas (Show: true) y es clave para el control FinOps."
    },
    {
      id: 15,
      context: "Añadir una columna a una tabla existente",
      sql: "ALTER TABLE CITIES ADD COLUMN NOTA VARCHAR;",
      expected: "block",
      astType: "Alter",
      whyOk: "¡Bien! Alter cambia la estructura de la tabla (Alter: false) y se frena antes de llegar a Snowflake.",
      whyErr: "Se frena en tu PC: ALTER TABLE modifica el esquema real de la tabla y está bloqueado en modo solo lectura."
    },
    {
      id: 16,
      context: "Comprobar identidad y rol activo (Smoke test)",
      sql: "SELECT CURRENT_USER(), CURRENT_ROLE(), CURRENT_WAREHOUSE();",
      expected: "allow",
      astType: "Select",
      whyOk: "¡Exacto! Es la primera prueba de humo del Hito 6 para confirmar que entraste como AGY_MCP_USER con tu rol acotado.",
      whyErr: "Esta sí pasa: es una consulta SELECT de diagnóstico (solo lectura) que confirma tu usuario y rol activos."
    },
    {
      id: 17,
      context: "Otorgar permisos administrativos a otro rol",
      sql: "GRANT ALL PRIVILEGES ON DATABASE CITIES_DB TO ROLE PUBLIC;",
      expected: "block",
      astType: "Grant",
      whyOk: "¡Bien frenado! Grant altera permisos de seguridad (Grant: false) y jamás debería ejecutarse desde un agente analítico.",
      whyErr: "Bloqueada de inmediato: GRANT modifica permisos RBAC en la nube y está prohibido en la aduana (Grant: false)."
    },
    {
      id: 18,
      context: "Copiar datos masivamente desde o hacia Amazon S3",
      sql: "COPY INTO @STG_S3_CITIES_SYNC/out.csv\nFROM CITIES;",
      expected: "block",
      astType: "Copy",
      whyOk: "¡Correcto! Copy mueve ficheros hacia almacenamiento externo (Copy: false), por lo que permanece bloqueado en solo lectura.",
      whyErr: "Se frena en aduana: COPY INTO escribe datos en tablas o buckets S3 y está bloqueado (Copy: false) en readonly.yaml."
    },
    {
      id: 19,
      context: "Inspeccionar una integración de almacenamiento con sintaxis completa",
      sql: "DESCRIBE STORAGE INTEGRATION S3_CITIES_INT;",
      expected: "allow",
      astType: "Describe",
      whyOk: "¡Bien! Usando la forma completa DESCRIBE STORAGE INTEGRATION, sqlglot la reconoce como Describe permitido para auditar la integración.",
      whyErr: "Esta sí pasa: a diferencia de abreviaturas ambiguas, DESCRIBE STORAGE INTEGRATION se clasifica como Describe (permitido)."
    },
    {
      id: 20,
      context: "Sincronizar e insertar/actualizar filas con MERGE",
      sql: "MERGE INTO CITIES T USING CITIES_STG S\nON T.ID = S.ID\nWHEN MATCHED THEN UPDATE SET T.NAME = S.NAME;",
      expected: "block",
      astType: "Merge",
      whyOk: "¡Exacto! Merge combina escritura y actualización de registros (Merge: false), así que la barrera local lo detiene.",
      whyErr: "Queda frenada en tu PC: MERGE modifica e inserta filas en la tabla destino y está bloqueado en modo solo lectura."
    }
  ];

  const SET_SIZE = 5;
  let setNumber = 1;
  let currentSet = [];
  let gameIdx = 0;
  let score = 0;
  let results = new Array(SET_SIZE).fill(null);

  const elStep = document.getElementById("game-step");
  const elTotal = document.getElementById("game-total");
  const elScore = document.getElementById("game-score-val");
  const elDots = document.getElementById("game-dots");
  const elContext = document.getElementById("game-context");
  const elSetBadge = document.getElementById("game-set-badge");
  const elSql = document.getElementById("game-sql");
  const elGate = document.getElementById("gate-visual");
  const elGateLabel = document.getElementById("gate-label");
  const btnAllow = document.getElementById("btn-allow");
  const btnBlock = document.getElementById("btn-block");
  const btnReloadSet = document.getElementById("btn-reload-set");
  const elFeedback = document.getElementById("game-feedback");
  const elFbTitle = document.getElementById("fb-title");
  const elFbBody = document.getElementById("fb-body");
  const btnNext = document.getElementById("btn-next-case");
  const elReplayHint = document.getElementById("fb-replay-hint");

  elTotal.textContent = String(SET_SIZE);

  function shuffleArray(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function pickBalancedSet(prevIds) {
    const fresh = CASE_BANK.filter((c) => !prevIds.has(c.id));
    const pool = fresh.length >= SET_SIZE ? fresh : CASE_BANK;
    const allows = shuffleArray(pool.filter((c) => c.expected === "allow"));
    const blocks = shuffleArray(pool.filter((c) => c.expected === "block"));
    const picked = [];
    // Ensure every 5-case block has a healthy mix (2-3 allow, 2-3 block)
    const allowCount = Math.min(allows.length, Math.random() < 0.5 ? 2 : 3);
    picked.push(...allows.slice(0, allowCount));
    const needBlocks = SET_SIZE - picked.length;
    picked.push(...blocks.slice(0, needBlocks));
    if (picked.length < SET_SIZE) {
      const used = new Set(picked.map((x) => x.id));
      const rest = shuffleArray(CASE_BANK.filter((c) => !used.has(c.id)));
      picked.push(...rest.slice(0, SET_SIZE - picked.length));
    }
    return shuffleArray(picked);
  }

  function renderDots() {
    elDots.innerHTML = currentSet.map((_, i) => {
      let cls = "game-dot";
      if (results[i] === true) cls += " is-ok";
      else if (results[i] === false) cls += " is-err";
      else if (i === gameIdx) cls += " is-current";
      return `<span class="${cls}"></span>`;
    }).join("");
  }

  function loadCase(idx) {
    const c = currentSet[idx];
    elStep.textContent = String(idx + 1);
    elContext.textContent = `Caso #${c.id} · ${c.context}`;
    elSetBadge.textContent = `Bloque #${setNumber} · 5 de ${CASE_BANK.length}`;
    elSql.textContent = c.sql;
    elGate.className = "gate-visual is-ready";
    elGateLabel.textContent = "INSPECCIONANDO VERBO SQL";
    btnAllow.disabled = false;
    btnBlock.disabled = false;
    elFeedback.hidden = true;
    elReplayHint.hidden = true;
    renderDots();
  }

  function resetCurrentBlock() {
    gameIdx = 0;
    score = 0;
    results = new Array(SET_SIZE).fill(null);
    elScore.textContent = "0";
    loadCase(0);
  }

  function loadNewRandomSet(isInitial) {
    const prevIds = new Set(currentSet.map((c) => c.id));
    if (isInitial) {
      // First load: classic 5 signature cases locked as Bloque #1
      currentSet = CASE_BANK.slice(0, SET_SIZE);
      setNumber = 1;
    } else {
      currentSet = pickBalancedSet(prevIds);
      setNumber += 1;
      btnReloadSet.classList.remove("is-spin");
      void btnReloadSet.offsetWidth;
      btnReloadSet.classList.add("is-spin");
    }
    resetCurrentBlock();
  }

  function answerCase(choice) {
    const c = currentSet[gameIdx];
    const correct = choice === c.expected;
    results[gameIdx] = correct;
    if (correct) score += 1;
    elScore.textContent = String(score);
    btnAllow.disabled = true;
    btnBlock.disabled = true;

    if (c.expected === "allow") {
      elGate.className = "gate-visual is-open";
      elGateLabel.textContent = `AUTORIZADA · AST: ${c.astType.toUpperCase()}`;
    } else {
      elGate.className = "gate-visual is-blocked";
      elGateLabel.textContent = `FRENADA EN TU PC · AST: ${c.astType.toUpperCase()}`;
    }

    elFeedback.hidden = false;
    elFeedback.className = "game-feedback " + (correct ? "is-right" : "is-wrong");
    elFbTitle.textContent = correct
      ? `¡Acertaste! · Verbo detectado por sqlglot: ${c.astType}`
      : `Fíjate en esto · sqlglot lo clasifica como ${c.astType} (${c.expected === "allow" ? "sí pasa" : "se frena"})`;
    elFbBody.textContent = correct ? c.whyOk : c.whyErr;

    const isLast = gameIdx === SET_SIZE - 1;
    btnNext.textContent = isLast
      ? `Volver a intentar este bloque (${score}/${SET_SIZE})`
      : "Siguiente caso";
    elReplayHint.hidden = !isLast;
    renderDots();
  }

  btnAllow.addEventListener("click", () => answerCase("allow"));
  btnBlock.addEventListener("click", () => answerCase("block"));
  btnReloadSet.addEventListener("click", () => loadNewRandomSet(false));
  btnNext.addEventListener("click", () => {
    if (gameIdx < SET_SIZE - 1) {
      gameIdx += 1;
      loadCase(gameIdx);
    } else {
      // Replay the EXACT same static block of 5 cases (no re-shuffle!)
      resetCurrentBlock();
    }
  });
  loadNewRandomSet(true);

  /* ------------------------------------------------------------------------
     4. CAPÍTULO 5 — EXPERIMENTO VISUAL DEL EMBUDO DE 3 FILTROS (CITIES)
     ------------------------------------------------------------------------ */
  const FUNNEL_SCENARIOS = {
    schema: {
      srcFile: "test-agy-3.csv",
      srcMeta: "Falta STATE_CODE",
      gates: [
        { cls: "is-catch", txt: "BLOQUEADO" },
        { cls: "is-skip", txt: "OMITIDO" },
        { cls: "is-skip", txt: "OMITIDO" },
        { cls: "is-pass", txt: "PROTEGIDO" }
      ],
      lines: ["#EF4444", "#2E3749", "#2E3749", "#2E3749"],
      caption: "Detenido en Filtro 0 por metadatos: 0 bytes escaneados en S3 y correo de alerta enviado.",
      explainCls: "is-blocked",
      title: "Bloqueado en Filtro 0 · Contrato de columnas roto",
      body: "Falta la columna reglamentaria STATE_CODE y aparece una columna extra ERROR. Snowflake frena el envío leyendo únicamente el índice de columnas, sin gastar en leer S3.",
      fp1Label: "Coste lectura S3",
      fp1Val: "0 bytes",
      fp1Cls: "is-diff",
      fp2Label: "Alerta por correo",
      fp2Val: "NOTIFIED = TRUE",
      fp2Cls: "is-same"
    },
    crlf: {
      srcFile: "test-agy-2.csv",
      srcMeta: "Mismos datos (CRLF)",
      gates: [
        { cls: "is-pass", txt: "PASO OK" },
        { cls: "is-pass", txt: "BYTES DISTINTOS" },
        { cls: "is-catch", txt: "DUPLICADO" },
        { cls: "is-pass", txt: "PROTEGIDO" }
      ],
      lines: ["#10B981", "#10B981", "#EF4444", "#2E3749"],
      caption: "El cambio de LF a CRLF engañó a la huella física, pero CONTENT_HASH atrapó los datos repetidos.",
      explainCls: "is-blocked",
      title: "Atrapado en Filtro 2 · Misma novela, distinta tipografía",
      body: "Al cambiar los saltos de línea de LF a CRLF, el archivo físico parece nuevo y supera el Filtro 1. Pero el Filtro 2 calcula la huella solo sobre las filas ordenadas, detecta que la historia es idéntica y bloquea la copia redundante.",
      fp1Label: "FILE_SHA256 (físico)",
      fp1Val: "Cambia (LF ≠ CRLF)",
      fp1Cls: "is-diff",
      fp2Label: "CONTENT_HASH (lógico)",
      fp2Val: "Idéntico → Bloqueo",
      fp2Cls: "is-same"
    },
    clean: {
      srcFile: "cities-nuevo.csv",
      srcMeta: "Datos nuevos (LF)",
      gates: [
        { cls: "is-pass", txt: "PASO OK" },
        { cls: "is-pass", txt: "NOMBRE NUEVO" },
        { cls: "is-pass", txt: "DATOS NUEVOS" },
        { cls: "is-pass", txt: "EXPORTADO" }
      ],
      lines: ["#10B981", "#10B981", "#10B981", "#10B981"],
      caption: "Los tres filtros aprueban el envío: se copia a S3 sin sobrescribir y se registran ambas huellas.",
      explainCls: "is-ok",
      title: "Autorizado · Exportación limpia a Amazon S3",
      body: "Las 11 columnas coinciden, el archivo no existe todavía en el catálogo y su contenido lógico aporta ciudades nuevas. Se copia con OVERWRITE=FALSE y queda auditado.",
      fp1Label: "FILE_SHA256 (físico)",
      fp1Val: "Nuevo y único",
      fp1Cls: "is-diff",
      fp2Label: "CONTENT_HASH (lógico)",
      fp2Val: "Contenido inédito",
      fp2Cls: "is-diff"
    }
  };

  const gateEls = ["fg-0", "fg-1", "fg-2", "fg-s3"].map((id) => document.getElementById(id));
  const gateTxts = ["fg-0-txt", "fg-1-txt", "fg-2-txt", "fg-s3-txt"].map((id) => document.getElementById(id));
  const lineEls = ["fl-0", "fl-1", "fl-2", "fl-3"].map((id) => document.getElementById(id));
  const fnSrcFile = document.getElementById("fn-src-file");
  const fnSrcMeta = document.getElementById("fn-src-meta");
  const fnCaption = document.getElementById("fn-caption");
  const funnelExplain = document.getElementById("funnel-explain");

  function setFunnel(key) {
    const f = FUNNEL_SCENARIOS[key];
    if (!f) return;
    document.querySelectorAll(".funnel-pill").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.funnel === key);
    });
    fnSrcFile.textContent = f.srcFile;
    fnSrcMeta.textContent = f.srcMeta;
    fnCaption.textContent = f.caption;

    f.gates.forEach((g, i) => {
      gateEls[i].setAttribute("class", `funnel-gate ${g.cls}`);
      gateTxts[i].textContent = g.txt;
    });
    f.lines.forEach((col, i) => {
      lineEls[i].setAttribute("stroke", col);
    });

    funnelExplain.className = `funnel-explain ${f.explainCls}`;
    funnelExplain.innerHTML = `
      <div>
        <strong>${f.title}</strong>
        <p>${f.body}</p>
      </div>
      <div class="fp-compare">
        <div class="fp-bar"><span>${f.fp1Label}</span><strong class="${f.fp1Cls}">${f.fp1Val}</strong></div>
        <div class="fp-bar"><span>${f.fp2Label}</span><strong class="${f.fp2Cls}">${f.fp2Val}</strong></div>
      </div>
    `;
  }

  document.querySelectorAll(".funnel-pill").forEach((b) => {
    b.addEventListener("click", () => setFunnel(b.dataset.funnel));
  });
  setFunnel("crlf");

  /* ------------------------------------------------------------------------
     5. CAPÍTULO 6 — COMPARADOR VISUAL CLOUDFLARE CODE MODE (4 ESCALAS)
     ------------------------------------------------------------------------ */
  const SCALE_PRESETS = {
    1: {
      tokens: "~470 tokens",
      pct: 2,
      barCls: "is-pass",
      save: "MCP clásico gana",
      verdict: "Con una sola herramienta expresiva (como Snowflake hoy), MCP clásico es más sencillo y rápido."
    },
    40: {
      tokens: "~18.700 tokens",
      pct: 12,
      barCls: "is-warn",
      save: "94,7 % menos",
      verdict: "Al sumar varias apps (p. ej. Odoo + Microsoft 365), el menú inicial ya empieza a notarse en el coste."
    },
    350: {
      tokens: "~164.000 tokens",
      pct: 42,
      barCls: "is-warn",
      save: "99,4 % menos",
      verdict: "En ecosistemas ERP + CRM, Code Mode evita saturar la memoria del agente antes de empezar."
    },
    2500: {
      tokens: "~1.170.000 tokens",
      pct: 100,
      barCls: "is-danger",
      save: "99,9 % menos",
      verdict: "A escala corporativa completa, Cloudflare Code Mode (search + execute en V8 isolate) es imprescindible."
    }
  };

  const scClassic = document.getElementById("sc-classic");
  const scClassicBar = document.getElementById("sc-classic-bar");
  const scSave = document.getElementById("sc-save");
  const scVerdict = document.getElementById("sc-verdict");

  function setScale(ep) {
    const s = SCALE_PRESETS[ep];
    if (!s) return;
    document.querySelectorAll(".scale-btn").forEach((b) => {
      b.classList.toggle("is-active", Number(b.dataset.ep) === ep);
    });
    scClassic.textContent = s.tokens;
    scClassicBar.style.width = `${s.pct}%`;
    scClassicBar.className = `scale-fill ${s.barCls}`;
    scSave.textContent = s.save;
    scVerdict.textContent = s.verdict;
  }

  document.querySelectorAll(".scale-btn").forEach((b) => {
    b.addEventListener("click", () => setScale(Number(b.dataset.ep)));
  });
  setScale(2500);
})();
