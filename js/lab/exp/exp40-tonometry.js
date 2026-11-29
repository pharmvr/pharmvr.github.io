/**
 * EXP 40 — Estimation of intraocular pressure: Schiotz and non-contact tonometry
 * PCI Syllabus 2026 — Systemic Pharmacology I, practical 4.
 *
 * The Schiotz tonometer is an indentation instrument: a plunger of known weight sinks
 * into the cornea of the supine eye and the scale reading is converted to mmHg through
 * the Friedenwald conversion table — a HIGH scale reading means a SOFT eye and a LOW
 * pressure. The non-contact (air-puff) tonometer instead flattens the cornea with a jet
 * of air and times the applanation, needing no anaesthetic and no contact.
 */
(function () {
    const { M, G } = LAB;

    const EYE = { cx: 452, cy: 266, r: 112 };
    const NORMAL = [10, 21];

    /* Friedenwald 5.5 g conversion, abbreviated to the readings students meet. */
    const SCHIOTZ = {
        0.0: 41.4, 0.5: 37.8, 1.0: 34.5, 1.5: 31.6, 2.0: 29.0, 2.5: 26.6, 3.0: 24.4,
        3.5: 22.4, 4.0: 20.6, 4.5: 18.9, 5.0: 17.3, 5.5: 15.9, 6.0: 14.6, 6.5: 13.4,
        7.0: 12.2, 7.5: 11.2, 8.0: 10.2, 8.5: 9.4, 9.0: 8.5, 9.5: 7.8, 10.0: 7.1
    };
    const scaleFor = mmHg => {
        let best = 0, bd = 1e9;
        Object.keys(SCHIOTZ).forEach(k => {
            const d = Math.abs(SCHIOTZ[k] - mmHg);
            if (d < bd) { bd = d; best = parseFloat(k); }
        });
        return best;
    };

    class Tonometry extends LAB.LabEngine {
        config() {
            return {
                room: { benchY: 452 },
                tray: { x: 40, y: 520 },
                steps: [
                    'Place the rabbit supine, instil a drop of <b>local anaesthetic</b> and separate the lids.',
                    'Record the <b>baseline IOP</b> with the Schiotz tonometer (5.5 g plunger) and confirm with the non-contact tonometer.',
                    'Select a drug and instil one drop into the <b>right eye</b>; the left eye is the control.',
                    'Record the IOP at <b>30</b>, <b>60</b> and <b>120 min</b>.',
                    'Convert each Schiotz scale reading to mmHg using the <b>Friedenwald table</b>.',
                    'Plot IOP against time and compare the drug with the untreated eye.'
                ],
                treatmentTitle: 'Ocular hypotensive agents',
                treatments: [
                    { id: 'saline', name: 'Normal saline (vehicle), 1 drop', short: 'Saline', cls: 'Vehicle control', color: '#64748b', drop: 0, peak: 60 },
                    { id: 'pilo', name: 'Pilocarpine 2%, 1 drop', short: 'Pilocarpine', cls: 'Muscarinic agonist — opens the trabecular outflow', color: '#0d9488', drop: 7.5, peak: 60 },
                    { id: 'timolol', name: 'Timolol maleate 0.5%, 1 drop', short: 'Timolol', cls: 'β-blocker — reduces aqueous formation', color: '#6366f1', drop: 6.2, peak: 90 },
                    { id: 'atropine', name: 'Atropine 1%, 1 drop', short: 'Atropine', cls: 'Muscarinic antagonist — may raise IOP', color: '#be123c', drop: -3.4, peak: 60 }
                ],
                table: ['Eye', 'Time', 'Schiotz scale', 'IOP (mmHg)', 'NCT (mmHg)'],
                tableTitle: 'Intraocular pressure',
                chart: true, chartTitle: 'IOP against time',
                chartEmpty: { xMin: 0, xMax: 120, yMin: 0, yMax: 32, xTicks: [0, 30, 60, 120], xLabel: 'Time after instillation (min)', yLabel: 'IOP (mmHg)', annotations: [{ y: 21, text: 'upper limit of normal', color: '#f59e0b' }] },
                viva: [
                    { q: 'A HIGH Schiotz scale reading indicates:', opts: ['A LOW intraocular pressure, because the plunger has sunk further into a softer eye', 'A HIGH intraocular pressure', 'Corneal oedema', 'An instrument fault'], ans: 0, exp: 'The relationship is inverse. The scale measures indentation, so a soft eye is indented more and reads higher. The Friedenwald table converts the reading to mmHg.' },
                    { q: 'Why is a local anaesthetic needed for Schiotz but not for the non-contact tonometer?', opts: ['The Schiotz footplate rests directly on the cornea, which is exquisitely sensitive; the air-puff instrument never touches the eye', 'The air puff is painless because it is cold', 'Anaesthetic lowers IOP', 'It is needed for both'], ans: 0, exp: 'Corneal contact would be intolerable and would provoke blepharospasm and Bell’s phenomenon, both of which distort the reading. Avoiding contact also avoids any risk of abrasion or cross-infection.' },
                    { q: 'How does pilocarpine lower intraocular pressure?', opts: ['Contraction of the ciliary muscle pulls on the scleral spur and opens the trabecular meshwork, improving aqueous outflow', 'It reduces aqueous production', 'It dilates the pupil', 'It anaesthetises the cornea'], ans: 0, exp: 'It is an outflow drug. Miosis accompanies it but the pressure-lowering comes from mechanical traction on the trabecular meshwork.' },
                    { q: 'Why may atropine raise intraocular pressure, and in whom is this dangerous?', opts: ['Mydriasis bunches the peripheral iris into the angle and obstructs outflow — dangerous in a narrow or occludable angle', 'It increases aqueous production tenfold', 'It causes corneal oedema', 'It has no effect on IOP'], ans: 0, exp: 'This is the basis of the contraindication of antimuscarinics in angle-closure glaucoma. In an open angle the rise is small.' },
                    { q: 'A major source of error with the Schiotz tonometer is:', opts: ['Variation in ocular rigidity between eyes, since the Friedenwald table assumes an average value', 'The colour of the iris', 'Room temperature', 'The weight of the patient'], ans: 0, exp: 'In a highly myopic or unusually rigid eye the assumed rigidity coefficient is wrong and the converted pressure is inaccurate. Applanation methods are far less sensitive to this.' }
                ],
                inferenceHint: 'Record the baseline, instil the drug, then read at 30, 60 and 120 min.'
            };
        }

        setup() {
            this.results = {};
            this.rabbitNo = 0;
            this.hotspots = [
                { x: EYE.cx - EYE.r, y: EYE.cy - EYE.r, w: EYE.r * 2, h: EYE.r * 2, label: 'Rabbit eye — right (test) eye' },
                { x: 676, y: 196, w: 180, h: 140, label: 'Non-contact tonometer readout' }
            ];
            this.resetAnimal();
        }

        resetAnimal() {
            this.gen = (this.gen || 0) + 1;
            this.busy = false;
            this.rabbitNo++;
            this.phase = 'base';
            this.given = null;
            this.baseline = null;
            this.iop = M.clamp(M.gauss(18.5, 1.3), 14, 23);
            this.readIdx = 0;
            this.minutes = null;
            this.plunger = 0;
            this.puff = 0;
            this.pupil = 0.5;
            this.setStep(0);
            this._refresh();
        }

        get times() { return [30, 60, 120]; }

        _refresh() {
            const busy = this.busy, ph = this.phase;
            if (ph === 'base') {
                this.status('Instil the local anaesthetic and record the <b>baseline IOP</b> with the Schiotz tonometer.');
                this.actions([{ label: '↓ Apply Schiotz tonometer', primary: true, disabled: busy, onClick: () => this.measure() }]);
            } else if (ph === 'treat') {
                this.status(`Baseline <b>${this.baseline.toFixed(1)} mmHg</b>. Select a drug and instil one drop into the right eye.`);
                this.actions([{ label: '💧 Instil one drop', primary: true, disabled: busy, onClick: () => this.instil() }]);
            } else if (ph === 'wait') {
                const t = this.times[this.readIdx];
                this.status(`<b>${this.given.short}</b> instilled. Next reading at <b>${t} min</b>.`);
                this.actions([{ label: `⏩ Wait until ${t} min`, primary: true, disabled: busy, onClick: () => this.wait() }]);
            } else if (ph === 'read') {
                const t = this.times[this.readIdx];
                this.status(`T = ${t} min. Apply the tonometer and record the reading.`);
                this.actions([{ label: `↓ Measure at ${t} min`, primary: true, disabled: busy, onClick: () => this.measure() }]);
            } else {
                this.status('All readings recorded. Take a <b>fresh rabbit</b> for the next drug.');
                this.actions([{ label: '↺ Next rabbit', primary: true, disabled: busy, onClick: () => this.resetAnimal() }]);
            }
        }

        onSelect() { if (this.phase === 'treat') this._refresh(); }

        instil() {
            const tr = this.tr;
            if (!tr) return this.toast('Select a drug first.', 'warn');
            this.given = tr;
            this.minutes = 0;
            this.readIdx = 0;
            this.floatText(EYE.cx, EYE.cy - EYE.r - 16, `${tr.short} 1 drop`, '#fde68a');
            this.toast(`${tr.name} instilled into the right eye.`, 'info');
            this.phase = 'wait';
            this.setStep(3);
            this._refresh();
        }

        wait() {
            const gen = this.gen, target = this.times[this.readIdx], from = this.minutes;
            this.timeLapse(target - from, 3.4, {
                label: 'Waiting',
                onTick: (s, p) => { if (this.gen === gen) this.minutes = from + (target - from) * p; },
                onDone: () => { if (this.gen !== gen) return; this.minutes = target; this.phase = 'read'; this._refresh(); }
            });
            this._refresh();
        }

        _iopNow() {
            if (!this.given) return this.baseline === null ? this.iop : this.baseline;
            const d = this.given, t = this.minutes;
            const f = t > 0 ? (t / d.peak) * Math.exp(1 - t / d.peak) : 0;
            return M.clamp(this.baseline - d.drop * f + M.gauss(0, 0.5), 5, 34);
        }

        measure() {
            if (this.busy) return;
            const gen = this.gen;
            this.busy = true;
            this.actions([]);
            this.status('Tonometer applied — reading the scale…');
            this.tw.add(0.5, e => { if (this.gen === gen) this.plunger = e; }, { ease: LAB.ease.out });
            setTimeout(() => {
                if (this.gen !== gen) return;
                this.puff = 1;
                this.tw.add(0.6, e => { if (this.gen === gen) this.puff = 1 - e; });
                this._record();
                this.tw.add(0.5, e => { if (this.gen === gen) this.plunger = 1 - e; }, { delay: 0.2 });
            }, 760);
        }

        _record() {
            const val = this._iopNow();
            const scale = scaleFor(val);
            const nct = M.clamp(val + M.gauss(0, 0.7), 4, 36);
            if (this.phase === 'base') {
                this.baseline = val;
                this.iop = val;
                this.addRow(['Right (test)', 'baseline', scale.toFixed(1), `<b>${val.toFixed(1)}</b>`, nct.toFixed(1)], '');
                this.toast(`Baseline IOP <b>${val.toFixed(1)} mmHg</b> (Schiotz scale ${scale.toFixed(1)})`, 'success');
                this.phase = 'treat';
                this.setStep(2);
            } else {
                const t = this.times[this.readIdx];
                this.iop = val;
                const g = this.given;
                const chg = val - this.baseline;
                this.addRow([`Right · ${g.short}`, `${t} min`, scale.toFixed(1), `<b>${val.toFixed(1)}</b>`, nct.toFixed(1)], chg < -3 ? 'up' : '');
                const R = (this.results[g.id] = this.results[g.id] || { base: this.baseline, pts: {} });
                R.pts[t] = val;
                this.toast(`${t} min: <b>${val.toFixed(1)} mmHg</b> (${chg > 0 ? '+' : ''}${chg.toFixed(1)} from baseline)`, chg < -3 ? 'success' : 'info');
                this.readIdx++;
                if (this.readIdx >= this.times.length) { this.phase = 'done'; this.setStep(5); this.markDone(g.id); }
                else { this.phase = 'wait'; this.setStep(4); }
                this._chart(); this._infer();
            }
            this.busy = false;
            this._refresh();
        }

        _chart() {
            const series = this.cfg.treatments.filter(t => this.results[t.id]).map(t => {
                const R = this.results[t.id];
                const pts = [[0, R.base]];
                this.times.forEach(tt => { if (R.pts[tt] !== undefined) pts.push([tt, R.pts[tt]]); });
                return { name: t.short, color: t.color, points: pts, markers: true };
            });
            this.chart.draw({
                xMin: 0, xMax: 120, yMin: 0, yMax: 32, xTicks: [0, 30, 60, 120],
                xLabel: 'Time after instillation (min)', yLabel: 'IOP (mmHg)',
                series, annotations: [{ y: 21, text: 'upper limit of normal', color: '#f59e0b' }]
            });
        }

        _infer() {
            const R = this.results;
            const rows = this.cfg.treatments.filter(t => R[t.id]).map(t => {
                const r = R[t.id];
                const vals = Object.keys(r.pts).map(k => r.pts[k]);
                const low = vals.length ? Math.min.apply(null, vals) : r.base;
                return `<div class="kv"><span>${t.short} — baseline → lowest</span><span>${r.base.toFixed(1)} → ${low.toFixed(1)} mmHg</span></div>`;
            }).join('');
            const n = [];
            if (R.pilo) n.push('Pilocarpine lowers IOP by contracting the ciliary muscle, which opens the trabecular meshwork and <b>improves outflow</b>; miosis accompanies but does not cause the fall.');
            if (R.timolol) n.push('Timolol lowers IOP by <b>reducing aqueous formation</b> at the ciliary epithelium, with no effect on pupil size.');
            if (R.atropine) n.push('Atropine tends to <b>raise</b> IOP: mydriasis crowds the peripheral iris into the angle and impedes outflow — the basis of its contraindication in angle-closure glaucoma.');
            n.push(`Normal rabbit IOP is about ${NORMAL[0]}–${NORMAL[1]} mmHg. Remember that a higher Schiotz scale reading means a <b>lower</b> pressure.`);
            this.infer(rows + `<p style="margin-top:8px">${n.join(' ')}</p>`);
        }

        update(dt) {
            // pupil responds to the muscarinic drugs
            let target = 0.5;
            if (this.given && this.minutes) {
                const f = (this.minutes / this.given.peak) * Math.exp(1 - this.minutes / this.given.peak);
                if (this.given.id === 'pilo') target = 0.5 - 0.32 * f;
                if (this.given.id === 'atropine') target = 0.5 + 0.38 * f;
            }
            this.pupil = M.approach(this.pupil, M.clamp(target, 0.12, 0.92), 2.2, dt);
            if (this.puff > 0.4 && Math.random() < dt * 30) {
                this.fx.emit({ x: EYE.cx + M.rand(-20, 20), y: EYE.cy - 40, vy: M.rand(10, 26), vx: M.rand(-14, 14), r: M.rand(3, 6), grow: 7, life: 0.5, color: 'rgba(226,245,255,0.35)', shape: 'soft' });
            }
            const scale = scaleFor(this.iop);
            this.hud('l', [{ k: 'Rabbit', v: '#' + this.rabbitNo }, { k: 'Drug', v: this.given ? this.given.short : 'none' }]);
            this.hud('r', [
                { k: 'IOP', v: this.iop.toFixed(1) + ' mmHg', tone: this.iop > 21 ? 'bad' : 'good' },
                { k: 'Schiotz scale', v: scale.toFixed(1) },
                { k: 'Since drop', v: this.minutes === null ? '—' : Math.round(this.minutes) + ' min' }
            ]);
        }

        draw(ctx) {
            this._eye(ctx);
            this._schiotz(ctx);
            this._nct(ctx);
        }

        _eye(ctx) {
            const { cx, cy, r } = EYE;
            G.shadow(ctx, cx, cy + r + 10, r * 0.9, 12, 0.35);
            // lids / periocular fur
            ctx.fillStyle = '#cbb9ac';
            ctx.beginPath(); ctx.ellipse(cx, cy, r + 30, r + 22, 0, 0, Math.PI * 2); ctx.fill();
            // sclera
            ctx.fillStyle = '#fdfdfd';
            ctx.beginPath(); ctx.ellipse(cx, cy, r, r * 0.86, 0, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = 'rgba(148,163,184,0.5)'; ctx.lineWidth = 1.2; ctx.stroke();
            // conjunctival vessels
            ctx.strokeStyle = 'rgba(220,100,100,0.3)'; ctx.lineWidth = 1.1;
            for (let i = 0; i < 6; i++) {
                const a = i / 6 * Math.PI * 2;
                ctx.beginPath();
                ctx.moveTo(cx + Math.cos(a) * r * 0.95, cy + Math.sin(a) * r * 0.8);
                ctx.quadraticCurveTo(cx + Math.cos(a) * r * 0.7, cy + Math.sin(a) * r * 0.5, cx + Math.cos(a + 0.3) * r * 0.5, cy + Math.sin(a + 0.3) * r * 0.42);
                ctx.stroke();
            }
            // iris
            const ir = r * 0.52;
            const g = ctx.createRadialGradient(cx - 8, cy - 8, 4, cx, cy, ir);
            g.addColorStop(0, '#9c7b57'); g.addColorStop(1, '#5b452f');
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.arc(cx, cy, ir, 0, Math.PI * 2); ctx.fill();
            // pupil (rabbit pupil is round)
            ctx.fillStyle = '#0b0d12';
            ctx.beginPath(); ctx.arc(cx, cy, ir * this.pupil, 0, Math.PI * 2); ctx.fill();
            // corneal highlight, flattened while the air puff applanates
            ctx.fillStyle = 'rgba(255,255,255,0.55)';
            ctx.beginPath();
            ctx.ellipse(cx - 24, cy - 26, 15, 9 * (1 - this.puff * 0.7), -0.5, 0, Math.PI * 2); ctx.fill();
            G.text(ctx, 'RIGHT EYE (test)', cx, cy + r + 34, { size: 9, color: '#475569', weight: 800, align: 'center' });
        }

        _schiotz(ctx) {
            const { cx, cy, r } = EYE;
            const drop = this.plunger * 26;
            const topY = cy - r - 96 + drop;
            // footplate
            G.metal(ctx, cx - 30, topY + 70, 60, 9, { r: 3, tone: 'chrome' });
            // barrel and weight
            G.metal(ctx, cx - 11, topY, 22, 72, { r: 5, tone: 'steel', vertical: true });
            G.metal(ctx, cx - 20, topY - 16, 40, 18, { r: 4, tone: 'brass' });
            G.text(ctx, '5.5 g', cx, topY - 4, { size: 8, color: '#422006', weight: 800, align: 'center' });
            // scale arm — the pointer swings with the reading
            const scale = scaleFor(this.iop);
            const ang = -0.9 + (scale / 10) * 1.8;
            ctx.save();
            ctx.translate(cx + 16, topY + 18);
            ctx.strokeStyle = 'rgba(100,116,139,0.6)'; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.arc(0, 0, 32, -1.0, 1.0); ctx.stroke();
            for (let i = 0; i <= 10; i++) {
                const a = -0.9 + i / 10 * 1.8;
                ctx.beginPath();
                ctx.moveTo(Math.cos(a) * 28, Math.sin(a) * 28);
                ctx.lineTo(Math.cos(a) * 33, Math.sin(a) * 33);
                ctx.stroke();
            }
            ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 2; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ang) * 30, Math.sin(ang) * 30); ctx.stroke();
            ctx.restore();
            G.text(ctx, 'SCHIOTZ', cx - 46, topY + 6, { size: 8, color: '#475569', weight: 800, align: 'right' });
        }

        _nct(ctx) {
            const x = 676, y = 196;
            G.metal(ctx, x, y, 184, 142, { r: 8, tone: 'dark' });
            G.text(ctx, 'NON-CONTACT TONOMETER', x + 92, y + 18, { size: 8, color: '#94a3b8', weight: 800, align: 'center' });
            G.lcd(ctx, x + 14, y + 28, 156, 52, this.iop.toFixed(1) + ' mmHg', { label: 'IOP', color: this.iop > 21 ? '#fb7185' : '#34f5c5' });
            G.lcd(ctx, x + 14, y + 88, 74, 40, scaleFor(this.iop).toFixed(1), { label: 'SCHIOTZ', color: '#fbbf24' });
            G.lcd(ctx, x + 96, y + 88, 74, 40, NORMAL[0] + '–' + NORMAL[1], { label: 'NORMAL', color: '#7dd3fc' });
            G.led(ctx, x + 168, y + 14, 5, '#22c55e', this.puff > 0.3);
        }
    }

    LAB.register(40, Tonometry);
})();
