# -*- coding: utf-8 -*-
import html, io

# status: ("done", "Exp 13, 14") | ("partial", "...") | ("build", "") | ("content", "") | ("lab", "")
COURSES = [
 ("General Pharmacology (Practical)", "Semester III · minimum 12 experiments", [
  (1,"To describe the contributions of renowned pharmacologists and their discoveries based on pharmacological experiments (any 5 Nobel Laureates whose research contributed to the development of Pharmacology).","content",""),
  (2,"To study various laboratory safety precautions, hazards, personal hygiene, and commonly used tools, devices and instruments in experimental pharmacology.","content",""),
  (3,"To study common experimental animals including transgenic animals, and their applications in pharmacological experiments in the current drug discovery paradigm.","content",""),
  (4,"To study the concept of the 6 Rs along with the maintenance and experimentation on laboratory animals as per CCSEA guidelines.","content",""),
  (5,"To demonstrate collection/isolation of DNA and RNA using computer simulations and audiovisual aids.","content",""),
  (6,"To study important anaesthetics and euthanasia procedures for experimental animals.","content",""),
  (7,"To demonstrate different routes of drug administration using computer simulation, and the significance of each route along with the maximum administrable dose.","content",""),
  (8,"To study preparation of different types of physiological salt solutions (PSS) and cell culture media, and the role of each ingredient used in PSS preparation.","content",""),
  (9,"To study the instrumentation used for isolated tissue experiments (student's organ bath assembly) and recent developments in recording responses of isolated tissues.","content",""),
  (10,"To record the dose response curve of any two agonists on a suitable isolated tissue preparation using computer simulation experiment.","done","Exp 13, 14"),
  (11,"To study the potentiating effect of physostigmine on the DRC of acetylcholine through interactive computer simulation.","done","Exp 11, 13"),
  (12,"To study the antagonizing effect of d-tubocurarine on the DRCs of acetylcholine through interactive computer simulation.","done","Exp 11, 13"),
  (13,"To determine the pD₂ of given agonists using isolated tissue preparation using computer simulation experiment.","done","Exp 11, 14"),
  (14,"To study and determine various pharmacokinetic parameters (Cmax, Tmax, Ke, t½, Vd, Clt, AUC, AUMC) from given hypothetical data.","done","Exp 31"),
  (15,"To estimate LD50 using hypothetical data through computer-simulated experimentation (as per OECD 425 guideline) using software.","done","Exp 23"),
  (16,"Software based quantification of micronucleus test and chromosomal aberration test.","build",""),
  (17,"Software based prediction of teratogenicity.","build",""),
  (18,"Use of UV-Spectrophotometer for studying drug-protein interactions.","lab",""),
 ]),
 ("Systemic Pharmacology I (Practical)", "BP410P · Semester IV · minimum 12 experiments", [
  (1,"Introductory demonstration (video demonstration, charts and illustrations).","content",""),
  (2,"Recording of the effects of different electrolytes, agonists and antagonists on the isolated and perfused frog heart preparation using interactive computer simulation experiment.","done","Exp 12, 20"),
  (3,"To study the effect of various drugs on blood pressure and heart rate of anaesthetized dog using interactive computer simulation experiment.","done","Exp 18, 19"),
  (4,"Demonstration of the estimation of intraocular pressure on rabbit eye and human eye using conventional Schiotz tonometer and non-contact tonometer.","build",""),
  (5,"To evaluate the muscle relaxant activity of drugs on Rota-rod apparatus using interactive computer simulation experiment.","done","Exp 1"),
  (6,"Demonstration of the effect of spasmogens and spasmolytics using rabbit jejunum using interactive computer simulation experiment.","done","Exp 10"),
  (7,"Determination of pA₂ value of Atropine using a suitable isolated tissue preparation by Schild plot method using interactive computer simulation experiment.","done","Exp 15"),
  (8,"Determination of pA₂ value of Prazosin using a suitable isolated tissue preparation by Schild plot method using interactive computer simulation experiment.","build",""),
  (9,"To study the antiallergic effects of drugs using mast cell degranulation assay using interactive computer simulated experiment.","build",""),
  (10,"Evaluation of diuretic activity of drugs in rats using metabolic cages (simulation) and estimation of electrolytes in urine/serum samples.","done","Exp 26"),
  (11,"Evaluation of effects of antihistaminic drugs on histamine-induced bronchospasm in guinea pigs using interactive simulated experiment.","done","Exp 4"),
  (12,"To study and analyse drug-drug interaction / rational drug management of asthma with the help of case study, hypothetical data or clinical report.","content",""),
  (13,"To study clinical pharmacology of plasma volume expanders and their importance (using charts/open source videos).","content",""),
  (14,"Demonstration of evaluation of anti-inflammatory activity in paw oedema model using plethysmometer using simulations.","done","Exp 24"),
  (15,"Concept of biobanking and its significance in drug screening.","content",""),
  (16,"Isolation of polymorphonuclear cells from blood and evaluation of endotoxin-induced oxidative stress using the nitroblue tetrazolium dye method by colourimetry.","lab",""),
  (17,"Determination of viability of cells (isolated polymorphonuclear cells) by trypan blue dye exclusion assay using microscopy.","lab",""),
  (18,"Determination of anti-inflammatory activity of drugs in vitro using RBC membrane stabilization assay.","lab",""),
  (19,"Determination of protein concentrations using Bradford reagent and plotting of a standard curve of bovine serum albumin.","lab",""),
  (20,"Estimation of enzyme/biochemical marker (as listed in the syllabus).","lab",""),
  (21,"Determination and plotting of standard curves for LPO, nitric oxide and GSH.","lab",""),
 ]),
 ("Systemic Pharmacology II (Practical)", "BP510P · Semester V · minimum 12 experiments", [
  (1,"Evaluation of analgesic activity of centrally and peripherally acting analgesics using Eddy's hot plate, tail-flick, tail immersion and acetic acid-induced writhing methods through interactive computer simulation.","partial","Exp 3, 5 — tail immersion &amp; writhing pending"),
  (2,"Evaluation of antiepileptic activity using maximal electroconvulsive shock (MES)-induced seizures through interactive computer simulation.","done","Exp 7"),
  (3,"Demonstration of the antiepileptic activity using pentylenetetrazol-induced seizures through interactive computer simulation.","done","Exp 9"),
  (4,"Evaluation of antidepressant activity of drugs using the tail suspension test through interactive computer simulation.","build",""),
  (5,"Demonstration and study of locomotor activity using actophotometer through interactive computer simulation.","done","Exp 2"),
  (6,"Evaluation of antianxiety activity using the elevated plus maze or zero maze model through interactive computer simulation.","done","Exp 6"),
  (7,"Evaluation of antipsychotic activity of drugs using inhibition of conditioned response on Cook's pole climbing apparatus through interactive computer simulation.","build",""),
  (8,"Study of the effect of drugs on learning and memory using the Morris water maze test through interactive computer simulation.","build",""),
  (9,"Study of antiulcer activity using indomethacin-induced or pylorus ligation-induced ulcer models.","build",""),
  (10,"Estimation of the concentration of oxytocin on isolated rat uterus preparation using a suitable method through interactive computer-based simulation.","done","Exp 22"),
  (11,"Estimation of drug concentration by 3-point or 4-point bioassay through interactive computer simulation.","done","Exp 17"),
  (12,"Bioassay of histamine using matching, bracketing or interpolation methods on suitable isolated tissue preparation with the help of interactive computer simulation.","done","Exp 16"),
  (13,"Study of cell culture techniques, including types of cell culture, laboratory instruments, culture media and growth of cell cultures.","lab",""),
  (14,"Study of antibacterial sensitivity testing of urine culture using techniques such as the disc diffusion method (theoretical details/case studies).","content",""),
  (15,"Demonstration using databases and software packages for predicting drug activity, ADME properties and toxicity.","build",""),
  (16,"Study of electrophoresis of protein and DNA samples and gel visualization techniques.","lab",""),
  (17,"Construction of pharmacological networks using predicted drug targets and disease genes with activity prediction databases, disease gene databases and suitable software.","build",""),
 ]),
]

LABEL = {
 "done":    ("Available now", "ok"),
 "partial": ("Partly available", "part"),
 "build":   ("On the build list", "todo"),
 "content": ("Reference module planned", "mod"),
 "lab":     ("Bench-only — not simulated", "wet"),
}

tot = dict(done=0, partial=0, build=0, content=0, lab=0)
for _, _, items in COURSES:
    for it in items: tot[it[2]] += 1
n_items = sum(len(c[2]) for c in COURSES)

o = io.StringIO()
w = o.write
w('''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>PCI 2026 Syllabus Coverage — PharmVR Pharmacology Practicals</title>
<meta name="description" content="How PharmVR maps to the PCI Syllabus 2026 (NEP 2020) pharmacology practicals: General Pharmacology, Systemic Pharmacology I and II, experiment by experiment. Free interactive computer simulation for every covered practical.">
<meta name="keywords" content="PCI 2026 syllabus, PCI pharmacology practical, interactive computer simulation pharmacology, General Pharmacology practical, Systemic Pharmacology I practical, Systemic Pharmacology II practical, BP410P, BP510P, free pharmacology simulation software, ExPharm alternative">
<meta name="author" content="Dr. Karthik Thiyagarajan, Pharm.D">
<meta name="copyright" content="© 2026 Dr. Karthik Thiyagarajan. All rights reserved.">
<link rel="canonical" href="https://pharmvr.github.io/syllabus.html">
<meta property="og:title" content="PCI 2026 Syllabus Coverage — PharmVR">
<meta property="og:description" content="Experiment-by-experiment mapping of PharmVR against the PCI Syllabus 2026 pharmacology practicals.">
<meta property="og:url" content="https://pharmvr.github.io/syllabus.html">
<meta property="og:type" content="website">
<link rel="icon" type="image/svg+xml" href="assets/favicon.svg">
<link rel="stylesheet" href="css/main.css?v=2">
<link rel="stylesheet" href="css/brand.css?v=2">
<link rel="stylesheet" href="css/protect.css?v=2">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
<style>
    .syl-wrap { max-width: 1000px; margin: 0 auto; padding: 44px 22px 80px; }
    .syl-back { display:inline-block; margin-bottom:18px; font-weight:700; color:var(--primary); text-decoration:none; }
    .syl-wrap h1 { font-size: clamp(1.6rem, 4vw, 2.1rem); margin-bottom: 8px; }
    .syl-lede { color: var(--text-light); font-size: 0.95rem; line-height: 1.7; max-width: 76ch; }
    .syl-lede strong { color: var(--navy-700); }

    .syl-summary { display:flex; flex-wrap:wrap; gap:10px; margin:26px 0 8px; }
    .syl-sum { flex:1 1 150px; padding:12px 16px; border-radius:12px; border:1px solid rgba(21,48,107,0.12); background:#fff; }
    .syl-sum b { display:block; font-family:'JetBrains Mono',monospace; font-size:1.4rem; color:var(--primary); }
    .syl-sum span { font-size:0.68rem; font-weight:700; letter-spacing:0.6px; text-transform:uppercase; color:var(--text-light); }

    .syl-key { display:flex; flex-wrap:wrap; gap:14px; margin:18px 0 30px; font-size:0.74rem; color:var(--text-light); }
    .syl-key i { font-style:normal; display:inline-flex; align-items:center; gap:6px; }
    .dotk { width:9px; height:9px; border-radius:50%; display:inline-block; }

    .syl-course { margin-top: 38px; }
    .syl-course h2 { font-size:1.18rem; margin-bottom:3px; }
    .syl-course .meta { font-size:0.76rem; color:var(--text-light); font-weight:600; letter-spacing:0.4px; margin-bottom:14px; }

    .syl-row { display:grid; grid-template-columns:38px 1fr 190px; gap:12px; align-items:start;
               padding:12px 14px; border-radius:11px; border:1px solid rgba(21,48,107,0.09);
               background:#fff; margin-bottom:7px; }
    .syl-row .n { font-family:'JetBrains Mono',monospace; font-weight:700; color:var(--text-light); font-size:0.82rem; padding-top:1px; }
    .syl-row .t { font-size:0.87rem; line-height:1.55; }
    .syl-tag { font-size:0.68rem; font-weight:700; letter-spacing:0.3px; padding:4px 9px; border-radius:999px;
               white-space:nowrap; display:inline-block; }
    .syl-row .s { text-align:right; }
    .syl-row .s small { display:block; margin-top:4px; font-size:0.68rem; color:var(--text-light); font-weight:600; }

    .ok   { background:#ecfdf5; color:#047857; border:1px solid #a7f3d0; }
    .part { background:#fffbeb; color:#b45309; border:1px solid #fde68a; }
    .todo { background:#eff6ff; color:#1d4ed8; border:1px solid #bfdbfe; }
    .mod  { background:#f5f3ff; color:#6d28d9; border:1px solid #ddd6fe; }
    .wet  { background:#f8fafc; color:#64748b; border:1px solid #e2e8f0; }
    .syl-row.is-ok { border-left:3px solid #10b981; }
    .syl-row.is-part { border-left:3px solid #f59e0b; }

    .syl-note { margin-top:38px; padding:18px 22px; border-radius:12px;
                background:rgba(13,148,136,0.06); border:1px solid rgba(13,148,136,0.18);
                font-size:0.85rem; line-height:1.7; }
    @media (max-width:760px){
        .syl-row { grid-template-columns:30px 1fr; }
        .syl-row .s { grid-column:2; text-align:left; }
    }
</style>
</head>
<body>
<div class="syl-wrap">
    <a class="syl-back" href="index.html">← Back to PharmVR</a>
    <h1>PCI 2026 Syllabus Coverage</h1>
    <p class="syl-lede">
        PharmVR is built against the <strong>PCI Syllabus 2026 (NEP 2020)</strong>, which prescribes
        <strong>&ldquo;interactive computer simulation&rdquo;</strong> as the method for the majority of pharmacology
        practicals. This page maps every listed practical in the three pharmacology practical courses against what
        PharmVR currently simulates. Each course requires a <strong>minimum of 12 experiments</strong> to be performed.
    </p>
''')

w('    <div class="syl-summary">\n')
for k, lbl in (("done","Available now"),("partial","Partly available"),("build","On the build list"),("content","Reference modules"),("lab","Bench-only")):
    w('        <div class="syl-sum"><b>%d</b><span>%s</span></div>\n' % (tot[k], lbl))
w('    </div>\n')

w('''    <div class="syl-key">
        <i><span class="dotk" style="background:#10b981"></span> Simulated in PharmVR today</i>
        <i><span class="dotk" style="background:#f59e0b"></span> Partly simulated</i>
        <i><span class="dotk" style="background:#3b82f6"></span> Planned simulation</i>
        <i><span class="dotk" style="background:#8b5cf6"></span> Planned reference module</i>
        <i><span class="dotk" style="background:#94a3b8"></span> Wet-bench work, not simulated</i>
    </div>
''')

for name, meta, items in COURSES:
    done = sum(1 for i in items if i[2]=="done")
    w('    <section class="syl-course">\n')
    w('        <h2>%s</h2>\n' % html.escape(name))
    w('        <div class="meta">%s &middot; %d of %d available now</div>\n' % (html.escape(meta), done, len(items)))
    for num, text, st, ref in items:
        lbl, cls = LABEL[st]
        extra = ' is-ok' if st=='done' else (' is-part' if st=='partial' else '')
        w('        <div class="syl-row%s">\n' % extra)
        w('            <div class="n">%d</div>\n' % num)
        w('            <div class="t">%s</div>\n' % html.escape(text).replace('&amp;#', '&#'))
        w('            <div class="s"><span class="syl-tag %s">%s</span>' % (cls, lbl))
        if ref: w('<small>%s</small>' % ref)
        w('</div>\n        </div>\n')
    w('    </section>\n')

w('''    <div class="syl-note">
        <strong>How to read this.</strong> PharmVR covers %d of the %d listed practicals today, with one more
        partly covered. The remaining items are either scheduled simulations, reference modules being written, or
        genuine wet-bench procedures &mdash; cell culture, electrophoresis, protein assays &mdash; which belong at a
        laboratory bench and are deliberately not simulated.
        <br><br>
        Syllabus source: <em>Pharmacy Council of India, Rules and Syllabus for the Bachelor of Pharmacy,
        2026 (NEP 2020)</em>. Where the syllabus wording and PharmVR&rsquo;s experiment titles differ, the syllabus
        wording is reproduced here. Always confirm against your own university ordinance.
    </div>
</div>
</body>
</html>
''' % (tot['done'], n_items))

open('syllabus.html','w').write(o.getvalue())
print('wrote syllabus.html  covered=%d partial=%d build=%d content=%d lab=%d  total=%d'
      % (tot['done'], tot['partial'], tot['build'], tot['content'], tot['lab'], n_items))
