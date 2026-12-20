[English](README.md)

# OpenDeltoryx Audit

[Descargar ZIP](https://github.com/mathmentorAI/opendeltoryx-audit/archive/refs/heads/main.zip)

Contrasta la respuesta de un proveedor de IA con la pregunta y las fuentes que le entregaste. La interfaz local usa el primer idioma compatible del navegador (español o inglés) y, si no hay ninguno, inglés. Las fuentes, respuestas y recibos originales de Gate mantienen su idioma. Usa tu modelo, conserva los recibos de verificación y compara productos con el mismo material.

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

1. Pulsa el engranaje junto a **Descargar** para abrir **Configurar el auditor**. Elige un modelo compatible e introduce la clave para esta pestaña o configura la variable de entorno antes de iniciar. El nombre del modelo de Google es configurable. Comprueba su disponibilidad en tu cuenta.
2. Selecciona **Ver ejemplos** o **Nueva auditoría**. Pega cada fuente como texto, la pregunta original y la respuesta. Elige el tipo de dato esperado e indica si el producto se abstuvo.
3. **Verificar con Gate** envía los textos al proveedor configurado. Cada llamada usa un modelo real y puede generar costes. La repetición enlazada está activa por defecto y realiza una segunda verificación nueva. Puedes desactivarla.
4. Revisa ambas verificaciones, sus evidencias y discrepancias. Guarda el recibo JSON o imprime un PDF. Usa **Auditar otra respuesta** para mantener la pregunta y las fuentes con otro producto. **Comparar** agrupa preguntas, fuentes ordenadas, tipos de dato y perfiles de unidades idénticos. Comprueba el modelo y las repeticiones antes de sacar conclusiones.

| Proveedor | Clave | Conexión |
|---|---|---|
| Google Gemini | `GEMINI_API_KEY` | Interfaz de Google compatible con OpenAI |
| NVIDIA NIM | `NVIDIA_API_KEY` | NVIDIA Integrate |
| OpenAI | `OPENAI_API_KEY` | OpenAI v1 |
| Propio | `AUDIT_API_KEY` | `AUDIT_BASE_URL` usa http://127.0.0.1:11434/v1 por defecto y `AUDIT_MODEL` define el modelo |

El servidor propio debe admitir chat completions, contexto y salida suficientes. Un servidor local puede funcionar sin clave. Los externos requieren HTTPS. La interfaz no lee archivos .env.

**Para fabricantes** enlaza directamente a la [guía de integración](https://github.com/mathmentorAI/deltoryx-platform-v1/blob/main/docs/quickstart-integration.md). Los ejemplos de MedCalc están disponibles en la pantalla de inicio.

## Evidencias y límites

Audit llama a [Deltoryx Gate 4.0.0](https://github.com/mathmentorAI/deltoryx-gate/tree/a8e95106960a4cd3994d5159d7b46eaaecffb5be) mediante `claimlayer.v4.planner.verify_claim` con planner 50. Gate interpreta la afirmación con un modelo y comprueba la derivación propuesta. Una demostración coherente sigue condicionada a esa interpretación. Revisa los resultados y las alternativas. El historial resume el último intento. Un fallo del proveedor deja la auditoría incompleta. No se asigna una puntuación global ni se autorizan acciones.

La [procedencia de los ejemplos](EXAMPLES.md) documenta tres entradas adaptadas de MedCalc Verified sin verificaciones guardadas. La aplicación es solo para evaluación y carece de finalidad clínica. El [diseño archivado](design/OpenDeltoryx-Audit.html) es una maqueta con datos ficticios excluida de la instalación.

## Privacidad y distribución

Uso individual en un equipo de confianza. Los proveedores externos reciben los textos. El historial local incluye fuentes y recibos sin cifrar en `~/.opendeltoryx-audit/history.sqlite` o `AUDIT_HOME`. Puedes eliminar entradas desde su detalle. Los informes contienen las fuentes. Evita información sensible y no expongas el servidor en red.

La descarga y evaluación de Audit son gratuitas con tus propios recursos. Gate es una dependencia separada con [licencia propia](https://github.com/mathmentorAI/deltoryx-gate/blob/a8e95106960a4cd3994d5159d7b46eaaecffb5be/LICENSE). Esta versión no concede derechos de integración de Gate en producción.

Para las comprobaciones de ingeniería instala con `python -m pip install '.[dev]'` y ejecuta `python -m pytest`. Comprueba los idiomas con `node --test tests/language.cjs`. Estas pruebas no puntúan respuestas.
