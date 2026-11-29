# PCI 2026 build queue

Working file for build sessions. Start a session by reading **this file plus
`CLAUDE.md`** — nothing else. Both are written so you never need to open the
framework source to build an experiment.

Live coverage map: `syllabus.html` (regenerate counts there when a batch lands).

## Rules for these builds

- **Nothing existing gets deleted or rewritten.** All 31 current experiments stay
  exactly as they are. Everything below is additive, and reuses the rigs that are
  already built.
- Each new experiment clones a **named template** from the list below. Open the
  template, not the framework — `CLAUDE.md` already documents every API you need.
- Register with `LAB.register(NN, ClassName)`, add the `<script>` tag to
  `index.html` in dependency order, add a `sitemap.xml` entry, add the row to
  `js/experiments-data.js`, and flip the row in `syllabus.html`.
- Ship without a test pass; say plainly that it is untested.

## Numbering

Existing experiments keep 1–31. New ones continue from 32.

---

## Batch A — reference modules ✅ DONE

Shipped as `modules.html` + `tools/gen_modules.py` (14 modules, each with viva
questions). Coverage went 21 → 35 of 56. Edit content in the generator and rerun.

<details><summary>Original brief</summary>


These are the 14 syllabus items that are *content*, not simulation. Do **not**
build 14 separate experiments. Build **one** `modules.html` page plus one
`js/modules-data.js` data file, each module a section with text, an SVG or
canvas diagram, and 3–4 viva questions. That is the whole batch.

| # | Module | Syllabus item |
|---|---|---|
| M1 | Nobel laureates in pharmacology (any 5) | Gen 1 |
| M2 | Lab safety, hazards, hygiene, tools and instruments | Gen 2 |
| M3 | Experimental animals, including transgenic | Gen 3 |
| M4 | The 6 Rs and CCSEA guidelines | Gen 4 |
| M5 | DNA/RNA isolation (simulation + audiovisual) | Gen 5 |
| M6 | Anaesthetics and euthanasia procedures | Gen 6 |
| M7 | Routes of administration + maximum administrable dose | Gen 7 |
| M8 | Physiological salt solutions and cell culture media | Gen 8 |
| M9 | Organ bath assembly and modern recording | Gen 9 |
| M10 | Introductory demonstration | Sys I 1 |
| M11 | Drug–drug interaction / rational management of asthma | Sys I 12 |
| M12 | Plasma volume expanders | Sys I 13 |
| M13 | Biobanking in drug screening | Sys I 15 |
| M14 | Antibacterial sensitivity, disc diffusion (case studies) | Sys II 14 |

</details>

---

## Batch B — analgesia completion + antidepressant ✅ DONE

Shipped as Exp 32 (tail immersion), Exp 33 (acetic acid writhing) and Exp 34
(tail suspension). Coverage 35 → 37 of 56; Systemic Pharmacology II 8 → 11.
Syntax-checked with `tools/syntax-check.sh`; not run in a browser.

<details><summary>Original brief</summary>

All three are rodent behavioural screens. Template: `js/lab/exp/exp03-tailflick.js`
(and `exp05-hotplate.js` for the plate geometry). `LAB.Rodent` side view, latency
scoring, same chart shape.

| New # | Experiment | Syllabus item | Template |
|---|---|---|---|
| 32 | Tail immersion method | Sys II 1 | exp03 |
| 33 | Acetic acid–induced writhing | Sys II 1 | exp03 + exp05 |
| 34 | Tail suspension test (antidepressant) | Sys II 4 | exp03 |

</details>

---

## Batch C — arena behaviour ✅ DONE

Shipped as Exp 35 (Morris water maze), Exp 36 (Cook's pole climbing) and
Exp 37 (antiulcer, pylorus ligation + indomethacin). Coverage 37 → 40 of 56;
Systemic Pharmacology II 11 → 14, now past its minimum of 12.

<details><summary>Original brief</summary>

All three use `LAB.RodentTop` with `goTo(x, y, speed)` and `atTarget`.
Template: `js/lab/exp/exp06-epm.js` — it already does arena layout, zone timing,
drug profiles and `drawBackground(ctx)`.

| New # | Experiment | Syllabus item | Template |
|---|---|---|---|
| 35 | Morris water maze (learning and memory) | Sys II 8 | exp06 |
| 36 | Cook's pole climbing (antipsychotic) | Sys II 7 | exp06 + exp01 rotarod |
| 37 | Antiulcer — pylorus ligation / indomethacin | Sys II 9 | exp24 paw oedema |

---

</details>

## Batch D — organ bath and eye ✅ DONE

Shipped as Exp 38 (prazosin pA₂, rat anococcygeus), Exp 39 (mast cell
degranulation) and Exp 40 (Schiotz + non-contact tonometry).

<details><summary>Original brief</summary>

Templates: `js/lab/exp/exp15-schild.js` for the Schild work,
`js/lab/exp/exp04-histaminechamber.js` for the guinea pig,
`js/lab/exp/exp08-rabbiteye.js` for the eye.

| New # | Experiment | Syllabus item | Template |
|---|---|---|---|
| 38 | pA₂ of prazosin, rat anococcygeus, Schild plot | Sys I 8 | exp15 |
| 39 | Mast cell degranulation assay (antiallergic) | Sys I 9 | exp04 |
| 40 | Intraocular pressure — Schiotz and non-contact tonometer | Sys I 4 | exp08 |

</details>

---

## Batch E — software and database tools ✅ DONE

Shipped as Exp 41 (micronucleus + chromosomal aberration), Exp 42
(teratogenicity prediction), Exp 43 (ADME/toxicity) and Exp 44 (network
pharmacology).

<details><summary>Original brief</summary>

These are not animal simulations. They are interactive calculators and viewers,
so they do not need `LabEngine`'s rig; a simpler page per tool is fine.

| New # | Tool | Syllabus item |
|---|---|---|
| 41 | Micronucleus and chromosomal aberration quantification | Gen 16 |
| 42 | Teratogenicity prediction | Gen 17 |
| 43 | Drug activity, ADME and toxicity prediction | Sys II 15 |
| 44 | Pharmacological network construction | Sys II 17 |

</details>

---

## Deliberately not built (9 items)

Wet-bench procedures that belong at a bench and are not simulated: UV
spectrophotometry of drug–protein interactions (Gen 18); PMN isolation and NBT
assay, trypan blue viability, RBC membrane stabilization, Bradford/BSA standard
curve, the listed biochemical estimation, and LPO/NO/GSH standard curves
(Sys I 16–21); cell culture technique (Sys II 13); protein and DNA
electrophoresis (Sys II 16).

`syllabus.html` states this openly rather than hiding the gap.

---

## End state

| | Now | After |
|---|---|---|
| Experiments | **44** ✅ | 44 |
| Reference modules | 14 ✅ | **14** |
| PCI 2026 practicals covered | **47 of 56** ✅ | 47 of 56 |
| General Pharmacology | **17 of 18** ✅ | 17 of 18 |
| Systemic Pharmacology I | **15 of 21** ✅ | 15 of 21 |
| Systemic Pharmacology II | **15 of 17** ✅ | 15 of 17 |

Every course clears its minimum of 12 with room to spare. The 9 uncovered items
are the bench-only list above.

**All five batches are complete.**
