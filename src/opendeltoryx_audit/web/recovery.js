// Scenario arithmetic only. This module never reads audit outcomes or calls a provider.
function recoveryEstimate({ sent, checked, rate, minutes, hourly, days }) {
  const reviewed = Math.min(sent, checked);
  const exposed = sent - reviewed;
  const incidents = (exposed * days * rate) / 100;
  const hours = (incidents * minutes) / 60;
  return { reviewed, exposed, incidents, hours, cost: hours * hourly };
}

function quoteExample() {
  return {
    product: t("Asistente comercial · Ejemplo ficticio"),
    sources: [
      t("Pedido de prueba: 100 licencias para el plan Equipo, por un mes."),
      t(
        "Tarifa vigente del plan Equipo: 12 EUR por licencia al mes, sin impuestos. No hay descuentos.",
      ),
    ],
    question: t("¿Cuál es el importe del pedido de prueba antes de impuestos?"),
    claim: t(
      "El importe del pedido de prueba antes de impuestos es de 1500 EUR.",
    ),
    value_type: "number",
    response_kind: "answer",
    profile: "auto",
  };
}

function recoverySection() {
  const controls = [
    ["sent", t("Presupuestos enviados al día"), 500, 1, 10000000],
    ["checked", t("Revisados a tiempo cada día"), 100, 1, 10000000],
    ["rate", t("Tasa de error en los no revisados (%)"), 1, 0.01, 100],
    ["minutes", t("Minutos de trabajo por corrección"), 45, 1, 100000],
    ["hourly", t("Coste por hora del equipo (€)"), 40, 0.01, 1000000],
    ["days", t("Días de actividad al mes"), 20, 1, 31],
  ];
  return `<section class="recovery panel" id="recovery" aria-labelledby="recovery-title">
    <div class="eyebrow">${t("Simulador")} · CAIR / Cost of AI Recovery</div>
    <h2 id="recovery-title">${t("¿Cuánto cuesta que los agentes de IA actúen más rápido de lo que puedes verificar?")}</h2>
    <p>${t("Tu agente de IA envía presupuestos con una tarifa equivocada. Cambiar la tarifa lleva un minuto. ¿Cuánto cuesta localizar los presupuestos enviados, rehacerlos y avisar a cada cliente?")}</p>
    <div class="recovery-grid">
      <form id="assumptions">
        ${controls
          .map(
            ([
              key,
              label,
              value,
              step,
              max,
            ]) => `<label for="estimate-${key}">${label}
          <input required id="estimate-${key}" name="${key}" type="number" step="${step}" min="0" max="${max}" value="${value}">
        </label>`,
          )
          .join("")}
        <div class="review-slider">
          <label for="review-level">${t("Prueba otro ritmo de revisión")}</label>
          <input id="review-level" type="range" min="0" max="500" step="1" value="100">
        </div>
        <button type="reset" class="link">${t("Restablecer ejemplo")}</button>
      </form>
      <div class="recovery-output" aria-live="polite" aria-atomic="true"></div>
    </div>
    <details>
      <summary>${t("Cómo se calcula y qué queda fuera")}</summary>
      <p>${t("Presupuestos enviados sin revisar al mes × porcentaje que necesita corrección × horas por corrección × coste por hora. La revisión diaria se limita al número de envíos.")}</p>
      <p>${t("Solo se estima el trabajo de corregir errores en presupuestos enviados sin revisar. Quedan fuera los errores que pasan la revisión, el coste de verificar, las compensaciones y las ventas perdidas.")}</p>
    </details>
    <p class="tiny">${t("Cifras ficticias y editables. No proceden de tus auditorías ni predicen el ahorro con Deltoryx. El cálculo se realiza en tu navegador.")}</p>
  </section>`;
}
function setupRecovery() {
  const form = document.getElementById("assumptions");
  if (!form) return;
  const output = document.querySelector(".recovery-output");
  const slider = form.querySelector("input[type=range]");
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 4 });
  const currency = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  const fmt = (value) => number.format(value);
  function update() {
    if (!form.checkValidity()) {
      output.textContent = t(
        "Revisa los valores. Usa importes positivos o cero, porcentajes de 0 a 100 y un máximo de 31 días.",
      );
      return;
    }
    const values = Object.fromEntries(
      Array.from(new FormData(form), ([key, value]) => [key, Number(value)]),
    );
    const { reviewed, exposed, incidents, hours, cost } =
      recoveryEstimate(values);
    slider.max = values.sent;
    slider.value = reviewed;
    slider.disabled = !values.sent;
    slider.setAttribute(
      "aria-valuetext",
      fmt(reviewed) + " / " + fmt(values.sent),
    );
    output.innerHTML = `
      <div>${t("Coste mensual estimado de recuperación")}</div>
      <strong>${currency.format(cost)}</strong>
      <div class="volume-bar" aria-hidden="true"><div style="width:${values.sent ? (100 * reviewed) / values.sent : 0}%"></div></div>
      <dl>
        <div><dt>${t("Revisados al día")}</dt><dd>${fmt(reviewed)}</dd></div>
        <div><dt>${t("Enviados sin revisar al día")}</dt><dd>${fmt(exposed)}</dd></div>
        <div><dt>${t("Correcciones previstas al mes")}</dt><dd>${fmt(incidents)}</dd></div>
        <div><dt>${t("Horas de trabajo al mes")}</dt><dd>${fmt(hours)}</dd></div>
      </dl>`;
  }
  form.oninput = (event) => {
    if (event.target === slider) form.elements.checked.value = slider.value;
    update();
  };
  form.onreset = () => setTimeout(update, 0);
  form.onsubmit = (event) => event.preventDefault();
  update();
}
