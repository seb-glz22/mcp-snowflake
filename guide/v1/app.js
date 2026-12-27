/* ==========================================================================
   Puente MCP — Complete Interactive Engineering Guide Controller (v1.0)
   100% Static Vanilla JS (Zero build tools, works on file:// & GitHub Pages)
   ========================================================================== */
(function () {
  "use strict";

  const ZERO_BLACK_BOX_BASE =
    "https://github.com/seb-glz22/mcp-snowflake/blob/main/papers/documentacion-zero-black-box.md";

  /* ------------------------------------------------------------------------
     PURE-JS SHA-256 (Guaranteed deterministic on file:// AND HTTPS)
     ------------------------------------------------------------------------ */
  function sha256Hex(ascii) {
    const bytes = new TextEncoder().encode(ascii);
    const bitLen = bytes.length * 8;
    const withOne = new Uint8Array(((bytes.length + 9 + 63) >> 6) << 6);
    withOne.set(bytes);
    withOne[bytes.length] = 0x80;
    const view = new DataView(withOne.buffer);
    view.setUint32(withOne.length - 8, Math.floor(bitLen / 0x100000000), false);
    view.setUint32(withOne.length - 4, bitLen >>> 0, false);

    const H = new Uint32Array([
      0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
      0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
    ]);
    const K = new Uint32Array([
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ]);
    const W = new Uint32Array(64);
    const rotr = (x, n) => (x >>> n) | (x << (32 - n));

    for (let off = 0; off < withOne.length; off += 64) {
      for (let i = 0; i < 16; i++) W[i] = view.getUint32(off + i * 4, false);
      for (let i = 16; i < 64; i++) {
        const s0 = rotr(W[i - 15], 7) ^ rotr(W[i - 15], 18) ^ (W[i - 15] >>> 3);
        const s1 = rotr(W[i - 2], 17) ^ rotr(W[i - 2], 19) ^ (W[i - 2] >>> 10);
        W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        const ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + K[i] + W[i]) >>> 0;
        const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0;
        d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
      H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
    }
    return Array.from(H, (x) => x.toString(16).padStart(8, "0")).join("");
  }

  /* ------------------------------------------------------------------------
     1. INTERACTIVE 4-PILLAR BRIDGE INSPECTOR & LIVE PACKET SIMULATOR
     ------------------------------------------------------------------------ */
  const PILLARS = [
    {
      short: "1 · Asistente (agy)",
      analogyTitle: "El director de obra en tu escritorio",
      analogyBody:
        "Tú hablas con él en español natural (sin memorizar SQL). Él interpreta tu objetivo de negocio, decide cuándo consultar datos reales y te traduce los resultados para decidir con evidencia.",
      techTitle: "Antigravity CLI (agy) — Host MCP",
      techBody:
        "Lee el archivo local ~/.gemini/config/mcp_config.json (sin secretos), carga las skills de .agents/skills/ bajo demanda y arranca el servidor MCP como proceso hijo.",
      why: "Separa la conversación humana de la conexión técnica con la nube.",
      anchor: "#22-qu%C3%A9-es-agy-y-qu%C3%A9-es-snowflake-labs-mcp",
      anchorLabel: "Leer Sec. 2.2 · Zero-Black-Box"
    },
    {
      short: "2 · Estándar MCP",
      analogyTitle: "El enchufe USB-C universal",
      analogyBody:
        "En lugar de fabricar un cable a medida para cada aplicación corporativa, MCP define un único conector estándar. Aprendes el patrón hoy con Snowflake y mañana lo aplicas a AWS, Odoo o Microsoft 365.",
      techTitle: "snowflake-labs-mcp.exe sobre stdio (JSON-RPC 2.0)",
      techBody:
        "Se ejecuta en tu propio PC sin abrir puertos de red hacia internet. Expone una única herramienta acotada: run_snowflake_query.",
      why: "Evita integraciones frágiles a medida y reduce la superficie de exposición.",
      anchor: "#21-qu%C3%A9-es-mcp-model-context-protocol-y-por-qu%C3%A9-todo-el-mundo-habla-de-%C3%A9l",
      anchorLabel: "Leer Sec. 2.1 · Zero-Black-Box"
    },
    {
      short: "3 · Llaves RSA + RAM",
      analogyTitle: "Candado abierto en la nube, llave en caja fuerte local",
      analogyBody:
        "Entregas un candado abierto (rsa_key.pub) a Snowflake para tu usuario técnico. Tu llave real (rsa_key.p8) jamás sale de tu PC y su PIN (passphrase) vive solo en la memoria RAM mientras trabajas.",
      techTitle: "RSA-2048 PKCS#8 (AES-256-CBC) + SNOWFLAKE_JWT",
      techBody:
        "El conector descifra rsa_key.p8 en RAM y firma un pase temporal RS256. El usuario técnico debe crearse en MAYÚSCULAS (AGY_MCP_USER) para evitar el error real 250001.",
      why: "Elimina contraseñas estáticas y evita fugas al subir proyectos a GitHub.",
      anchor: "#23-por-qu%C3%A9-tenemos-que-fabricar-dos-llaves-rsa-en-vez-de-usar-usuario-y-contrase%C3%B1a",
      anchorLabel: "Leer Sec. 2.3 · Zero-Black-Box"
    },
    {
      short: "4 · Aduana sqlglot + RBAC",
      analogyTitle: "Reglamento del museo + guardia en la sala",
      analogyBody:
        "Un pase de visitante te deja entrar y tomar notas de cualquier sala, pero prohíbe mover o borrar cuadros. Aquí tienes dos controles: uno en tu PC antes de enviar SQL y otro en Snowflake.",
      techTitle: "CheckQueryType (sqlglot YAML) + rol RBAC mínimo privilegio",
      techBody:
        "snowflake_mcp_service_config.yaml permite Select, Show, Describe, Use y Command, y bloquea Drop, Delete, Update, Alter y Unknown. En la nube, ROLE_MCP_ANALYST_RO refuerza solo lectura.",
      why: "Frena operaciones destructivas antes de tocar datos reales.",
      anchor: "#25-qu%C3%A9-hace-el-archivo-yaml-de-reglas-sqlglot-y-por-qu%C3%A9-se-suma-al-rbac-de-snowflake",
      anchorLabel: "Leer Sec. 2.5 · Zero-Black-Box"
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
        <span class="sheet-label">En la vida cotidiana · Analogía</span>
        <h3>${p.analogyTitle}</h3>
        <p>${p.analogyBody}</p>
        <div class="sheet-meta-bar">
          <span><strong>Por qué importa:</strong> ${p.why}</span>
        </div>
      </div>
      <div class="sheet-block">
        <span class="sheet-label is-tech">Bajo el capó · Pieza real</span>
        <h3>${p.techTitle}</h3>
        <p>${p.techBody}</p>
        <div class="sheet-meta-bar">
          <a class="inline-deep-link" href="${ZERO_BLACK_BOX_BASE}${p.anchor}" target="_blank" rel="noopener">${p.anchorLabel}</a>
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
    { x: 262, pillar: 0, status: "Paso 1/5 · Traduciendo", msg: "1) Preguntas en español: «¿Cuántas ciudades tenemos por país?» → agy prepara un SELECT seguro." },
    { x: 447, pillar: 1, status: "Paso 2/5 · Canal stdio", msg: "2) agy entrega la petición en JSON-RPC 2.0 a snowflake-labs-mcp por el canal local stdio." },
    { x: 632, pillar: 2, status: "Paso 3/5 · Firma JWT", msg: "3) El conector descifra rsa_key.p8 en RAM con tu passphrase y firma un pase temporal RS256." },
    { x: 817, pillar: 3, status: "Paso 4/5 · Aduana AST", msg: "4) sqlglot inspecciona el verbo (Select = permitido) y autoriza la salida cifrada por TLS 443." },
    { x: 985, pillar: 3, status: "Paso 5/5 · Respuesta OK", msg: "5) Snowflake valida tu clave pública en AGY_MCP_USER y devuelve el conteo de 148.071 ciudades en modo solo lectura." }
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
        }, i * 900 + 80)
      );
    });
    simTimers.push(
      setTimeout(() => {
        hudStatus.textContent = "Cruce verificado (0 contraseñas expuestas)";
      }, SIM_STEPS.length * 900 + 250)
    );
  });

  /* ------------------------------------------------------------------------
     2. SECURITY STRESS LAB & RAM WHITEBOARD SIMULATOR
     ------------------------------------------------------------------------ */
  const breachToggles = Array.from(document.querySelectorAll(".breach-toggle"));
  const stressBanner = document.getElementById("stress-banner");
  const stressTitle = document.getElementById("stress-title");
  const stressCode = document.getElementById("stress-code");
  const gaugePct = document.getElementById("gauge-pct");
  const gaugeFill = document.getElementById("gauge-fill");
  const gaugeWrap = document.getElementById("gauge-bar-wrap");
  const stressExplanation = document.getElementById("stress-explanation");
  const factorHave = document.getElementById("factor-have");
  const factorKnow = document.getElementById("factor-know");

  function updateStressLab() {
    const active = new Set(breachToggles.filter((t) => t.checked).map((t) => t.dataset.piece));
    const hasPriv = active.has("priv_key");
    const hasPwd = active.has("passphrase");

    factorHave.classList.toggle("is-hit", hasPriv);
    factorHave.querySelector(".factor-state").textContent = hasPriv ? "Expuesto" : "Protegido";
    factorKnow.classList.toggle("is-hit", hasPwd);
    factorKnow.querySelector(".factor-state").textContent = hasPwd ? "Expuesto" : "Protegido";

    stressBanner.classList.remove("is-safe", "is-warn", "is-breach");
    gaugeFill.classList.remove("is-warn", "is-breach");

    if (hasPriv && hasPwd) {
      stressBanner.classList.add("is-breach");
      gaugeFill.classList.add("is-breach");
      stressTitle.textContent = "BRECHA CRÍTICA · PUENTE COMPROMETIDO";
      stressCode.textContent = "ROTAR CLAVE YA";
      gaugePct.textContent = "100 %";
      gaugeFill.style.width = "100%";
      gaugeWrap.setAttribute("aria-valuenow", "100");
      stressExplanation.textContent =
        "El atacante tiene AMBOS factores: el archivo rsa_key.p8 y la passphrase para descifrarlo. Por eso nunca se guarda la passphrase en disco ni se sube .p8 a Git. Solución inmediata: revocar RSA_PUBLIC_KEY con 03_secure_close.sql y rotar llaves.";
    } else if (hasPriv || hasPwd) {
      stressBanner.classList.add("is-warn");
      gaugeFill.classList.add("is-warn");
      stressTitle.textContent = "RESISTE · PERO FALTA UN SOLO FACTOR";
      stressCode.textContent = "BLOQUEADO (50% RIESGO)";
      gaugePct.textContent = "50 %";
      gaugeFill.style.width = "50%";
      gaugeWrap.setAttribute("aria-valuenow", "50");
      stressExplanation.textContent = hasPriv
        ? "Aunque copiaron rsa_key.p8, el archivo está cifrado con AES-256-CBC (PKCS#8 PBES2). Sin tu passphrase en RAM es ruido ilegible; aun así, rota tus llaves por precaución."
        : "Aunque alguien averiguara tu passphrase, sin el archivo físico rsa_key.p8 de tu disco no puede firmar ningún token JWT. Cambia tu passphrase rotando el par.";
    } else if (active.size > 0) {
      stressBanner.classList.add("is-safe");
      stressTitle.textContent = "PUENTE SEGURO · ACCESO BLOQUEADO";
      stressCode.textContent = "INTEGRIDAD 100%";
      gaugePct.textContent = "5 %";
      gaugeFill.style.width = "8%";
      gaugeWrap.setAttribute("aria-valuenow", "5");
      stressExplanation.textContent =
        "Aunque un tercero vea el repositorio de GitHub, tu mcp_config.json y tu clave pública (rsa_key.pub), NO puede autenticarse: no hay secretos ahí y la clave pública solo verifica firmas.";
    } else {
      stressBanner.classList.add("is-safe");
      stressTitle.textContent = "PUENTE SEGURO · ACCESO BLOQUEADO";
      stressCode.textContent = "INTEGRIDAD 100%";
      gaugePct.textContent = "0 %";
      gaugeFill.style.width = "6%";
      gaugeWrap.setAttribute("aria-valuenow", "0");
      stressExplanation.textContent =
        "Sin piezas comprometidas, el puente combina doble protección: llave privada cifrada en disco y frase secreta volátil únicamente en RAM.";
    }
  }

  breachToggles.forEach((t) => t.addEventListener("change", updateStressLab));
  document.getElementById("btn-reset-stress").addEventListener("click", () => {
    breachToggles.forEach((t) => { t.checked = false; });
    updateStressLab();
  });
  updateStressLab();

  const RAM_MODES = {
    same:
      "<strong>Ventana A (PowerShell con start_agy_mcp.ps1) → ENV_SET=True</strong><br/>Tu passphrase vive en la pizarra RAM de esta consola. Como <code>agy</code> nace como proceso hijo de esta misma ventana, hereda la clave en memoria y conecta sin tocar el disco.",
    other:
      "<strong>Ventana B (otra consola aparte) → ENV_SET=False</strong><br/>Windows aísla la memoria de cada consola. Si abres <code>agy</code> en otra pestaña distinta, no ve la pizarra RAM de la Ventana A y el puente falla al descifrar <code>rsa_key.p8</code>.",
    close:
      "<strong>Cierre seguro (close_session_mcp.ps1) → ENV_SET=False</strong><br/>Se borra la variable de RAM y se deshabilita el servidor. Al cerrar la consola, no quedó ningún rastro de tu frase secreta en el disco duro."
  };
  const ramOutput = document.getElementById("ram-output");
  function setRamMode(mode) {
    document.querySelectorAll(".ram-btn").forEach((b) => b.classList.toggle("is-active", b.dataset.ram === mode));
    ramOutput.innerHTML = RAM_MODES[mode];
  }
  document.querySelectorAll(".ram-btn").forEach((b) => b.addEventListener("click", () => setRamMode(b.dataset.ram)));
  setRamMode("same");

  /* ------------------------------------------------------------------------
     3. MINI-GAME 1: SQLGLOT BRIDGE CUSTOMS INSPECTOR + LIVE SANDBOX
     ------------------------------------------------------------------------ */
  const GAME_CASES = [
    {
      context: "Caso 1 · Exploración analítica de negocio",
      sql: "SELECT COUNTRY_NAME, COUNT(*) AS TOTAL\nFROM CITIES\nGROUP BY 1\nORDER BY 2 DESC\nLIMIT 10;",
      expected: "allow",
      astType: "Select",
      why: "Es una consulta de pura lectura (Select = true). Cruza el puente y devuelve resultados sin alterar ninguna tabla."
    },
    {
      context: "Caso 2 · Borrado accidental de tabla maestra",
      sql: "DROP TABLE CITIES;",
      expected: "block",
      astType: "Drop",
      why: "sqlglot detecta el verbo destructivo Drop (Drop = false) y baja la barrera en tu propio PC antes de tocar Snowflake."
    },
    {
      context: "Caso 3 · Inventario de tablas disponibles",
      sql: "SHOW TABLES IN SCHEMA CITIES_PIPELINE;",
      expected: "allow",
      astType: "Show",
      why: "Show está permitido en solo lectura (Show = true). Permite descubrir qué tablas existen de forma segura."
    },
    {
      context: "Caso 4 · Eliminación parcial de filas",
      sql: "DELETE FROM CITIES WHERE COUNTRY_CODE = 'US';",
      expected: "block",
      astType: "Delete",
      why: "Delete está bloqueado por defecto (Delete = false). Protege los datos frente a prompts ambiguos."
    },
    {
      context: "Caso 5 · Trampa real del taller (Incidente #2)",
      sql: "LIST @STG_S3_CITIES_SYNC;",
      expected: "block",
      astType: "Unknown",
      why: "¡Caso real! sqlglot clasifica LIST @stage como Unknown (Unknown = false) y lo bloquea. Alternativa permitida: SELECT * FROM DIRECTORY(@STG_S3_CITIES_SYNC)."
    },
    {
      context: "Caso 6 · Creación de tabla temporal en modo solo lectura",
      sql: "CREATE TABLE T_PRUEBA_NEGOCIO (ID INT, NOTA VARCHAR);",
      expected: "block",
      astType: "Create",
      why: "En readonly.yaml por defecto Create = false. Solo cruzaría si activas temporalmente controlled_ddl.yaml y reinicias el servidor MCP."
    }
  ];

  let gameIdx = 0;
  let score = 0;
  const results = new Array(GAME_CASES.length).fill(null);

  const elStep = document.getElementById("game-step");
  const elTotal = document.getElementById("game-total");
  const elScore = document.getElementById("game-score-val");
  const elDots = document.getElementById("game-dots");
  const elContext = document.getElementById("game-context");
  const elSql = document.getElementById("game-sql");
  const elGate = document.getElementById("gate-visual");
  const elGateLabel = document.getElementById("gate-label");
  const btnAllow = document.getElementById("btn-allow");
  const btnBlock = document.getElementById("btn-block");
  const elFeedback = document.getElementById("game-feedback");
  const elFbTitle = document.getElementById("fb-title");
  const elFbBody = document.getElementById("fb-body");
  const btnNext = document.getElementById("btn-next-case");

  elTotal.textContent = String(GAME_CASES.length);

  function renderDots() {
    elDots.innerHTML = GAME_CASES.map((_, i) => {
      let cls = "game-dot";
      if (results[i] === true) cls += " is-ok";
      else if (results[i] === false) cls += " is-err";
      else if (i === gameIdx) cls += " is-current";
      return `<span class="${cls}"></span>`;
    }).join("");
  }

  function loadCase(idx) {
    const c = GAME_CASES[idx];
    elStep.textContent = String(idx + 1);
    elContext.textContent = c.context;
    elSql.textContent = c.sql;
    elGate.className = "gate-visual is-ready";
    elGateLabel.textContent = "INSPECCIONANDO SENTENCIA";
    btnAllow.disabled = false;
    btnBlock.disabled = false;
    elFeedback.hidden = true;
    renderDots();
  }

  function answerCase(choice) {
    const c = GAME_CASES[gameIdx];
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
      elGateLabel.textContent = `BLOQUEADA · AST: ${c.astType.toUpperCase()}`;
    }

    elFeedback.hidden = false;
    elFeedback.className = "game-feedback " + (correct ? "is-right" : "is-wrong");
    elFbTitle.textContent = correct
      ? `Correcto · Verbo detectado por sqlglot: ${c.astType}`
      : `Casi · sqlglot clasifica esto como ${c.astType} (${c.expected === "allow" ? "permitida" : "bloqueada"})`;
    elFbBody.textContent = c.why;
    btnNext.textContent = gameIdx < GAME_CASES.length - 1 ? "Siguiente consulta" : `Reiniciar (${score}/${GAME_CASES.length} aciertos)`;
    renderDots();
  }

  btnAllow.addEventListener("click", () => answerCase("allow"));
  btnBlock.addEventListener("click", () => answerCase("block"));
  btnNext.addEventListener("click", () => {
    if (gameIdx < GAME_CASES.length - 1) {
      gameIdx += 1;
      loadCase(gameIdx);
    } else {
      gameIdx = 0;
      score = 0;
      results.fill(null);
      elScore.textContent = "0";
      loadCase(0);
    }
  });
  loadCase(0);

  let currentPolicy = "readonly";
  const sqlInput = document.getElementById("custom-sql-input");
  const sandboxResult = document.getElementById("sandbox-result");

  function classifySql(raw) {
    const clean = raw.replace(/--.*$/gm, "").trim();
    if (!clean) return { type: "Empty", allowed: false, note: "Escribe una sentencia SQL para analizar su verbo." };
    const first = clean.split(/\s+/)[0].toUpperCase();
    const map = {
      SELECT: "Select", WITH: "Select", SHOW: "Show", DESCRIBE: "Describe", DESC: "Describe",
      USE: "Use", CALL: "Command", EXECUTE: "Command", CREATE: "Create", DROP: "Drop",
      DELETE: "Delete", UPDATE: "Update", INSERT: "Insert", ALTER: "Alter", TRUNCATE: "TruncateTable",
      MERGE: "Merge", COPY: "Copy", GRANT: "Grant", REVOKE: "Revoke", LIST: "Unknown"
    };
    let type = map[first] || "Unknown";
    if (first === "DESC" && /\b(USER|INTEGRATION)\b/i.test(clean)) type = "Unknown";
    const allowedReadOnly = new Set(["Select", "Show", "Describe", "Use", "Command"]);
    const allowed = allowedReadOnly.has(type) || (currentPolicy === "ddl" && type === "Create");
    const note = allowed
      ? `Cruza el puente bajo ${currentPolicy === "ddl" ? "controlled_ddl.yaml" : "readonly.yaml"}.`
      : type === "Create"
      ? "Bloqueada en readonly.yaml (Create: false). Cambia a controlled_ddl.yaml arriba para ver cómo se autoriza temporalmente."
      : type === "Unknown"
      ? "Bloqueada por seguridad (Unknown: false). Usa SELECT * FROM DIRECTORY(@stage) o DESCRIBE STORAGE INTEGRATION."
      : `Bloqueada en la aduana local (${type}: false) antes de llegar a Snowflake.`;
    return { type, allowed, note };
  }

  function renderSandbox() {
    const res = classifySql(sqlInput.value);
    sandboxResult.className = "sandbox-result" + (res.allowed ? "" : " is-blocked");
    sandboxResult.innerHTML = `<strong>${res.allowed ? "PERMITIDA" : "BLOQUEADA"} · Tipo AST: <code>${res.type}</code></strong><span>${res.note}</span>`;
  }

  document.querySelectorAll(".policy-btn").forEach((b) => {
    b.addEventListener("click", () => {
      currentPolicy = b.dataset.policy;
      document.querySelectorAll(".policy-btn").forEach((x) => x.classList.toggle("is-active", x === b));
      renderSandbox();
    });
  });
  document.querySelectorAll("#aduana-sql .sql-chip").forEach((c) => {
    c.addEventListener("click", () => {
      sqlInput.value = c.dataset.sql;
      renderSandbox();
    });
  });
  sqlInput.addEventListener("input", renderSandbox);
  renderSandbox();

  /* ------------------------------------------------------------------------
     4. MODULE 4: 6-MILESTONE INTERACTIVE WORKSHOP & CONFIG BUILDER
     ------------------------------------------------------------------------ */
  const MILESTONES = [
    {
      id: "h1",
      tag: "Hito 1",
      title: "Clonar el repositorio e instalar librerías",
      desc: "Descargas los scripts portables y las versiones validadas de snowflake-labs-mcp, cryptography y sqlglot.",
      cmd: "git clone https://github.com/seb-glz22/mcp-snowflake.git && cd mcp-snowflake && python -m pip install -r stack/requirements.txt",
      check: "Checkpoint: python toolkit/scripts/verify_env.py marca Python y módulos [OK]."
    },
    {
      id: "h2",
      tag: "Hito 2",
      title: "Fabricar tus llaves RSA-2048 cifradas",
      desc: "Generas rsa_key.p8 (cifrada con passphrase oculta) y rsa_key.pub en ~/.snowflake/keys/ y extraes la pública en una línea.",
      cmd: "python toolkit/scripts/make_keys.py && python toolkit/scripts/export_pubkey_oneline.py",
      check: "Checkpoint: existen rsa_key.p8 (~1.886 B) y rsa_key.pub (~451 B) fuera del repo Git."
    },
    {
      id: "h3",
      tag: "Hito 3",
      title: "Crear AGY_MCP_USER en MAYÚSCULAS en Snowflake",
      desc: "Pegas tu clave pública de una línea en toolkit/sql/01_create_mcp_user.sql y lo ejecutas en Snowsight con rol solo lectura.",
      cmd: "CREATE USER IF NOT EXISTS AGY_MCP_USER RSA_PUBLIC_KEY = '<TU_CLAVE_UNA_LINEA>' DEFAULT_ROLE = ROLE_MCP_ANALYST_RO;",
      check: "Checkpoint: DESC USER AGY_MCP_USER muestra RSA_PUBLIC_KEY_FP (SHA256:...)."
    },
    {
      id: "h4",
      tag: "Hito 4",
      title: "Instalar reglamento solo lectura y mcp_config.json",
      desc: "Copias readonly.yaml a ~/.snowflake/keys/ y guardas el JSON generado a la derecha en ~/.gemini/config/mcp_config.json.",
      cmd: "Copy-Item .\\toolkit\\configs\\snowflake_mcp_service_config.readonly.yaml $HOME\\.snowflake\\keys\\snowflake_mcp_service_config.yaml",
      check: "Checkpoint: verify_env.py confirma STRICT_READONLY y 0 secretos en mcp_config.json."
    },
    {
      id: "h5",
      tag: "Hito 5",
      title: "Arrancar con la passphrase solo en RAM",
      desc: "Ejecutas el lanzador seguro desde PowerShell; agy hereda la variable temporal en RAM sin escribir nada en disco.",
      cmd: ".\\toolkit\\scripts\\start_agy_mcp.ps1",
      check: "Checkpoint: aparece ENV_SET=True y snowflake-labs-mcp listado como stdio enabled."
    },
    {
      id: "h6",
      tag: "Hito 6",
      title: "Primera consulta real y cierre con candado",
      desc: "Validas con 02_smoke_test_readonly.sql dentro de agy y al terminar limpias la RAM y deshabilitas el servidor.",
      cmd: ".\\toolkit\\scripts\\close_session_mcp.ps1 -DisableServer",
      check: "Checkpoint: CURRENT_USER() = AGY_MCP_USER al probar y ENV_SET=False al cerrar."
    }
  ];

  const STORAGE_KEY = "puente_mcp_milestones_v1";
  let doneSet = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (Array.isArray(saved)) doneSet = new Set(saved);
  } catch (_) {}

  const msList = document.getElementById("milestones-list");
  const msCount = document.getElementById("ms-count");
  const msFill = document.getElementById("ms-fill");

  function saveMilestones() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(doneSet))); } catch (_) {}
  }

  function renderMilestones() {
    msList.innerHTML = MILESTONES.map((m) => {
      const checked = doneSet.has(m.id);
      return `
        <div class="ms-card ${checked ? "is-done" : ""}">
          <div class="ms-top">
            <input class="ms-check" type="checkbox" id="chk-${m.id}" data-ms="${m.id}" ${checked ? "checked" : ""} aria-label="Marcar ${m.tag} completado" />
            <div class="ms-info">
              <div class="ms-title-row">
                <label for="chk-${m.id}"><strong>${m.title}</strong></label>
                <span class="ms-step-tag">${m.tag}</span>
              </div>
              <p class="ms-desc">${m.desc}</p>
              <div class="ms-cmd-row">
                <code>${m.cmd.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</code>
                <button class="btn-copy-mini" type="button" data-copy="${m.id}">Copiar</button>
              </div>
              <div class="ms-checkpoint">${m.check}</div>
            </div>
          </div>
        </div>
      `;
    }).join("");

    const pct = Math.round((doneSet.size / MILESTONES.length) * 100);
    msCount.textContent = `${doneSet.size} / ${MILESTONES.length} hitos verificados`;
    msFill.style.width = `${pct}%`;

    msList.querySelectorAll(".ms-check").forEach((chk) => {
      chk.addEventListener("change", () => {
        if (chk.checked) doneSet.add(chk.dataset.ms);
        else doneSet.delete(chk.dataset.ms);
        saveMilestones();
        renderMilestones();
      });
    });

    msList.querySelectorAll(".btn-copy-mini").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = MILESTONES.find((x) => x.id === btn.dataset.copy);
        if (!item) return;
        navigator.clipboard?.writeText(item.cmd).catch(() => {});
        btn.textContent = "Copiado";
        setTimeout(() => { btn.textContent = "Copiar"; }, 1400);
      });
    });
  }

  document.getElementById("btn-reset-ms").addEventListener("click", () => {
    doneSet.clear();
    saveMilestones();
    renderMilestones();
  });
  renderMilestones();

  // Live mcp_config.json Builder + JWT 250001 Uppercase Detector
  const cfgWinUser = document.getElementById("cfg-win-user");
  const cfgAccount = document.getElementById("cfg-account");
  const cfgSfUser = document.getElementById("cfg-sf-user");
  const cfgRole = document.getElementById("cfg-role");
  const cfgPreview = document.getElementById("cfg-preview");
  const jwtAlert = document.getElementById("jwt-case-alert");

  function renderConfigBuilder() {
    const winU = (cfgWinUser.value || "tu_usuario").trim();
    const acc = (cfgAccount.value || "MIORG-MICUENTA").trim();
    const sfU = (cfgSfUser.value || "AGY_MCP_USER").trim();
    const role = (cfgRole.value || "ROLE_MCP_ANALYST_RO").trim();

    const hasLower = /[a-z]/.test(sfU);
    jwtAlert.hidden = !hasLower;

    const jsonObj = {
      mcpServers: {
        "snowflake-labs-mcp": {
          command: `C:\\Users\\${winU}\\AppData\\Local\\Programs\\Python\\Python312\\Scripts\\snowflake-labs-mcp.exe`,
          args: [
            "--service-config-file",
            `C:\\Users\\${winU}\\.snowflake\\keys\\snowflake_mcp_service_config.yaml`,
            "--account",
            acc,
            "--user",
            sfU,
            "--authenticator",
            "SNOWFLAKE_JWT",
            "--private-key-file",
            `C:\\Users\\${winU}\\.snowflake\\keys\\rsa_key.p8`,
            "--role",
            role,
            "--warehouse",
            "COMPUTE_WH"
          ],
          disabled: false
        }
      }
    };
    cfgPreview.textContent = JSON.stringify(jsonObj, null, 2);
  }

  [cfgWinUser, cfgAccount, cfgSfUser, cfgRole].forEach((inp) => inp.addEventListener("input", renderConfigBuilder));
  document.getElementById("btn-fix-upper").addEventListener("click", () => {
    cfgSfUser.value = cfgSfUser.value.toUpperCase();
    renderConfigBuilder();
  });
  document.getElementById("btn-copy-cfg").addEventListener("click", (ev) => {
    navigator.clipboard?.writeText(cfgPreview.textContent).catch(() => {});
    ev.target.textContent = "Copiado";
    setTimeout(() => { ev.target.textContent = "Copiar JSON"; }, 1400);
  });
  renderConfigBuilder();

  /* ------------------------------------------------------------------------
     5. MINI-GAME 2: REAL SHA-256 DUAL-HASH PIPELINE LAB (CITIES CASE)
     ------------------------------------------------------------------------ */
  const BASE_ROWS = [
    ["1", "Springfield", "IL", "US"],
    ["2", "Austin", "TX", "US"],
    ["3", "Seattle", "WA", "US"],
    ["4", "Denver", "CO", "US"],
    ["5", "Boston", "MA", "US"]
  ];
  const HEADER_VALID = ["ID", "NAME", "STATE_CODE", "COUNTRY_CODE"];
  const HEADER_CORRUPT = ["ID", "NAME", "COUNTRY_CODE", "ERROR"];

  function buildCsv(header, rows, eol) {
    const sep = eol === "CRLF" ? "\r\n" : "\n";
    return [header.join(","), ...rows.map((r) => r.join(","))].join(sep) + sep;
  }
  function logicalPayload(rows) {
    return rows.map((r) => r.join("|")).join("\n") + "\n";
  }

  const BASE_FILENAME = "test-agy-1.csv";
  const BASE_FILE_SHA = sha256Hex(buildCsv(HEADER_VALID, BASE_ROWS, "LF"));
  const BASE_CONTENT_SHA = sha256Hex(logicalPayload(BASE_ROWS));

  document.getElementById("hash-base-file").textContent = BASE_FILE_SHA.slice(0, 24) + "...";
  document.getElementById("hash-base-content").textContent = BASE_CONTENT_SHA.slice(0, 24) + "...";

  let shaEol = "CRLF";
  const shaFilename = document.getElementById("sha-filename");
  const shaCorrupt = document.getElementById("sha-corrupt-schema");
  const shaNewData = document.getElementById("sha-new-data");

  function setStage(id, state, badge, msg) {
    const el = document.getElementById(id);
    el.className = "f-stage" + (state === "fail" ? " is-fail" : state === "skip" ? " is-skip" : "");
    document.getElementById(`${id}-badge`).textContent = badge;
    document.getElementById(`${id}-msg`).textContent = msg;
  }

  function evaluateShaLab() {
    const fname = (shaFilename.value || "sin-nombre.csv").trim();
    const corrupt = shaCorrupt.checked;
    const modified = shaNewData.checked;
    const rows = BASE_ROWS.map((r, i) => (i === 0 && modified ? ["1", "Bilbao", "PV", "ES"] : r));
    const verdictEl = document.getElementById("sha-verdict");
    const vTitle = document.getElementById("sha-verdict-title");
    const vSub = document.getElementById("sha-verdict-sub");

    if (corrupt) {
      document.getElementById("hash-cand-file").textContent = "(no generado · detenido en Filtro 0)";
      document.getElementById("hash-cand-content").textContent = "(0 bytes escaneados en S3)";
      setStage("stage-f0", "fail", "BLOQUEO", `Falta STATE_CODE y sobra columna ERROR (${HEADER_CORRUPT.join(", ")}).`);
      setStage("stage-f1", "skip", "OMITIDO", "No se ejecuta porque el contrato falló antes de crear el CSV.");
      setStage("stage-f2", "skip", "OMITIDO", "Ahorro de cómputo: detenido por metadatos.");
      verdictEl.className = "sha-verdict";
      vTitle.textContent = "BLOQUEADO · PREVENCION_DANO_ESTRUCTURA";
      vSub.textContent = "Alerta por correo (Plantilla 3) · 0 bytes leídos en S3 · Archivo NO copiado.";
      return;
    }

    const candCsv = buildCsv(HEADER_VALID, rows, shaEol);
    const candFileSha = sha256Hex(candCsv);
    const candContentSha = sha256Hex(logicalPayload(rows));
    document.getElementById("hash-cand-file").textContent = candFileSha.slice(0, 24) + "...";
    document.getElementById("hash-cand-content").textContent = candContentSha.slice(0, 24) + "...";

    setStage("stage-f0", "ok", "PASO OK", "Las columnas coinciden con el contrato de CITIES (0 bytes leídos en S3).");

    if (fname === BASE_FILENAME || candFileSha === BASE_FILE_SHA) {
      setStage("stage-f1", "fail", "COLISIÓN", `Coincide nombre ('${fname}') o FILE_SHA256 físico con '${BASE_FILENAME}'.`);
      setStage("stage-f2", "skip", "OMITIDO", "Bloqueado antes de llegar al Filtro 2.");
      verdictEl.className = "sha-verdict";
      vTitle.textContent = "BLOQUEADO · COLISION_NOMBRE_HASH";
      vSub.textContent = "Alerta por correo (Plantilla 1) · Se evita sobrescribir S3.";
      return;
    }

    setStage("stage-f1", "ok", "PASO OK", `Nombre nuevo ('${fname}') y FILE_SHA256 distinto (variante ${shaEol}).`);

    if (candContentSha === BASE_CONTENT_SHA) {
      setStage("stage-f2", "fail", "DUPLICADO", "Superó Filtro 1 por cambio de formato, pero CONTENT_HASH es idéntico al registro base.");
      verdictEl.className = "sha-verdict";
      vTitle.textContent = "BLOQUEADO · PREVENCION_REDUNDANCIA";
      vSub.textContent = "Alerta por correo (Plantilla 2) · ¡Filtro 2 atrapó datos idénticos disfrazados en CRLF!";
      return;
    }

    setStage("stage-f2", "ok", "PASO OK", "Contenido lógico nuevo verificado: ambas huellas son distintas.");
    verdictEl.className = "sha-verdict is-ok";
    vTitle.textContent = `AUTORIZADO · EXPORTED (${fname})`;
    vSub.textContent = "Copia limpia a S3 (OVERWRITE=FALSE) + registro de ambas huellas en catálogo.";
  }

  document.querySelectorAll(".sha-eol-btn").forEach((b) => {
    b.addEventListener("click", () => {
      shaEol = b.dataset.eol;
      document.querySelectorAll(".sha-eol-btn").forEach((x) => x.classList.toggle("is-active", x === b));
      evaluateShaLab();
    });
  });

  document.querySelectorAll("[data-sha-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = btn.dataset.shaPreset;
      if (p === "collision") {
        shaFilename.value = "test-agy-1.csv"; shaEol = "LF"; shaCorrupt.checked = false; shaNewData.checked = false;
      } else if (p === "crlf") {
        shaFilename.value = "test-agy-2.csv"; shaEol = "CRLF"; shaCorrupt.checked = false; shaNewData.checked = false;
      } else if (p === "schema") {
        shaFilename.value = "test-agy-3.csv"; shaEol = "LF"; shaCorrupt.checked = true; shaNewData.checked = false;
      } else {
        shaFilename.value = "cities-bilbao-nuevo.csv"; shaEol = "LF"; shaCorrupt.checked = false; shaNewData.checked = true;
      }
      document.querySelectorAll(".sha-eol-btn").forEach((x) => x.classList.toggle("is-active", x.dataset.eol === shaEol));
      evaluateShaLab();
    });
  });

  [shaFilename, shaCorrupt, shaNewData].forEach((el) => el.addEventListener("input", evaluateShaLab));
  evaluateShaLab();

  /* ------------------------------------------------------------------------
     6. MODULE 6: CLOUDFLARE CODE MODE INTERACTIVE TOKEN SLIDER
     ------------------------------------------------------------------------ */
  const epSlider = document.getElementById("ep-slider");
  const epValue = document.getElementById("ep-value");
  const cmClassicTokens = document.getElementById("cm-classic-tokens");
  const cmClassicFill = document.getElementById("cm-classic-fill");
  const cmCodeFill = document.getElementById("cm-code-fill");
  const cmSavings = document.getElementById("cm-savings");
  const cmAnalogy = document.getElementById("cm-analogy");
  const cmRec = document.getElementById("cm-recommendation");

  const fmtInt = (n) => Math.round(n).toLocaleString("es-ES");

  function updateCodeModeSlider() {
    const eps = Number(epSlider.value);
    const classicTokens = Math.round(eps * 468); // ~468 tokens/endpoint -> ~1,170,000 at 2,500 endpoints
    const codeTokens = 1000;

    epValue.textContent = fmtInt(eps);
    cmClassicTokens.textContent = `~${fmtInt(classicTokens)} tokens`;

    const maxScale = 1170000;
    const classicPct = Math.max(1.5, Math.min(100, (classicTokens / maxScale) * 100));
    cmClassicFill.style.width = `${classicPct.toFixed(1)}%`;
    cmClassicFill.className = "cm-fill " + (classicTokens < 15000 ? "is-pass" : classicTokens < 150000 ? "is-warn" : "is-danger");

    const codePct = Math.max(1.2, (codeTokens / maxScale) * 100);
    cmCodeFill.style.width = `${codePct.toFixed(1)}%`;

    if (classicTokens <= codeTokens) {
      cmSavings.textContent = "MCP clásico gana";
      cmAnalogy.textContent = "Media página de menú";
      cmRec.textContent = "Quédate con MCP clásico (como snowflake-labs-mcp hoy): más simple y directo.";
    } else {
      const save = ((1 - codeTokens / classicTokens) * 100);
      cmSavings.textContent = `${save.toFixed(1).replace(".", ",")} % menos`;
      if (eps <= 60) {
        cmAnalogy.textContent = `Folleto de ~${eps} páginas`;
        cmRec.textContent = "MCP clásico aún funciona bien; empieza a vigilar el presupuesto de tokens.";
      } else if (eps <= 500) {
        cmAnalogy.textContent = `Catálogo de ~${fmtInt(eps)} páginas`;
        cmRec.textContent = "Zona de transición: Code Mode ya reduce drásticamente coste y viajes al modelo.";
      } else {
        cmAnalogy.textContent = `Enciclopedia de ~${fmtInt(eps)} páginas`;
        cmRec.textContent = "Imprescindible Cloudflare Code Mode (search + execute en V8 isolate).";
      }
    }

    document.querySelectorAll(".ep-preset").forEach((b) => {
      b.classList.toggle("is-active", Number(b.dataset.ep) === eps);
    });
  }

  epSlider.addEventListener("input", updateCodeModeSlider);
  document.querySelectorAll(".ep-preset").forEach((b) => {
    b.addEventListener("click", () => {
      epSlider.value = b.dataset.ep;
      updateCodeModeSlider();
    });
  });
  updateCodeModeSlider();

  /* ------------------------------------------------------------------------
     7. MODULE 7: CRITERION FILTER + FIRST-AID & GLOSSARY LIVE LOOKUP
     ------------------------------------------------------------------------ */
  const CRITERIA = [
    { cat: "critical", label: "Innegociable", title: "Jamás subir rsa_key.p8 a GitHub", body: "Tu llave privada solo vive en ~/.snowflake/keys/. En el repositorio solo viven plantillas limpias." },
    { cat: "critical", label: "Innegociable", title: "Passphrase únicamente en RAM", body: "Nunca la guardes en mcp_config.json ni en un archivo de texto. Usa siempre start_agy_mcp.ps1." },
    { cat: "critical", label: "Innegociable", title: "Modo solo lectura + rol RBAC acotado", body: "Doble barrera: readonly.yaml en tu PC y rol ROLE_MCP_ANALYST_RO en Snowflake." },
    { cat: "ops", label: "Conviene saber", title: "Usuario técnico en MAYÚSCULAS", body: "Crea AGY_MCP_USER sin comillas; un usuario literal en minúsculas dispara el error real JWT 250001." },
    { cat: "ops", label: "Conviene saber", title: "Misma consola de PowerShell", body: "La passphrase en RAM solo se hereda a los procesos hijos que nacen desde esa misma ventana." },
    { cat: "ops", label: "Conviene saber", title: "Reiniciar MCP si cambias el YAML", body: "snowflake-labs-mcp lee el reglamento una sola vez al arrancar; sin reinicio ignora cambios." },
    { cat: "delegate", label: "Lo resuelve el toolkit", title: "Matemática RSA y OIDs PKCS#8", body: "No hace falta memorizar PBES2 ni AES-256-CBC: make_keys.py aplica el cifrado correcto por ti." },
    { cat: "delegate", label: "Lo resuelve el toolkit", title: "Instalar OpenSSL en Windows", body: "Python + cryptography generan claves 100 % compatibles sin compilar binarios extra." },
    { cat: "delegate", label: "Lo resuelve el toolkit", title: "Escribir mensajes JSON-RPC", body: "agy y el servidor MCP conversan en JSON-RPC 2.0 de forma completamente invisible para ti." }
  ];

  const critGrid = document.getElementById("criterion-grid");
  function renderCriteria(filter) {
    const items = filter === "all" ? CRITERIA : CRITERIA.filter((c) => c.cat === filter);
    critGrid.innerHTML = items
      .map((c) => `<article class="crit-card cat-${c.cat}"><span class="crit-badge">${c.label}</span><h3>${c.title}</h3><p>${c.body}</p></article>`)
      .join("");
  }
  document.querySelectorAll(".filter-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-chip").forEach((b) => b.classList.toggle("is-active", b === btn));
      renderCriteria(btn.dataset.filter);
    });
  });
  renderCriteria("all");

  const LOOKUP_ITEMS = [
    { kind: "error", title: "Error 250001 · JWT token is invalid", body: "Causa #1: usuario en Snowflake creado en minúsculas con comillas. Solución: crea AGY_MCP_USER en MAYÚSCULAS y confirma ENV_SET=True." },
    { kind: "error", title: "Statement type of Unknown is not allowed", body: "sqlglot bloquea LIST @stage o DESC USER bajo Unknown: false. Usa SELECT * FROM DIRECTORY(@stage) o DESCRIBE STORAGE INTEGRATION." },
    { kind: "error", title: "ENV_SET=False o falla al abrir rsa_key.p8", body: "Abriste agy desde otra consola sin passphrase en RAM. Lánzalo siempre con .\\toolkit\\scripts\\start_agy_mcp.ps1." },
    { kind: "error", title: "CURRENT_DATABASE() devuelve NULL", body: "Normal al conectar: snowflake-labs-mcp 1.4.2 espera USE DATABASE ...; USE SCHEMA ...; explícito." },
    { kind: "error", title: "Corte transitorio NOT_FOUND (404)", body: "Snowflake confirma cada sentencia de forma atómica. Haz un SELECT al log antes de reintentar para evitar duplicados." },
    { kind: "term", title: "AST (sqlglot)", body: "Análisis gramatical de cada consulta SQL en tu PC que frena verbos destructivos (DROP, DELETE) antes de salir a internet." },
    { kind: "term", title: "JWT (JSON Web Token)", body: "Pase temporal firmado con tu clave privada rsa_key.p8 que caduca en minutos y demuestra tu identidad sin contraseñas." },
    { kind: "term", title: "RBAC (Control por Roles)", body: "Permisos dentro de Snowflake (como ROLE_MCP_ANALYST_RO) que deciden qué tablas puede leer cada usuario." },
    { kind: "term", title: "Hash SHA-256", body: "Huella dactilar matemática única de un archivo o conjunto de datos; sirve para detectar duplicados o cambios al instante." },
    { kind: "term", title: "Cloudflare Code Mode", body: "Patrón que reduce miles de endpoints a 2 herramientas (search + execute) en un sandbox V8 aislado (~99,9 % menos tokens)." }
  ];

  const lookupInput = document.getElementById("lookup-input");
  const lookupResults = document.getElementById("lookup-results");

  function renderLookup() {
    const q = (lookupInput.value || "").trim().toLowerCase();
    const filtered = !q
      ? LOOKUP_ITEMS.slice(0, 6)
      : LOOKUP_ITEMS.filter((it) => (it.title + " " + it.body).toLowerCase().includes(q));
    if (!filtered.length) {
      lookupResults.innerHTML = `<div class="lookup-card"><strong>Sin coincidencias locales</strong><p>Prueba otra palabra o revisa el glosario completo en la Sección 8 de la Documentación Zero-Black-Box.</p></div>`;
      return;
    }
    lookupResults.innerHTML = filtered
      .map(
        (it) => `
      <div class="lookup-card">
        <span class="lookup-type ${it.kind === "error" ? "is-err" : ""}">${it.kind === "error" ? "PRIMEROS AUXILIOS" : "GLOSARIO"}</span>
        <strong>${it.title}</strong>
        <p>${it.body}</p>
      </div>`
      )
      .join("");
  }
  lookupInput.addEventListener("input", renderLookup);
  renderLookup();
})();
