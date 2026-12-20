[Español](README.es.md)

# OpenDeltoryx Audit

[Download ZIP](https://github.com/mathmentorAI/opendeltoryx-audit/archive/refs/heads/main.zip)

Check a vendor's AI answer against the exact question and sources you supplied. The local interface follows your browser’s first supported language (English or Spanish), defaulting to English. Evidence, submitted answers and raw Gate receipts keep their original language. Bring your own model, keep the full verification receipts and compare products on the same material.

## Get started

Install Python 3.10+ and Git. The **Download** button in the upper right downloads the latest source ZIP from GitHub. Extract it, open a terminal in the extracted folder and start at the Python command below. Git is required to install the pinned Gate dependency even when using the ZIP. To clone the repository instead, run all commands.

```bash
git clone https://github.com/mathmentorAI/opendeltoryx-audit.git
cd opendeltoryx-audit
python3 -m venv .venv
source .venv/bin/activate
python -m pip install .
opendeltoryx-audit
```

On Windows use `py -m venv .venv` and activate with `.venv\Scripts\Activate.ps1`. The app opens at [127.0.0.1:8765](http://127.0.0.1:8765). Use `--no-browser` or `--port 8877` as needed.

1. Select the gear next to **Download** to open **Auditor settings**. Choose a compatible model and enter your key for this tab, or set the corresponding environment variable before launch. The Google model name is a configurable starting value. Check availability in your account.
2. Select **View examples** or **New audit**. Paste each source as text, the original question and the response. Choose the expected value type and indicate if the product abstained.
3. **Verify with Gate** sends the inputs to your configured provider. Each call uses a real model and may incur costs. Linked repetition is enabled by default and makes a second fresh verification. You can turn it off.
4. Inspect both checks, their evidence and any disagreement. Save the JSON receipt or print a PDF. Use **Audit another answer** to preserve the same question and sources for a different product. **Compare** groups identical questions, ordered sources, value types and unit profiles. Check model and repetition settings before drawing conclusions.

| Provider | Key | Endpoint |
|---|---|---|
| Google Gemini | `GEMINI_API_KEY` | Google OpenAI-compatible endpoint |
| NVIDIA NIM | `NVIDIA_API_KEY` | NVIDIA Integrate |
| OpenAI | `OPENAI_API_KEY` | OpenAI v1 |
| Custom | `AUDIT_API_KEY` | `AUDIT_BASE_URL` defaults to http://127.0.0.1:11434/v1 and `AUDIT_MODEL` sets the model |

A custom server must implement compatible chat completions and support the required context and output size. Loopback can run without a key. Other endpoints require HTTPS. The interface does not read .env files.

**For AI vendors** links directly to the [integration guide](https://github.com/mathmentorAI/deltoryx-platform-v1/blob/main/docs/quickstart-integration.md). You can access MedCalc examples from the home screen.

## Evidence and limits

Audit calls [Deltoryx Gate 4.0.0](https://github.com/mathmentorAI/deltoryx-gate/tree/a8e95106960a4cd3994d5159d7b46eaaecffb5be) through `claimlayer.v4.planner.verify_claim` with planner 50. Gate interprets the claim using a model and checks the proposed derivation. A coherent proof remains conditional on that interpretation. Review every result, including any proposed alternative. The history label summarizes the last attempt. A failed provider call leaves the audit incomplete. There is no global score or authorization to act.

[Example provenance](EXAMPLES.md) covers three adapted MedCalc Verified inputs. They contain no stored verification output. This tool is for evaluation only and has no clinical purpose. The [archived design](design/OpenDeltoryx-Audit.html) is a static mockup with fictional data, excluded from the installed app.

## Privacy and distribution

Single-user, trusted local machine only. Remote providers receive the submitted text. Local history including evidence and receipts is unencrypted in `~/.opendeltoryx-audit/history.sqlite` or `AUDIT_HOME`. Delete individual entries from their detail view. Exports contain source material. Do not enter sensitive information or expose the server on a network.

Audit is available to download and evaluate free of charge using your own resources. Gate is a separate dependency under its [own license](https://github.com/mathmentorAI/deltoryx-gate/blob/a8e95106960a4cd3994d5159d7b46eaaecffb5be/LICENSE). This release does not grant production integration rights to Gate.

Engineering checks only: install with `python -m pip install '.[dev]'` and run `python -m pytest`. Run language checks with `node --test tests/language.cjs`. These checks never score answers.
