/**
 * EXP 38 — pA₂ of prazosin on rat anococcygeus muscle (Schild plot)
 * PCI Syllabus 2026 — Systemic Pharmacology I, practical 8.
 *
 * The rat anococcygeus is a thin strip of smooth muscle with a dense, almost pure
 * α₁-adrenoceptor population and very little spontaneous tone, which makes it the
 * classical preparation for α₁ antagonists. Noradrenaline cumulative curves are run
 * alone and in the presence of four concentrations of prazosin; each curve yields an
 * EC₅₀, each EC₅₀ a dose ratio, and the Schild regression gives pA₂ ≈ 8.8.
 */
(function () {
    const { M } = LAB;

    const BATH_L = 0.020;
    const MW_NA = 169.18;          // noradrenaline base
    const MW_PRZ = 383.4;          // prazosin hydrochloride
    const naM = ug => LAB.PHARM.molar(ug, MW_NA, BATH_L);
    const przM = ng => LAB.PHARM.molar(ng / 1000, MW_PRZ, BATH_L);

    const CUM = [0.02, 0.05, 0.1, 0.25, 0.5, 1.2, 3, 7];     // µg noradrenaline, cumulative
    const LEVELS = [0, 0.4, 1.2, 4, 12];                      // ng prazosin; 0 = control
    const EC50_M = 2.2e-7;
    const KB_PRZ = 1.6e-9;
    const EMAX = 42;
    const HILL = 1.4;

    const NA = { id: 'noradrenaline', name: 'Noradrenaline', short: 'NA', cls: 'α₁ agonist', color: '#0d9488', kind: 'agonist', unit: 'µg' };
    const PRZ = { id: 'prazosin', name: 'Prazosin', short: 'Prz', cls: 'Competitive α₁ antagonist', color: '#dc2626', kind: 'antagonist', unit: 'ng' };

    class PrazosinPA2 extends LAB.OrganBath {
        rig() {
            return {
                solution: "Krebs–Henseleit solution", tempC: 37, restLen: 82,
                spont: null, tissueLabel: 'Rat anococcygeus'
            };
        }

        config() {
            return {
                room: { benchY: LAB.RIG.BENCH, seed: 5 },
                syringe: false,
                steps: [
                    'Mount the <b>rat anococcygeus</b> in Krebs solution at 37 °C under 0.5 g tension and equilibrate for 60 min.',
                    'Run a <b>control</b> cumulative noradrenaline curve to its maximum, then wash out.',
                    'Equilibrate the <b>lowest</b> prazosin concentration for 20 min and repeat the whole curve.',
                    'Wash and repeat at each higher prazosin concentration — four antagonist curves in all.',
                    'Read the EC₅₀ of each curve and compute the <b>dose ratio</b> against the control.',
                    'Plot <b>log (DR − 1)</b> against <b>log [prazosin]</b>; the x-intercept is <b>−pA₂</b>.'
                ],
                treatmentTitle: 'Reagents',
                treatments: [NA, PRZ],
                table: ['Condition', '[B] (M)', 'EC₅₀ (M)', 'DR'],
                tableTitle: 'Dose ratios',
                chart: true, chartTitle: 'Schild regression',
                chartEmpty: { xMin: -10, xMax: -7, yMin: -1, yMax: 1.5, xLabel: 'log [prazosin] (M)', yLabel: 'log (DR − 1)' },
                viva: [
                    { q: 'Why is the rat anococcygeus preferred for studying α₁ antagonists?', opts: ['It is the largest tissue available', 'It carries a dense and almost homogeneous α₁ population with little spontaneous tone, giving clean graded responses', 'It responds only to histamine', 'It needs no oxygenation'], ans: 1, exp: 'A near-pure receptor population is essential for a valid Schild analysis, which assumes a single receptor type. The quiescent baseline also means contractions are measured against a steady line.' },
                    { q: 'What does a Schild slope of unity indicate?', opts: ['Simple competitive antagonism at a single receptor population', 'Non-competitive antagonism', 'Partial agonism', 'The tissue is damaged'], ans: 0, exp: 'A slope indistinguishable from 1 satisfies the assumptions of competitive antagonism, and pA₂ may then be read as pKв, the negative logarithm of the dissociation constant.' },
                    { q: 'pA₂ is defined as:', opts: ['The negative logarithm of the antagonist concentration that requires a doubling of the agonist concentration to restore the original response', 'The concentration giving 50% of maximum response', 'The maximum response', 'The slope of the regression'], ans: 0, exp: 'By definition, at the pA₂ concentration the dose ratio equals 2, so log (DR − 1) = 0 and the line crosses the x-axis at −pA₂.' },
                    { q: 'Why must the control curve come from the same tissue as the antagonist curves?', opts: ['To save animals', 'Because the dose ratio is a within-tissue comparison, so tissue-to-tissue differences in sensitivity cancel out', 'Because fresh tissue does not respond', 'To keep the bath sterile'], ans: 1, exp: 'DR is the ratio of two EC₅₀ values. Measuring both on one preparation removes between-tissue variability, which would otherwise dominate the result.' },
                    { q: 'Prazosin is selective for α₁ over α₂. What would be observed with yohimbine in this preparation?', opts: ['Little or no rightward shift at comparable concentrations, since the response is α₁ mediated', 'A much larger shift', 'Complete abolition of the maximum', 'Spontaneous contractions'], ans: 0, exp: 'Yohimbine is an α₂ antagonist. Its very low affinity at α₁ means it produces negligible displacement here, which is itself a demonstration of receptor selectivity.' }
                ],
                inferenceHint: 'Run the control curve, then one curve at each prazosin concentration.'
            };
        }

        setup() {
            this.drug = NA;
            this.levelIdx = 0;
            this.records = [];
            this.fits = {};
            this.chartMode = 'schild';
            this.initRig();
            this.resetAnimal();
        }

        resetAnimal() {
            this.tissueNo = (this.tissueNo || 0) + 1;
            this.resetRig();
            this.phase = 'equil';
            this.idx = 0;
            this.levelIdx = 0;
            this.simMin = 0;
            this.setStep(0);
            this._controls();
            this._refresh();
        }

        onSelect(tr) { this.drug = tr.id === 'prazosin' ? PRZ : NA; this._refresh(); }

        get bLevel() { return LEVELS[this.levelIdx]; }
        get cond() { return this.bLevel === 0 ? 'control' : `Prz ${this.bLevel} ng`; }
        get done() { return this.idx >= CUM.length; }

        response(totalUg) {
            let ec50 = EC50_M;
            if (this.bLevel > 0) ec50 *= (1 + przM(this.bLevel) / KB_PRZ);
            const a = naM(totalUg);
            const r = EMAX * Math.pow(a, HILL) / (Math.pow(ec50, HILL) + Math.pow(a, HILL));
            return Math.max(0, r * this.vigour + M.randn() * 0.4);
        }

        _controls() {
            this.controls(`
                <div style="font-size:11.5px;font-weight:700;color:#334155;margin-bottom:6px">Curve series</div>
                <div class="lab2-seg">${LEVELS.map((v, i) => `<button class="${i === this.levelIdx ? 'active' : ''}" disabled>${v === 0 ? 'ctrl' : v}</button>`).join('')}</div>
                <div style="font-size:10.5px;color:#64748b;margin-top:4px">
                    ${this.bLevel === 0 ? 'Control curve — no antagonist' : `Prazosin <b>${this.bLevel} ng</b> = ${przM(this.bLevel).toExponential(1)} M`}
                </div>
                <div style="font-size:11.5px;font-weight:700;color:#334155;margin:12px 0 6px">Graph</div>
                <div class="lab2-seg" id="pz-mode">
                    <button data-m="schild" class="${this.chartMode === 'schild' ? 'active' : ''}">Schild</button>
                    <button data-m="curves" class="${this.chartMode === 'curves' ? 'active' : ''}">Curves</button>
                </div>
                <div style="font-size:10.5px;color:#64748b;margin-top:8px">Cumulative step ${Math.min(this.idx + 1, CUM.length)} of ${CUM.length}</div>
            `);
            const g = this.$('pz-mode');
            if (g) g.querySelectorAll('button').forEach(b => b.onclick = () => {
                this.chartMode = b.dataset.m; this._controls(); this._chart();
            });
        }

        _refresh() {
            if (this.phase === 'equil') {
                this.status('Anococcygeus mounted at <b>37 °C</b> under 0.5 g tension. Equilibrate before the control curve.');
                this.actions([{ label: '⏩ Equilibrate 60 min', primary: true, onClick: () => this.equilibrate() }]);
            } else if (this.phase === 'needBlocker') {
                this.status(`Wash complete. Equilibrate <b>prazosin ${this.bLevel} ng</b> for 20 min, then repeat the curve.`);
                this.actions([{ label: `💧 Equilibrate Prz ${this.bLevel} ng`, primary: true, onClick: () => this.addBlocker() }]);
            } else if (this.done) {
                const last = this.levelIdx >= LEVELS.length - 1;
                this.status(last ? 'All four prazosin curves recorded. Read the Schild regression below.'
                                 : `Curve at ${this.cond} complete. Wash out and move to the next concentration.`);
                this.actions([last
                    ? { label: '📉 Fresh tissue', primary: true, onClick: () => this.resetAnimal() }
                    : { label: '🚿 Wash → next concentration', primary: true, onClick: () => this.nextLevel() }]);
            } else {
                this.status(`${this.cond} curve — next cumulative total <b>${CUM[this.idx]} µg</b> (step ${this.idx + 1}/${CUM.length}).`);
                this.actions([
                    { label: '▶ Run whole curve', primary: true, onClick: () => this.runCurve() },
                    { label: `💧 Add to ${CUM[this.idx]} µg`, onClick: () => this.addNext() }
                ]);
            }
            this.hud('l', [
                { k: 'Tissue', v: '#' + this.tissueNo },
                { k: 'Curve', v: `${this.levelIdx + 1}/${LEVELS.length}` },
                { k: '[B]', v: this.bLevel === 0 ? 'none' : this.bLevel + ' ng', tone: this.bLevel ? 'warn' : '' }
            ]);
        }

        equilibrate() {
            this.timeLapse(60, 3.4, {
                label: 'Equilibration',
                onDone: () => { this.phase = 'ready'; this.setStep(1); this.toast('Baseline steady. Run the control curve.', 'success'); this._refresh(); }
            });
        }

        pipetteDropped() {
            if (this.phase === 'equil') return this.toast('Equilibrate the tissue for 60 min first.', 'warn');
            if (this.phase === 'needBlocker') return this.addBlocker();
            if (this.done) return this.toast('Curve complete — move to the next concentration.', 'warn');
            this.addNext();
        }

        addNext(cb) {
            if (this.busy) return;
            const total = CUM[this.idx];
            const inc = +(total - (this.idx ? CUM[this.idx - 1] : 0)).toFixed(3);
            this.markAddition(NA, inc);
            this.ampTarget = this.response(total);
            this.agonistIn = true;
            this.timeLapse(0.5, 1.5, {
                label: 'Plateau',
                onDone: () => {
                    this.records.push({ cond: this.cond, level: this.bLevel, molar: naM(total), height: this.amp });
                    this.idx++;
                    if (this.done) { this._fitCurve(); this.setStep(4); }
                    this._controls(); this._refresh(); this._chart();
                    if (cb) cb();
                }
            });
        }

        runCurve() {
            if (this.busy || this.done) return;
            const step = () => { if (!this.done) this.addNext(step); };
            step();
        }

        nextLevel() {
            if (this.busy) return;
            this.washBath(() => {
                this.levelIdx++; this.idx = 0; this.phase = 'needBlocker'; this.mod = null;
                this.setStep(2); this._controls(); this._refresh();
            });
        }

        addBlocker() {
            if (this.busy) return;
            this.markAddition(PRZ, this.bLevel);
            this.mod = { drug: PRZ, dose: this.bLevel };
            this.timeLapse(20, 2.6, {
                label: 'Prazosin equilibration',
                onDone: () => { this.markDone('prazosin'); this.phase = 'ready'; this.setStep(3); this._refresh(); }
            });
        }

        _fitCurve() {
            const cond = this.cond;
            const f = LAB.PHARM.hillFit(this.records.filter(r => r.cond === cond).map(r => ({ conc: r.molar, resp: r.height })));
            if (f) this.fits[cond] = { fit: f, level: this.bLevel };
            this._renderTable();
            this._analyse();
        }

        _schildPoints() {
            const ctrl = this.fits['control'];
            if (!ctrl) return [];
            return Object.keys(this.fits).filter(k => k !== 'control')
                .map(k => ({ cond: k, B: przM(this.fits[k].level), dr: this.fits[k].fit.ec50 / ctrl.fit.ec50, ec50: this.fits[k].fit.ec50 }))
                .sort((a, b) => a.B - b.B);
        }

        _renderTable() {
            const ctrl = this.fits['control'];
            const rows = [];
            if (ctrl) rows.push({ cells: ['<b>control</b>', '—', ctrl.fit.ec50.toExponential(1), '1.00'], cls: '' });
            this._schildPoints().forEach(p => rows.push({ cells: [`<b>${p.cond}</b>`, p.B.toExponential(1), p.ec50.toExponential(1), `<b>${p.dr.toFixed(2)}</b>`], cls: 'up' }));
            this.setRows(rows);
        }

        _chart() {
            if (this.chartMode === 'curves') return this._chartCurves();
            const pts = this._schildPoints();
            const sch = LAB.PHARM.schild(pts);
            if (!sch) {
                this.chart.draw({ xMin: -10, xMax: -7, yMin: -1, yMax: 1.5, xLabel: 'log [prazosin] (M)', yLabel: 'log (DR − 1)', series: [] });
                return;
            }
            const xlo = Math.min.apply(null, sch.xs) - 0.6, xhi = Math.max.apply(null, sch.xs) + 0.4;
            this.chart.draw({
                xMin: xlo, xMax: xhi,
                yMin: Math.min(-0.6, Math.min.apply(null, sch.ys)) - 0.3,
                yMax: Math.max(1.2, Math.max.apply(null, sch.ys)) + 0.3,
                xLabel: 'log [prazosin] (M)', yLabel: 'log (DR − 1)', xFmt: v => v.toFixed(1),
                annotations: [{ y: 0, color: '#94a3b8' }, { x: -sch.pA2, color: '#dc2626', text: 'pA₂ ' + sch.pA2.toFixed(2) }],
                series: [
                    { name: 'Schild fit', color: '#dc2626', width: 1.8, dashed: true, points: [[xlo, sch.slope * xlo + sch.intercept], [xhi, sch.slope * xhi + sch.intercept]] },
                    { color: '#0d9488', type: 'scatter', r: 4.2, points: sch.xs.map((x, i) => [x, sch.ys[i]]) }
                ]
            });
        }

        _chartCurves() {
            const conds = [];
            this.records.forEach(r => { if (conds.indexOf(r.cond) < 0) conds.push(r.cond); });
            const palette = ['#0d9488', '#db2777', '#dc2626', '#7c3aed', '#f59e0b'];
            const series = conds.map((c, i) => {
                const rows = this.records.filter(r => r.cond === c);
                const emax = Math.max.apply(null, rows.map(r => r.height)) || 1;
                return { name: c, color: palette[i % palette.length], markers: true, width: 1.6, points: rows.map(r => [r.molar, r.height / emax * 100]) };
            });
            this.chart.draw({
                logX: true, xMin: 1e-9, xMax: 1e-3, yMin: 0, yMax: 105,
                xLabel: '[noradrenaline] (M, log scale)', yLabel: '% of own maximum',
                xFmt: v => Math.log10(v).toFixed(0),
                annotations: [{ y: 50, color: '#cbd5e1' }], series
            });
        }

        _analyse() {
            const pts = this._schildPoints();
            if (!pts.length) {
                this.infer('<p>Control curve recorded. Now run a curve at each prazosin concentration — two or more dose ratios are needed for the regression.</p>');
                return;
            }
            const sch = LAB.PHARM.schild(pts);
            let html = '<table style="width:100%;font-size:11.5px;border-collapse:collapse">';
            html += '<tr style="color:#64748b"><th style="text-align:left">[B]</th><th>DR</th><th>log(DR−1)</th></tr>';
            pts.forEach(p => {
                html += `<tr><td>${p.B.toExponential(1)}</td><td style="text-align:center">${p.dr.toFixed(2)}</td><td style="text-align:center">${p.dr > 1.05 ? Math.log10(p.dr - 1).toFixed(2) : '—'}</td></tr>`;
            });
            html += '</table>';
            if (sch) {
                const ok = Math.abs(sch.slope - 1) < 0.2;
                html += `<p style="margin-top:8px;padding:8px;background:#fef2f2;border-radius:6px">
                    Schild regression: slope <b>${sch.slope.toFixed(2)}</b> (r² ${sch.r2.toFixed(3)}), <b>pA₂ = ${sch.pA2.toFixed(2)}</b>.<br>
                    ${ok ? 'The slope is not significantly different from <b>1</b>, so the antagonism is simple and competitive at a single α₁ population — pA₂ may be read as pKв. The literature value for prazosin is about <b>8.8</b>.'
                         : 'The slope departs from 1, so the simple competitive model does not fully hold; pA₂ remains an empirical measure but is not a true pKв.'}
                </p>`;
                if (pts.length < 3) html += '<p style="margin-top:6px;color:#475569">Add the remaining prazosin concentrations for a better-determined line.</p>';
            }
            this.infer(html);
        }

        update(dt) {
            this.updateRig(dt);
            this.hud('r', [
                { k: 'Response', v: this.amp.toFixed(1) + ' mm' },
                { k: 'Ratios', v: String(this._schildPoints().length) },
                { k: 'Clock', v: LAB.fmtClock(this.simMin) }
            ]);
        }

        draw(ctx) { this.drawRig(ctx); }

        /* The anococcygeus is a slender, flat, pale strip — narrower than ileum. */
        drawTissue(ctx, o) {
            const { x, topY, hookY, len, w } = o;
            const wid = Math.max(7, w * 0.42);
            const g = ctx.createLinearGradient(x - wid, 0, x + wid, 0);
            g.addColorStop(0, '#c8907f'); g.addColorStop(0.45, '#e8b9a8'); g.addColorStop(1, '#b97f6d');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.moveTo(x - wid * 0.5, topY);
            ctx.bezierCurveTo(x - wid, topY + len * 0.3, x - wid * 0.8, topY + len * 0.7, x - wid * 0.45, hookY);
            ctx.lineTo(x + wid * 0.45, hookY);
            ctx.bezierCurveTo(x + wid * 0.8, topY + len * 0.7, x + wid, topY + len * 0.3, x + wid * 0.5, topY);
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(120,70,58,0.4)'; ctx.lineWidth = 0.8; ctx.stroke();
            // longitudinal fibre striations
            ctx.strokeStyle = 'rgba(150,90,76,0.3)'; ctx.lineWidth = 0.7;
            for (let i = -2; i <= 2; i++) {
                ctx.beginPath();
                ctx.moveTo(x + i * wid * 0.3, topY + 3);
                ctx.quadraticCurveTo(x + i * wid * 0.42, topY + len * 0.5, x + i * wid * 0.3, hookY - 3);
                ctx.stroke();
            }
        }
    }

    LAB.register(38, PrazosinPA2);
})();
