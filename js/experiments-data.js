/**
 * PharmVR 2D — 47 Experiments Master Data
 * Complete directory for the landing page grid
 */

const EXPERIMENTS_DATA = [
    {
        num: 1, title: "Muscle Relaxant Activity (Rota-Rod)",
        desc: "Measure motor coordination on a rotating rod. CNS depressants reduce fall-off time.",
        category: "cns", animal: "Mice/Rats", engine: "CNS Behavioural",
        concept: "Motor coordination & muscle tone", status: "live"
    },
    {
        num: 2, title: "CNS Depressants & Stimulants (Actophotometer)",
        desc: "Locomotor activity via photocell beam breaks. Stimulants increase, depressants decrease counts.",
        category: "cns", animal: "Mice", engine: "CNS Behavioural",
        concept: "Locomotor activity modulation", status: "live"
    },
    {
        num: 3, title: "Analgesic Activity (Tail Flick)",
        desc: "Spinal reflex to radiant heat. Central analgesics increase reaction latency.",
        category: "cns", animal: "Mice/Rats", engine: "CNS Behavioural",
        concept: "Spinal pain reflex & analgesia", status: "live"
    },
    {
        num: 4, title: "Antihistaminic Drugs (Histamine Chamber)",
        desc: "Histamine aerosol challenge in guinea pig. Antihistamines delay pre-convulsive dyspnoea.",
        category: "special", animal: "Guinea Pig", engine: "Special Assay",
        concept: "H₁ receptor antagonism", status: "live"
    },
    {
        num: 5, title: "Analgesic Activity (Hot Plate)",
        desc: "Supraspinal pain threshold on 55°C plate. Opioids increase paw-lick/jump latency.",
        category: "cns", animal: "Mice", engine: "CNS Behavioural",
        concept: "Supraspinal pain pathway", status: "live"
    },
    {
        num: 6, title: "Anxiolytic Activity (Elevated Plus Maze)",
        desc: "Open arm exploration measures anxiety. Anxiolytics increase open arm time & entries.",
        category: "cns", animal: "Mice/Rats", engine: "CNS Behavioural",
        concept: "Anxiety-like behaviour", status: "live"
    },
    {
        num: 7, title: "Anticonvulsant Activity (MES)",
        desc: "Maximal electroshock induces tonic hind-limb extension. Anticonvulsants abolish it.",
        category: "cns", animal: "Mice/Rats", engine: "CNS Behavioural",
        concept: "Seizure threshold & Na⁺ channel block", status: "live"
    },
    {
        num: 8, title: "Effect of Drugs on Rabbit's Eye",
        desc: "Study autonomic drugs & local anaesthetics on pupil diameter, light reflex, and corneal reflex.",
        category: "ocular", animal: "Albino Rabbit", engine: "Ocular Reflex",
        concept: "Autonomic pharmacology of the eye", status: "live"
    },
    {
        num: 9, title: "Anticonvulsant Activity (PTZ)",
        desc: "Pentylenetetrazol-induced seizures. Anticonvulsants delay onset of clonic convulsions.",
        category: "cns", animal: "Mice/Rats", engine: "CNS Behavioural",
        concept: "GABA-ergic seizure modulation", status: "live"
    },
    {
        num: 10, title: "Effect of Drugs on Rabbit Intestine",
        desc: "Isolated ileum on organ bath. Record contractions on kymograph with ACh, Atropine, Adrenaline.",
        category: "tissue", animal: "Rabbit Ileum", engine: "Isolated Tissue",
        concept: "Autonomic GI smooth muscle responses", status: "live"
    },
    {
        num: 11, title: "Effect of Drugs on Frog Rectus Abdominis",
        desc: "Nicotinic receptor responses. ACh dose-response with d-tubocurarine antagonism.",
        category: "tissue", animal: "Frog Rectus", engine: "Isolated Tissue",
        concept: "Nicotinic receptor pharmacology", status: "live"
    },
    {
        num: 12, title: "Effect of Drugs on Frog Heart (Straub)",
        desc: "Isolated frog heart preparation. Record rate & force changes with autonomic drugs.",
        category: "cardio", animal: "Frog Heart", engine: "Cardiovascular",
        concept: "Cardiac autonomic innervation", status: "live"
    },
    {
        num: 13, title: "CRC of Acetylcholine on Frog Rectus",
        desc: "Cumulative concentration-response curve. Calculate EC₅₀ and Emax of ACh.",
        category: "bioassay", animal: "Frog Rectus", engine: "Bioassay & DRC",
        concept: "Concentration-response relationship", status: "live"
    },
    {
        num: 14, title: "CRC of Histamine on Guinea Pig Ileum",
        desc: "Dose-response curve of histamine. Demonstrate competitive antagonism with mepyramine.",
        category: "bioassay", animal: "Guinea Pig Ileum", engine: "Bioassay & DRC",
        concept: "Competitive H₁ antagonism & Schild plot", status: "live"
    },
    {
        num: 15, title: "pA₂ Determination (Schild Plot)",
        desc: "Quantify antagonist potency. Parallel rightward shifts of agonist CRC with increasing antagonist.",
        category: "bioassay", animal: "Guinea Pig Ileum", engine: "Bioassay & DRC",
        concept: "Schild equation & pA₂ value", status: "live"
    },
    {
        num: 16, title: "Bioassay of Histamine (3-Point)",
        desc: "3-point bioassay using guinea pig ileum. Bracket unknown between standard doses.",
        category: "bioassay", animal: "Guinea Pig Ileum", engine: "Bioassay & DRC",
        concept: "Biological standardization", status: "live"
    },
    {
        num: 17, title: "Bioassay of Acetylcholine (4-Point)",
        desc: "4-point (2+2) bioassay on frog rectus. Calculate potency ratio with fiducial limits.",
        category: "bioassay", animal: "Frog Rectus", engine: "Bioassay & DRC",
        concept: "Statistical bioassay design", status: "live"
    },
    {
        num: 18, title: "Effect of Drugs on Blood Pressure (Dog/Cat)",
        desc: "Record arterial BP on polygraph. Demonstrate pressor, depressor, and reversal responses.",
        category: "cardio", animal: "Dog/Cat", engine: "Cardiovascular",
        concept: "Vasomotor pharmacology", status: "live"
    },
    {
        num: 19, title: "Dale's Vasoperfusion (Rabbit Ear)",
        desc: "Perfuse isolated rabbit ear. Vasoconstriction/dilation with sympathomimetics & blockers.",
        category: "cardio", animal: "Rabbit Ear", engine: "Cardiovascular",
        concept: "Vascular smooth muscle responses", status: "live"
    },
    {
        num: 20, title: "Effect of Drugs on Perfused Frog Heart",
        desc: "Langendorff-style frog heart perfusion. Test inotropic and chronotropic drug effects.",
        category: "cardio", animal: "Frog Heart", engine: "Cardiovascular",
        concept: "Cardiac inotropy & chronotropy", status: "live"
    },
    {
        num: 21, title: "Local Anaesthetic Activity (Guinea Pig Wheal)",
        desc: "Intradermal wheal test. Compare onset, duration, and depth of local anaesthetic block.",
        category: "special", animal: "Guinea Pig", engine: "Special Assay",
        concept: "Na⁺ channel blockade kinetics", status: "live"
    },
    {
        num: 22, title: "Effect of Drugs on Uterus (Rat)",
        desc: "Isolated rat uterus preparation. Oxytocin, PGF₂α, and tocolytic responses on kymograph.",
        category: "tissue", animal: "Rat Uterus", engine: "Isolated Tissue",
        concept: "Uterine smooth muscle pharmacology", status: "live"
    },
    {
        num: 23, title: "Acute Toxicity Study (LD₅₀)",
        desc: "Up-and-down method for LD₅₀ estimation. Dose escalation, mortality observation, calculation.",
        category: "special", animal: "Mice", engine: "Special Assay",
        concept: "Dose-lethality relationship", status: "live"
    },
    {
        num: 24, title: "Anti-inflammatory Activity (Carrageenan Paw Oedema)",
        desc: "Carrageenan-induced rat paw swelling. Measure plethysmometric volume change with NSAIDs.",
        category: "special", animal: "Rats", engine: "Special Assay",
        concept: "COX inhibition & inflammation cascade", status: "live"
    },
    {
        num: 25, title: "Antipyretic Activity",
        desc: "Brewer's yeast-induced pyrexia in rats. Measure temperature reduction with antipyretics.",
        category: "special", animal: "Rats", engine: "Special Assay",
        concept: "Hypothalamic thermoregulation & PGE₂", status: "live"
    },
    {
        num: 26, title: "Diuretic Activity (Lipschitz Test)",
        desc: "Measure urine output in saline-loaded rats. Compare diuretics by volume & electrolyte excretion.",
        category: "special", animal: "Rats", engine: "Special Assay",
        concept: "Renal tubular transport & diuresis", status: "live"
    },
    {
        num: 27, title: "Hypoglycaemic Activity",
        desc: "Alloxan-induced diabetic rats. Blood glucose measurement after oral hypoglycaemic drugs.",
        category: "special", animal: "Rats", engine: "Special Assay",
        concept: "Insulin secretion & glucose homeostasis", status: "live"
    },
    {
        num: 28, title: "Effect of Drugs on GIT Motility (Charcoal Meal)",
        desc: "Charcoal meal transit in mice. Prokinetics increase and anticholinergics decrease transit distance.",
        category: "special", animal: "Mice", engine: "Special Assay",
        concept: "GI motility & peristalsis", status: "live"
    },
    {
        num: 29, title: "Antiemetic Activity (CuSO₄ Emesis)",
        desc: "Copper sulfate-induced vomiting in pigeons/dogs. Antiemetics delay or prevent emetic episodes.",
        category: "special", animal: "Pigeons/Dogs", engine: "Special Assay",
        concept: "CTZ & vomiting centre pharmacology", status: "live"
    },
    {
        num: 30, title: "Effect of Drugs on Ciliary Motility",
        desc: "Frog oesophageal ciliated epithelium. Measure cork disc transit time with drugs.",
        category: "special", animal: "Frog Oesophagus", engine: "Special Assay",
        concept: "Mucociliary clearance modulation", status: "live"
    },
    {
        num: 31, title: "Calculation of Pharmacokinetic Parameters",
        desc: "Compute Vd, t½, AUC, clearance from plasma concentration-time data. Semi-log plotting.",
        category: "bioassay", animal: "Computational", engine: "Bioassay & DRC",
        concept: "ADME & pharmacokinetic modelling", status: "live"
    },
    {
        num: 32, title: "Analgesic Activity (Tail Immersion)",
        desc: "Tail dipped in 55\u00b0C water. Centrally acting analgesics prolong the withdrawal latency; NSAIDs do not.",
        category: "cns", animal: "Mice", engine: "CNS Behavioural",
        concept: "Spinal thermal nociceptive reflex", status: "live"
    },
    {
        num: 33, title: "Analgesic Activity (Writhing Test)",
        desc: "Acetic acid i.p. evokes prostaglandin-mediated visceral pain. NSAIDs strongly reduce the writhe count.",
        category: "cns", animal: "Mice", engine: "CNS Behavioural",
        concept: "Chemical inflammatory visceral pain", status: "live"
    },
    {
        num: 34, title: "Antidepressant Activity (Tail Suspension)",
        desc: "Mouse suspended by the tail for 6 min. Antidepressants shorten immobility; sedatives do not.",
        category: "cns", animal: "Mice", engine: "CNS Behavioural",
        concept: "Behavioural despair & monoamine reuptake", status: "live"
    },
    {
        num: 35, title: "Learning & Memory (Morris Water Maze)",
        desc: "Hidden platform located by distal cues. Scopolamine flattens the learning curve; nootropics steepen it.",
        category: "cns", animal: "Rats/Mice", engine: "CNS Behavioural",
        concept: "Hippocampal spatial memory", status: "live"
    },
    {
        num: 36, title: "Antipsychotic Activity (Pole Climbing)",
        desc: "Conditioned avoidance to a buzzer. Neuroleptics abolish the CAR while the escape response survives.",
        category: "cns", animal: "Rats", engine: "CNS Behavioural",
        concept: "Mesolimbic D\u2082 blockade", status: "live"
    },
    {
        num: 37, title: "Antiulcer Activity (Pylorus Ligation)",
        desc: "Shay rat and indomethacin models. Ulcer index, gastric volume and pH separate antisecretory from cytoprotective drugs.",
        category: "special", animal: "Rats", engine: "Special Assay",
        concept: "Acid secretion & mucosal defence", status: "live"
    },
    {
        num: 38, title: "pA\u2082 of Prazosin (Schild Plot)",
        desc: "Noradrenaline curves on rat anococcygeus with four prazosin concentrations. Schild regression recovers pA\u2082 \u2248 8.8.",
        category: "tissue", animal: "Rat tissue", engine: "Organ Bath",
        concept: "Competitive \u03b1\u2081 antagonism", status: "live"
    },
    {
        num: 39, title: "Antiallergic Activity (Mast Cell Degranulation)",
        desc: "Peritoneal mast cells challenged with compound 48/80, stained with toluidine blue and scored under the microscope.",
        category: "special", animal: "Rats", engine: "Special Assay",
        concept: "Mast cell stabilisation vs H\u2081 blockade", status: "live"
    },
    {
        num: 40, title: "Intraocular Pressure (Schiotz & NCT)",
        desc: "Schiotz indentation and air-puff tonometry on the rabbit eye. Pilocarpine and timolol lower IOP; atropine raises it.",
        category: "special", animal: "Rabbit", engine: "Special Assay",
        concept: "Aqueous dynamics & tonometry", status: "live"
    },
    {
        num: 41, title: "Micronucleus & Chromosomal Aberration Test",
        desc: "Score 2000 PCEs for micronuclei with the PCE/NCE ratio. Clastogens and aneugens give different micronuclei.",
        category: "insilico", animal: "In silico / smear", engine: "Software Tool",
        concept: "Genotoxicity screening", status: "live"
    },
    {
        num: 42, title: "Prediction of Teratogenicity",
        desc: "Structural alerts, placental transfer and gestational timing combine into a risk. Day 17\u201356 is the danger window.",
        category: "insilico", animal: "In silico", engine: "Software Tool",
        concept: "Dose, stage and species dependence", status: "live"
    },
    {
        num: 43, title: "ADME & Toxicity Prediction",
        desc: "Lipinski and Veber rules, GI absorption, BBB entry, CYP liability and hERG risk across four compounds.",
        category: "insilico", animal: "In silico", engine: "Software Tool",
        concept: "Druglikeness & safety flags", status: "live"
    },
    {
        num: 44, title: "Network Pharmacology",
        desc: "Intersect predicted drug targets with disease genes, build the interaction network and rank hubs by degree.",
        category: "insilico", animal: "In silico", engine: "Software Tool",
        concept: "Multi-target disease modules", status: "live"
    },
    {
        num: 45, title: "Zebrafish Larval Heart Rate",
        desc: "Count the beating heart of a transparent 96 hpf larva. Beta agonists speed it, verapamil slows it, terfenadine gives hERG-type 2:1 block.",
        category: "cardio", animal: "Zebrafish larva", engine: "Zebrafish",
        concept: "Cardiac safety screening", status: "live"
    },
    {
        num: 46, title: "Zebrafish PTZ Seizure Assay",
        desc: "96-well locomotor tracking of PTZ seizures, scored in three stages. Valproate and diazepam protect; phenytoin fails, as in the mouse.",
        category: "cns", animal: "Zebrafish larva", engine: "Zebrafish",
        concept: "High-throughput anticonvulsant screen", status: "live"
    },
    {
        num: 47, title: "Zebrafish Embryo Toxicity (OECD 236)",
        desc: "96 h FET test scoring four lethal and four teratogenic end-points. LC\u2085\u2080 / EC\u2085\u2080 gives the teratogenic index.",
        category: "insilico", animal: "Zebrafish embryo", engine: "Zebrafish",
        concept: "Teratogenicity & the 3Rs", status: "live"
    }



];
