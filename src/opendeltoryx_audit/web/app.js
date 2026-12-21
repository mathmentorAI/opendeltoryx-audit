const $ = (id) => document.getElementById(id),
  esc = (v) =>
    String(v)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
const paths = {
  audit: "M5 3h10l4 4v14H5z M14 3v5h5 M8 14l3 3 5-6",
  compare: "M3 19V9h6v10z M15 19V4h6v15z",
  gear: "M10 3h4l.6 2.2 2.3 1.4 2.3-.6 2 3.5-1.7 1.8v2l1.7 1.6-2 3.5-2.3-.6-2.3 1.2-.6 2h-4l-.6-2-2.3-1.2-2.3.6-2-3.5 1.7-1.6v-2L2.8 9.5l2-3.5 2.3.6 2.3-1.4z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  arrow: "M3 12h17m-7-7 7 7-7 7",
  back: "M21 12H4m7-7-7 7 7 7",
  next: "M9 5l7 7-7 7",
  plus: "M12 4v16M4 12h16",
  play: "M10 8l6 4-6 4z",
  ok: "M7 12l3 3 7-7",
  no: "M8 8l8 8m0-8-8 8",
  i: "M12 11v5m0-9v.5",
  warn: "M12 8v5m0 3v.2",
  dash: "M8 12h8",
  export: "M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
  close: "M6 6l12 12M6 18 18 6",
  folder: "M3 6h7l2 2h9v12H3z",
  shield: "M12 3l8 3v6q0 6-8 10-8-4-8-10V6z M8 12l3 3 5-6",
};
const icon = (k, s = 18) =>
  '<svg width="' +
  s +
  '" height="' +
  s +
  '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  (["play", "ok", "no", "i", "warn", "dash"].includes(k)
    ? '<circle cx="12" cy="12" r="9.5"/>'
    : "") +
  '<path d="' +
  paths[k] +
  '"/></svg>';
const brandSource = "/assets/logo.png";
const logo = '<i class="emblem"><img alt="" src="' + brandSource + '"></i>';
const btn = (a, t, c = "", k = "", end = "") =>
  '<button class="' +
  c +
  '" data-a="' +
  a +
  '">' +
  (k ? icon(k) : "") +
  t +
  (end ? icon(end) : "") +
  "</button>";
const api = async (path, method = "GET", body) => {
  const response = await fetch("/api/" + path, {
    method,
    headers: {
      "X-Audit-Session": document.querySelector("[name=session]").content,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const result = await response.json();
  if (!response.ok)
    throw Error(localError(result.detail) || t("Error del servidor"));
  return result;
};
let cfg,
  rows = [],
  page = "home",
  current,
  origin = "home",
  step = 0,
  form,
  query = "",
  activeGroup = "",
  busy = false;
const prefs = { provider: "", model: "", key: "", repeat: true };
const back = (where, title) => btn(where, title, "link back", "back");
const field = (key, label, value, placeholder = "", type = "text") =>
  `<label for="${key}">${label}</label><input id="${key}" type="${type}" autocomplete="off" placeholder="${esc(placeholder)}" value="${esc(value)}">`;
const area = (key, label, value, hint = "") =>
  `<label for="${key}">${label}</label><textarea id="${key}" maxlength="100000" placeholder="${esc(hint)}">${esc(value)}</textarea>`;
const select = (key, label, values, selected) =>
  `<label for="${key}">${label}</label><select id="${key}">${Object.entries(
    values,
  )
    .map(
      ([v, n]) =>
        `<option value="${esc(v)}" ${selected === v ? "selected" : ""}>${esc(n)}</option>`,
    )
    .join("")}</select>`;
const types = {
  number: t("Número o cantidad"),
  date: t("Fecha"),
  text: t("Texto"),
  boolean: t("Sí o no"),
  weekday: t("Día de la semana"),
  structured: t("Valor estructurado"),
};
const labels = {
  supported: [t("Con respaldo"), 0],
  refuted: [t("Refutada"), 1],
  reproduced_discrepancy: [t("Discrepancia reproducida"), 1],
  unconfirmed_discrepancy: [t("Discrepancia por revisar"), 3],
  rounding_review: [t("Revisar redondeo"), 3],
  review_required: [t("Requiere revisión"), 4],
};
function badge(row) {
  let [text, n] = row.blocked
    ? [t("Sin completar"), 4]
    : row.category === "insufficient_evidence"
      ? [t("Falta evidencia"), 3]
      : row.disposition === "ESCALATE"
        ? [t("Requiere revisión"), 4]
        : labels[row.status] || [t("Sin dictamen"), 4];
  return (
    '<span class="pill s' +
    n +
    '">' +
    icon(["ok", "no", "i", "warn", "dash"][n], 15) +
    text +
    "</span>"
  );
}
const format = (d) =>
  new Date(d).toLocaleString(locale, {
    dateStyle: "short",
    timeStyle: "short",
  });
function dialog(title, content) {
  $("modal").innerHTML =
    '<div class="row"><h2>' +
    esc(title) +
    '</h2><button class="icon" aria-label="' +
    t("Cerrar") +
    '" data-a="close">' +
    icon("close") +
    "</button></div>" +
    content;
  $("modal").showModal();
}
function settings() {
  dialog(
    t("Configurar el auditor"),
    select(
      "provider",
      t("Proveedor de la LLM"),
      Object.fromEntries(Object.keys(cfg.providers).map((k) => [k, t(k)])),
      prefs.provider,
    ) +
      '<div id="options"></div><label><input type="checkbox" id="repeat" ' +
      (prefs.repeat ? "checked" : "") +
      "> " +
      t("Repetir con una derivación nueva") +
      '</label><p class="tiny">' +
      t(
        "La segunda verificación enlazada permite comprobar si Gate reproduce su conclusión. Puede duplicar el consumo.",
      ) +
      '</p><div id="err" class="error"></div>' +
      btn("store", t("Guardar en esta pestaña"), "primary spaced"),
  );
  function update() {
    const name = $("provider").value,
      info = cfg.providers[name];
    $("options").innerHTML =
      field(
        "model",
        t("Modelo"),
        name === prefs.provider ? prefs.model : info.model,
        t("Identificador del modelo"),
      ) +
      field(
        "key",
        t("Clave API"),
        "",
        info.ready
          ? t("Configurada en el servidor o no necesaria")
          : name === prefs.provider && prefs.key
            ? t("Guardada en esta pestaña")
            : t("Clave del proveedor"),
        "password",
      ) +
      '<p class="tiny wrap">' +
      esc(info.url) +
      '</p><p class="tiny">' +
      t(
        "Solo se conserva en memoria. Si eliges un servicio externo, los textos se enviarán a ese proveedor. Configura servidores propios con AUDIT_BASE_URL al iniciar.",
      ) +
      "</p>" +
      (prefs.key && name === prefs.provider
        ? btn("clearKey", t("Olvidar clave de la pestaña"), "link")
        : "");
  }
  $("provider").onchange = update;
  update();
}
function render() {
  const sections = [
    ["history", t("Auditorías"), "audit"],
    ["examples", t("Ejemplos"), "folder"],
    ["makers", t("Para fabricantes de productos de IA"), "shield"],
  ];
  const active = ["compare", "detail"].includes(page) ? "history" : page;
  const navigation = sections
    .map(([id, label, symbol]) =>
      btn(id, label, active === id ? "active" : "", symbol),
    )
    .join("");
  $("bar").innerHTML = [
    btn("home", logo + "OpenDeltoryx<span>Audit</span>", "brand"),
    `<nav>${navigation}</nav>`,
    '<div class="actions right">',
    `<button data-a="settings" class="icon" title="${t("Configurar el auditor")}" aria-label="${t("Configurar el auditor")}">${icon("gear")}</button>`,
    `<a class="download" href="https://github.com/mathmentorAI/opendeltoryx-audit/archive/refs/heads/main.zip" rel="noreferrer">${icon("export", 16)}${t("Descargar")}</a>`,
    "</div>",
  ].join("");
  $("app").innerHTML = {
    home,
    examples: storyPage,
    wizard,
    history: historyView,
    detail,
    compare,
    makers,
    waiting,
  }[page]();
  if (page === "home") {
    setupRecovery();
    setupFlight();
  }
}
function go(next) {
  if (next !== "examples" && location.hash.startsWith("#examples")) {
    history.pushState(null, "", location.pathname + location.search);
  }
  page = next;
  render();
  window.scrollTo(0, 0);
}
function list(data) {
  return data.length
    ? '<div class="panel"><div class="line labels"><span>' +
        t("Pregunta") +
        "</span><span>" +
        t("Producto") +
        "</span><span>" +
        t("Resultado de Gate") +
        '</span><span class="date">' +
        t("Fecha") +
        "</span></div>" +
        data
          .map((x) =>
            btn(
              "open:" + x.id,
              '<span class="title">' +
                esc(x.question) +
                '</span><span class="wrap">' +
                esc(x.product) +
                "</span>" +
                badge(x) +
                '<small class="date">' +
                format(x.created) +
                "</small>" +
                icon("next", 16),
              "line",
            ),
          )
          .join("") +
        "</div>"
    : '<div class="pad panel">' +
        t("Todavía no hay auditorías que mostrar.") +
        "</div>";
}
function howItWorks() {
  const steps = [
    [
      t("Problema"),
      t(
        "Los productos de IA están cambiando el mundo. Pero ¿hasta qué punto podemos confiar en lo que entienden cuando responden y actúan?",
      ),
    ],
    [
      t("Solución"),
      t(
        "A medida que la IA acelera nuestro trabajo, necesitamos aumentar nuestra capacidad de verificación al mismo ritmo.",
      ),
    ],
    [
      "OpenDeltoryx Audit",
      t(
        "Revisa la respuesta de la IA o la acción que propone y comprueba hasta qué punto la respaldan tus fuentes.",
      ),
    ],
  ];
  return `<section aria-labelledby="how-title">
    <h2 class="how-heading" id="how-title">${t("Cómo funciona")}</h2>
    <ol class="panel how-steps">
      ${steps
        .map(
          ([title, text], i) => `<li>
        <h3><span aria-hidden="true">${i + 1}</span>${title}</h3>
        <p>${text}</p>
        ${i === 2 ? btn("examples", t("Ejemplos"), "link", "", "arrow") : ""}
      </li>`,
        )
        .join("")}
    </ol>
  </section>`;
}
function setupFlight() {
  const film = document.querySelector(".flight video");
  const button = document.querySelector(".flight-control");
  const seen = "audit.oryx.seen";
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  function update() {
    const playing = !film.paused && !film.ended;
    const label = playing
      ? bilingual("Pausar animación", "Pause animation")
      : bilingual("Reproducir animación", "Play animation");
    button.title = label;
    button.setAttribute("aria-label", label);
    button.innerHTML = `<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor"><path d="${playing ? "M4 2h3v12H4zM9 2h3v12H9z" : "M4 2l10 6-10 6z"}"/></svg>`;
    film.parentElement.classList.toggle("finished", film.ended || !film.currentTime && !playing);
  }
  function play() {
    if (!film.src) film.src = "/assets/oryx.mp4";
    film.muted = true;
    film.play().catch(update);
  }
  button.onclick = () => film.paused ? play() : film.pause();
  film.onpause = film.onended = film.onplay = update;
  film.onplaying = () => {
    try { localStorage.setItem(seen, "1"); } catch {}
  };
  film.onerror = () => {
    film.hidden = button.hidden = true;
    film.parentElement.classList.add("finished");
  };
  update();
  let first = true;
  try { first = !localStorage.getItem(seen); } catch {}
  if (first && !motion.matches && !navigator.connection?.saveData) play();
}

function home() {
  return (
    '<section class="hero">' +
    $("hero").innerHTML +
    "<article><h1>" +
    t("Todos los productos de IA hacen promesas.") +
    "<span>" +
    t("Compruébalas.") +
    "</span></h1><p>" +
    t(
      "En un mundo de wrappers, agentes y harnesses de IA, OpenDeltoryx Audit te permite verificar la calidad de los sistemas de IA según tus propios criterios.",
    ) +
    '</p><div class="actions">' +
    btn("new", t("Nueva auditoría"), "primary", "plus") +
    btn("examples", t("Ejemplos"), "secondary", "folder") +
    '</div><div class="ownership">' +
    icon("shield", 16) +
    t("Gratis. En tu equipo. Tus modelos. Tus datos.") +
    '</div><a class="cost-link" href="#recovery">' +
    t("Estima el coste de verificar tarde") +
    icon("arrow", 16) +
    "</a></article></section>" +
    howItWorks() +
    recoverySection() +
    '<p class="tiny">' +
    t(
      "El historial se guarda en tu equipo. Si eliges un modelo externo, su proveedor recibirá los textos. Revisa las evidencias antes de decidir.",
    ) +
    "</p>"
  );
}
function comparisonGroups() {
  const groups = new Map();
  for (const row of rows) {
    if (!groups.has(row.group)) groups.set(row.group, []);
    groups.get(row.group).push(row);
  }
  for (const [key, entries] of groups) {
    if (entries.length < 2) groups.delete(key);
  }
  return groups;
}
function historyView() {
  return (
    back("home", t("Inicio")) +
    '<div class="row"><h2>' +
    t("Auditorías") +
    "</h2>" +
    btn("new", t("Nueva auditoría"), "primary", "plus") +
    "</div>" +
    (comparisonGroups().size
      ? btn("compare", t("Comparar productos"), "link", "compare")
      : "") +
    field("search", t("Buscar por producto o pregunta"), query) +
    '<div id="rows" class="spaced">' +
    filtered() +
    "</div>"
  );
}
function filtered() {
  return list(
    rows.filter((x) =>
      (x.product + " " + x.question)
        .toLowerCase()
        .includes(query.toLowerCase()),
    ),
  );
}
function start(data) {
  form = data
    ? structuredClone(data)
    : {
        sources: [""],
        product: "",
        question: "",
        claim: "",
        value_type: "text",
        response_kind: "answer",
        profile: "auto",
      };
  step = 0;
  go("wizard");
}
function wizard() {
  const steps = [t("Fuentes"), t("Pregunta"), t("Respuesta")];
  let content =
    step === 0
      ? form.sources
          .map(
            (v, i) =>
              area(
                "src" + i,
                t("Fuente ") + (i + 1),
                v,
                t("Pega el texto que pudo consultar el producto…"),
              ) + (i ? btn("remove:" + i, t("Quitar fuente"), "link") : ""),
          )
          .join("") +
        (form.sources.length < 10
          ? btn("more", t("Añadir otra fuente"), "link", "plus")
          : "")
      : step === 1
        ? area("question", t("Pregunta original"), form.question) +
          select(
            "value_type",
            t("¿Qué tipo de respuesta esperabas?"),
            types,
            form.value_type,
          ) +
          select(
            "profile",
            t("Perfil de unidades"),
            {
              auto: t("Automático"),
              physical: t("Magnitudes físicas"),
              standard: t("Estándar"),
              es: t("Español"),
            },
            form.profile,
          )
        : field(
            "product",
            t("Producto evaluado"),
            form.product,
            t("Nombre o versión"),
          ) +
          area("claim", t("Respuesta original"), form.claim) +
          select(
            "response_kind",
            t("Tipo de respuesta"),
            {
              answer: t("Respuesta"),
              abstention: t("El producto se abstuvo de responder"),
            },
            form.response_kind,
          ) +
          '<div class="notice wrap"><b>Auditor · ' +
          esc(prefs.model || t("Configura un modelo")) +
          "</b> " +
          btn("settings", t("Cambiar"), "link", "gear") +
          "<br>" +
          t("Se enviarán las fuentes, pregunta y respuesta a ") +
          esc(cfg.providers[prefs.provider].url) +
          ". " +
          (prefs.repeat
            ? t("Dos verificaciones enlazadas")
            : t("Una verificación")) +
          t(
            " con tu cuenta. Puede generar cargos. Los textos y recibos se guardan en este equipo.",
          ) +
          "</div>";
  return (
    '<div class="narrow">' +
    back("home", t("Inicio")) +
    '<div class="row">' +
    steps
      .map(
        (x, i) =>
          '<div class="step ' +
          (i <= step ? "current" : "") +
          '"><b>' +
          (i < step ? "✓" : i + 1) +
          "</b>" +
          x +
          "</div>",
      )
      .join('<div class="rule"></div>') +
    '</div><div class="panel spaced"><div class="pad"><h1>' +
    [
      t("¿Qué fuentes tenía el producto?"),
      t("¿Qué pregunta pusiste a prueba?"),
      t("¿Qué respondió el producto?"),
    ][step] +
    "</h1>" +
    (form.row
      ? "<p>" +
        t("Basado en MedCalc Verified · Fila ") +
        form.row +
        " · " +
        t("Texto adaptado") +
        "</p>"
      : "") +
    content +
    (step === 0
      ? '<p class="tiny">' +
        t(
          "Usa texto sin información sensible. El historial local no está cifrado.",
        ) +
        "</p>"
      : "") +
    '<div class="error" id="err" role="alert"></div></div><div class="row foot">' +
    (step
      ? btn("prev", t("Atrás"), "link", "back")
      : btn("examples", t("Ejemplos"), "link", "folder")) +
    btn(
      "next",
      step < 2 ? t("Continuar") : t("Verificar con Gate"),
      "primary",
      "",
      "arrow",
    ) +
    "</div></div></div>"
  );
}
function waiting() {
  return (
    '<div role="status" class="pitch"><progress></progress><h2>' +
    t("Gate está revisando las fuentes y la respuesta") +
    "</h2><p>" +
    t(
      "El modelo está construyendo una derivación nueva. El proceso puede tardar varios minutos. Mantén esta pestaña abierta.",
    ) +
    "</p></div>"
  );
}
async function submit() {
  if (!prefs.model || (!prefs.key && !cfg.providers[prefs.provider].ready))
    return settings();
  busy = true;
  go("waiting");
  try {
    current = await api("audits", "POST", { evidence: form, ...prefs });
    rows = await api("audits");
    origin = "home";
    go("detail");
  } catch (e) {
    go("wizard");
    $("err").textContent = e.message;
  } finally {
    busy = false;
  }
}
function compare() {
  const groups = comparisonGroups();
  if (!groups.has(activeGroup)) activeGroup = groups.keys().next().value;
  const data = groups.get(activeGroup) || [];
  return (
    back("history", t("Auditorías")) +
    '<div class="row"><h1 style="font-size:32px">' +
    t("Comparar productos") +
    "</h1>" +
    (data.length
      ? btn("print", t("Exportar PDF"), "secondary noprint", "export")
      : "") +
    "</div><p>" +
    t(
      "Compara cómo responde cada producto a la misma pregunta. Agrupamos las respuestas por fuentes, pregunta, tipo de dato y perfil de unidades. Comprueba también qué modelo hizo la auditoría.",
    ) +
    "</p>" +
    (data.length
      ? select(
          "group",
          t("Escenario"),
          Object.fromEntries(
            [...groups].map(([key, v]) => [
              key,
              v[0].question + " · " + key.slice(0, 6),
            ]),
          ),
          activeGroup,
        ) +
        '<div class="spaced panel pad wrap"><h3>' +
        esc(data[0].question) +
        "</h3>" +
        data
          .map(
            (x) =>
              '<div class="row proof spaced"><div class="wrap"><b>' +
              esc(x.product) +
              '</b><p class="tiny">' +
              format(x.created) +
              " · " +
              esc(t(x.config.provider) + " / " + x.config.model) +
              " · " +
              (x.config.repeat ? t("Con repetición") : t("Sin repetición")) +
              "</p></div>" +
              badge(x) +
              btn(
                "open:" + x.id,
                t("Ver detalle"),
                "link noprint",
                "",
                "next",
              ) +
              "</div>",
          )
          .join("") +
        btn(
          "reuse:" + data[0].id,
          t("Añadir otra respuesta"),
          "primary noprint",
          "plus",
        ) +
        "</div>"
      : '<div class="spaced">' +
        btn("new", t("Crear la primera auditoría"), "primary") +
        "</div>") +
    "<p>" +
    t(
      "Los fallos del auditor o del proveedor no califican al producto evaluado.",
    ) +
    "</p>"
  );
}

const quote = (label, v) =>
  '<h3 class="spaced">' +
  esc(label) +
  '</h3><div class="quote">' +
  esc(v) +
  "</div>";
const fold = (title, body) =>
  '<details class="proof"><summary>' +
  esc(title) +
  "</summary>" +
  body +
  "</details>";
const pretty = (obj) =>
  '<pre class="quote">' + esc(JSON.stringify(obj, null, 2)) + "</pre>";
function summaryText(d) {
  if (language === "es")
    return d.human_summary || t("Consulta el recibo para ver los detalles.");
  if (d.escalation_category === "insufficient_evidence")
    return "The available evidence is insufficient to settle the claim.";
  if (d.disposition === "ESCALATE")
    return "Gate requested review. See the receipt for details.";
  return (
    {
      supported: "The derivation supports the answer under the cited premises.",
      refuted:
        "The derivation contradicts the answer under the cited premises.",
      reproduced_discrepancy:
        "A linked check reproduced the discrepancy. Review the evidence before using the alternative.",
      unconfirmed_discrepancy:
        "Gate found a discrepancy that has not been independently reproduced.",
      rounding_review:
        "The difference may be due to rounding. Check the requested precision.",
    }[d.answer_resolution?.status] ||
    "Review the evidence and the original Gate receipt."
  );
}
function receiptView(r, i) {
  let d = r.decision.payload,
    v = r.verification.payload,
    o = d.objective_resolution || {},
    cert = o.certificate;
  return (
    '<div class="panel pad spaced wrap"><div class="row"><h2>' +
    t("Verificación ") +
    (i + 1) +
    "</h2>" +
    badge({
      status: d.answer_resolution?.status,
      disposition: d.disposition,
      category: d.escalation_category,
      blocked: d.escalation_category === "infrastructure_error",
    }) +
    "</div><p>" +
    esc(summaryText(d)) +
    "</p>" +
    '<p class="tiny">' +
    esc(
      [
        d.disposition,
        d.escalation_category,
        v.derivation_status,
        d.answer_resolution?.status,
        o.status,
      ]
        .filter(Boolean)
        .join(" · "),
    ) +
    "</p>" +
    (cert
      ? '<div class="notice"><b>' +
        t("Conclusión reproducida para revisión · Grado ") +
        esc(cert.grade) +
        "</b>" +
        pretty(cert.answer) +
        "</div>"
      : "") +
    (v.goals || [])
      .map(
        (g, j) =>
          '<div class="box spaced"><b>' +
          t("Objetivo ") +
          (j + 1) +
          " · " +
          esc(g.formal_comparison) +
          "</b><p>" +
          esc(g.target?.original_quote || "") +
          '</p><p class="tiny">' +
          t("Grado ") +
          esc(g.reliability?.grade || "—") +
          " · " +
          esc(g.proof_verdict || "") +
          "</p>" +
          (g.conclusion
            ? quote(
                t("Conclusión de esta derivación"),
                g.conclusion.value !== undefined
                  ? JSON.stringify(g.conclusion.value) +
                      " " +
                      (g.conclusion.unit || "")
                  : JSON.stringify(g.conclusion),
              )
            : "") +
          fold(
            t("Premisas, reglas y operaciones"),
            pretty(g.proof || g.verified_steps || {}),
          ) +
          fold(t("Condiciones y supuestos"), pretty(g.assumptions || [])) +
          "</div>",
      )
      .join("") +
    fold(
      t("Motivos y obligaciones"),
      pretty({
        reasons: d.reasons,
        issues: v.issues,
        progress: d.objective_progress,
        confidence_interval: d.confidence_interval,
      }),
    ) +
    fold(t("Recibo de Gate y propuestas del modelo"), pretty(r)) +
    "</div>"
  );
}
function detail() {
  let x = current,
    ev = x.evidence;
  return (
    '<div class="narrow wrap"><div class="row noprint">' +
    back(
      origin,
      origin === "compare"
        ? t("Comparar")
        : origin === "history"
          ? t("Historial")
          : t("Inicio"),
    ) +
    '<div class="actions">' +
    btn("json", t("Recibo JSON"), "link", "export") +
    btn("print", "PDF", "link", "export") +
    '</div></div><div class="panel pad"><div class="eyebrow">OpenDeltoryx Audit · ' +
    format(x.created) +
    "</div><h2>" +
    esc(ev.product) +
    "</h2><p>" +
    esc(ev.question) +
    "</p>" +
    quote(t("Respuesta original"), ev.claim) +
    '<div class="spaced">' +
    ev.sources
      .map((v, i) =>
        fold(t("Fuente ") + (i + 1), '<div class="quote">' + esc(v) + "</div>"),
      )
      .join("") +
    '</div><p class="tiny">' +
    esc(
      t(x.config.provider) + " · " + x.config.model + " · " + x.config.prompt,
    ) +
    "</p>" +
    (x.blocked
      ? '<div class="notice error">' +
        t("Auditoría incompleta. ") +
        esc(localError(x.blocked)) +
        t(" No se atribuye al producto.") +
        "</div>"
      : "") +
    "</div>" +
    x.receipts.map(receiptView).join("") +
    '<p class="tiny">' +
    t(
      "El modelo interpreta las fuentes. Revisa las condiciones y las discrepancias antes de tomar decisiones. Gate no autoriza acciones.",
    ) +
    '</p><div class="actions spaced noprint">' +
    btn("reuse:" + x.id, t("Auditar otra respuesta"), "primary", "plus") +
    btn("retry", t("Repetir"), "secondary") +
    btn("delete", t("Eliminar"), "link") +
    "</div></div>"
  );
}
function makers() {
  return `<section class="pitch">
<img src="${brandSource}" alt="Deltoryx">
<div class="eyebrow">${t("Deltoryx Gate para fabricantes de productos de IA")}</div>
<h1>${t("No hacemos tu IA más inteligente.")}<span>${t("La hacemos más confiable.")}</span></h1>
<p>${t("Tus clientes quieren comprobar lo que promete tu producto. Integra Deltoryx Gate para revisar cada respuesta antes de entregarla y mostrarles qué datos la respaldan, cómo se calculó y qué queda por verificar.")}</p>
<p>${t("Si tu agente envía un presupuesto en segundos, ¿puedes comprobar la tarifa antes de que llegue al cliente? Mide también cuánto tarda tu equipo en corregir los que ya salieron.")}</p>
<div class="actions"><a class="secondary" target="_blank" rel="noopener noreferrer" href="https://github.com/mathmentorAI/deltoryx-platform-v1/blob/main/docs/quickstart-integration.md">${t("Guía de integración ↗")}</a></div>
</section><p class="independent">${t("El comprador elige sus fuentes y su modelo auditor. Usar Gate no otorga ninguna ventaja en la evaluación.")}</p>`;
}
document.addEventListener("input", (e) => {
  let k = e.target.id;
  if (k === "search") {
    query = e.target.value;
    $("rows").innerHTML = filtered();
  }
  if (page === "wizard") {
    if (k.startsWith("src")) form.sources[+k.slice(3)] = e.target.value;
    if (
      [
        "question",
        "product",
        "value_type",
        "profile",
        "response_kind",
        "claim",
      ].includes(k)
    )
      form[k] = e.target.value;
  }
});
document.addEventListener("change", (e) => {
  if (e.target.id === "group") {
    activeGroup = e.target.value;
    render();
  }
});
$("modal").addEventListener("close", () => {
  $("modal").replaceChildren();
});
document.addEventListener("click", async (e) => {
  let a = e.target.closest("button")?.dataset.a;
  if (!a || busy) return;
  const [act, id] = a.split(":");
  try {
    if (["home", "compare", "history", "makers"].includes(a)) {
      query = "";
      go(a);
    }
    if (a === "settings") settings();
    if (a === "clearKey") {
      prefs.key = "";
      $("key").value = "";
      $("key").placeholder = t("Clave del proveedor");
    }
    if (a === "store") {
      if (!$("model").value.trim()) {
        $("err").textContent = t("Escribe el identificador de tu modelo.");
        return;
      }
      prefs.key =
        $("key").value.trim() ||
        ($("provider").value === prefs.provider ? prefs.key : "");
      prefs.provider = $("provider").value;
      prefs.model = $("model").value.trim();
      prefs.repeat = $("repeat").checked;
      $("modal").close();
      render();
    }
    if (a === "close") $("modal").close();
    if (a === "new") start();
    if (a === "examples") dialog(t("Ejemplos"), storyMenu());
    if (act === "story") {
      $("modal").close();
      openStory(id);
    }
    if (act === "try") {
      const story = caseLibrary().find((item) => item.id === id);
      if (story) start(story.input);
    }
    if (a === "more") {
      form.sources.push("");
      render();
      $("src" + (form.sources.length - 1)).focus();
    }
    if (act === "remove") {
      form.sources.splice(+id, 1);
      render();
    }
    if (a === "prev") {
      step--;
      go("wizard");
    }
    if (a === "next") {
      let values = [form.sources, [form.question], [form.product, form.claim]][
        step
      ];
      if (values.some((v) => !v.trim())) {
        $("err").textContent = t("Completa los campos antes de continuar.");
        return;
      }
      if (step < 2) {
        step++;
        go("wizard");
      } else await submit();
    }
    if (act === "open") {
      current = await api("audits/" + id);
      origin = page;
      go("detail");
    }
    if (act === "reuse") {
      const copy = (await api("audits/" + id)).evidence;
      start({ ...copy, product: "", claim: "", response_kind: "answer" });
      step = 2;
      go("wizard");
    }
    if (a === "retry") start(current.evidence);
    if (a === "delete")
      dialog(
        t("¿Eliminar la auditoría?"),
        "<p>" +
          t("Se borrará del historial local, incluidos sus recibos.") +
          '</p><div class="actions spaced">' +
          btn("close", t("Cancelar"), "secondary") +
          btn("confirm", t("Eliminar"), "primary") +
          "</div>",
      );
    if (a === "confirm") {
      await api("audits/" + current.id, "DELETE");
      $("modal").close();
      rows = await api("audits");
      current = null;
      go("home");
    }
    if (a === "print") window.print();
    if (a === "json") {
      const link = document.createElement("a");
      link.download = "audit-" + current.id + ".json";
      link.href = URL.createObjectURL(
        new Blob([JSON.stringify(current, null, 2)], {
          type: "application/json",
        }),
      );
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    }
  } catch (err) {
    dialog(t("No se pudo completar"), "<p>" + esc(err.message) + "</p>");
  }
});
let printOpen = [];
window.onbeforeprint = () => {
  printOpen = [...document.querySelectorAll("details:not([open])")].filter(
    (d) => d.querySelector("summary").textContent.startsWith(t("Fuente ")),
  );
  printOpen.forEach((d) => (d.open = true));
};
window.onafterprint = () => printOpen.forEach((d) => (d.open = false));
async function init() {
  cfg = await api("settings");
  rows = await api("audits");
  prefs.provider =
    Object.keys(cfg.providers).find(
      (x) => cfg.providers[x].ready && x !== "Servidor propio",
    ) || "Google Gemini";
  prefs.model = cfg.providers[prefs.provider].model;
  if (location.hash.startsWith("#examples")) page = "examples";
  render();
  window.addEventListener("hashchange", () => {
    if (busy) return;
    if (location.hash.startsWith("#examples")) {
      go("examples");
    } else if (page === "examples") go("home");
  });
}
init().catch(() => {
  $("app").textContent = t(
    "No hay conexión con el servidor local de Audit. Inícialo y recarga esta página.",
  );
});
