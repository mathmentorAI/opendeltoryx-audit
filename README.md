[Español](README.es.md)

# OpenDeltoryx Audit

## Every AI product makes promises. Verify them.

In a world of AI wrappers, agents and harnesses, **OpenDeltoryx Audit** lets you verify the quality of AI systems on your own terms.

Choose the questions that matter to your business, supply the documents available to each product and use your own auditor model to compare the answers.

**Free. Self-hosted. Your models. Your data.**

[Download ZIP](https://github.com/mathmentorAI/opendeltoryx-audit/archive/refs/heads/main.zip)

### How it works

1. **Problem.** AI products are changing the world. But how much can we trust their understanding for answers and actions?
2. **Solution.** As AI speeds up our work, we need to scale verification to keep pace.
3. **OpenDeltoryx Audit.** Review an AI answer or proposed action and see how well your sources support it. Select **Audits** to search your local history. Select the OpenDeltoryx Audit logo to return home.

To review a proposed action, paste the agent’s recommendation as the original answer and include the policy or terms that govern it among your sources. Audit checks the evidence for the recommendation. It cannot execute or approve the action.

### Examples by sector

Open the **Examples** menu and select a case to read it on its own page. The seven cases are grouped by sector in Finance, Medical, Legal, Sales and Customer support. Start with an unpaid invoice and its credit note, a contract amendment, a questionable sales quote or conflicting subscription records. Medical includes three adapted MedCalc Verified inputs in their original language.

Choose **Open in auditor** to load the sources, question and proposed answer. You can edit them before verification. Only the audit inputs go into the wizard. Reading a story does not call the model or generate a verdict.

## The hidden cost of AI

**What does it cost when AI agents act faster than you can verify?**

An AI agent can send hundreds of quotes before anyone spots an outdated price. Updating the price is only the first step. Someone must also find the affected quotes, reissue them and notify customers.

Select **Estimate the cost of late verification** to explore the labour component of **CAIR (Cost of AI Recovery)**. Move the review slider to see how many quotes go out unchecked and how much work their errors could create.

With the illustrative defaults, the agent sends 500 quotes a day and the team checks 100 before delivery. Over 20 working days, 8,000 go out unchecked. If 1% need correction, 80 corrections at 45 minutes each take **60 hours**, or **€2,400 per month** at €40 per hour.

The calculator runs in your browser using your assumptions. It never uses audit results to infer an error rate. The estimate excludes review costs, errors missed during review, compensation and lost sales. It does not predict savings from Gate.

Audit follows your browser's first supported language (English or Spanish), defaulting to English. Source text, submitted answers and raw Gate receipts retain their original language.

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

The homepage plays the winged Oryx animation silently on your first visit. Use the button on the video to pause or replay it. The browser stores a playback flag in local storage and shows the final frame on later visits. Reduced motion and supported data-saving settings also skip autoplay. The video and still image ship with the app.

1. Select the gear next to **Download** to open **Auditor settings**. Choose a compatible model and enter your key for this tab, or set the corresponding environment variable before launch. The Google model name is a configurable starting value. Check availability in your account.
2. In **Examples**, choose a story and select **Open in auditor** to load its inputs. To use your own material, select **New audit** and paste the sources, original question and answer. Review the expected value type and indicate whether the product abstained.
3. **Verify with Gate** sends the inputs to your configured provider. Each call uses a real model and may incur costs. Linked repetition is enabled by default and makes a second fresh verification. You can turn it off.
4. Inspect both checks, their evidence and any disagreement. Save the JSON receipt or print a PDF. Use **Audit another answer** to preserve the same question and sources for a different product. In **Audits**, **Compare products** appears when at least two audits share the same question, ordered sources, value type and unit profile. Check model and repetition settings before drawing conclusions.

| Provider | Key | Endpoint |
|---|---|---|
| Google Gemini | `GEMINI_API_KEY` | Google OpenAI-compatible endpoint |
| NVIDIA NIM | `NVIDIA_API_KEY` | NVIDIA Integrate |
| OpenAI | `OPENAI_API_KEY` | OpenAI v1 |
| Custom | `AUDIT_API_KEY` | `AUDIT_BASE_URL` defaults to http://127.0.0.1:11434/v1 and `AUDIT_MODEL` sets the model |

A custom server must implement compatible chat completions and support the required context and output size. Loopback can run without a key. Other endpoints require HTTPS. The interface does not read .env files.

## A question for your next vendor demo

What happens if the source itself is wrong? In a sandbox, compare a customer notice with the current subscription record. Record which source governs the order and when it took effect. An answer can accurately quote a mistaken notice. With only that notice, the audit cannot establish what the customer actually bought.

Ask the vendor to show how it would find affected orders and correct them. Track detection time, staff effort, customer notifications and direct expenses separately. Audit helps document the answer and its evidence. Operational recovery costs require records from the business.

## For AI product vendors

**We don't make your AI smarter. We make it more trustworthy.**

Integrate Deltoryx Gate to check answers before delivery and show customers how the evidence supports each conclusion. The buyer selects the sources and auditor model. Using Gate confers no advantage in the evaluation.

[Integration guide](https://github.com/mathmentorAI/deltoryx-platform-v1/blob/main/docs/quickstart-integration.md)

## Evidence and limits

Audit calls [Deltoryx Gate 4.0.0](https://github.com/mathmentorAI/deltoryx-gate/tree/a8e95106960a4cd3994d5159d7b46eaaecffb5be) through `claimlayer.v4.planner.verify_claim` with planner 50. Gate interprets the claim using a model and checks the proposed derivation. A coherent proof remains conditional on that interpretation. Review every result, including any proposed alternative. The history label summarizes the last attempt. A failed provider call leaves the audit incomplete. There is no global score or authorization to act.

[Example provenance](EXAMPLES.md) covers four fictional business cases and three adapted MedCalc Verified inputs. They contain no stored verification output. This tool is for evaluation only and has no clinical purpose. The [archived design](design/OpenDeltoryx-Audit.html) is a static mockup with fictional data, excluded from the installed app.

## Privacy and distribution

Single-user, trusted local machine only. Remote providers receive the submitted text. Local history including evidence and receipts is unencrypted in `~/.opendeltoryx-audit/history.sqlite` or `AUDIT_HOME`. Delete individual entries from their detail view. Exports contain source material. Do not enter sensitive information or expose the server on a network.

Audit is available to download and evaluate free of charge using your own resources. Gate is a separate dependency under its [own license](https://github.com/mathmentorAI/deltoryx-gate/blob/a8e95106960a4cd3994d5159d7b46eaaecffb5be/LICENSE). This release does not grant production integration rights to Gate.

Engineering checks only: install with `python -m pip install '.[dev]'` and run `python -m pytest`. Run language, calculator and navigation checks with `node --test tests/language.cjs tests/recovery.cjs tests/navigation.cjs`. These checks never score answers.
