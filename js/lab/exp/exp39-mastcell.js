/**
 * EXP 39 — Antiallergic activity: mast cell degranulation assay
 * PCI Syllabus 2026 — Systemic Pharmacology I, practical 9.
 *
 * Peritoneal mast cells are harvested from the rat, treated with the test drug and
 * challenged with compound 48/80, a direct secretagogue that triggers calcium-dependent
 * exocytosis of the granules. Cells are stained with toluidine blue and scored under the
 * microscope: an intact cell is plump with dense metachromatic granules, a degranulated
 * cell is ragged with granules scattered around it. Mast cell stabilisers protect.
 */
(function () {
    const { M, G } = LAB;

    const FIELD = { cx: 452, cy: 262, r: 150 };     // microscope field
    const N_CELLS = 42;

    class MastCell extends LAB.LabEngine {
        config() {
            return {
                room: { benchY: 452 },
                tray: { x: 40, y: 520 },
                steps: [
                    'Inject warm Tyrode’s solution intraperitoneally, massage the abdomen and aspirate the <b>peritoneal fluid</b>.',
                    'Centrifuge and resuspend; the suspension is rich in <b>mast cells</b>.',
                    'Select a treatment and <b>incubate the cells with the drug</b> for 15 min at 37 °C.',
                    'Challenge with <b>compound 48/80, 10 µg/mL</b>, and incubate a further 10 min.',
                    'Stain with <b>toluidine blue</b> and examine under the microscope.',
                    'Count 100 cells and express the result as <b>% degranulation</b> and <b>% protection</b>.'
                ],
                treatmentTitle: 'Treatment groups',
                treatments: [
                    { id: 'control', name: 'Tyrode’s solution (vehicle)', short: 'Control', cls: 'Challenged control', color: '#be123c', prot: 0 },
                    { id: 'cromo', name: 'Disodium cromoglycate 100 µg/mL', short: 'Cromoglycate', cls: 'Mast cell stabiliser', color: '#0d9488', prot: 0.68 },
                    { id: 'keto', name: 'Ketotifen 10 µg/mL', short: 'Ketotifen', cls: 'Stabiliser + H₁ antagonist', color: '#6366f1', prot: 0.74 },
                    { id: 'pher', name: 'Pheniramine 10 µg/mL', short: 'Pheniramine', cls: 'H₁ antagonist only', color: '#d97706', prot: 0.12 }
                ],
                table: ['Group', 'Intact', 'Degranulated', '% degranulation', '% protection'],
                tableTitle: 'Mast cell counts',
                chart: true, chartTitle: '% degranulation by group',
                chartEmpty: { xMin: 0, xMax: 5, yMin: 0, yMax: 100, xLabel: 'Group', yLabel: '% degranulation' },
                viva: [
                    { q: 'How is compound 48/80 able to degranulate mast cells without an antigen?', opts: ['It is a direct secretagogue acting through G proteins to raise intracellular calcium, bypassing IgE cross-linking', 'It is an antigen', 'It lyses the cell membrane chemically', 'It inhibits histaminase'], ans: 0, exp: 'It activates the cell directly, so no prior sensitisation is needed. That makes the assay quick and reproducible, though it tests the secretory machinery rather than the IgE pathway.' },
                    { q: 'Why is toluidine blue used as the stain?', opts: ['It stains the heparin-rich granules metachromatically, purple-red against the blue cell, so granules are easy to see and count', 'It kills the cells', 'It is the only available dye', 'It stains the nucleus only'], ans: 0, exp: 'Metachromasia arises from the strongly acidic heparin in the granules. Intact cells appear densely purple-granular; degranulated cells lose that density and show free granules nearby.' },
                    { q: 'Why does pheniramine give little protection despite being an antiallergic drug?', opts: ['It blocks histamine receptors on target tissues but does not stabilise the mast cell membrane, so release still occurs', 'It is not absorbed', 'It degranulates cells itself', 'It is inactivated by toluidine blue'], ans: 0, exp: 'This is the key distinction of the experiment. An H₁ antagonist acts downstream of release. Only a stabiliser prevents the degranulation itself, and only stabilisers protect in this assay.' },
                    { q: 'What counts as a degranulated cell?', opts: ['A cell with an irregular outline, reduced granule density and free granules in the surrounding field', 'Any cell that is blue', 'Any cell touching another cell', 'A cell with a visible nucleus'], ans: 0, exp: 'Scoring is morphological. At least 100 cells are counted and classified, and counting should ideally be done without knowledge of the treatment to avoid bias.' },
                    { q: 'Why is the incubation carried out at 37 °C?', opts: ['Degranulation is an active, energy- and calcium-dependent exocytotic process that is markedly slowed in the cold', 'To sterilise the sample', 'To dissolve the drug', 'To evaporate the solvent'], ans: 0, exp: 'Cooling the suspension inhibits release, which is itself used as a negative control in some protocols.' }
                ],
                inferenceHint: 'Incubate with the drug, challenge with 48/80, stain and count 100 cells.'
            };
        }

        setup() {
            this.results = {};
            this.runNo = 0;
            this.hotspots = [{ x: FIELD.cx - FIELD.r, y: FIELD.cy - FIELD.r, w: FIELD.r * 2, h: FIELD.r * 2, label: 'Microscope field — toluidine blue, ×400' }];
            this.resetAnimal();
        }

        resetAnimal() {
            this.gen = (this.gen || 0) + 1;
            this.busy = false;
            this.runNo++;
            this.phase = 'harvest';
            this.given = null;
            this.stained = false;
            this.cells = [];
            this.degran = 0;
            this.setStep(0);
            this._refresh();
        }

        _seedCells(fracDegran) {
            this.cells = [];
            for (let i = 0; i < N_CELLS; i++) {
                const a = M.rand(0, Math.PI * 2), rr = Math.sqrt(Math.random()) * (FIELD.r - 26);
                this.cells.push({
                    x: FIELD.cx + Math.cos(a) * rr,
                    y: FIELD.cy + Math.sin(a) * rr,
                    r: M.rand(9, 13),
                    deg: Math.random() < fracDegran,
                    seed: M.rand(0, 10)
                });
            }
        }

        _refresh() {
            const busy = this.busy, ph = this.phase;
            if (ph === 'harvest') {
                this.status('Harvest <b>peritoneal mast cells</b> by intraperitoneal lavage with warm Tyrode’s solution.');
                this.actions([{ label: '🧪 Harvest mast cells', primary: true, disabled: busy, onClick: () => this.harvest() }]);
            } else if (ph === 'treat') {
                this.status('Select a treatment and incubate the cell suspension with it for <b>15 min at 37 °C</b>.');
                this.actions([{ label: '💧 Incubate with drug', primary: true, disabled: busy, onClick: () => this.incubate() }]);
            } else if (ph === 'challenge') {
                this.status('Challenge the suspension with <b>compound 48/80, 10 µg/mL</b> and incubate 10 min.');
                this.actions([{ label: '⚡ Add compound 48/80', primary: true, disabled: busy, onClick: () => this.challenge() }]);
            } else if (ph === 'stain') {
                this.status('Stain with <b>toluidine blue</b> and examine under the microscope.');
                this.actions([{ label: '🔬 Stain & examine', primary: true, disabled: busy, onClick: () => this.stain() }]);
            } else if (ph === 'count') {
                this.status('Count 100 cells and classify each as <b>intact</b> or <b>degranulated</b>.');
                this.actions([{ label: '🔢 Count 100 cells', primary: true, disabled: busy, onClick: () => this.count() }]);
            } else {
                this.status('Count recorded. Prepare a <b>fresh suspension</b> for the next group.');
                this.actions([{ label: '↺ Fresh suspension', primary: true, disabled: busy, onClick: () => this.resetAnimal() }]);
            }
        }

        onSelect() { if (this.phase === 'treat') this._refresh(); }

        harvest() {
            this._seedCells(0.04);
            this.toast('Peritoneal lavage complete — suspension rich in mast cells.', 'success');
            this.phase = 'treat';
            this.setStep(2);
            this._refresh();
        }

        incubate() {
            const tr = this.tr;
            if (!tr) return this.toast('Select a treatment group first.', 'warn');
            this.given = tr;
            this.timeLapse(15, 2.4, {
                label: 'Drug incubation',
                onDone: () => { this.phase = 'challenge'; this.setStep(3); this.toast(`${tr.short} incubated for 15 min.`, 'info'); this._refresh(); }
            });
            this._refresh();
        }

        challenge() {
            const gen = this.gen;
            const frac = M.clamp(0.86 * (1 - this.given.prot) + M.gauss(0, 0.04), 0.03, 0.97);
            this.frac = frac;
            this.timeLapse(10, 2.6, {
                label: 'Challenge',
                onDone: () => {
                    if (this.gen !== gen) return;
                    this._seedCells(frac);
                    this.phase = 'stain'; this.setStep(4);
                    this.toast('Challenge complete — now stain the preparation.', 'info');
                    this._refresh();
                }
            });
            this._refresh();
        }

        stain() {
            this.stained = true;
            this.phase = 'count';
            this.setStep(5);
            this.toast('Toluidine blue applied — granules stain metachromatically.', 'success');
            this._refresh();
        }

        count() {
            const g = this.given;
            const pct = this.frac * 100;
            const deg = Math.round(pct), intact = 100 - deg;
            const ctrl = this.results.control;
            const prot = ctrl ? M.clamp((ctrl - pct) / ctrl * 100, -20, 100) : null;
            this.degran = pct;
            this.addRow([`<b>${g.short}</b> · S${this.runNo}`, String(intact), String(deg), `<b>${pct.toFixed(1)}%</b>`, prot === null ? '—' : `${prot.toFixed(0)}%`], prot !== null && prot > 40 ? 'up' : '');
            this.results[g.id] = pct;
            this.toast(`<b>${pct.toFixed(1)}%</b> degranulation${prot === null ? '' : ` — ${prot.toFixed(0)}% protection`}`, prot !== null && prot > 40 ? 'success' : 'info');
            this.phase = 'done';
            this.markDone(g.id);
            this._chart(); this._infer();
            this._refresh();
        }

        _chart() {
            const ts = this.cfg.treatments.filter(t => this.results[t.id] !== undefined);
            this.chart.draw({
                xMin: 0, xMax: Math.max(5, ts.length + 1), yMin: 0, yMax: 100,
                xLabel: 'Group', yLabel: '% degranulation', barCount: ts.length,
                series: ts.map((t, i) => ({ name: t.short, color: t.color, type: 'bar', points: [[i + 1, this.results[t.id]]], labels: true }))
            });
        }

        _infer() {
            const R = this.results;
            const rows = this.cfg.treatments.filter(t => R[t.id] !== undefined)
                .map(t => `<div class="kv"><span>${t.short}</span><span>${R[t.id].toFixed(1)}% degranulated</span></div>`).join('');
            const n = [];
            if (R.cromo !== undefined || R.keto !== undefined) n.push('Cromoglycate and ketotifen markedly reduce degranulation — they <b>stabilise the mast cell membrane</b> and prevent mediator release at source.');
            if (R.pher !== undefined) n.push('Pheniramine gives little protection: an <b>H₁ antagonist blocks the receptor downstream</b> but does not prevent release. This is the discrimination the assay is designed to make.');
            if (R.control === undefined) n.push('Run the <b>challenged control</b> — % protection cannot be calculated without it.');
            this.infer(rows + `<p style="margin-top:8px">${n.join(' ')}</p>`);
        }

        update(dt) {
            this.t = (this.t || 0) + dt;
            this.hud('l', [{ k: 'Slide', v: '#' + this.runNo }, { k: 'Treatment', v: this.given ? this.given.short : 'none' }]);
            this.hud('r', [
                { k: 'Degranulation', v: this.phase === 'done' ? this.degran.toFixed(1) + '%' : '—', tone: this.phase === 'done' ? (this.degran > 50 ? 'bad' : 'good') : '' },
                { k: 'Stain', v: this.stained ? 'toluidine blue' : '—' },
                { k: 'Field', v: '×400' }
            ]);
        }

        draw(ctx) {
            this._scope(ctx);
            this._cells(ctx);
            this._label(ctx);
        }

        _scope(ctx) {
            const { cx, cy, r } = FIELD;
            G.shadow(ctx, cx, cy + r + 14, r * 0.9, 12, 0.4);
            // eyepiece barrel
            ctx.fillStyle = '#1e293b';
            ctx.beginPath(); ctx.arc(cx, cy, r + 16, 0, Math.PI * 2); ctx.fill();
            // bright field
            const g = ctx.createRadialGradient(cx - 30, cy - 36, 10, cx, cy, r);
            if (this.stained) { g.addColorStop(0, '#f2f6ff'); g.addColorStop(1, '#cfdcf2'); }
            else { g.addColorStop(0, '#f8fafc'); g.addColorStop(1, '#e2e8f0'); }
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
            // graticule cross-hair
            ctx.strokeStyle = 'rgba(71,85,105,0.18)'; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy);
            ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r); ctx.stroke();
        }

        _cells(ctx) {
            if (!this.cells.length) return;
            const { cx, cy, r } = FIELD;
            ctx.save();
            ctx.beginPath(); ctx.arc(cx, cy, r - 2, 0, Math.PI * 2); ctx.clip();
            const stained = this.stained;
            this.cells.forEach(c => {
                const drift = Math.sin(this.t * 0.4 + c.seed) * 0.8;
                ctx.save();
                ctx.translate(c.x + drift, c.y);
                if (!c.deg) {
                    // intact: plump, round, densely granular
                    ctx.fillStyle = stained ? 'rgba(126,58,165,0.28)' : 'rgba(148,163,184,0.3)';
                    ctx.beginPath(); ctx.arc(0, 0, c.r, 0, Math.PI * 2); ctx.fill();
                    ctx.strokeStyle = stained ? 'rgba(107,33,168,0.6)' : 'rgba(100,116,139,0.5)';
                    ctx.lineWidth = 1.1; ctx.stroke();
                    ctx.fillStyle = stained ? 'rgba(126,34,206,0.85)' : 'rgba(100,116,139,0.55)';
                    for (let i = 0; i < 16; i++) {
                        const a = c.seed + i * 2.39, rr = Math.sqrt((i + 1) / 17) * (c.r - 2.6);
                        ctx.beginPath(); ctx.arc(Math.cos(a) * rr, Math.sin(a) * rr, 1.5, 0, Math.PI * 2); ctx.fill();
                    }
                } else {
                    // degranulated: ragged outline, sparse interior, granules scattered outside
                    ctx.strokeStyle = stained ? 'rgba(147,51,234,0.5)' : 'rgba(100,116,139,0.45)';
                    ctx.lineWidth = 1; ctx.fillStyle = stained ? 'rgba(168,85,247,0.1)' : 'rgba(148,163,184,0.12)';
                    ctx.beginPath();
                    for (let i = 0; i <= 14; i++) {
                        const a = i / 14 * Math.PI * 2;
                        const rr = c.r * (0.82 + 0.3 * Math.sin(a * 3 + c.seed));
                        i ? ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
                    }
                    ctx.closePath(); ctx.fill(); ctx.stroke();
                    ctx.fillStyle = stained ? 'rgba(126,34,206,0.75)' : 'rgba(100,116,139,0.5)';
                    for (let i = 0; i < 5; i++) {
                        const a = c.seed * 1.7 + i * 1.9, rr = c.r * 0.4;
                        ctx.beginPath(); ctx.arc(Math.cos(a) * rr, Math.sin(a) * rr, 1.3, 0, Math.PI * 2); ctx.fill();
                    }
                    for (let i = 0; i < 9; i++) {
                        const a = c.seed + i * 0.84, rr = c.r * M.rand(1.3, 2.1);
                        ctx.beginPath(); ctx.arc(Math.cos(a) * rr, Math.sin(a) * rr, 1.2, 0, Math.PI * 2); ctx.fill();
                    }
                }
                ctx.restore();
            });
            ctx.restore();
        }

        _label(ctx) {
            const { cx, cy, r } = FIELD;
            G.text(ctx, this.stained ? 'Toluidine blue ×400' : 'Unstained suspension', cx, cy + r + 36, { size: 10, color: '#475569', weight: 700, align: 'center' });
            // legend
            const lx = 690, ly = 212;
            G.metal(ctx, lx, ly, 170, 96, { r: 7, tone: 'dark' });
            G.text(ctx, 'SCORING', lx + 12, ly + 20, { size: 9, color: '#94a3b8', weight: 800 });
            ctx.fillStyle = 'rgba(126,34,206,0.8)';
            ctx.beginPath(); ctx.arc(lx + 22, ly + 42, 8, 0, Math.PI * 2); ctx.fill();
            G.text(ctx, 'intact — dense granules', lx + 38, ly + 46, { size: 8.5, color: '#cbd5e1', weight: 600 });
            ctx.strokeStyle = 'rgba(168,85,247,0.7)'; ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.arc(lx + 22, ly + 70, 8, 0, Math.PI * 2); ctx.stroke();
            G.text(ctx, 'degranulated — ragged', lx + 38, ly + 74, { size: 8.5, color: '#cbd5e1', weight: 600 });
        }
    }

    LAB.register(39, MastCell);
})();
