# Example provenance

## Business stories

The Examples menu links to individual stories, including fictional training situations. Finance links a credit note to an invoice. Legal checks the scope and date of an amendment to a fictional contract. Sales reviews a licence quote. Customer support compares a renewal notice with a subscription record. The figures, business rules and contract wording are illustrative.

The story, commentary and follow-up question remain separate from the editable sources, objective and claim. Opening an example makes no inference request. Submitting the form requests a fresh verification. The cost calculator runs independently using hypothetical assumptions.

## MedCalc Verified

[MedCalc-Bench Verified](https://github.com/nikhilk7153/MedCalc-Bench-Verified/blob/801592132bfd833f049b517a4e013e00a5fc40fa/datasets/test_data.csv) provides the row identifiers and task inputs. The [Platform evaluation log](https://github.com/mathmentorAI/deltoryx-platform-v1/blob/acd225d/docs/medcalc-bench-evaluation.md) describes the original experiments.

| Row | Task | Input origin |
| --- | --- | --- |
| 701 | QTc Hodges | Verified batch 4, initial submitted claim |
| 721 | QTc Rautaharju | Verified batch 4, initial submitted claim |
| 1082 | Estimated gestational age | Verified EGA run, initial submitted claim expressed in calendar days |

The questions and the claims to challenge come from the original Gate inputs. Claims were normalized from the baseline solver's answers by the pilot. They may be wrong. The short sources restate only the relevant measurements, dates and protocol rules. The EGA question retains the pilot's calendar-day instruction. No patient narratives, answer keys, previous model plans, receipts or reference scores ship with the application. Editing a case changes the experiment. These examples demonstrate the workflow and cannot reproduce benchmark scores.
