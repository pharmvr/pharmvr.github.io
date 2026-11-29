/**
 * EXP 34 — Antidepressant activity: Tail suspension test (TST)
 * PCI Syllabus 2026 — Systemic Pharmacology II, practical 4.
 *
 * The mouse is suspended by the tail 50 cm above the bench. It struggles, then adopts
 * an immobile posture. Total immobility over 6 min is the measure; antidepressants
 * reduce it. The animal is drawn here directly rather than with LAB.Rodent, because
 * the posture is inverted and the limb movement pattern is specific to this test.
 */
(function () {
    const { M, G } = LAB;

    const HOOK = { x: 480, y: 120 };      // suspension bar
    const TAIL_LEN = 92;                   // px of tail from hook to rump
    const DUR = 6;                         // min of observation
    const SCORE_FROM = 0;                  // whole 6 min scored

    class TailSuspension extends LAB.LabEngine {
        config() {
            return {
                room: { benchY: 452 },
                tray: { x: 40, y: 520 },
                steps: [
                    'Select a treatment group and give the dose.',
                    'Wait <b>30 min</b> (60 min for the oral group) for the drug to act.',
                    'Suspend the mouse by the tail, <b>50 cm</b> above the bench, adhesive tape 1 cm from the tail tip.',
                    'Observe for <b>6 min</b> and time the periods of <b>immobility</b>.',
                    'Immobility is scored when the mouse hangs passively and completely motionless.',
                    'Compare total immobility time between groups — antidepressants <b>reduce</b> it.'
                ],
                treatmentTitle: 'Treatment groups',
                treatments: [
                    { id: 'saline', name: 'Normal saline 10 mL/kg i.p.', short: 'Saline', cls: 'Vehicle control', color: '#64748b', drop: 0 },
                    { id: 'imipramine', name: 'Imipramine 15 mg/kg i.p.', short: 'Imipramine', cls: 'Tricyclic — NA + 5-HT reuptake inhibitor', color: '#0d9488', drop: 0.52 },
                    { id: 'fluoxetine', name: 'Fluoxetine 20 mg/kg i.p.', short: 'Fluoxetine', cls: 'SSRI', color: '#6366f1', drop: 0.44 },
                    { id: 'diazepam', name: 'Diazepam 2 mg/kg i.p.', short: 'Diazepam', cls: 'Benzodiazepine — anxiolytic, not antidepressant', color: '#d97706', drop: -0.18 }
                ],
                table: ['Group', 'Mouse', 'Immobility (s)', 'Change vs control'],
                tableTitle: 'Immobility in 6 min',
                chart: true, chartTitle: 'Mean immobility time',
                chartEmpty: { xMin: 0, xMax: 5, yMin: 0, yMax: 260, xLabel: 'Group', yLabel: 'Immobility (s)' },
                viva: [
                    { q: 'What does immobility in the tail suspension test represent?', opts: ['Sedation', 'Behavioural despair — cessation of escape attempts in an inescapable situation', 'Muscle paralysis', 'Normal sleep'], ans: 1, exp: 'The mouse initially struggles to escape and then becomes immobile. This is interpreted as behavioural despair, and antidepressants shorten it by maintaining escape-directed behaviour.' },
                    { q: 'Why is diazepam a poor performer in this test despite improving mood clinically in anxiety?', opts: ['It is not absorbed', 'It is sedative and reduces motor activity, which if anything increases immobility; the test is specific for antidepressants', 'It blocks monoamine receptors', 'It causes convulsions'], ans: 1, exp: 'The TST detects drugs that reduce immobility. Sedatives reduce movement and so tend to increase immobility, which is why benzodiazepines are inactive or worsen the score.' },
                    { q: 'A drug that is a psychostimulant would give a:', opts: ['False positive, by increasing general locomotor activity', 'True positive', 'No change', 'False negative'], ans: 0, exp: 'Any drug that raises general motor activity shortens immobility without antidepressant action. This is the principal limitation of the test, and a separate locomotor activity measurement (actophotometer) is run to exclude it.' },
                    { q: 'How does the tail suspension test differ from the forced swim test?', opts: ['It uses no water, so there is no hypothermia or risk of drowning, and it is better suited to mice', 'It measures grip strength', 'It requires anaesthesia', 'It lasts 24 hours'], ans: 0, exp: 'Both measure escape-directed behaviour followed by immobility. The TST avoids water, so body temperature and swimming ability do not confound the result.' },
                    { q: 'Climbing of the tail by the mouse during the test should be:', opts: ['Ignored', 'Recorded, and the animal excluded or a tail cylinder fitted, since it invalidates the measurement', 'Counted as immobility', 'Counted as a writhe'], ans: 1, exp: 'Some strains climb their own tail, which stops the test measuring anything. A small plastic cylinder slipped over the tail prevents it; animals that still climb are excluded.' }
                ],
                inferenceHint: 'Treat, wait, suspend the mouse and time the immobility over 6 min.'
            };
        }

        setup() {
            this.results = {};
            this.mouseNo = 0;
            this.hotspots = [
                { x: HOOK.x - 110, y: HOOK.y - 18, w: 220, h: 20, label: 'Suspension bar — 50 cm above the bench' },
                { x: 700, y: 210, w: 160, h: 96, label: 'Stopwatch — cumulative immobility' }
            ];
            this.resetAnimal();
        }

        resetAnimal() {
            this.mouseNo++;
            this.phase = 'treat';
            this.given = null;
            this.drugMin = null;
            this.elapsed = 0;
            this.immobile = 0;
            this.struggle = 0;       // 0..1, current struggling intensity
            this.swing = 0;
            this.bouts = [];
            this.suspended = false;
            this.setStep(0);
            this._refresh();
        }

        _refresh() {
            const busy = this.busy, ph = this.phase;
            if (ph === 'treat') {
                this.status('Select a treatment group and give the dose.');
                this.actions([{ label: '💉 Load & inject', primary: true, disabled: busy, onClick: () => this.autoInject() }]);
            } else if (ph === 'wait') {
                this.status(`<b>${this.given.short}</b> given. Allow <b>30 min</b> before suspending the mouse.`);
                this.actions([{ label: '⏩ Wait 30 min', primary: true, disabled: busy, onClick: () => this.wait() }]);
            } else if (ph === 'hang') {
                this.status('Tape the tail 1 cm from the tip and <b>suspend the mouse</b> from the bar.');
                this.actions([{ label: '⬆ Suspend the mouse', primary: true, disabled: busy, onClick: () => this.suspend() }]);
            } else if (ph === 'observe') {
                this.status('Observing for <b>6 min</b> — the timer accumulates only while the mouse is completely motionless.');
                this.actions([{ label: '▶ Observe 6 min', primary: true, disabled: busy, onClick: () => this.observe() }]);
            } else {
                this.status('Observation complete. Take a <b>fresh mouse</b> for the next group.');
                this.actions([{ label: '↺ Next mouse', primary: true, disabled: busy, onClick: () => this.resetAnimal() }]);
            }
        }

        getInjectZone() {
            if (this.phase !== 'treat') return null;
            return { x: 300, y: 372, r: 28, label: 'Lower left quadrant (i.p.)', angle: Math.PI / 2 - 0.5 };
        }
        onSelect() { if (this.phase === 'treat') this._refresh(); }

        onInjected(tr) {
            this.given = tr;
            this.drugMin = 0;
            this.floatText(300, 330, `${tr.short} i.p.`, '#fde68a');
            this.phase = 'wait';
            this.setStep(1);
            setTimeout(() => this._refresh(), 900);
        }

        wait() {
            this.timeLapse(30, 3.2, {
                label: 'Drug acting',
                onTick: (s, p) => { this.drugMin = 30 * p; },
                onDone: () => { this.drugMin = 30; this.phase = 'hang'; this.setStep(2); this._refresh(); }
            });
            this._refresh();
        }

        suspend() {
            this.suspended = true;
            this.struggle = 1;
            this.swing = 0.6;
            this.toast('Mouse suspended — vigorous escape attempts at first.', 'info');
            this.phase = 'observe';
            this.setStep(3);
            this._refresh();
        }

        observe() {
            this.elapsed = 0;
            this.immobile = 0;
            this.timeLapse(DUR, 14, {
                label: 'Observing',
                onTick: (s, p) => { this.elapsed = DUR * 60 * p; },
                onDone: () => this._finish()
            });
            this._refresh();
        }

        /* Expected immobility fraction at a given minute: struggling dominates early,
           immobility builds through the session; antidepressants blunt the build-up. */
        _immobileTarget() {
            const t = this.elapsed / 60;                    // min
            const d = this.given ? this.given.drop : 0;
            const rise = 1 / (1 + Math.exp(-(t - 2.1) * 1.5));  // sigmoid onset ~2 min
            return M.clamp(rise * (1 - d) * 0.92, 0, 0.97);
        }

        _finish() {
            const g = this.given;
            const secs = Math.round(this.immobile);
            const ctrl = this.results.saline ? M.mean(this.results.saline) : null;
            const chg = (ctrl && g.id !== 'saline') ? (secs - ctrl) / ctrl * 100 : null;
            this.addRow(
                [`<b>${g.short}</b>`, 'M' + this.mouseNo, `<b>${secs}</b>`, chg === null ? '—' : `${chg > 0 ? '+' : ''}${chg.toFixed(0)}%`],
                chg !== null && chg < -20 ? 'up' : ''
            );
            (this.results[g.id] = this.results[g.id] || []).push(secs);
            this.toast(`Total immobility <b>${secs} s</b> of 360 s${chg === null ? '' : ` (${chg > 0 ? '+' : ''}${chg.toFixed(0)}% vs control)`}`,
                chg !== null && chg < -20 ? 'success' : 'info');
            this.suspended = false;
            this.phase = 'done';
            this.setStep(5);
            this.markDone(g.id);
            this._chart(); this._infer();
            this._refresh();
        }

        _chart() {
            const ts = this.cfg.treatments.filter(t => this.results[t.id]);
            this.chart.draw({
                xMin: 0, xMax: Math.max(5, ts.length + 1), yMin: 0, yMax: 260,
                xLabel: 'Group', yLabel: 'Immobility (s)', barCount: ts.length,
                series: ts.map((t, i) => ({
                    name: t.short, color: t.color, type: 'bar',
                    points: [[i + 1, M.mean(this.results[t.id])]], labels: true
                }))
            });
        }

        _infer() {
            const R = this.results;
            const rows = this.cfg.treatments.filter(t => R[t.id]).map(t =>
                `<div class="kv"><span>${t.short} — mean immobility</span><span>${M.mean(R[t.id]).toFixed(0)} s (n=${R[t.id].length})</span></div>`
            ).join('');
            const n = [];
            if (R.saline && (R.imipramine || R.fluoxetine)) n.push('Imipramine and fluoxetine <b>shorten</b> immobility, the signature of antidepressant activity in this model — escape-directed behaviour is sustained rather than abandoned.');
            if (R.diazepam) n.push('Diazepam does not reduce immobility and may increase it: the test is specific for antidepressants and sedation works against the endpoint.');
            if (!R.saline) n.push('Run the <b>saline control</b> — immobility times are only interpretable against it.');
            n.push('A locomotor activity measurement should accompany the test, so that a stimulant is not mistaken for an antidepressant.');
            this.infer(rows + `<p style="margin-top:8px">${n.join(' ')}</p>`);
        }

        update(dt) {
            if (this.suspended) {
                const target = this._immobileTarget();
                // stochastic switching between struggling and hanging still
                if (this.busy) {
                    const wantStill = Math.random() < target;
                    this.struggle = M.approach(this.struggle, wantStill ? 0 : 1, wantStill ? 2.2 : 4.5, dt);
                    // real seconds -> simulated seconds: 6 min compressed into 14 s
                    const simDt = dt * (DUR * 60 / 14);
                    if (this.struggle < 0.12) this.immobile += simDt;
                } else {
                    this.struggle = M.approach(this.struggle, 1, 3, dt);
                }
                this.swing = M.approach(this.swing, this.struggle * 0.9, 4, dt);
                if (this.struggle > 0.5 && Math.random() < dt * 4) {
                    this.fx.emit({ x: HOOK.x + M.rand(-10, 10), y: HOOK.y + TAIL_LEN + 40, vy: M.rand(-10, 6), vx: M.rand(-18, 18), r: M.rand(2, 4), life: 0.5, color: 'rgba(148,163,184,0.25)', shape: 'soft' });
                }
            }
            const pct = this.elapsed > 0 ? this.immobile / this.elapsed * 100 : 0;
            this.hud('l', [{ k: 'Mouse', v: '#' + this.mouseNo }, { k: 'Group', v: this.given ? this.given.short : 'untreated' }]);
            this.hud('r', [
                { k: 'Immobility', v: Math.round(this.immobile) + ' s', tone: pct > 55 ? 'bad' : 'good' },
                { k: 'Elapsed', v: Math.round(this.elapsed) + ' / 360 s' },
                { k: 'State', v: this.suspended ? (this.struggle > 0.3 ? 'struggling' : 'immobile') : '—', tone: this.suspended && this.struggle <= 0.3 ? 'warn' : '' }
            ]);
        }

        draw(ctx) {
            this._frame(ctx);
            if (this.suspended) this._mouse(ctx);
            this._watch(ctx);
        }

        _frame(ctx) {
            // stand: upright post and cross bar
            G.metal(ctx, 250, HOOK.y - 10, 2, 0, { r: 0, tone: 'steel' });
            G.metal(ctx, 268, HOOK.y - 6, 14, 330, { r: 4, tone: 'steel', vertical: true });
            G.metal(ctx, 252, 448, 46, 14, { r: 4, tone: 'dark' });
            G.metal(ctx, HOOK.x - 112, HOOK.y - 10, 232, 12, { r: 4, tone: 'steel' });
            // hook
            ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.arc(HOOK.x, HOOK.y + 6, 6, Math.PI * 0.1, Math.PI * 1.5); ctx.stroke();
            // height scale
            ctx.strokeStyle = 'rgba(148,163,184,0.5)'; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(214, HOOK.y); ctx.lineTo(214, 452); ctx.stroke();
            for (let i = 0; i <= 5; i++) {
                const y = HOOK.y + (452 - HOOK.y) * i / 5;
                ctx.beginPath(); ctx.moveTo(208, y); ctx.lineTo(220, y); ctx.stroke();
                G.text(ctx, (50 - i * 10) + '', 202, y + 3, { size: 8, color: '#94a3b8', weight: 700, align: 'right' });
            }
            G.text(ctx, 'cm', 202, HOOK.y - 10, { size: 8, color: '#94a3b8', weight: 700, align: 'right' });
            // bench line
            G.shadow(ctx, HOOK.x, 462, 150, 10, 0.4);
            G.metal(ctx, 150, 452, 680, 12, { r: 3, tone: 'steel' });
        }

        _mouse(ctx) {
            const sw = Math.sin(performance.now() / 260) * this.swing * 9;
            const bx = HOOK.x + sw, by = HOOK.y + TAIL_LEN;
            // tape at the tail tip
            ctx.fillStyle = '#e2e8f0';
            G.rr(ctx, HOOK.x - 5, HOOK.y + 8, 10, 9, 2); ctx.fill();
            // tail
            ctx.strokeStyle = '#eeaab8'; ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(HOOK.x, HOOK.y + 14);
            ctx.quadraticCurveTo(HOOK.x + sw * 0.5, HOOK.y + TAIL_LEN * 0.55, bx, by);
            ctx.lineWidth = 3.4; ctx.stroke();
            ctx.save();
            ctx.translate(bx, by);
            ctx.rotate(sw * 0.012);
            const st = this.struggle;
            // body hanging head-down
            const bg = ctx.createLinearGradient(0, 0, 0, 74);
            bg.addColorStop(0, '#fbfbfc'); bg.addColorStop(1, '#dfe3e8');
            ctx.fillStyle = bg;
            ctx.beginPath(); ctx.ellipse(0, 34, 21, 36, 0, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = 'rgba(100,116,139,0.35)'; ctx.lineWidth = 0.8; ctx.stroke();
            // head (lowest point)
            ctx.fillStyle = '#f7f8fa';
            ctx.beginPath(); ctx.ellipse(0, 74, 14, 15, 0, 0, Math.PI * 2); ctx.fill();
            ctx.stroke();
            // ears
            ctx.fillStyle = '#f3c3cd';
            [-11, 11].forEach(dx => { ctx.beginPath(); ctx.ellipse(dx, 66, 6, 7, 0, 0, Math.PI * 2); ctx.fill(); });
            // eyes
            ctx.fillStyle = '#1f2937';
            [-6, 6].forEach(dx => { ctx.beginPath(); ctx.arc(dx, 78, 2.1, 0, Math.PI * 2); ctx.fill(); });
            // snout
            ctx.fillStyle = '#f9a8b4';
            ctx.beginPath(); ctx.arc(0, 88, 2.6, 0, Math.PI * 2); ctx.fill();
            // fore limbs reaching upward when struggling
            ctx.strokeStyle = '#e8ebef'; ctx.lineWidth = 5; ctx.lineCap = 'round';
            const fl = Math.sin(performance.now() / 95) * st * 13;
            [-1, 1].forEach(s => {
                ctx.beginPath();
                ctx.moveTo(s * 15, 54);
                ctx.lineTo(s * (23 + st * 7), 54 - st * 20 + fl * s * 0.4);
                ctx.stroke();
            });
            // hind limbs near the tail
            const hl = Math.sin(performance.now() / 110 + 1) * st * 10;
            [-1, 1].forEach(s => {
                ctx.beginPath();
                ctx.moveTo(s * 13, 8);
                ctx.lineTo(s * (21 + st * 5), -6 + hl * s * 0.4);
                ctx.stroke();
            });
            ctx.restore();
            if (st < 0.12 && this.busy) {
                G.text(ctx, 'immobile', bx, by + 108, { size: 10, color: '#fb7185', weight: 800, align: 'center' });
            }
        }

        _watch(ctx) {
            const x = 696, y = 206;
            G.metal(ctx, x, y, 164, 104, { r: 7, tone: 'dark' });
            G.lcd(ctx, x + 12, y + 14, 140, 42, Math.round(this.immobile) + ' s', { label: 'IMMOBILITY', color: '#fb7185' });
            G.lcd(ctx, x + 12, y + 62, 140, 30, Math.round(this.elapsed) + ' / 360 s', { label: '', color: '#7dd3fc' });
            G.led(ctx, x + 150, y + 8, 5, '#22c55e', this.suspended && this.struggle <= 0.12);
        }
    }

    LAB.register(34, TailSuspension);
})();
