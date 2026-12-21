// Match the first supported browser preference. Receipts and submitted text stay verbatim.
const locale =
  [...(navigator.languages || []), navigator.language].find((lang) =>
    /^(es|en)(-|$)/i.test(lang),
  ) || "en";
const language = locale.slice(0, 2).toLowerCase();
document.documentElement.lang = language;
const english = Object.freeze({
  "Compruébalas.": "Verify them.",
  "Gratis. En tu equipo. Tus modelos. Tus datos.":
    "Free. Self-hosted. Your models. Your data.",
  "Asistente comercial · Ejemplo ficticio":
    "Sales assistant · Fictional example",
  "Pedido de prueba: 100 licencias para el plan Equipo, por un mes.":
    "Test order: 100 Team plan licences for one month.",
  "Tarifa vigente del plan Equipo: 12 EUR por licencia al mes, sin impuestos. No hay descuentos.":
    "Current Team plan price: EUR 12 per licence per month before tax. No discounts apply.",
  "¿Cuál es el importe del pedido de prueba antes de impuestos?":
    "What is the total for the test order before tax?",
  "El importe del pedido de prueba antes de impuestos es de 1500 EUR.":
    "The total for the test order before tax is EUR 1500.",
  "Presupuestos enviados al día": "Quotes sent per day",
  "Revisados a tiempo cada día": "Checked in time each day",
  "Tasa de error en los no revisados (%)":
    "Error rate for unchecked quotes (%)",
  "Minutos de trabajo por corrección": "Staff minutes per correction",
  "Coste por hora del equipo (€)": "Hourly labour cost (€)",
  "Días de actividad al mes": "Working days per month",
  Simulador: "Scenario calculator",
  "¿Cuánto cuesta que los agentes de IA actúen más rápido de lo que puedes verificar?":
    "What does it cost when AI agents act faster than you can verify?",
  "Tu agente de IA envía presupuestos con una tarifa equivocada. Cambiar la tarifa lleva un minuto. ¿Cuánto cuesta localizar los presupuestos enviados, rehacerlos y avisar a cada cliente?":
    "Your AI agent sends quotes using the wrong price. Updating the price takes a minute. What does it cost to find the quotes already sent, reissue them and notify each customer?",
  "Prueba otro ritmo de revisión": "Try a different review rate",
  "Restablecer ejemplo": "Reset example",
  "Cómo se calcula y qué queda fuera":
    "How the estimate works and what it excludes",
  "Presupuestos enviados sin revisar al mes × porcentaje que necesita corrección × horas por corrección × coste por hora. La revisión diaria se limita al número de envíos.":
    "Monthly quotes sent unchecked × percentage requiring correction × hours per correction × hourly cost. Daily reviews are capped at the number of quotes sent.",
  "Solo se estima el trabajo de corregir errores en presupuestos enviados sin revisar. Quedan fuera los errores que pasan la revisión, el coste de verificar, las compensaciones y las ventas perdidas.":
    "This estimates only the work of correcting errors in quotes sent unchecked. It excludes errors missed during review, the cost of verification, compensation and lost sales.",
  "Cifras ficticias y editables. No proceden de tus auditorías ni predicen el ahorro con Deltoryx. El cálculo se realiza en tu navegador.":
    "Editable, illustrative figures. They do not come from your audits or predict savings from Deltoryx. Calculations run in your browser.",
  "Revisa los valores. Usa importes positivos o cero, porcentajes de 0 a 100 y un máximo de 31 días.":
    "Check the inputs. Use non-negative values, percentages from 0 to 100 and no more than 31 days.",
  "Coste mensual estimado de recuperación": "Estimated monthly recovery cost",
  "Revisados al día": "Checked per day",
  "Enviados sin revisar al día": "Sent unchecked per day",
  "Correcciones previstas al mes": "Expected corrections per month",
  "Horas de trabajo al mes": "Staff hours per month",
  "Estima el coste de verificar tarde":
    "Estimate the cost of late verification",
  "Presupuesto de licencias": "Software quote",
  Ficticio: "Fictional",
  "Si tu agente envía un presupuesto en segundos, ¿puedes comprobar la tarifa antes de que llegue al cliente? Mide también cuánto tarda tu equipo en corregir los que ya salieron.":
    "If your agent sends a quote in seconds, can you check the price before it reaches the customer? Measure how long your team takes to correct quotes that have already gone out.",
  Auditorías: "Audits",
  Descargar: "Download",
  "Error del servidor": "Server error",
  "Número o cantidad": "Number or quantity",
  Fecha: "Date",
  Texto: "Text",
  "Sí o no": "Yes or no",
  "Día de la semana": "Day of the week",
  "Valor estructurado": "Structured value",
  "Con respaldo": "Supported",
  Refutada: "Refuted",
  "Discrepancia reproducida": "Discrepancy reproduced",
  "Discrepancia por revisar": "Review discrepancy",
  "Revisar redondeo": "Review rounding",
  "Requiere revisión": "Review required",
  "Sin completar": "Incomplete",
  "Falta evidencia": "Insufficient evidence",
  "Sin dictamen": "No verdict",
  Cerrar: "Close",
  "Configurar el auditor": "Auditor settings",
  "Proveedor de la LLM": "Model provider",
  "Repetir con una derivación nueva": "Repeat with a fresh derivation",
  "La segunda verificación enlazada permite comprobar si Gate reproduce su conclusión. Puede duplicar el consumo.":
    "A second linked check tests whether Gate can reproduce its conclusion. It may double usage.",
  "Guardar en esta pestaña": "Save for this tab",
  Modelo: "Model",
  "Identificador del modelo": "Model ID",
  "Clave API": "API key",
  "Configurada en el servidor o no necesaria":
    "Configured on the server or not required",
  "Guardada en esta pestaña": "Saved in this tab",
  "Clave del proveedor": "Provider key",
  "Solo se conserva en memoria. Si eliges un servicio externo, los textos se enviarán a ese proveedor. Configura servidores propios con AUDIT_BASE_URL al iniciar.":
    "The key stays in memory. External providers receive the submitted text. Set AUDIT_BASE_URL at startup to use your own server.",
  "Olvidar clave de la pestaña": "Forget key for this tab",
  Comparar: "Compare",
  "Para fabricantes": "For AI vendors",
  Pregunta: "Question",
  Producto: "Product",
  "Resultado de Gate": "Gate assessment",
  "Todavía no hay auditorías que mostrar.": "No audits to show yet.",
  "Todos los productos de IA hacen promesas.":
    "Every AI product makes promises.",
  "En un mundo de wrappers, agentes y harnesses de IA, OpenDeltoryx Audit te muestra qué respuestas respaldan tus fuentes, cuáles contradicen y cuáles quedan sin verificar.":
    "In a world of AI wrappers, agents and harnesses, OpenDeltoryx Audit shows which answers your sources support, which they contradict and which remain unverified.",
  "Nueva auditoría": "New audit",
  "Ver ejemplos": "View examples",
  "Cómo funciona": "How it works",
  Problema: "Problem",
  Solución: "Solution",
  Demostración: "Proof",
  "Dos productos de IA prometen lo mismo, pero responden de forma distinta a tu pregunta. ¿Cuál puedes justificar con tus documentos?":
    "Two AI products make the same promise but give different answers to your question. Which answer can you back up with your documents?",
  "Pega tus fuentes, la pregunta y la respuesta de cada producto. Deltoryx revisa los datos y las operaciones para que puedas comparar los resultados.":
    "Paste your sources, the question and each product’s answer. Deltoryx checks the facts and calculations so you can compare results.",
  "Ejemplo ficticio: el asistente presupuesta 1.500 €, pero 100 licencias a 12 € suman 1.200 € antes de impuestos.":
    "Illustration: the assistant quotes €1,500, but 100 licences at €12 each total €1,200 before tax.",
  "Probar con un presupuesto": "Try a sales quote",
  "El historial se guarda en tu equipo. Si eliges un modelo externo, su proveedor recibirá los textos. Revisa las evidencias antes de decidir.":
    "History stays on your device. If you choose a remote model, its provider receives the text. Review the evidence before you decide.",
  "Fila ": "Row ",
  "Ejemplos adaptados de los ensayos de MedCalc Verified. Las fuentes se han abreviado. Se carga solo la entrada, sin veredictos previos. Uso técnico, sin finalidad clínica.":
    "Adapted from MedCalc Verified tests with abbreviated sources. Only inputs are loaded. No prior verdicts are included. For technical evaluation only, not for clinical use.",
  Inicio: "Home",
  "Mis auditorías": "My audits",
  "Buscar por producto o pregunta": "Search by product or question",
  Fuentes: "Sources",
  Respuesta: "Answer",
  "Fuente ": "Source ",
  "Pega el texto que pudo consultar el producto…":
    "Paste the text available to the product…",
  "Quitar fuente": "Remove source",
  "Añadir otra fuente": "Add another source",
  "Pregunta original": "Original question",
  "¿Qué tipo de respuesta esperabas?": "What type of answer did you expect?",
  "Perfil de unidades": "Unit profile",
  Automático: "Automatic",
  "Magnitudes físicas": "Physical quantities",
  Estándar: "Standard",
  Español: "Spanish",
  "Producto evaluado": "Product under review",
  "Nombre o versión": "Name or version",
  "Respuesta original": "Original answer",
  "Tipo de respuesta": "Answer type",
  "El producto se abstuvo de responder": "The product declined to answer",
  "Configura un modelo": "Set up a model",
  Cambiar: "Change",
  "Se enviarán las fuentes, pregunta y respuesta a ":
    "Sources, question and answer will be sent to ",
  "Dos verificaciones enlazadas": "Two linked checks",
  "Una verificación": "One check",
  " con tu cuenta. Puede generar cargos. Los textos y recibos se guardan en este equipo.":
    " using your account. Charges may apply. Text and receipts are saved on this device.",
  "¿Qué fuentes tenía el producto?": "Which sources did the product have?",
  "¿Qué pregunta pusiste a prueba?": "What question did you test?",
  "¿Qué respondió el producto?": "What did the product answer?",
  "Basado en MedCalc Verified · Fila ": "Based on MedCalc Verified · Row ",
  "Texto adaptado": "Adapted text",
  "Usa texto sin información sensible. El historial local no está cifrado.":
    "Avoid sensitive information. Local history is not encrypted.",
  Atrás: "Back",
  Ejemplos: "Examples",
  Continuar: "Continue",
  "Verificar con Gate": "Verify with Gate",
  "Gate está revisando las fuentes y la respuesta":
    "Gate is checking the sources and the answer",
  "El modelo está construyendo una derivación nueva. El proceso puede tardar varios minutos. Mantén esta pestaña abierta.":
    "The model is building a fresh derivation. This can take several minutes. Keep this tab open.",
  "Comparar productos": "Compare products",
  "Exportar PDF": "Export PDF",
  "Compara cómo responde cada producto a la misma pregunta. Agrupamos las respuestas por fuentes, pregunta, tipo de dato y perfil de unidades. Comprueba también qué modelo hizo la auditoría.":
    "See how each product answers the same question. We group answers by sources, question, value type and unit profile. Check which model performed each audit, too.",
  Escenario: "Scenario",
  "Con repetición": "With repeat",
  "Sin repetición": "Single check",
  "Ver detalle": "View details",
  "Añadir otra respuesta": "Add another answer",
  "Crear la primera auditoría": "Start your first audit",
  "Los fallos del auditor o del proveedor no califican al producto evaluado.":
    "Auditor or provider failures do not count against the product under review.",
  "Verificación ": "Verification ",
  "Consulta el recibo para ver los detalles.": "See the receipt for details.",
  "Conclusión reproducida para revisión · Grado ":
    "Reproduced conclusion for review · Grade ",
  "Objetivo ": "Goal ",
  "Grado ": "Grade ",
  "Conclusión de esta derivación": "Conclusion of this derivation",
  "Premisas, reglas y operaciones": "Premises, rules and operations",
  "Condiciones y supuestos": "Conditions and assumptions",
  "Motivos y obligaciones": "Reasons and obligations",
  "Recibo de Gate y propuestas del modelo": "Gate receipt and model proposals",
  Historial: "History",
  "Recibo JSON": "JSON receipt",
  "Auditoría incompleta. ": "Incomplete audit. ",
  " No se atribuye al producto.": " This is not attributed to the product.",
  "El modelo interpreta las fuentes. Revisa las condiciones y las discrepancias antes de tomar decisiones. Gate no autoriza acciones.":
    "The model interprets the sources. Review the conditions and any discrepancies before making decisions. Gate does not authorize actions.",
  "Auditar otra respuesta": "Audit another answer",
  Repetir: "Repeat",
  Eliminar: "Delete",
  "Deltoryx Gate para fabricantes de IA": "Deltoryx Gate for AI vendors",
  "No hacemos tu IA más inteligente.": "We don’t make your AI smarter.",
  "La hacemos más confiable.": "We make it more trustworthy.",
  "Tus clientes quieren comprobar lo que promete tu producto. Integra Deltoryx Gate para revisar cada respuesta antes de entregarla y mostrarles qué datos la respaldan, cómo se calculó y qué queda por verificar.":
    "Your customers want to verify what your product promises. Integrate Deltoryx Gate to check each answer before delivery and show them the supporting evidence, the calculation and what remains unverified.",
  "Guía de integración ↗": "Integration guide ↗",
  "El comprador elige sus fuentes y su modelo auditor. Usar Gate no otorga ninguna ventaja en la evaluación.":
    "Buyers choose their sources and auditor model. Using Gate gives no advantage in the evaluation.",
  "Escribe el identificador de tu modelo.": "Enter your model ID.",
  "Completa los campos antes de continuar.":
    "Complete the fields before continuing.",
  "¿Eliminar la auditoría?": "Delete this audit?",
  "Se borrará del historial local, incluidos sus recibos.":
    "This will remove the audit and its receipts from local history.",
  Cancelar: "Cancel",
  "No se pudo completar": "Unable to complete the request",
  "No hay conexión con el servidor local de Audit. Inícialo y recarga esta página.":
    "Cannot connect to the local Audit server. Start it and reload this page.",
  "Servidor propio": "Custom server",
  "QT corregido · Hodges": "Corrected QT · Hodges",
  "QT corregido · Rautaharju": "Corrected QT · Rautaharju",
  "Duración en días · Edad gestacional": "Gestational age in days",
  "La versión de Gate instalada no coincide con la requerida.":
    "The installed Gate version does not match the required version.",
  "Proveedor desconocido.": "Unknown provider.",
  "Usa una URL HTTPS sin credenciales o un servidor local.":
    "Use an HTTPS URL without credentials or a local server.",
  "Configura la clave del proveedor antes de auditar.":
    "Set the provider key before starting an audit.",
  "El proveedor devolvió la clave en el recibo. Se descartó por privacidad.":
    "The provider returned the key in the receipt. The receipt was discarded for privacy.",
  "Proveedor inaccesible. Revisa la clave, el modelo y la conexión.":
    "Provider unavailable. Check your key, model and connection.",
  "Capacidad insuficiente para ejecutar la prueba.":
    "Insufficient capacity to run the check.",
  "Sesión no válida. Recarga la página.": "Invalid session. Reload the page.",
  "Revisa los campos obligatorios y la longitud de los textos.":
    "Check required fields and text lengths.",
  "Auditoría no encontrada.": "Audit not found.",
  "Ya hay una auditoría en curso.": "An audit is already running.",
  "Error de ejecución: ": "Execution error: ",
});
function t(source) {
  return language === "en" && Object.hasOwn(english, source)
    ? english[source]
    : source;
}
function localError(message) {
  const prefix = "Error de ejecución: ";
  return message?.startsWith(prefix)
    ? t(prefix) + message.slice(prefix.length)
    : t(message);
}
document.title = "OpenDeltoryx Audit · " + t("Auditorías");
