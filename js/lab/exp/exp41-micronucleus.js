/**
 * EXP 41 — Software-based quantification of the micronucleus and chromosomal
 * aberration tests.  PCI Syllabus 2026 — General Pharmacology, practical 16.
 *
 * Bone marrow polychromatic erythrocytes are scored for micronuclei — small
 * chromatin bodies left behind at anaphase by a chromosome fragment (clastogenic
 * damage) or a whole lagging chromosome (aneugenic damage). The PCE/NCE ratio
 * reports cytotoxicity: a fall below about 0.2 of control means the marrow is
 * suppressed and the MN frequency can no longer be trusted.
 */
(function () {
    const { M, G } = LAB;
    const FIELD = { cx: 448, cy: 262, r: 152 };
    const SCORED = 2000;

    class Micronucleus extends LAB.LabEngine {
        config() {
            return {
                room: { benchY: 452 }, tray: { x: 40, y: 520 }, syringe: false,
                steps: [
                    'Dose the animals and sample the <b>bone marrow</b> 24 h later.',
                    'Prepare smears and stain with <b>acridine orange</b> or Giemsa.',
                    'Select a test agent to load its scoring data.',
                    'Score <b>2000 polychromatic erythrocytes</b> per animal for micronuclei.',
                    'Record the <b>PCE/NCE ratio</b> as an index of bone marrow toxicity.',
                    'Score 100 metaphases for <b>chromosomal aberrations</b> and classify them.'
                ],
                treatmentTitle: 'Test agents',
                treatments: [
                    { id: 'veh', name: 'Vehicle control', short: 'Vehicle', cls: 'Negative control', color: '#64748b', mn: 0.12, ratio: 0.58, abb: 1.2, type: 'none' },
                    { id: 'cp', name: 'Cyclophosphamide 40 mg/kg', short: 'Cyclophos.', cls: 'Clastogen — positive control', color: '#be123c', mn: 2.4, ratio: 0.28, abb: 14.5, type: 'clastogenic' },
                    { id: 'colch', name: 'Colchicine 2 mg/kg', short: 'Colchicine', cls: 'Aneugen — spindle poison', color: '#7c3aed', mn: 1.8, ratio: 0.41, abb: 3.1, type: 'aneugenic' },
                    { id: 'test', name: 'Test compound 500 mg/kg', short: 'Test cpd', cls: 'Unknown', color: '#0d9488', mn: 0.19, ratio: 0.55, abb: 1.6, type: 'none' }
                ],
                table: ['Agent', 'MN-PCE / 2000', '% MN', 'PCE/NCE', 'Aberrant metaphases'],
                tableTitle: 'Genotoxicity scoring',
                chart: true, chartTitle: 'Micronucleus frequency',
                chartEmpty: { xMin: 0, xMax: 5, yMin: 0, yMax: 3, xLabel: 'Agent', yLabel: '% MN-PCE' },
                viva: [
                    { q: 'What is a micronucleus?', opts: ['A small secondary nucleus formed from a chromosome fragment or a whole lagging chromosome that fails to reach the pole at anaphase', 'A shrunken nucleus of a dying cell', 'The nucleolus', 'A bacterial contaminant'], ans: 0, exp: 'It is membrane-bound chromatin excluded from both daughter nuclei. Because the erythroblast expels its main nucleus on maturing, any micronucleus left behind is easy to see in the polychromatic erythrocyte.' },
                    { q: 'How do clastogenic and aneugenic damage differ?', opts: ['Clastogens break chromosomes, so micronuclei contain fragments; aneugens disturb the spindle, so micronuclei contain whole chromosomes and are larger', 'They are the same', 'Only aneugens cause micronuclei', 'Clastogens act only on RNA'], ans: 0, exp: 'Size and centromere content distinguish them: a centromere-positive micronucleus, shown by FISH or CREST staining, indicates a whole chromosome and therefore an aneugen such as colchicine.' },
                    { q: 'Why is the PCE/NCE ratio recorded alongside the micronucleus count?', opts: ['It measures bone marrow toxicity; if proliferation is suppressed, too few new PCEs are formed and the micronucleus frequency becomes unreliable', 'It measures the stain quality', 'It counts the animals', 'It has no purpose'], ans: 0, exp: 'A ratio falling below about 20% of the concurrent control indicates marked cytotoxicity. It also confirms the agent reached the target tissue, which matters when a result is negative.' },
                    { q: 'Why are polychromatic erythrocytes scored rather than mature erythrocytes?', opts: ['PCEs are newly formed and still contain ribosomal RNA, so they represent recent cell divisions during the exposure period', 'They are larger', 'They have a nucleus', 'They stain yellow'], ans: 0, exp: 'A PCE has divided within roughly the last 24 h, so it reflects damage during the treatment window. A micronucleus in a mature erythrocyte could date from long before dosing.' },
                    { q: 'Which chromosomal aberration is classified as a chromatid-type break?', opts: ['A break affecting only one of the two sister chromatids, arising from damage after DNA replication', 'A break through both chromatids at the same locus', 'A dicentric chromosome', 'Polyploidy'], ans: 0, exp: 'Chromatid-type aberrations indicate damage in S or G2. Chromosome-type aberrations, affecting both chromatids, indicate damage in G1 before replication.' }
                ],
                inferenceHint: 'Select an agent, score 2000 PCEs, then score 100 metaphases.'
            };
        }

        setup() { this.results = {}; this.runNo = 0; this.cells = []; this.hotspots = [{ x: FIELD.cx - FIELD.r, y: FIELD.cy - FIELD.r, w: FIELD.r * 2, h: FIELD.r * 2, label: 'Bone marrow smear, acridine orange ×1000' }]; this.resetAnimal(); }

        resetAnimal() {
            this.gen = (this.gen || 0) + 1; this.busy = false; this.runNo++;
            this.phase = 'pick'; this.given = null; this.scored = 0; this.mnFound = 0; this.cells = [];
            this.setStep(2); this._refresh();
        }

        _seed(pctMN, ratio) {
            this.cells = [];
            for (let i = 0; i < 46; i++) {
                const a = M.rand(0, Math.PI * 2), rr = Math.sqrt(Math.random()) * (FIELD.r - 24);
                const pce = Math.random() < ratio;
                this.cells.push({
                    x: FIELD.cx + Math.cos(a) * rr, y: FIELD.cy + Math.sin(a) * rr,
                    r: M.rand(9, 12), pce,
                    mn: pce && Math.random() < pctMN / 100 * 14,
                    big: this.given && this.given.type === 'aneugenic',
                    s: M.rand(0, 6)
                });
            }
        }

        _refresh() {
            const b = this.busy, ph = this.phase;
            if (ph === 'pick') { this.status('Select a test agent to load its bone marrow smear.'); this.actions([{ label: '🔬 Load smear', primary: true, disabled: b, onClick: () => this.load() }]); }
            else if (ph === 'score') { this.status(`Score <b>${SCORED} polychromatic erythrocytes</b> for micronuclei.`); this.actions([{ label: `🔢 Score ${SCORED} PCEs`, primary: true, disabled: b, onClick: () => this.score() }]); }
            else if (ph === 'meta') { this.status('Now score <b>100 metaphases</b> for chromosomal aberrations.'); this.actions([{ label: '🧬 Score 100 metaphases', primary: true, disabled: b, onClick: () => this.meta() }]); }
            else { this.status('Scoring complete. Load another agent to compare.'); this.actions([{ label: '↺ Next agent', primary: true, disabled: b, onClick: () => this.resetAnimal() }]); }
        }

        onSelect() { if (this.phase === 'pick') this._refresh(); }

        load() {
            const tr = this.tr; if (!tr) return this.toast('Select an agent first.', 'warn');
            this.given = tr; this._seed(tr.mn, tr.ratio);
            this.phase = 'score'; this.setStep(3); this.toast(`${tr.short} smear loaded.`, 'info'); this._refresh();
        }

        score() {
            const gen = this.gen, g = this.given;
            const pct = M.clamp(g.mn + M.gauss(0, g.mn * 0.12 + 0.03), 0, 6);
            this.timeLapse(20, 4, {
                label: 'Scoring PCEs',
                onTick: (s, p) => { if (this.gen === gen) { this.scored = Math.round(SCORED * p); this.mnFound = Math.round(SCORED * p * pct / 100); } },
                onDone: () => {
                    if (this.gen !== gen) return;
                    this.scored = SCORED; this.mnFound = Math.round(SCORED * pct / 100);
                    this.pct = pct; this.ratio = M.clamp(g.ratio + M.gauss(0, 0.02), 0.08, 0.7);
                    this.phase = 'meta'; this.setStep(5); this._refresh();
                }
            });
            this._refresh();
        }

        meta() {
            const g = this.given;
            const ab = M.clamp(g.abb + M.gauss(0, g.abb * 0.12 + 0.3), 0, 40);
            const ctrl = this.results.veh ? this.results.veh.pct : null;
            this.addRow([`<b>${g.short}</b>`, String(this.mnFound), `<b>${this.pct.toFixed(2)}%</b>`, this.ratio.toFixed(2), `${ab.toFixed(1)}%`], this.pct > 0.5 ? 'up' : '');
            this.results[g.id] = { pct: this.pct, ratio: this.ratio, ab, type: g.type };
            this.toast(`${g.short}: <b>${this.pct.toFixed(2)}%</b> MN-PCE, PCE/NCE ${this.ratio.toFixed(2)}, ${ab.toFixed(1)}% aberrant metaphases`, this.pct > 0.5 ? 'warn' : 'success');
            this.phase = 'done'; this.markDone(g.id); this._chart(); this._infer(); this._refresh();
        }

        _chart() {
            const ts = this.cfg.treatments.filter(t => this.results[t.id]);
            this.chart.draw({
                xMin: 0, xMax: Math.max(5, ts.length + 1), yMin: 0, yMax: 3,
                xLabel: 'Agent', yLabel: '% MN-PCE', barCount: ts.length,
                series: ts.map((t, i) => ({ name: t.short, color: t.color, type: 'bar', points: [[i + 1, this.results[t.id].pct]], labels: true }))
            });
        }

        _infer() {
            const R = this.results;
            const rows = this.cfg.treatments.filter(t => R[t.id]).map(t =>
                `<div class="kv"><span>${t.short} — %MN / PCE:NCE</span><span>${R[t.id].pct.toFixed(2)}% &nbsp; ${R[t.id].ratio.toFixed(2)}</span></div>`).join('');
            const n = [];
            if (R.cp) n.push('Cyclophosphamide raises the micronucleus frequency sharply and depresses the PCE/NCE ratio — a <b>clastogen</b> with clear marrow toxicity, and the standard positive control.');
            if (R.colch) n.push('Colchicine also raises micronuclei, but they are <b>larger and centromere-positive</b>: it is an <b>aneugen</b>, disrupting the spindle rather than breaking chromosomes.');
            if (R.test && R.veh) n.push(R.test.pct < R.veh.pct * 2 ? 'The test compound is not significantly different from the vehicle — <b>no evidence of genotoxicity</b> under these conditions.' : 'The test compound raises the micronucleus frequency and warrants further testing.');
            if (!R.veh) n.push('Score the <b>vehicle control</b> — all comparisons are made against the concurrent control, not a historical value.');
            this.infer(rows + `<p style="margin-top:8px">${n.join(' ')}</p>`);
        }

        update(dt) {
            this.t = (this.t || 0) + dt;
            this.hud('l', [{ k: 'Slide', v: '#' + this.runNo }, { k: 'Agent', v: this.given ? this.given.short : 'none' }]);
            this.hud('r', [
                { k: 'PCEs scored', v: this.scored + ' / ' + SCORED },
                { k: 'MN found', v: String(this.mnFound), tone: this.mnFound > 10 ? 'bad' : 'good' },
                { k: 'Damage', v: this.given ? (this.given.type === 'none' ? '—' : this.given.type) : '—' }
            ]);
        }

        draw(ctx) {
            const { cx, cy, r } = FIELD;
            G.shadow(ctx, cx, cy + r + 14, r * 0.9, 12, 0.4);
            ctx.fillStyle = '#111827'; ctx.beginPath(); ctx.arc(cx, cy, r + 16, 0, Math.PI * 2); ctx.fill();
            const g = ctx.createRadialGradient(cx - 30, cy - 40, 10, cx, cy, r);
            g.addColorStop(0, '#111c2e'); g.addColorStop(1, '#070b14');
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
            ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r - 2, 0, Math.PI * 2); ctx.clip();
            this.cells.forEach(c => {
                ctx.save(); ctx.translate(c.x, c.y + Math.sin(this.t * 0.3 + c.s) * 0.6);
                // PCE fluoresces orange-red with acridine orange, NCE stays dull
                ctx.fillStyle = c.pce ? 'rgba(249,115,22,0.55)' : 'rgba(100,116,139,0.3)';
                ctx.beginPath(); ctx.arc(0, 0, c.r, 0, Math.PI * 2); ctx.fill();
                ctx.strokeStyle = c.pce ? 'rgba(253,186,116,0.6)' : 'rgba(148,163,184,0.35)';
                ctx.lineWidth = 1; ctx.stroke();
                if (c.mn) {
                    ctx.fillStyle = '#4ade80';
                    ctx.shadowColor = '#22c55e'; ctx.shadowBlur = 8;
                    ctx.beginPath(); ctx.arc(c.r * 0.35, -c.r * 0.35, c.big ? 3.6 : 2.2, 0, Math.PI * 2); ctx.fill();
                    ctx.shadowBlur = 0;
                }
                ctx.restore();
            });
            ctx.restore();
            G.text(ctx, 'Acridine orange ×1000 — PCE orange, micronucleus green', cx, cy + r + 36, { size: 9, color: '#64748b', weight: 700, align: 'center' });
        }
    }
    LAB.register(41, Micronucleus);
})();
