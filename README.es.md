[English](README.md)

# OpenDeltoryx Audit

## Todos los productos de IA hacen promesas. Compruébalas.

En un mundo de wrappers, agentes y harnesses de IA, **OpenDeltoryx Audit** te permite verificar la calidad de los sistemas de IA según tus propios criterios.

Elige las preguntas que importan a tu empresa, aporta los documentos que tenía a su disposición cada producto y usa tu propio modelo auditor para comparar las respuestas.

**Gratis. En tu equipo. Tus modelos. Tus datos.**

[Descargar ZIP](https://github.com/mathmentorAI/opendeltoryx-audit/archive/refs/heads/main.zip)

### Cómo funciona

1. **Problema.** Los productos de IA están cambiando el mundo. Pero ¿hasta qué punto podemos confiar en lo que entienden cuando responden y actúan?
2. **Solución.** A medida que la IA acelera nuestro trabajo, necesitamos aumentar nuestra capacidad de verificación al mismo ritmo.
3. **OpenDeltoryx Audit.** Revisa la respuesta de la IA o la acción que propone y comprueba hasta qué punto la respaldan tus fuentes. Abre **Auditorías** para buscar en el historial local. Pulsa el logotipo de OpenDeltoryx Audit para volver al inicio.

Para revisar una acción propuesta, pega la recomendación del agente como respuesta original e incluye entre las fuentes la política o las condiciones que la regulan. Audit comprueba el respaldo documental de la recomendación. No puede ejecutar ni aprobar la acción.

### Ejemplos por sector

Abre el menú **Ejemplos** y elige una historia para leerla en su propia página. Hay siete casos repartidos entre Finanzas, Medicina, Legal, Ventas y Atención al cliente. Puedes empezar por una factura con un abono, un contrato modificado, un presupuesto dudoso o una suscripción con datos contradictorios. Medicina incluye tres casos adaptados de MedCalc Verified con las entradas en su idioma original.

Pulsa **Abrir en el auditor** para cargar las fuentes, la pregunta y la respuesta propuesta. Puedes editarlas antes de verificar. El relato queda fuera de las entradas del auditor. Leer una historia no llama al modelo ni genera un veredicto.

## El coste oculto de la IA

**¿Cuánto cuesta que los agentes de IA actúen más rápido de lo que puedes verificar?**

Un agente de IA puede enviar cientos de presupuestos antes de que alguien detecte una tarifa desactualizada. Actualizarla es solo el primer paso. También hay que localizar los presupuestos afectados, rehacerlos y avisar a los clientes.

Pulsa **Estima el coste de verificar tarde** para explorar el componente laboral del **CAIR (Cost of AI Recovery)**. Mueve el control de revisión para ver cuántos presupuestos salen sin verificar y cuánto trabajo podrían generar sus errores.

En el ejemplo inicial, el agente envía 500 presupuestos al día y el equipo revisa 100 antes del envío. En 20 días de actividad salen 8.000 sin revisar. Si el 1 % requiere corrección, son 80 correcciones de 45 minutos cada una. En total, **60 horas de trabajo** a 40 € por hora, es decir, **2.400 € al mes**.

El simulador calcula en tu navegador con los valores que introduces. La tasa de error no se deduce de tus auditorías. La estimación excluye el coste de verificar, los errores que pasan la revisión, las compensaciones y las ventas perdidas. No predice el ahorro que obtendrías con Gate.

Audit usa el primer idioma compatible del navegador (español o inglés) y, si no hay ninguno, inglés. Las fuentes, las respuestas y los recibos originales de Gate mantienen su idioma.

## Primeros pasos

Instala Python 3.10 o superior y Git. El botón **Descargar** de la esquina superior derecha descarga el ZIP del código fuente actualizado desde GitHub. Descomprímelo, abre una terminal en la carpeta extraída y empieza por el comando de Python. Git es necesario para instalar la versión fijada de Gate incluso si usas el ZIP. Si prefieres clonar el repositorio, ejecuta todos los comandos.

```bash
git clone https://github.com/mathmentorAI/opendeltoryx-audit.git
cd opendeltoryx-audit
python3 -m venv .venv
source .venv/bin/activate
python -m pip install .
opendeltoryx-audit
```

En Windows usa `py -m venv .venv` y activa con `.venv\Scripts\Activate.ps1`. La aplicación abre [127.0.0.1:8765](http://127.0.0.1:8765). Puedes usar `--no-browser` o `--port 8877`.

En la primera visita, la portada reproduce sin sonido la animación del Oryx alado. Usa el botón del vídeo para pausarlo o repetirlo. El navegador guarda en el almacenamiento local un indicador de reproducción y muestra el fotograma final en visitas posteriores. También se omite la reproducción automática si has activado la reducción de movimiento o si el navegador indica que usas el ahorro de datos. El vídeo y la imagen se incluyen en la aplicación.

1. Pulsa el engranaje junto a **Descargar** para abrir **Configurar el auditor**. Elige un modelo compatible e introduce la clave para esta pestaña o configura la variable de entorno antes de iniciar. El nombre del modelo de Google es configurable. Comprueba su disponibilidad en tu cuenta.
2. En **Ejemplos**, elige una historia y pulsa **Abrir en el auditor** para cargar sus datos. Si prefieres usar tu propio material, selecciona **Nueva auditoría** y pega las fuentes, la pregunta original y la respuesta. Revisa el tipo de dato esperado e indica si el producto se abstuvo.
3. **Verificar con Gate** envía los textos al proveedor configurado. Cada llamada usa un modelo real y puede generar costes. La repetición enlazada está activa por defecto y realiza una segunda verificación nueva. Puedes desactivarla.
4. Revisa ambas verificaciones, sus evidencias y discrepancias. Guarda el recibo JSON o imprime un PDF. Usa **Auditar otra respuesta** para mantener la pregunta y las fuentes con otro producto. En **Auditorías** aparece **Comparar productos** cuando al menos dos auditorías comparten pregunta, fuentes en el mismo orden, tipo de dato y perfil de unidades. Comprueba el modelo y las repeticiones antes de sacar conclusiones.

| Proveedor | Clave | Conexión |
|---|---|---|
| Google Gemini | `GEMINI_API_KEY` | Interfaz de Google compatible con OpenAI |
| NVIDIA NIM | `NVIDIA_API_KEY` | NVIDIA Integrate |
| OpenAI | `OPENAI_API_KEY` | OpenAI v1 |
| Propio | `AUDIT_API_KEY` | `AUDIT_BASE_URL` usa http://127.0.0.1:11434/v1 por defecto y `AUDIT_MODEL` define el modelo |

El servidor propio debe admitir chat completions, contexto y salida suficientes. Un servidor local puede funcionar sin clave. Los externos requieren HTTPS. La interfaz no lee archivos .env.

## Una pregunta para la próxima demostración del proveedor

¿Qué pasa si la propia fuente contiene un error? En un entorno de prueba, contrasta un aviso al cliente con el registro vigente de su suscripción. Documenta qué fuente rige el pedido y desde cuándo. Una respuesta puede citar fielmente un aviso equivocado. Si solo aportas ese aviso, la auditoría no puede determinar qué compró realmente el cliente.

Pide al proveedor que muestre cómo localizaría los pedidos afectados y cómo los corregiría. Registra por separado el tiempo de detección, el trabajo del equipo, las comunicaciones a clientes y los gastos directos. Audit ayuda a documentar la respuesta y sus evidencias. El coste operativo de la recuperación requiere registros de la empresa.

## Para fabricantes de productos de IA

**No hacemos tu IA más inteligente. La hacemos más confiable.**

Integra Deltoryx Gate para revisar las respuestas antes de entregarlas y mostrar a tus clientes qué evidencias respaldan cada conclusión. El comprador elige las fuentes y el modelo auditor. Usar Gate no otorga ninguna ventaja en la evaluación.

[Guía de integración](https://github.com/mathmentorAI/deltoryx-platform-v1/blob/main/docs/quickstart-integration.md)

## Evidencias y límites

Audit llama a [Deltoryx Gate 4.0.0](https://github.com/mathmentorAI/deltoryx-gate/tree/a8e95106960a4cd3994d5159d7b46eaaecffb5be) mediante `claimlayer.v4.planner.verify_claim` con planner 50. Gate interpreta la afirmación con un modelo y comprueba la derivación propuesta. Una demostración coherente sigue condicionada a esa interpretación. Revisa los resultados y las alternativas. El historial resume el último intento. Un fallo del proveedor deja la auditoría incompleta. No se asigna una puntuación global ni se autorizan acciones.

La [procedencia de los ejemplos](EXAMPLES.md) documenta cuatro casos empresariales ficticios y las tres entradas adaptadas de MedCalc Verified. Ninguno incluye verificaciones guardadas. La aplicación es solo para evaluación y carece de finalidad clínica. El [diseño archivado](design/OpenDeltoryx-Audit.html) es una maqueta con datos ficticios excluida de la instalación.

## Privacidad y distribución

Uso individual en un equipo de confianza. Los proveedores externos reciben los textos. El historial local incluye fuentes y recibos sin cifrar en `~/.opendeltoryx-audit/history.sqlite` o `AUDIT_HOME`. Puedes eliminar entradas desde su detalle. Los informes contienen las fuentes. Evita información sensible y no expongas el servidor en red.

La descarga y evaluación de Audit son gratuitas con tus propios recursos. Gate es una dependencia separada con [licencia propia](https://github.com/mathmentorAI/deltoryx-gate/blob/a8e95106960a4cd3994d5159d7b46eaaecffb5be/LICENSE). Esta versión no concede derechos de integración de Gate en producción.

Para las comprobaciones de ingeniería instala con `python -m pip install '.[dev]'` y ejecuta `python -m pytest`. Comprueba los idiomas, el simulador y la navegación con `node --test tests/language.cjs tests/recovery.cjs tests/navigation.cjs`. Estas pruebas no puntúan respuestas.
