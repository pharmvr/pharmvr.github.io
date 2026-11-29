# -*- coding: utf-8 -*-
"""Generates modules.html — the 14 PCI 2026 reference modules.
Content lives in MODULES below; rerun this script after editing."""
import html, io

# (id, title, syllabus ref, [body blocks], [(question, answer)])
# A body block is either ("p", text) or ("ul", [items]) or ("tbl", [headers], [[cells]])
MODULES = [
("m1", "Nobel Laureates in Pharmacology", "General Pharmacology 1", [
 ("p","Five Nobel Prizes whose work rests directly on pharmacological experiments of the kind simulated in this laboratory."),
 ("tbl",["Year","Laureates","Discovery"],[
  ["1936","Otto Loewi, Henry Dale","Chemical transmission of nerve impulses. Loewi perfused two frog hearts, stimulated the vagus of the first, and transferred its perfusate to the second, which also slowed — the first proof that a chemical (<i>Vagusstoff</i>, later acetylcholine) carried the signal."],
  ["1957","Daniel Bovet","The first synthetic antihistamines and the curare-like neuromuscular blockers, establishing that receptor antagonism could be engineered deliberately."],
  ["1982","John Vane, Sune Bergström, Bengt Samuelsson","Prostaglandins and related substances. Vane showed aspirin acts by inhibiting prostaglandin synthesis — the mechanism behind every NSAID experiment."],
  ["1988","James Black, Gertrude Elion, George Hitchings","Rational drug design from receptor principles. Black produced propranolol from β-adrenoceptor theory and cimetidine from H₂-receptor theory."],
  ["1998","Robert Furchgott, Louis Ignarro, Ferid Murad","Nitric oxide as a signalling molecule in the cardiovascular system, explaining endothelium-dependent relaxation and the action of organic nitrates."]]),
 ("p","The common thread: each discovery came from a bioassay on an isolated tissue or a whole animal, read as a mechanical or electrical trace — the same logic as the organ bath and kymograph experiments here.")],
 [("Which experiment established chemical neurotransmission, and in what preparation?",
   "Loewi's two-frog-heart experiment (1921). Vagal stimulation of a donor heart released Vagusstoff into the perfusion fluid; transferring that fluid to a second heart slowed it, proving the transmitter was chemical, not purely electrical. The substance was later identified as acetylcholine."),
  ("How did James Black's approach differ from earlier drug discovery?",
   "He began from receptor theory rather than from screening natural products — defining the receptor he wanted to block, then designing a molecule to fit it. This yielded propranolol (β-adrenoceptor) and cimetidine (H₂-receptor)."),
  ("What is the pharmacological significance of the 1998 prize?",
   "It identified nitric oxide as the endothelium-derived relaxing factor, explaining endothelium-dependent vasodilatation, the mechanism of nitrates in angina, and later the action of PDE-5 inhibitors.")]),

("m2", "Laboratory Safety, Hazards and Instruments", "General Pharmacology 2", [
 ("p","Safe conduct in an experimental pharmacology laboratory, and the instruments you will meet."),
 ("p","<b>Personal protection and hygiene.</b> Laboratory coat fastened, closed footwear, gloves for animal handling and corrosives, eye protection when handling solvents or compressed gases. No eating, drinking or cosmetics. Hands washed before and after animal handling. Long hair tied back; no loose sleeves near rotating drums or stimulators."),
 ("p","<b>Principal hazards.</b>"),
 ("ul",["<b>Chemical</b> — ether and chloroform are volatile and flammable; store away from flame and use a fume hood. Concentrated acids and alkalis for PSS preparation must be added to water, never the reverse.",
        "<b>Biological</b> — animal bites and scratches, allergens in dander and bedding, zoonoses. Restrain correctly rather than forcefully.",
        "<b>Physical</b> — sharps injury from needles and cannulae; burns from the hot plate and heated organ bath jacket; electric shock from the convulsiometer and stimulator; smoked-drum work involves an open flame.",
        "<b>Ergonomic</b> — prolonged microscope and recording work."]),
 ("p","<b>Spills, sharps and waste.</b> Sharps go directly to a puncture-proof container, never recapped by hand. Chemical spills are contained with absorbent and neutralised. Animal carcasses and tissue are disposed of as per institutional and CCSEA requirements, never in general waste."),
 ("p","<b>Instruments commonly used.</b>"),
 ("tbl",["Instrument","Purpose"],[
  ["Student organ bath assembly","Isolated tissue responses under controlled temperature and aeration"],
  ["Kymograph (smoked drum)","Mechanical recording of tissue or heart contractions through a lever"],
  ["Sherrington rotating drum","Variable-speed drum for time-based tracings"],
  ["Analgesiometer (tail-flick, hot plate)","Thermal nociceptive threshold measurement"],
  ["Actophotometer","Locomotor activity by photocell beam interruption"],
  ["Rota-rod","Motor coordination and muscle relaxant activity"],
  ["Electroconvulsiometer","Maximal electroshock seizure induction"],
  ["Plethysmometer","Paw volume measurement in oedema models"],
  ["Metabolic cage","Separate collection of urine and faeces for diuretic studies"],
  ["Histamine chamber","Aerosol challenge for bronchospasm studies"],
  ["Physiograph with transducers","Electronic replacement for the kymograph; isometric or isotonic recording"]])],
 [("Why must concentrated acid be added to water rather than water to acid?",
   "Dilution is strongly exothermic. Adding water to acid releases heat in a small volume at the surface, which can boil and spatter acid. Adding acid slowly to the larger volume of water disperses the heat safely."),
  ("What is the correct immediate action for a needle-stick injury during intraperitoneal injection?",
   "Allow the wound to bleed freely, wash with soap and running water without scrubbing, disinfect, and report it for recording and assessment. Do not recap needles — that is where most such injuries occur."),
  ("Which two instruments measure analgesic activity by thermal stimulus, and how do they differ?",
   "The tail-flick analgesiometer applies radiant heat to the tail and measures a spinal withdrawal reflex. The hot plate applies a constant surface temperature (usually 55°C) to the paws and measures paw-licking or jumping, which is a supraspinally integrated response.")]),

("m3", "Experimental Animals, Including Transgenic Animals", "General Pharmacology 3", [
 ("p","Species selection determines what an experiment can show. Choice follows the physiology under study, not convenience."),
 ("tbl",["Species","Common strains","Typical use"],[
  ["Mouse","Swiss albino, BALB/c, C57BL/6","CNS behavioural screens, analgesia, writhing, LD₅₀, anticonvulsant tests"],
  ["Rat","Wistar, Sprague-Dawley","Paw oedema, diuretic activity, ulcer models, isolated uterus and anococcygeus"],
  ["Guinea pig","Dunkin-Hartley","Ileum for bioassay, histamine-induced bronchospasm, anaphylaxis"],
  ["Rabbit","New Zealand White","Ocular studies, intestinal (jejunum) preparations, pyrogen testing historically"],
  ["Frog","<i>Rana tigrina</i>","Rectus abdominis, isolated and perfused heart, Langendorff-type perfusion"],
  ["Zebrafish","AB, Tübingen","Developmental toxicity and high-throughput screening"]]),
 ("p","<b>Transgenic and genetically modified animals.</b> An animal carrying a deliberately altered genome, used to connect a single gene to a pharmacological response."),
 ("ul",["<b>Knockout</b> — a gene is disabled. A receptor knockout mouse that no longer responds to an agonist confirms which receptor mediates the effect.",
        "<b>Knock-in</b> — a specific sequence is inserted or substituted, often a human variant.",
        "<b>Humanised</b> — a human gene or a human receptor replaces the rodent equivalent, so that drug affinity reflects the human target.",
        "<b>Nude and SCID</b> — immunodeficient, accepting human tumour xenografts for anticancer screening.",
        "<b>Disease models</b> — <i>db/db</i> and <i>ob/ob</i> mice for type 2 diabetes and obesity, ApoE-knockout for atherosclerosis, spontaneously hypertensive rat for antihypertensive work."]),
 ("p","<b>In drug discovery</b> these animals establish target validation (does removing the target abolish the effect?), define on-target versus off-target toxicity, and provide disease models with a defined genetic lesion rather than a chemically induced approximation.")],
 [("Why is the guinea pig ileum the classical tissue for histamine bioassay?",
   "It is rich in H₁ receptors, contracts graded and reproducibly to histamine over a usable concentration range, recovers fully after washing, and shows little spontaneous activity — so the response can be matched against a standard."),
  ("How does a receptor knockout mouse validate a drug target?",
   "If the drug's effect disappears in an animal lacking that receptor, the effect must be mediated through it. Persistence of the effect indicates action at another site, revealing off-target activity."),
  ("Why are humanised animals used in preclinical pharmacology?",
   "Drug affinity and metabolism often differ between rodent and human proteins. Replacing the rodent target or enzyme with its human counterpart makes potency and kinetic data more predictive of clinical response.")]),

("m4", "The 6 Rs and CCSEA Guidelines", "General Pharmacology 4", [
 ("p","Russell and Burch set out the three Rs in 1959. Contemporary practice extends them to six."),
 ("tbl",["Principle","Meaning in practice"],[
  ["Replacement","Use a non-animal method wherever the question allows — computer simulation, isolated tissue, cell culture, <i>in silico</i> prediction. This software is itself a replacement method."],
  ["Reduction","Obtain the required information from the smallest number of animals, through sound experimental design, adequate controls and correct statistics rather than large groups."],
  ["Refinement","Minimise pain, suffering and distress: appropriate anaesthesia and analgesia, humane endpoints, skilled handling, enriched housing."],
  ["Rehabilitation","Provide for the animal's life after the study where the protocol permits, including rehoming."],
  ["Responsibility","The investigator is personally accountable for welfare, competence and compliance, not only for the data."],
  ["Reproducibility","Procedures and reporting must be detailed enough that results can be repeated, so that animals are not consumed regenerating unreliable findings."]]),
 ("p","<b>CCSEA.</b> The Committee for Control and Supervision of Experiments on Animals, formerly CPCSEA, is the statutory body under the Prevention of Cruelty to Animals Act, 1960. It registers breeding and experimental establishments, prescribes housing and husbandry standards, and oversees institutional compliance."),
 ("p","<b>The IAEC.</b> Every registered establishment constitutes an Institutional Animal Ethics Committee, which includes a biological scientist, a veterinarian, a scientist from a different discipline, and nominees of the CCSEA including a socially aware member. No experiment on a regulated animal may begin before the IAEC approves the protocol, submitted on the prescribed form with justification of species, numbers, procedures, anaesthesia and endpoints."),
 ("p","Undergraduate teaching in India has moved decisively away from animal use: simulation and audiovisual demonstration now replace the classical practical for most of the syllabus, which is why the PCI Syllabus 2026 prescribes interactive computer simulation by name.")],
 [("Which of the Rs does a computer-simulated experiment satisfy, and how?",
   "Replacement, in full, since no animal is used at all. It also serves Reduction and Refinement indirectly — students acquire the reasoning and technique before approaching any animal work, so fewer animals are spent on learning."),
  ("Who must approve an animal experiment before it begins, and what is submitted?",
   "The Institutional Animal Ethics Committee. The protocol is submitted on the prescribed CCSEA form, justifying species and number, describing procedures, anaesthesia and analgesia, and defining humane endpoints."),
  ("What is a humane endpoint?",
   "A predefined criterion at which an animal is removed from the study or euthanised, before it reaches the severity the untreated disease or procedure would otherwise produce — for example a set weight loss, tumour size, or loss of the righting reflex.")]),

("m5", "Isolation of DNA and RNA", "General Pharmacology 5", [
 ("p","All nucleic acid isolation follows the same four steps, whatever the kit: lyse, separate, wash, elute."),
 ("ul",["<b>Lysis</b> — cells and nuclei are broken with a detergent (SDS) and a chaotropic salt (guanidinium thiocyanate). Proteinase K digests protein; for RNA, the guanidinium simultaneously inactivates RNases.",
        "<b>Separation</b> — classically phenol–chloroform. On centrifugation the mixture divides into a lower organic phase holding protein and lipid, an interphase of denatured protein and DNA, and an upper aqueous phase. At neutral pH, DNA stays in the aqueous phase; in acidic TRIzol-type reagents, DNA moves to the interphase and RNA alone remains above.",
        "<b>Precipitation or binding</b> — cold isopropanol or ethanol with salt precipitates the nucleic acid; or the lysate is passed through a silica spin column, which binds nucleic acid in high chaotropic salt.",
        "<b>Washing and elution</b> — ethanol washes remove salt and residual protein; the product is eluted in TE buffer or nuclease-free water. DNA tolerates storage at 4°C or −20°C; RNA requires −80°C."]),
 ("p","<b>Assessing purity.</b> Absorbance is read in a spectrophotometer."),
 ("tbl",["Ratio","Ideal value","Interpretation if low"],[
  ["A₂₆₀/A₂₈₀","~1.8 for DNA, ~2.0 for RNA","Protein or phenol contamination"],
  ["A₂₆₀/A₂₃₀","2.0 – 2.2","Carbohydrate, phenol or guanidinium carry-over"]]),
 ("p","An A₂₆₀ of 1.0 corresponds to approximately 50 µg/mL of double-stranded DNA, 40 µg/mL of RNA, or 33 µg/mL of single-stranded oligonucleotide. Integrity is confirmed by agarose gel electrophoresis: intact total RNA shows sharp 28S and 18S bands with the 28S roughly twice the intensity of the 18S."),
 ("p","<b>Why it matters pharmacologically.</b> Expression of a receptor or enzyme after drug treatment is measured by RT-PCR from isolated RNA; genotyping for pharmacogenomic variants such as CYP2D6 or CYP2C19 is performed on isolated DNA.")],
 [("Why does RNA isolation require more stringent precautions than DNA isolation?",
   "RNases are ubiquitous, extremely stable, and need no cofactors, so they survive conditions that destroy most enzymes. Work uses nuclease-free consumables, gloves, DEPC-treated water, and a chaotropic lysis reagent that denatures RNases on contact."),
  ("What does an A260/A280 ratio of 1.5 indicate for a DNA sample?",
   "Contamination with protein or residual phenol, both of which absorb near 280 nm. The sample should be re-extracted or further purified before downstream use."),
  ("In acidic phenol extraction, where is the DNA found?",
   "At the interphase and in the organic phase. At acidic pH the phosphate backbone of DNA is partly neutralised, so DNA partitions away from the aqueous layer, leaving RNA alone in the upper aqueous phase.")]),

("m6", "Anaesthesia and Euthanasia in Laboratory Animals", "General Pharmacology 6", [
 ("p","Anaesthesia serves the animal's welfare and the experiment's validity: pain produces catecholamine release that distorts blood pressure, heart rate and almost every other measurement."),
 ("p","<b>Inhalational agents.</b>"),
 ("tbl",["Agent","Notes"],[
  ["Isoflurane","Current agent of choice. Rapid induction and recovery, minimal metabolism, depth easily adjusted. Requires a vaporiser and scavenging."],
  ["Ether","Historically common; highly flammable, irritant to airways, causes copious salivation. Largely abandoned."],
  ["Halothane","Potent, but sensitises the myocardium to catecholamines — unsuitable for experiments involving adrenaline."]]),
 ("p","<b>Injectable agents.</b>"),
 ("tbl",["Agent","Notes"],[
  ["Ketamine + xylazine","Standard combination for rodents. Ketamine gives dissociative anaesthesia and analgesia; xylazine adds muscle relaxation and sedation."],
  ["Pentobarbitone","Reliable surgical anaesthesia, narrow margin between anaesthesia and respiratory arrest."],
  ["Thiopentone","Ultra-short acting, used for induction or brief procedures."],
  ["Urethane","Produces long, stable anaesthesia with well-preserved cardiovascular reflexes, which is why it is traditional for blood-pressure recording. It is carcinogenic and strictly terminal — the animal is never allowed to recover."],
  ["Chloralose","Preserves reflexes; also terminal only."]]),
 ("p","<b>Assessing depth.</b> Loss of the righting reflex, then the pedal withdrawal reflex to firm toe pinch, then the corneal reflex. Absence of pedal withdrawal with a regular respiratory pattern indicates surgical anaesthesia. Respiration is monitored continuously; body temperature must be supported, as anaesthetised rodents cool rapidly."),
 ("p","<b>Euthanasia.</b> A humane death, with loss of consciousness preceding loss of cardiac and respiratory function. Accepted methods under CCSEA and AVMA guidance include overdose of an injectable anaesthetic, carbon dioxide from a compressed cylinder with gradual displacement (never dry ice, never a pre-filled chamber), and, for small rodents by trained personnel, cervical dislocation or decapitation. Death must be confirmed before disposal, by a secondary physical method or confirmation of cardiac arrest.")],
 [("Why is urethane preferred for blood pressure experiments despite its toxicity?",
   "It gives several hours of stable anaesthesia while leaving cardiovascular and autonomic reflexes largely intact, so baroreceptor responses, vagal effects and drug responses remain measurable. Its carcinogenicity restricts it to terminal procedures."),
  ("Which reflex indicates surgical depth of anaesthesia in a rodent?",
   "Loss of the pedal withdrawal reflex to firm toe pinch, with respiration regular. The corneal reflex is lost later and its absence suggests excessive depth."),
  ("Why is gradual-fill CO2 used rather than a pre-filled chamber?",
   "A high concentration on entry is aversive and causes distress and pain from carbonic acid on mucous membranes. Gradual displacement produces narcosis before the concentration becomes irritant.")]),

("m7", "Routes of Drug Administration", "General Pharmacology 7", [
 ("p","Route determines onset, bioavailability and the pattern of exposure — frequently the difference between an effect and no effect."),
 ("tbl",["Route","Technique in rodents","Characteristics"],[
  ["Oral (p.o.)","Gavage needle passed along the palate into the oesophagus","Subject to first-pass metabolism and variable absorption; slowest onset"],
  ["Intraperitoneal (i.p.)","Lower left quadrant, needle at 30°, aspirate before injecting","Rapid, large volumes tolerated; absorbed through the portal circulation, so partial first-pass effect"],
  ["Subcutaneous (s.c.)","Tented skin over the scruff","Slow, sustained absorption; depot-like"],
  ["Intramuscular (i.m.)","Caudal thigh, avoiding the sciatic nerve","Small volumes only in rodents; painful"],
  ["Intravenous (i.v.)","Lateral tail vein, warmed to dilate","100% bioavailability, immediate onset, no absorption phase"],
  ["Intradermal (i.d.)","Shaved flank, bleb raised","Local and immunological studies"],
  ["Intrathecal / i.c.v.","Specialised, stereotaxic for i.c.v.","Bypasses the blood–brain barrier to localise central action"]]),
 ("p","<b>Maximum administrable volumes</b> (single dose, good practice):"),
 ("tbl",["Species","Oral","i.p.","s.c.","i.v."],[
  ["Mouse (25 g)","10 mL/kg","10 mL/kg","10 mL/kg","5 mL/kg"],
  ["Rat (200 g)","10 mL/kg","10 mL/kg","5 mL/kg","5 mL/kg"],
  ["Rabbit","10 mL/kg","—","1 mL/site","2 mL/kg"]]),
 ("p","Speed of onset generally follows i.v. &gt; inhalation &gt; i.p. &gt; i.m. &gt; s.c. &gt; oral &gt; rectal. Only the intravenous route has no absorption phase and therefore complete bioavailability by definition."),
 ("p","<b>Choosing a route in an experiment.</b> The route must suit the question: an i.p. dose reaches the portal circulation and so is inappropriate for a drug with heavy first-pass metabolism if the oral route is what you intend to model. Irritant or hypertonic solutions are not given subcutaneously. Suspensions are never given intravenously.")],
 [("Why is intraperitoneal injection not equivalent to intravenous injection?",
   "Much of the peritoneal absorption drains into the portal vein and passes through the liver before reaching the systemic circulation, so drugs with high hepatic extraction show reduced bioavailability. Absorption is also slower and less complete than an i.v. bolus."),
  ("Why is the tail warmed before intravenous injection in a mouse?",
   "Warming produces vasodilatation of the lateral tail vein, making it visible and accessible and reducing failed attempts and tissue injury."),
  ("Why must a suspension never be given intravenously?",
   "Undissolved particles can embolise in the pulmonary capillaries, causing acute respiratory failure and death.")]),

("m8", "Physiological Salt Solutions and Culture Media", "General Pharmacology 8", [
 ("p","An isolated tissue survives only in a solution matching its normal extracellular environment in ionic composition, osmolarity, pH, temperature and oxygenation."),
 ("tbl",["Solution","Used for"],[
  ["Frog Ringer","Frog heart, rectus abdominis, and other amphibian tissue"],
  ["Tyrode","Guinea pig ileum, rabbit intestine — gut smooth muscle generally"],
  ["Krebs–Henseleit","Rat uterus, trachea, aorta, perfused heart"],
  ["De Jalon","Rat uterus (low calcium, to reveal oxytocin responses)"],
  ["Locke–Ringer","Mammalian heart preparations"],
  ["Kreb's bicarbonate","Tissues requiring 95% O₂ / 5% CO₂ gassing"]]),
 ("p","<b>Role of each ingredient.</b>"),
 ("tbl",["Component","Function"],[
  ["NaCl","Principal contributor to osmotic pressure and the sodium gradient for the action potential"],
  ["KCl","Sets the resting membrane potential. Excess depolarises and contracts the tissue"],
  ["CaCl₂","Essential for excitation–contraction coupling. Omission abolishes contraction"],
  ["NaHCO₃","Main buffer; with 5% CO₂ it holds pH near 7.4"],
  ["NaH₂PO₄","Secondary buffer and phosphate source"],
  ["MgCl₂ / MgSO₄","Membrane stabiliser; antagonises calcium and reduces spontaneous activity"],
  ["Glucose","The sole energy substrate for the isolated tissue"]]),
 ("p","<b>Preparation points that decide whether the experiment works.</b> Calcium is added last, slowly, to the diluted solution — adding it to concentrated bicarbonate precipitates insoluble calcium carbonate and the tissue then fails to contract. Glucose is added fresh on the day of use, since stored glucose solutions support microbial growth. Bicarbonate-buffered solutions must be gassed with 95% O₂ / 5% CO₂, because the bicarbonate–CO₂ buffer pair sets the pH; gassing with air alone drives CO₂ off and the solution turns alkaline. Tyrode and Ringer, which are less dependent on bicarbonate, may be aerated with air."),
 ("p","<b>Cell culture media</b> extend the same principle for longer survival: a balanced salt base (Earle's or Hanks'), amino acids, vitamins, glucose, a bicarbonate buffer with phenol red as a pH indicator, serum (commonly 10% foetal bovine serum) for growth factors, and antibiotics. DMEM and RPMI-1640 are the usual formulations.")],
 [("Why is calcium chloride added last during preparation of a physiological salt solution?",
   "If calcium is added while bicarbonate and phosphate are concentrated, insoluble calcium carbonate and phosphate precipitate. The calcium is then unavailable for excitation–contraction coupling and the tissue will not contract."),
  ("What happens to a Krebs-perfused tissue if gassed with air instead of 95% O2 / 5% CO2?",
   "CO₂ is lost from the bicarbonate buffer system, the pH rises into the alkaline range, and tissue responses become erratic and diminished. Oxygenation also becomes inadequate for a metabolically active tissue."),
  ("Why does De Jalon's solution contain less calcium than Krebs?",
   "The rat uterus is highly spontaneously active in normal calcium. Reducing calcium quietens the spontaneous rhythm so that the response to oxytocin or another agonist can be measured against a stable baseline.")]),

("m9", "The Organ Bath Assembly and Modern Recording", "General Pharmacology 9", [
 ("p","The student organ bath is the instrument behind every isolated-tissue experiment in this laboratory."),
 ("p","<b>Components.</b>"),
 ("ul",["<b>Inner bath</b> — typically 10 to 40 mL, holding the physiological salt solution and the mounted tissue. Its volume must be known, because all concentrations are calculated from it.",
        "<b>Outer jacket</b> — water circulated from a thermostatic bath, holding the inner bath at 37°C for mammalian tissue or room temperature for amphibian tissue.",
        "<b>Aeration</b> — a sintered bubbler delivering oxygen or the 95:5 mixture, placed so bubbles do not strike the tissue and produce artefact.",
        "<b>Tissue holder and hook</b> — the lower end of the tissue is fixed, the upper end connected by thread to the lever.",
        "<b>Lever or transducer</b> — converts contraction into a recordable signal.",
        "<b>Reservoir and drain</b> — for washing, with warmed solution."]),
 ("p","<b>Isotonic versus isometric recording.</b> A frontal writing lever records <i>isotonic</i> contraction: the tissue shortens against a constant small load, and the lever magnifies that shortening onto the drum. Magnification is the ratio of the writing-point distance to the tissue-attachment distance from the fulcrum — a lever with the tissue 1 cm from the fulcrum and the pointer at 6 cm gives ×6. An isometric transducer instead holds length constant and measures the force developed, which is the more physiological measure for cardiac and vascular tissue."),
 ("p","<b>Dose cycle and time cycle.</b> Reproducible bioassay depends on a fixed rhythm: add the drug, allow a fixed contact time (commonly 30 seconds for ileum), record the response, wash two or three times, and allow a fixed recovery period before the next addition. Departing from the cycle is the commonest cause of a drifting dose–response curve."),
 ("p","<b>Modern recording.</b> The smoked drum has largely been replaced by a force–displacement transducer feeding a bridge amplifier and a data acquisition system. The advantages are a permanent digital record, direct calibration in grams or millinewtons, simultaneous multi-channel recording, and software computation of EC₅₀, pD₂ and pA₂ values. The kymograph is retained in teaching because the mechanical linkage between tissue and tracing is visible and intuitive.")],
 [("How is the magnification of a frontal writing lever determined?",
   "By the ratio of the distance from the fulcrum to the writing point, divided by the distance from the fulcrum to the point of tissue attachment. Moving the tissue thread closer to the fulcrum increases magnification."),
  ("Why must the volume of the inner bath be known exactly?",
   "Because the concentration acting on the tissue is calculated from the amount of drug added divided by the bath volume. An error in bath volume shifts the entire dose–response curve and invalidates any EC50 or pD2 derived from it."),
  ("What is the purpose of a fixed time cycle in bioassay?",
   "It ensures each dose acts under identical conditions of contact time and recovery, so that differences in response reflect dose alone. Without it, incomplete recovery or varying contact time produces systematic drift and the assay loses validity.")]),

("m10", "Orientation to the Experimental Pharmacology Laboratory", "Systemic Pharmacology I 1", [
 ("p","What experimental pharmacology sets out to do, and how a practical session is conducted."),
 ("p","<b>Purpose.</b> Experimental pharmacology measures what a drug does to a living system and infers how it does it. Three questions recur: <i>what</i> is the effect, <i>how large</i> is it in relation to dose, and <i>through which receptor or mechanism</i> does it arise. Every experiment in this laboratory answers one of these."),
 ("p","<b>The three levels of preparation.</b>"),
 ("tbl",["Level","Example","What it can show"],[
  ["Isolated tissue","Guinea pig ileum, frog rectus, rat uterus","Receptor-level pharmacology: affinity, efficacy, antagonism, pD₂ and pA₂, free of nervous and hormonal interference"],
  ["Isolated organ","Perfused frog heart, Langendorff heart","Organ-level integration of rate, force and flow"],
  ["Whole animal","Anaesthetised dog BP, rodent behavioural screens","Integrated responses including reflexes, distribution and metabolism"]]),
 ("p","<b>Conducting a session.</b> Read the protocol before beginning; prepare and label all solutions; record the tissue, bath volume, temperature and solution on the sheet before the first dose; follow the dose and time cycle without variation; label every addition directly on the trace; and record observations as they happen rather than reconstructing them afterwards."),
 ("p","<b>Recording and inference.</b> A result is a measurement with its conditions attached. The observation table carries the dose, the response and the units; the graph presents the relationship; and the inference states what the data support and no more. A dose–response curve shifted to the right in parallel, with the maximum preserved, indicates competitive antagonism — the inference follows from the shape of the curve, not from what the drug is known to do.")],
 [("Why is an isolated tissue preparation preferred for studying receptor antagonism?",
   "It removes nervous, hormonal and circulatory influences, so the measured response reflects drug–receptor interaction alone. Dose and concentration at the receptor are known directly, which makes pD2 and pA2 determination possible."),
  ("What distinguishes a parallel rightward shift of a dose-response curve from a depressed maximum?",
   "A parallel rightward shift with the maximum preserved indicates competitive, surmountable antagonism. A depressed maximum that cannot be restored by increasing agonist indicates non-competitive or irreversible antagonism."),
  ("Why is the bath solution, volume and temperature recorded before the first dose?",
   "They define the conditions under which every subsequent measurement is made. Without them the results cannot be interpreted, compared or reproduced, and calculated concentrations cannot be checked.")]),

("m11", "Drug Interactions and Rational Management of Asthma", "Systemic Pharmacology I 12", [
 ("p","Asthma management illustrates both the therapeutic use of drug interaction and the harm of overlooking it."),
 ("p","<b>Stepwise control.</b> Current practice treats asthma as an inflammatory disease, so an inhaled corticosteroid is the controller foundation; a short-acting β₂ agonist alone is no longer accepted as sole treatment because it relieves bronchoconstriction while leaving inflammation to progress. Therapy steps up from low-dose ICS with as-needed relief, to ICS with a long-acting β₂ agonist, to higher doses with a long-acting antimuscarinic or a biologic in severe disease."),
 ("p","<b>Interactions that matter.</b>"),
 ("tbl",["Combination","Mechanism","Consequence"],[
  ["Theophylline + ciprofloxacin or erythromycin","Inhibition of CYP1A2 / CYP3A4","Theophylline clearance falls sharply. Its narrow therapeutic index makes nausea, arrhythmia and seizures a real risk"],
  ["Theophylline + smoking or rifampicin","Enzyme induction","Clearance rises and the dose becomes subtherapeutic; stopping smoking can precipitate toxicity on an unchanged dose"],
  ["Salbutamol + propranolol","Pharmacodynamic antagonism at β₂","Bronchodilatation is blocked and severe bronchospasm may follow. Non-selective β-blockers are contraindicated in asthma"],
  ["β₂ agonist + thiazide or corticosteroid","Additive potassium shift and loss","Hypokalaemia, particularly during an acute severe attack with high-dose nebulisation"],
  ["Aspirin or NSAID in susceptible patients","COX-1 inhibition diverting arachidonic acid to leukotrienes","Aspirin-exacerbated respiratory disease — acute bronchospasm"],
  ["ICS + ritonavir or ketoconazole","Strong CYP3A4 inhibition","Systemic accumulation of inhaled corticosteroid, with adrenal suppression"]]),
 ("p","<b>Rational prescribing in practice.</b> Confirm the diagnosis and severity; treat the inflammation, not only the bronchospasm; check inhaler technique before escalating the dose, since poor technique is a commoner cause of failure than inadequate dosing; review the complete drug list for β-blockers, including ophthalmic timolol, and for NSAIDs; and monitor theophylline concentrations when any interacting drug is added or withdrawn.")],
 [("Why is a non-selective beta-blocker contraindicated in asthma, and does cardioselectivity remove the risk?",
   "It blocks β₂ receptors in bronchial smooth muscle, producing bronchoconstriction and preventing β₂ agonists from working. Cardioselectivity reduces but does not abolish the risk, because selectivity is relative and is lost at higher doses."),
  ("A patient stable on theophylline is prescribed ciprofloxacin. What happens and why?",
   "Ciprofloxacin inhibits CYP1A2, the main enzyme clearing theophylline. Plasma theophylline rises and, given its narrow therapeutic index, may cause nausea, tachyarrhythmia or seizures. The theophylline dose must be reduced and the level monitored."),
  ("Why is a short-acting beta-2 agonist alone no longer adequate asthma treatment?",
   "It relieves bronchoconstriction without treating the underlying airway inflammation. Inflammation continues, exacerbation risk rises, and reliance on reliever therapy is itself associated with increased mortality.")]),

("m12", "Plasma Volume Expanders", "Systemic Pharmacology I 13", [
 ("p","Fluids given to restore circulating volume when blood loss or plasma leak has made the intravascular compartment inadequate."),
 ("p","<b>Crystalloids versus colloids.</b> Crystalloids — normal saline, Ringer lactate — are solutions of small molecules that distribute across the whole extracellular space, so only about a quarter of the infused volume remains intravascular. Colloids contain large molecules that cannot readily cross the capillary wall; they exert oncotic pressure and hold water in the vessels, so a smaller infused volume achieves the same expansion and holds it longer."),
 ("tbl",["Agent","Nature","Notes"],[
  ["Dextran 40","Glucose polymer, MW ~40,000","Expands volume and reduces blood viscosity and red-cell aggregation. Risk of osmotic nephrosis in hypovolaemia"],
  ["Dextran 70","Glucose polymer, MW ~70,000","Longer-lasting expansion. Interferes with platelet function and with blood cross-matching — draw the sample first"],
  ["Hydroxyethyl starch","Modified amylopectin","Effective expander, but linked to renal injury and increased mortality in sepsis and critical illness; use is now heavily restricted"],
  ["Gelatin (polygeline)","Degraded bovine collagen","Shorter duration; highest incidence of histamine-mediated reactions"],
  ["Human albumin 5% / 20%","Natural plasma protein","Physiological and well tolerated; expensive and a pooled blood product. 20% draws fluid in from the interstitium"]]),
 ("p","<b>Properties of an ideal expander.</b> It should remain intravascular long enough to be useful, be iso-osmotic with plasma, be metabolised or excreted without accumulation, be free of antigenicity and pyrogen, not interfere with coagulation or grouping, be stable at room temperature, and be sterile and affordable."),
 ("p","<b>Hazards.</b> Anaphylactoid reactions, most frequent with gelatins and dextrans; coagulopathy through dilution and specific platelet effects, prominent with dextran 70 and starches; renal injury, particularly with starches and with dextran 40 in a dehydrated patient; interference with blood grouping; and, in excess, pulmonary oedema and dilutional anaemia. None of these agents carries oxygen — severe blood loss still requires blood.")],
 [("Why does a colloid expand plasma volume more efficiently than an equal volume of crystalloid?",
   "Colloid molecules are too large to cross the capillary endothelium, so they remain intravascular and exert oncotic pressure retaining water. Crystalloids distribute through the whole extracellular space, leaving only about a quarter of the infused volume in the circulation."),
  ("Why must a blood sample for cross-matching be taken before dextran 70 is infused?",
   "Dextran coats red cells and causes rouleaux formation, producing false agglutination and making accurate grouping and cross-matching unreliable."),
  ("Can a plasma expander replace blood transfusion in severe haemorrhage?",
   "No. It restores volume and perfusion pressure but carries no haemoglobin, so oxygen-carrying capacity continues to fall. It is a bridge until blood is available, not a substitute for it.")]),

("m13", "Biobanking in Drug Screening", "Systemic Pharmacology I 15", [
 ("p","A biobank is an organised collection of human biological samples with their associated clinical and demographic data, stored under controlled conditions for future research."),
 ("p","<b>Types.</b> Population biobanks follow large cohorts of healthy individuals over time, linking genotype to later disease. Disease-oriented biobanks collect samples from patients with a defined condition, usually with matched controls. Tissue banks hold surgical and post-mortem material, often as formalin-fixed paraffin-embedded blocks alongside frozen tissue."),
 ("p","<b>Samples and storage.</b> Whole blood, serum, plasma, buffy coat, extracted DNA and RNA, urine, saliva, solid tissue and derived cell lines. Storage runs from −80°C freezers to liquid-nitrogen vapour phase at about −150°C for viable cells. The sample's value depends on documented pre-analytical variables: time from collection to freezing, anticoagulant used, number of freeze–thaw cycles. An undocumented sample is of limited scientific use."),
 ("p","<b>Governance.</b> Informed consent is the central requirement, and because future uses cannot be specified at collection, biobanks use broad or tiered consent with a right of withdrawal. Samples are coded or anonymised to protect identity; access is granted by a scientific and ethics review committee rather than by the investigator alone. Indian work follows the ICMR National Ethical Guidelines for Biomedical and Health Research Involving Human Participants."),
 ("p","<b>Role in drug screening.</b> Biobanks supply human material at the points where animal data are weakest: confirming that a target is expressed in diseased human tissue; testing compounds against human cells rather than a rodent orthologue; discovering and validating biomarkers of response and toxicity; establishing pharmacogenomic associations such as HLA-B*57:01 with abacavir hypersensitivity or CYP2C19 variants with clopidogrel failure; and providing the stratification that makes a targeted clinical trial feasible.")],
 [("Why is broad consent used in biobanking rather than study-specific consent?",
   "The research uses of a stored sample cannot be known at collection, sometimes for decades. Broad or tiered consent permits future unspecified research within stated limits, with ongoing ethics oversight and a right of withdrawal, instead of re-consenting donors for every new study."),
  ("Why are pre-analytical variables recorded for every sample?",
   "Time to freezing, anticoagulant and freeze–thaw history materially alter protein and RNA integrity. Without that record, a negative result cannot be distinguished from sample degradation, and samples cannot be validly compared across a cohort."),
  ("Give an example of a pharmacogenomic association discovered through banked samples.",
   "HLA-B*57:01 and abacavir hypersensitivity. Genotyping before prescribing now prevents the reaction, and the association was established by testing archived DNA from affected and unaffected patients.")]),

("m14", "Antibacterial Sensitivity Testing of Urine Culture", "Systemic Pharmacology II 14", [
 ("p","Sensitivity testing converts a positive culture into a prescribing decision."),
 ("p","<b>Interpreting the culture first.</b> A clean-catch midstream specimen yielding a single organism at 10⁵ colony-forming units per mL or more indicates significant bacteriuria. Counts of 10³ to 10⁴ may be significant in a symptomatic patient, in a catheter specimen, or with a fastidious organism. Growth of three or more species usually indicates contamination and should be repeated rather than reported. <i>Escherichia coli</i> accounts for the majority of community-acquired urinary infection."),
 ("p","<b>The Kirby–Bauer disc diffusion method.</b>"),
 ("ul",["Colonies are suspended in saline and adjusted to 0.5 McFarland turbidity, approximately 1.5 × 10⁸ CFU/mL. Inoculum density is the single commonest source of error: too heavy an inoculum falsely narrows the zones and reports resistance.",
        "The suspension is swabbed evenly over Mueller–Hinton agar at a depth of 4 mm. Depth matters — thin agar gives falsely large zones.",
        "Antibiotic-impregnated discs are applied within 15 minutes, spaced so that zones will not overlap.",
        "Plates are incubated at 35°C in air for 16 to 18 hours, inverted. Incubation in CO₂ lowers the pH and alters results for several agents.",
        "The diameter of complete inhibition is measured in millimetres and compared against CLSI breakpoint tables, which are organism and drug specific."]),
 ("p","<b>Reporting.</b> Results are reported as Susceptible, Intermediate (now 'susceptible, increased exposure' in some schemes) or Resistant. The zone diameter is not a measure of potency and zones from different antibiotics cannot be compared with one another — each has its own breakpoint derived from achievable serum and urine concentrations."),
 ("p","<b>Disc diffusion versus MIC.</b> Disc diffusion is qualitative and inexpensive. Broth microdilution or the E-test gives the minimum inhibitory concentration, a quantitative value needed for serious infection, for endocarditis, and whenever the result will guide dose rather than only drug choice. For urinary infection, an agent concentrated in urine may succeed clinically even where serum-based breakpoints appear marginal — nitrofurantoin is the standard example.")],
 [("Why must the inoculum be standardised to 0.5 McFarland?",
   "Zone diameter depends on how quickly the organism grows to confluence against the diffusing antibiotic gradient. A heavy inoculum produces falsely small zones and spurious reports of resistance; a light one produces falsely large zones and spurious susceptibility."),
  ("Can zone diameters for two different antibiotics be compared to decide which is more potent?",
   "No. Diffusion rate depends on the molecular size and solubility of each agent, and each drug has its own breakpoint derived from achievable concentrations at the site of infection. Only the interpretive category is comparable."),
  ("Why may nitrofurantoin succeed in cystitis despite unimpressive systemic activity?",
   "It is concentrated in urine to levels far above those achieved in serum, so the organism at the site of infection is exposed to a much higher concentration than systemic breakpoints imply. It is correspondingly useless in pyelonephritis or bacteraemia.")]),
]

def esc(t): return t  # content is authored as trusted inline HTML

o = io.StringIO(); w = o.write
w('''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Reference Modules — PCI 2026 Pharmacology Practicals | PharmVR</title>
<meta name="description" content="Fourteen reference modules for the PCI Syllabus 2026 pharmacology practicals: Nobel laureates, laboratory safety, experimental and transgenic animals, the 6 Rs and CCSEA, DNA and RNA isolation, anaesthesia and euthanasia, routes of administration, physiological salt solutions, the organ bath, asthma drug interactions, plasma volume expanders, biobanking and antibacterial sensitivity testing.">
<meta name="keywords" content="PCI 2026 reference modules, experimental pharmacology modules, 6Rs CCSEA, physiological salt solutions, organ bath assembly, routes of drug administration, transgenic animals pharmacology, plasma volume expanders, biobanking, disc diffusion sensitivity, pharmacology viva questions">
<meta name="author" content="Dr. Karthik Thiyagarajan, Pharm.D">
<meta name="copyright" content="© 2026 Dr. Karthik Thiyagarajan. All rights reserved.">
<link rel="canonical" href="https://pharmvr.github.io/modules.html">
<meta property="og:title" content="Reference Modules — PCI 2026 Pharmacology Practicals">
<meta property="og:description" content="Fourteen non-experimental reference modules required by the PCI Syllabus 2026, each with viva questions.">
<meta property="og:url" content="https://pharmvr.github.io/modules.html">
<meta property="og:type" content="website">
<link rel="icon" type="image/svg+xml" href="assets/favicon.svg">
<link rel="stylesheet" href="css/main.css?v=2">
<link rel="stylesheet" href="css/brand.css?v=2">
<link rel="stylesheet" href="css/protect.css?v=2">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
<style>
    .mod-shell { max-width:1120px; margin:0 auto; padding:40px 20px 80px; display:grid;
                 grid-template-columns:238px 1fr; gap:34px; align-items:start; }
    .mod-nav { position:sticky; top:18px; }
    .mod-nav a { display:block; padding:7px 10px; border-radius:8px; font-size:0.78rem;
                 color:var(--navy-700); text-decoration:none; line-height:1.4; }
    .mod-nav a:hover { background:rgba(27,143,239,0.09); text-decoration:none; }
    .mod-nav .k { font-family:'JetBrains Mono',monospace; color:var(--text-light); margin-right:6px; font-size:0.72rem; }
    .mod-back { display:inline-block; margin-bottom:14px; font-weight:700; color:var(--primary); text-decoration:none; }
    .mod-head h1 { font-size:clamp(1.55rem,4vw,2rem); margin-bottom:8px; }
    .mod-head p { color:var(--text-light); font-size:0.93rem; line-height:1.7; max-width:74ch; }
    .mod-card { background:#fff; border:1px solid rgba(21,48,107,0.1); border-radius:14px;
                padding:24px 26px; margin-top:22px; scroll-margin-top:16px; }
    .mod-card h2 { font-size:1.14rem; margin-bottom:4px; }
    .mod-ref { font-size:0.7rem; font-weight:700; letter-spacing:0.4px; text-transform:uppercase;
               color:#6d28d9; background:#f5f3ff; border:1px solid #ddd6fe;
               border-radius:999px; padding:3px 10px; display:inline-block; margin-bottom:14px; }
    .mod-card p { font-size:0.89rem; line-height:1.72; margin-bottom:12px; }
    .mod-card ul { margin:0 0 14px 0; padding-left:20px; }
    .mod-card li { font-size:0.89rem; line-height:1.68; margin-bottom:8px; }
    .mod-card table { width:100%; border-collapse:collapse; margin:4px 0 16px; font-size:0.84rem; }
    .mod-card th { text-align:left; background:rgba(13,148,136,0.07); color:var(--navy-700);
                   font-weight:700; padding:8px 10px; border-bottom:2px solid rgba(13,148,136,0.18); }
    .mod-card td { padding:8px 10px; border-bottom:1px solid rgba(21,48,107,0.07); vertical-align:top; line-height:1.6; }
    .viva { margin-top:16px; border-top:1px dashed rgba(21,48,107,0.16); padding-top:14px; }
    .viva h3 { font-size:0.74rem; text-transform:uppercase; letter-spacing:0.7px;
               color:var(--text-light); margin-bottom:10px; }
    .viva details { border:1px solid rgba(21,48,107,0.1); border-radius:9px; padding:9px 13px; margin-bottom:7px; background:#fcfdff; }
    .viva summary { cursor:pointer; font-weight:650; font-size:0.86rem; color:var(--navy-700); }
    .viva p { margin:9px 0 2px; font-size:0.85rem; color:var(--text-light); }
    @media (max-width:860px){
        .mod-shell { grid-template-columns:1fr; gap:16px; }
        .mod-nav { position:static; display:flex; flex-wrap:wrap; gap:4px; }
        .mod-nav a { font-size:0.72rem; padding:5px 9px; background:rgba(27,143,239,0.06); }
    }
</style>
</head>
<body>
<div class="mod-shell">
    <nav class="mod-nav">
''')
for i,(mid,title,ref,_,_) in enumerate(MODULES,1):
    w('        <a href="#%s"><span class="k">M%d</span>%s</a>\n' % (mid, i, title))
w('''    </nav>

    <main>
        <a class="mod-back" href="index.html">← Back to PharmVR</a>
        <div class="mod-head">
            <h1>Reference Modules</h1>
            <p>
                The PCI Syllabus 2026 lists a number of pharmacology practicals that are studied rather than
                performed &mdash; laboratory safety, experimental animals, the 6&nbsp;Rs, physiological salt solutions,
                the organ bath, and others. These fourteen modules cover them, each with viva questions.
                They count toward the minimum of twelve experiments required in each practical course.
                <a href="syllabus.html">See the full coverage map →</a>
            </p>
        </div>
''')
for i,(mid,title,ref,body,viva) in enumerate(MODULES,1):
    w('        <section class="mod-card" id="%s">\n' % mid)
    w('            <h2>M%d &middot; %s</h2>\n' % (i, title))
    w('            <div class="mod-ref">Syllabus: %s</div>\n' % ref)
    for blk in body:
        if blk[0]=="p": w('            <p>%s</p>\n' % blk[1])
        elif blk[0]=="ul":
            w('            <ul>\n')
            for it in blk[1]: w('                <li>%s</li>\n' % it)
            w('            </ul>\n')
        elif blk[0]=="tbl":
            w('            <table><thead><tr>')
            for h in blk[1]: w('<th>%s</th>' % h)
            w('</tr></thead><tbody>\n')
            for row in blk[2]:
                w('                <tr>')
                for c in row: w('<td>%s</td>' % c)
                w('</tr>\n')
            w('            </tbody></table>\n')
    w('            <div class="viva">\n                <h3>Viva questions</h3>\n')
    for q,a in viva:
        w('                <details><summary>%s</summary><p>%s</p></details>\n' % (html.escape(q), a))
    w('            </div>\n        </section>\n')
w('''    </main>
</div>
</body>
</html>
''')
open('modules.html','w').write(o.getvalue())
print('wrote modules.html — %d modules' % len(MODULES))
