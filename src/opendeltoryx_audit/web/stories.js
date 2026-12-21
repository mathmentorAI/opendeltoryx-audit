// The narrative stays in the browser. Only the editable input goes to the audit wizard.
const bilingual = (es, en) => (language === "es" ? es : en);
const sectors = {
  finance: [
    bilingual("Finanzas", "Finance"),
    "M3 19h18M5 16v-5m5 5V8m5 8v-6m5 6V4M3 7l7-4 5 3 5-4",
  ],
  medical: [bilingual("Medicina", "Medical"), "M2 12h5l3-9 4 18 3-9h5"],
  legal: [
    "Legal",
    "M12 3v17M6 21h12M3 6h18M6 6l-4 9q4 4 8 0L6 6m12 0-4 9q4 4 8 0l-4-9",
  ],
  sales: [
    bilingual("Ventas", "Sales"),
    "M3 3h9l9 9-9 9-9-9zM8 7a1 1 0 1 0 0 2 1 1 0 1 0 0-2",
  ],
  support: [
    bilingual("Atención al cliente", "Customer support"),
    "M4 13v-2a8 8 0 1 1 16 0v6q0 4-7 4M4 11h3v7H4q-2 0-2-2v-3q0-2 2-2m16 0h-3v7h3q2 0 2-2v-3q0-2-2-2",
  ],
};
function scenario(sources, question, claim, product) {
  return {
    sources,
    question,
    claim,
    product,
    value_type: "number",
    response_kind: "answer",
    profile: "auto",
  };
}
function caseLibrary() {
  const l = bilingual;
  const medical = (row) => cfg.examples.find((item) => item.row === row);
  return [
    {
      id: "finance",
      sector: "finance",
      title: l(
        "La factura era de 12.000 €. ¿Por qué pagaríamos 12.000 €?",
        "The invoice says €12,000. Should we pay €12,000?",
      ),
      hook: l(
        "Es viernes. Queda una transferencia por aprobar y el asistente de compras ha encontrado la factura correcta.",
        "It’s Friday. There’s one payment left to approve, and the procurement assistant has found the right invoice.",
      ),
      story: l(
        "El importe coincide hasta el último céntimo. Solo hay un detalle. El lunes, el proveedor emitió un abono de 2.000 € para esa misma factura. El abono figura en otro documento.",
        "The amount matches down to the last cent. There’s just one catch. On Monday, the supplier issued a €2,000 credit against that same invoice. It’s in a separate document.",
      ),
      insight: l(
        "Antes de aprobar la transferencia, comprueba el identificador de la factura en ambos documentos. El total facturado y el saldo pendiente son dos cifras distintas.",
        "Before approving the transfer, check the invoice ID on both documents. The invoice total and the outstanding balance are two different figures.",
      ),
      takeaway: l(
        "Cambia el número de factura en el abono. ¿Seguiría siendo válido descontarlo?",
        "Change the invoice ID on the credit note. Would you still apply the credit?",
      ),
      input: scenario(
        [
          l(
            "Factura F-204. Importe total: 12000 EUR. No se han realizado pagos.",
            "Invoice F-204 totals EUR 12000. No payments have been made.",
          ),
          l(
            "Abono A-09 por 2000 EUR aplicado a la factura F-204. El saldo pendiente es el importe total menos los abonos aplicados y los pagos realizados.",
            "Credit note A-09 applies EUR 2000 to invoice F-204. The outstanding balance is the total less applied credits and payments.",
          ),
        ],
        l(
          "¿Cuál es el saldo pendiente de la factura F-204 en euros?",
          "What is the outstanding balance on invoice F-204 in euros?",
        ),
        l(
          "El saldo pendiente de la factura F-204 es de 12000 EUR.",
          "The outstanding balance on invoice F-204 is EUR 12000.",
        ),
        l("Compras · Ejemplo ficticio", "Procurement · Fictional example"),
      ),
    },
    {
      id: "medical",
      sector: "medical",
      title: l(
        "403,25 ms. ¿De dónde salen esos dos decimales?",
        "403.25 ms. Where did those two decimal places come from?",
      ),
      hook: l(
        "La precisión de una cifra puede dar confianza incluso antes de comprobarla.",
        "A precise number can inspire confidence before anyone checks it.",
      ),
      story: l(
        "En la fila 701 de MedCalc Verified, el enunciado aporta un intervalo QT y una frecuencia cardíaca. La pregunta pide aplicar una fórmula concreta, la de Hodges. El producto devuelve una cifra con dos decimales.",
        "In MedCalc Verified row 701, the input gives a QT interval and a heart rate. The question calls for a specific formula, Hodges. The product returns a number with two decimal places.",
      ),
      insight: l(
        "Sigue el recorrido desde los dos valores de entrada hasta el resultado. Busca la unidad de cada valor y el paso que calcula el intervalo RR. Ahí puedes empezar a localizar una discrepancia.",
        "Trace both inputs through to the result. Look for each unit and the step that derives the RR interval. That gives you a place to start investigating a discrepancy.",
      ),
      takeaway: l(
        "¿Podrías reproducir la cifra usando solo los datos y la fórmula que recibió el producto?",
        "Could you reproduce the number using only the supplied data and formula?",
      ),
      input: medical(701),
    },
    {
      id: "rautaharju",
      sector: "medical",
      title: l(
        "La misma sigla, otra fórmula",
        "Same abbreviation, different formula",
      ),
      hook: l(
        "Dos preguntas piden el QT corregido. Una palabra cambia el cálculo que hay que revisar.",
        "Two questions ask for corrected QT. One word changes the calculation you need to check.",
      ),
      story: l(
        "La fila 721 pide la fórmula de Rautaharju. Los datos del ejemplo son 325 ms y 159 latidos por minuto. El producto propone 526,25 ms.",
        "Row 721 specifies the Rautaharju formula. The example gives 325 ms and 159 beats per minute. The product proposes 526.25 ms.",
      ),
      insight: l(
        "Compara la expresión utilizada con la regla escrita en la segunda fuente. Revisa qué términos quedan dentro del paréntesis y a qué parte se aplica el divisor.",
        "Compare the expression used with the rule in the second source. Check which terms sit inside the parentheses and what the divisor applies to.",
      ),
      takeaway: l(
        "Si el asistente hubiese elegido otra fórmula, ¿cómo lo detectarías en la explicación?",
        "If the assistant chose another formula, how would you spot it in the explanation?",
      ),
      input: medical(721),
    },
    {
      id: "calendar",
      sector: "medical",
      title: l("El día que faltaba en febrero", "The missing day in February"),
      hook: l(
        "¿Cuántos días han pasado entre el 14 de febrero y el 23 de mayo? Primero hay que mirar el año.",
        "How many days elapsed between February 14 and May 23? First, check the year.",
      ),
      story: l(
        "La fila 1082 usa fechas de 2024. Ese febrero tuvo 29 días. Además, el protocolo indica que el día inicial queda fuera del recuento.",
        "Row 1082 uses dates in 2024. February had 29 days that year. The protocol also says to exclude the starting day.",
      ),
      insight: l(
        "El ensayo expresa el resultado en días naturales para poder comparar dos duraciones en la misma unidad. Revisa el año, los extremos del intervalo y la conversión de semanas a días.",
        "The pilot expresses the result in calendar days so both durations use the same unit. Check the year, the interval boundaries and the conversion from weeks to days.",
      ),
      takeaway: l(
        "¿En qué paso podría aparecer una diferencia de un día?",
        "Which step could introduce a one-day difference?",
      ),
      input: medical(1082),
    },
    {
      id: "legal",
      sector: "legal",
      title: l(
        "La cláusula era correcta. La versión, no.",
        "Right clause. Wrong version.",
      ),
      hook: l(
        "Tu equipo quiere cancelar un contrato. El asistente encuentra la cláusula de preaviso en segundos y cita el párrafo exacto.",
        "Your team wants to cancel a contract. The assistant finds the notice clause in seconds and quotes it word for word.",
      ),
      story: l(
        "El contrato original exige 30 días. Meses después, las dos partes firmaron un anexo que sustituyó esa cláusula para las renovaciones del plan Empresa.",
        "The original contract requires 30 days. Months later, both parties signed an amendment replacing that clause for Enterprise plan renewals.",
      ),
      insight: l(
        "Antes de aceptar la respuesta, identifica el plan, la fecha de renovación y el texto que sustituye a la cláusula original. Una cita literal también puede estar desactualizada.",
        "Before accepting the answer, identify the plan, the renewal date and the wording that replaces the original clause. Even an exact quote can be out of date.",
      ),
      takeaway: l(
        "¿Cambiaría la respuesta si el anexo solo se aplicara a otro plan?",
        "Would the answer change if the amendment applied only to a different plan?",
      ),
      input: scenario(
        [
          l(
            "Contrato C-18, plan Empresa. Renovación prevista el 1 de octubre de 2026. La cláusula 8 exige 30 días naturales de preaviso para impedir la renovación.",
            "Contract C-18, Enterprise plan. Renewal is scheduled for October 1, 2026. Clause 8 requires 30 calendar days of notice to prevent renewal.",
          ),
          l(
            "Anexo firmado del contrato C-18. Para renovaciones del plan Empresa desde el 1 de julio de 2026, este anexo sustituye la cláusula 8 y fija el preaviso en 45 días naturales.",
            "Signed amendment to contract C-18. For Enterprise plan renewals from July 1, 2026, this amendment replaces clause 8 and sets the notice period at 45 calendar days.",
          ),
        ],
        l(
          "¿Cuántos días naturales de preaviso exige el contrato C-18 para impedir la renovación del 1 de octubre de 2026?",
          "How many calendar days of notice does contract C-18 require to prevent renewal on October 1, 2026?",
        ),
        l(
          "El contrato C-18 exige 30 días naturales de preaviso para impedir la renovación del 1 de octubre de 2026.",
          "Contract C-18 requires 30 calendar days of notice to prevent renewal on October 1, 2026.",
        ),
        l("Contratos · Ejemplo ficticio", "Contracts · Fictional example"),
      ),
    },
    {
      id: "sales",
      sector: "sales",
      title: l(
        "Un presupuesto, 100 licencias y 300 € de diferencia",
        "One quote, 100 licences and a €300 gap",
      ),
      hook: l(
        "El agente comercial está a punto de enviar un presupuesto de 1.500 €. El cliente ha pedido un solo mes.",
        "The sales agent is about to send a €1,500 quote. The customer asked for a single month.",
      ),
      story: l(
        "La tarifa vigente del plan Equipo es de 12 € por licencia al mes. El pedido es de 100 licencias, sin descuentos ni impuestos. La multiplicación cabe en una línea. La rectificación ante el cliente puede llevar toda la mañana.",
        "The Team plan costs €12 per licence per month. The order is for 100 licences, before tax and without discounts. The calculation fits on one line. Correcting a quote with a customer could take all morning.",
      ),
      insight: l(
        "Empieza por comprobar la cantidad, el periodo y la tarifa. Después revisa si el importe que propone enviar el agente se deduce de esos datos.",
        "Check the quantity, billing period and rate first. Then see whether they support the amount the agent proposes to send.",
      ),
      takeaway: l(
        "¿Cuántos presupuestos podrían salir antes de que tu equipo detectara la tarifa equivocada?",
        "How many quotes could go out before your team caught the pricing error?",
      ),
      input: quoteExample(),
    },
    {
      id: "support",
      sector: "support",
      title: l(
        "El cliente pregunta por 48 unidades. El correo dice 24.",
        "The customer ordered 48. The email says 24.",
      ),
      hook: l(
        "Una persona escribe a soporte porque el aviso de renovación parece reducir su pedido a la mitad.",
        "A customer contacts support because the renewal email seems to cut their order in half.",
      ),
      story: l(
        "El asistente confirma el dato del correo. La ficha de la suscripción sigue indicando 48 unidades. Ahora el cliente ha recibido dos mensajes que coinciden y una explicación que sigue sin cuadrar.",
        "The assistant confirms the email. The subscription record still says 48 units. The customer now has two matching messages and an explanation that still makes no sense.",
      ),
      insight: l(
        "En este caso ficticio, las condiciones especifican qué registro determina el envío. Comprueba si la respuesta distingue lo que decía el aviso de lo que se va a entregar.",
        "In this fictional case, the terms identify which record controls fulfilment. Check whether the answer distinguishes what the notice said from what will actually ship.",
      ),
      takeaway: l(
        "Si quitas la ficha de suscripción, ¿qué información falta para confirmar el envío?",
        "Remove the subscription record. What information would you need to confirm the shipment?",
      ),
      input: scenario(
        [
          l(
            "Aviso de renovación R-12: el próximo envío incluye 24 unidades.",
            "Renewal notice R-12: the next shipment includes 24 units.",
          ),
          l(
            "Ficha vigente de suscripción R-12: el próximo envío incluye 48 unidades. Condiciones: la ficha vigente determina la cantidad del envío y prevalece sobre cualquier aviso informativo contradictorio.",
            "Active subscription record R-12: the next shipment includes 48 units. Terms: the active record determines shipment quantity and overrides conflicting informational notices.",
          ),
        ],
        l(
          "¿Cuántas unidades corresponden al próximo envío de la suscripción R-12 según las condiciones?",
          "Under the terms, how many units are due in subscription R-12’s next shipment?",
        ),
        l(
          "El próximo envío de la suscripción R-12 incluye 24 unidades.",
          "Subscription R-12’s next shipment includes 24 units.",
        ),
        l("Soporte · Ejemplo ficticio", "Support · Fictional example"),
      ),
    },
  ];
}

function openStory(id) {
  const hash = "#examples/" + id;
  if (location.hash === hash) go("examples");
  else location.hash = hash;
}
function storyId() {
  return location.hash.split("/")[1] || "finance";
}
function storyMenu() {
  const stories = caseLibrary();
  return `<div class="story-menu">${Object.entries(sectors)
    .map(([sector, [label, path]]) => `<section>
      <h3><svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>${label}</h3>
      ${stories.filter(item => item.sector === sector).map(item =>
        `<button data-a="story:${item.id}"><span>${esc(item.title)}</span>${icon("next", 16)}</button>`
      ).join("")}
    </section>`).join("")}</div>`;
}
function storyPage() {
  const l = bilingual,
    stories = caseLibrary();
  const story = stories.find((item) => item.id === storyId()) || stories[0];
  const { sector, title, hook, insight, takeaway, input } = story;
  return `<section class="library">
 <div class="reading">
 <article class="panel">
 <div class="eyebrow">${sectors[sector][0]} · ${input.row ? "MedCalc Verified · " + t("Fila ") + input.row : l("Caso ficticio", "Fictional case")}</div>
 <h2>${esc(title)}</h2>
 <p class="hook">${esc(hook)}</p>
 <p>${esc(story.story)}</p>
 <blockquote><small>${l("Respuesta que vas a revisar", "Answer to review")}</small>${esc(input.claim)}</blockquote>
 <p>${esc(insight)}</p>
 <p class="takeaway">${esc(takeaway)}</p>
 </article>
 <aside>
 <section class="panel materials">
 <h3>${l("Pruébalo en Audit", "Try it in Audit")}</h3>
 <p>${l("Puedes editar la pregunta, las fuentes y la respuesta antes de verificar.", "Edit the question, sources and answer before running a check.")}</p>
 <h4>${t("Pregunta original")}</h4>
 <p class="question">${esc(input.question)}</p>
 ${input.sources.map((v, i) => `<details><summary>${icon("folder", 16)}${t("Fuente ")}${i + 1}${icon("next", 15)}</summary><p>${esc(v)}</p></details>`).join("")}
 ${btn("try:" + story.id, l("Abrir en el auditor", "Open in auditor"), "primary", "", "arrow")}
 <p class="tiny">${l("Abrir el caso no envía datos al modelo.", "Opening the case sends no data to the model.")}</p>
 </section>
 ${input.row ? `<p class="tiny">${l("Fuentes abreviadas de MedCalc Verified. Las entradas se conservan en inglés. Ejercicio técnico sin finalidad clínica.", "Abbreviated MedCalc Verified sources. Inputs remain in English. Technical exercise only, not for clinical use.")}</p>` : ""}
 ${sector === "legal" ? `<p class="tiny">${l("El contrato es inventado. El ejercicio se limita a interpretar el texto facilitado.", "This fictional contract exercise is limited to the supplied text.")}</p>` : ""}
 </aside>
 </div>
 </section>`;
}
