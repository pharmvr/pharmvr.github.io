/**
 * EXP 43 — Prediction of drug activity, ADME properties and toxicity
 * PCI Syllabus 2026 — Systemic Pharmacology II, practical 15.
 *
 * Lipinski's rule of five, Veber's rotatable-bond and TPSA criteria, and simple
 * ADME/toxicity rules are applied to a panel of compounds. The teaching point is
 * that the rules describe oral absorption of PASSIVELY absorbed drugs and nothing
 * more: actively transported compounds and natural products break them routinely.
 */
(function () {
    const { M, G } = LAB;

    // mw, logp, hbd, hba, tpsa (Å²), rotb
    const CPDS = [
        { id: 'asp', name: 'Aspirin', short: 'Aspirin', cls: 'Small NSAID', color: '#0d9488', mw: 180.2, logp: 1.19, hbd: 1, hba: 4, tpsa: 63.6, rotb: 3, cyp: 'none', herg: 0.08, note: 'Textbook oral drug.' },
        { id: 'ator', name: 'Atorvastatin', short: 'Atorvastatin', cls: 'Statin', color: '#6366f1', mw: 558.6, logp: 5.7, hbd: 2, hba: 5, tpsa: 111.8, rotb: 12, cyp: 'CYP3A4 substrate', herg: 0.15, note: 'Breaks MW and log P; absorption is helped by transporters, bioavailability still only ~14%.' },
        { id: 'cyclo', name: 'Ciclosporin', short: 'Ciclosporin', cls: 'Cyclic peptide', color: '#be123c', mw: 1202.6, logp: 3.0, hbd: 5, hba: 12, tpsa: 278.8, rotb: 15, cyp: 'CYP3A4 substrate + P-gp', herg: 0.1, note: 'Violates almost every rule yet is orally active — the classic counter-example.' },
        { id: 'terf', name: 'Terfenadine', short: 'Terfenadine', cls: 'Withdrawn antihistamine', color: '#d97706', mw: 471.7, logp: 7.1, hbd: 2, hba: 4, tpsa: 43.7, rotb: 11, cyp: 'CYP3A4 substrate', herg: 0.92, note: 'Withdrawn for hERG blockade and torsades when CYP3A4 was inhibited.' }
    ];

    class ADMET extends LAB.LabEngine {
        config() {
            return {
                room: { benchY: 452 }, tray: { x: 40, y: 520 }, syringe: false,
                steps: [
                    'Select a compound to load its descriptors.',
                    'Apply <b>Lipinski’s rule of five</b>: MW ≤ 500, log P ≤ 5, HBD ≤ 5, HBA ≤ 10.',
                    'Apply <b>Veber’s criteria</b>: rotatable bonds ≤ 10 and TPSA ≤ 140 Å².',
                    'Read the predicted <b>absorption</b> and <b>blood–brain barrier</b> penetration.',
                    'Check the <b>metabolic liability</b> and <b>hERG</b> risk flags.',
                    'Interpret the violations — they flag a compound, they do not condemn it.'
                ],
                treatmentTitle: 'Compounds',
                treatments: CPDS,
                table: ['Compound', 'MW', 'log P', 'TPSA', 'Lipinski', 'GI abs.', 'hERG'],
                tableTitle: 'Predicted properties',
                chart: true, chartTitle: 'Property space (MW vs log P)',
                chartEmpty: { xMin: 0, xMax: 1300, yMin: -1, yMax: 8, xLabel: 'Molecular weight', yLabel: 'log P' },
                viva: [
                    { q: 'State Lipinski’s rule of five.', opts: ['Poor oral absorption is likely when MW > 500, log P > 5, hydrogen bond donors > 5 or acceptors > 10', 'A drug must have five rings', 'Five doses a day are needed', 'The LD₅₀ must exceed 5 g/kg'], ans: 0, exp: 'Each threshold is a multiple of five, hence the name. Two or more violations predict poor passive oral absorption.' },
                    { q: 'What does TPSA predict, and what is the threshold for CNS entry?', opts: ['Topological polar surface area predicts membrane permeability; below about 90 Å² favours brain penetration and below 140 Å² favours oral absorption', 'It predicts solubility only', 'It predicts the melting point', 'It has no threshold'], ans: 0, exp: 'A large polar surface means a high desolvation penalty for crossing a lipid bilayer. The tighter limit for the blood–brain barrier reflects how much more restrictive it is than the gut wall.' },
                    { q: 'Why is ciclosporin orally active despite violating most of the rules?', opts: ['Intramolecular hydrogen bonding lets it adopt a closed, effectively less polar conformation in membranes; the rules describe passive absorption of typical small molecules only', 'The rules are wrong', 'It is given intravenously', 'It is not absorbed at all'], ans: 0, exp: 'Lipinski himself excluded substrates of biological transporters and natural products. Cyclic peptides are the standard illustration of a compound beyond the rule of five.' },
                    { q: 'Why does hERG channel blockade matter in early screening?', opts: ['It delays cardiac repolarisation, prolonging the QT interval and risking torsades de pointes — the commonest cardiac reason for drug withdrawal', 'It causes liver failure', 'It reduces absorption', 'It prevents metabolism'], ans: 0, exp: 'Terfenadine and cisapride were both withdrawn for this reason. hERG screening is now performed very early in discovery.' },
                    { q: 'A compound is a CYP3A4 substrate with high first-pass metabolism. What is the practical consequence?', opts: ['Its exposure is vulnerable to interaction with CYP3A4 inhibitors and inducers, and to grapefruit juice', 'It cannot be given orally', 'It is automatically toxic', 'It will not reach the brain'], ans: 0, exp: 'This is where in silico prediction meets clinical pharmacology: the terfenadine disaster was precisely a CYP3A4 interaction unmasking hERG blockade.' }
                ],
                inferenceHint: 'Select a compound and run the prediction.'
            };
        }

        setup() { this.results = {}; this.given = null; this.resetAnimal(); }
        resetAnimal() { this.gen = (this.gen || 0) + 1; this.busy = false; this.phase = 'pick'; this.given = null; this.rep = null; this.setStep(0); this._refresh(); }

        _refresh() {
            const b = this.busy;
            if (this.phase === 'pick') {
                this.status('Select a compound and run the in silico prediction.');
                this.actions([{ label: '▶ Run prediction', primary: true, disabled: b, onClick: () => this.run() }]);
            } else {
                this.status('Prediction complete. Select another compound to compare.');
                this.actions([{ label: '↺ Next compound', primary: true, disabled: b, onClick: () => this.resetAnimal() }]);
            }
            this.hud('l', [{ k: 'Compound', v: this.given ? this.given.short : 'none' }]);
        }

        onSelect() { if (this.phase === 'pick') { this.given = this.tr; this._refresh(); } }

        _evaluate(c) {
            const v = [];
            if (c.mw > 500) v.push('MW > 500');
            if (c.logp > 5) v.push('log P > 5');
            if (c.hbd > 5) v.push('HBD > 5');
            if (c.hba > 10) v.push('HBA > 10');
            const veber = c.rotb <= 10 && c.tpsa <= 140;
            const gi = (v.length <= 1 && c.tpsa <= 140) ? 'High' : (v.length <= 2 ? 'Moderate' : 'Low');
            const bbb = (c.tpsa < 90 && c.mw < 450 && c.logp > 1 && c.logp < 5) ? 'Yes' : 'No';
            return { v, veber, gi, bbb };
        }

        run() {
            const c = this.tr;
            if (!c) return this.toast('Select a compound first.', 'warn');
            this.given = c;
            const gen = this.gen;
            this.timeLapse(1, 1.5, {
                label: 'Computing descriptors',
                onDone: () => {
                    if (this.gen !== gen) return;
                    const r = this._evaluate(c);
                    this.rep = r;
                    this.addRow([`<b>${c.short}</b>`, c.mw.toFixed(0), c.logp.toFixed(2), c.tpsa.toFixed(0),
                        r.v.length ? `<b>${r.v.length}</b> violation${r.v.length > 1 ? 's' : ''}` : 'pass',
                        r.gi, c.herg > 0.5 ? `<b>high</b>` : 'low'], r.v.length === 0 ? 'up' : '');
                    this.results[c.id] = r;
                    this.toast(`${c.short}: ${r.v.length} Lipinski violation${r.v.length === 1 ? '' : 's'}, GI absorption ${r.gi}`, r.v.length ? 'warn' : 'success');
                    this.phase = 'done'; this.markDone(c.id); this._chart(); this._infer(); this._refresh();
                }
            });
            this._refresh();
        }

        _chart() {
            const done = CPDS.filter(c => this.results[c.id]);
            this.chart.draw({
                xMin: 0, xMax: 1300, yMin: -1, yMax: 8,
                xLabel: 'Molecular weight', yLabel: 'log P',
                annotations: [{ x: 500, color: '#f59e0b', text: 'MW 500' }, { y: 5, color: '#f59e0b', text: 'log P 5' }],
                series: done.map(c => ({ name: c.short, color: c.color, type: 'scatter', r: 6, points: [[c.mw, c.logp]] }))
            });
        }

        _infer() {
            const c = this.given, r = this.rep;
            if (!c || !r) return;
            let h = `<div class="kv"><span>MW / log P</span><span>${c.mw} &nbsp; ${c.logp}</span></div>
                     <div class="kv"><span>HBD / HBA</span><span>${c.hbd} / ${c.hba}</span></div>
                     <div class="kv"><span>TPSA / rot. bonds</span><span>${c.tpsa} Å² &nbsp; ${c.rotb}</span></div>
                     <div class="kv"><span>GI absorption</span><span><b>${r.gi}</b></span></div>
                     <div class="kv"><span>BBB penetrant</span><span><b>${r.bbb}</b></span></div>
                     <div class="kv"><span>Metabolic liability</span><span>${c.cyp}</span></div>
                     <div class="kv"><span>hERG risk</span><span><b style="color:${c.herg > 0.5 ? '#be123c' : '#0f766e'}">${c.herg > 0.5 ? 'HIGH' : 'low'}</b></span></div>`;
            h += `<p style="margin-top:8px"><b>Lipinski:</b> ${r.v.length ? r.v.join(', ') : 'no violations'}. <b>Veber:</b> ${r.veber ? 'pass' : 'fail'}.</p>`;
            h += `<p style="margin-top:6px;padding:8px;background:#f0fdfa;border-radius:6px">${c.note}</p>`;
            h += '<p style="margin-top:6px;color:#475569">The rules describe passive oral absorption of conventional small molecules. Transporter substrates, natural products and peptides fall outside them, so a violation is a flag for investigation, not a verdict.</p>';
            this.infer(h);
        }

        update(dt) {
            const c = this.given;
            this.hud('r', [
                { k: 'Violations', v: this.rep ? String(this.rep.v.length) : '—', tone: this.rep && this.rep.v.length ? 'warn' : 'good' },
                { k: 'GI absorption', v: this.rep ? this.rep.gi : '—' },
                { k: 'hERG', v: c ? (c.herg > 0.5 ? 'high' : 'low') : '—', tone: c && c.herg > 0.5 ? 'bad' : '' }
            ]);
        }

        draw(ctx) {
            const x = 190, y = 170, w = 580, h = 230;
            G.metal(ctx, x - 14, y - 32, w + 28, h + 48, { r: 10, tone: 'steel' });
            ctx.fillStyle = 'rgba(15,23,42,0.04)'; G.rr(ctx, x - 4, y - 22, w + 8, h + 30, 8); ctx.fill();
            G.text(ctx, 'IN SILICO ADME / TOXICITY PROFILER', x, y - 36, { size: 9, color: '#475569', weight: 800 });
            const c = this.given;
            if (!c) { G.text(ctx, 'Select a compound from the panel', x + w / 2, y + h / 2, { size: 12, color: '#94a3b8', weight: 700, align: 'center' }); return; }
            G.text(ctx, c.name, x + 8, y + 4, { size: 15, color: '#0f172a', weight: 800 });
            G.text(ctx, c.cls, x + 8, y + 22, { size: 9.5, color: '#64748b', weight: 600 });
            // descriptor bars against their thresholds
            const rows = [
                ['MW', c.mw, 500, 1300, c.mw > 500],
                ['log P', c.logp, 5, 8, c.logp > 5],
                ['HBD', c.hbd, 5, 12, c.hbd > 5],
                ['HBA', c.hba, 10, 16, c.hba > 10],
                ['TPSA', c.tpsa, 140, 300, c.tpsa > 140],
                ['Rot. bonds', c.rotb, 10, 20, c.rotb > 10]
            ];
            rows.forEach((r, i) => {
                const ry = y + 44 + i * 29;
                G.text(ctx, r[0], x + 8, ry + 11, { size: 9.5, color: '#334155', weight: 700 });
                const bx = x + 92, bw = 300;
                ctx.fillStyle = 'rgba(148,163,184,0.25)'; G.rr(ctx, bx, ry, bw, 13, 6); ctx.fill();
                ctx.fillStyle = r[4] ? '#fb7185' : '#34d399';
                G.rr(ctx, bx, ry, bw * M.clamp(r[1] / r[3], 0.02, 1), 13, 6); ctx.fill();
                // threshold marker
                ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 1.6;
                const tx = bx + bw * (r[2] / r[3]);
                ctx.beginPath(); ctx.moveTo(tx, ry - 3); ctx.lineTo(tx, ry + 16); ctx.stroke();
                G.text(ctx, String(r[1]), bx + bw + 10, ry + 11, { size: 9.5, color: r[4] ? '#be123c' : '#0f766e', weight: 800 });
                G.text(ctx, '≤' + r[2], bx + bw + 56, ry + 11, { size: 8.5, color: '#94a3b8', weight: 600 });
            });
            // verdict chips
            if (this.rep) {
                const vy = y + 44 + 6 * 29 + 6;
                const chip = (lbl, val, good, cx2) => {
                    ctx.fillStyle = good ? 'rgba(16,185,129,0.14)' : 'rgba(251,113,133,0.16)';
                    G.rr(ctx, cx2, vy, 136, 26, 7); ctx.fill();
                    G.text(ctx, lbl + ': ' + val, cx2 + 68, vy + 17, { size: 9.5, color: good ? '#047857' : '#be123c', weight: 800, align: 'center' });
                };
                chip('Lipinski', this.rep.v.length ? this.rep.v.length + ' viol.' : 'pass', !this.rep.v.length, x + 8);
                chip('GI abs', this.rep.gi, this.rep.gi === 'High', x + 152);
                chip('BBB', this.rep.bbb, this.rep.bbb === 'Yes', x + 296);
                chip('hERG', c.herg > 0.5 ? 'high' : 'low', c.herg <= 0.5, x + 440);
            }
        }
    }
    LAB.register(43, ADMET);
})();
