/**
 * EXP 36 — Antipsychotic activity: Cook's pole climbing apparatus
 * PCI Syllabus 2026 — Systemic Pharmacology II, practical 7.
 *
 * A conditioned avoidance response is established: a buzzer (conditioned stimulus)
 * precedes a foot shock (unconditioned stimulus), and the rat learns to climb the
 * pole on the buzzer alone. Antipsychotics selectively abolish the CAR while leaving
 * the escape response to the shock intact — the classical screen for neuroleptics.
 */
(function () {
    const { M, G } = LAB;

    const BOX = { x: 330, y: 170, w: 300, h: 250 };
    const FLOOR = BOX.y + BOX.h - 18;
    const POLE = { x: BOX.x + BOX.w / 2, top: BOX.y + 16 };
    const TRIALS = 10;

    class PoleClimbing extends LAB.LabEngine {
        config() {
            return {
                room: { benchY: 452 },
                tray: { x: 40, y: 520 },
                steps: [
                    'Train the rat until it climbs the pole reliably on the buzzer alone (<b>CAR established</b>, &ge; 90% of trials).',
                    'Select a treatment group and give the dose.',
                    'Wait <b>60 min</b> for the drug to take effect.',
                    'Run <b>10 trials</b>: buzzer for 10 s, then buzzer + shock.',
                    'Score each trial as <b>CAR</b> (climb on buzzer), <b>UCR</b> (climb only on shock) or <b>failure</b>.',
                    'A selective loss of CAR with the UCR preserved indicates <b>antipsychotic</b> activity.'
                ],
                treatmentTitle: 'Treatment groups',
                treatments: [
                    { id: 'saline', name: 'Normal saline 10 mL/kg i.p.', short: 'Saline', cls: 'Vehicle control', color: '#64748b', car: 0.95, ucr: 1.0 },
                    { id: 'halo', name: 'Haloperidol 1 mg/kg i.p.', short: 'Haloperidol', cls: 'Typical antipsychotic — D₂ antagonist', color: '#be123c', car: 0.15, ucr: 0.95 },
                    { id: 'chlor', name: 'Chlorpromazine 5 mg/kg i.p.', short: 'Chlorpromazine', cls: 'Typical antipsychotic — D₂ + α₁ + H₁', color: '#6366f1', car: 0.25, ucr: 0.9 },
                    { id: 'diaz', name: 'Diazepam 2 mg/kg i.p.', short: 'Diazepam', cls: 'Benzodiazepine — not antipsychotic', color: '#d97706', car: 0.72, ucr: 0.72 }
                ],
                table: ['Group', 'Trials', 'CAR', 'UCR', '% CAR blocked'],
                tableTitle: 'Conditioned avoidance responses',
                chart: true, chartTitle: 'CAR and escape response',
                chartEmpty: { xMin: 0, xMax: 5, yMin: 0, yMax: 105, xLabel: 'Group', yLabel: '% of trials' },
                viva: [
                    { q: 'What distinguishes the conditioned avoidance response from the escape response?', opts: ['The CAR is the climb on the buzzer alone, before any shock; the escape response is the climb after the shock is applied', 'They are the same', 'The CAR needs no training', 'The escape response is learned'], ans: 0, exp: 'The CAR is learned and anticipatory. The escape (unconditioned) response is a reflex reaction to the shock itself and requires no learning.' },
                    { q: 'Why is selective abolition of the CAR, with the escape response preserved, the key finding?', opts: ['It shows the drug is simply sedative', 'It shows the drug blocks the learned, motivationally driven response without impairing motor ability or sensation', 'It shows the drug is an analgesic', 'It shows the drug is toxic'], ans: 1, exp: 'If both responses disappeared, the animal would merely be sedated or paralysed. Loss of the CAR alone indicates a specific action on the mesolimbic dopaminergic pathway, which is what antipsychotics do.' },
                    { q: 'The neurochemical basis of the antipsychotic effect in this test is:', opts: ['Blockade of dopamine D₂ receptors in the mesolimbic pathway', 'Blockade of GABA receptors', 'Inhibition of acetylcholinesterase', 'Activation of μ-opioid receptors'], ans: 0, exp: 'CAR suppression correlates closely with D₂ receptor occupancy, and the potency ranking of neuroleptics in this test matches their clinical antipsychotic potency.' },
                    { q: 'Why does diazepam give an equivocal result?', opts: ['It reduces both the CAR and the escape response through sedation and muscle relaxation, so the effect is not selective', 'It has no effect at all', 'It abolishes only the escape response', 'It increases the CAR'], ans: 0, exp: 'Benzodiazepines reduce performance non-selectively. The absence of selectivity is precisely what separates them from true antipsychotics in this screen.' },
                    { q: 'Catalepsy produced by haloperidol in this model predicts which clinical effect?', opts: ['Extrapyramidal side effects', 'Hepatotoxicity', 'Antidepressant action', 'Analgesia'], ans: 0, exp: 'Catalepsy results from D₂ blockade in the nigrostriatal pathway and predicts parkinsonism and other extrapyramidal reactions in patients.' }
                ],
                inferenceHint: 'Dose, wait 60 min, then run 10 buzzer-shock trials and score CAR against escape.'
            };
        }

        setup() {
            this.results = {};
            this.ratNo = 0;
            this.hotspots = [
                { x: BOX.x, y: BOX.y, w: BOX.w, h: BOX.h, label: "Cook's pole climbing chamber" },
                { x: POLE.x - 8, y: POLE.top, w: 16, h: FLOOR - POLE.top, label: 'Climbing pole — the safe zone' },
                { x: BOX.x + 6, y: FLOOR, w: BOX.w - 12, h: 16, label: 'Grid floor — scrambled shock' }
            ];
            this.resetAnimal();
        }

        resetAnimal() {
            this.gen = (this.gen || 0) + 1;
            this.busy = false;
            this.ratNo++;
            this.phase = 'treat';
            this.given = null;
            this.trial = 0;
            this.car = 0;
            this.ucr = 0;
            this.fail = 0;
            this.climb = 0;          // 0 floor .. 1 top of pole
            this.buzz = 0;
            this.shock = 0;
            this.ratX = BOX.x + 70;
            this.setStep(0);
            this._refresh();
        }

        _refresh() {
            const busy = this.busy, ph = this.phase;
            if (ph === 'treat') {
                this.status('The rat is <b>pre-trained</b> and climbs reliably on the buzzer. Select a group and give the dose.');
                this.actions([{ label: '💉 Load & inject', primary: true, disabled: busy, onClick: () => this.autoInject() }]);
            } else if (ph === 'wait') {
                this.status(`<b>${this.given.short}</b> given. Allow <b>60 min</b> before testing.`);
                this.actions([{ label: '⏩ Wait 60 min', primary: true, disabled: busy, onClick: () => this.wait() }]);
            } else if (ph === 'test') {
                this.status(`Trial <b>${this.trial + 1} of ${TRIALS}</b> — sound the buzzer for 10 s, then apply the shock if the rat has not climbed.`);
                this.actions([{ label: `▶ Run trial ${this.trial + 1}`, primary: true, disabled: busy, onClick: () => this.runTrial() },
                              { label: '⏩ Run all remaining', disabled: busy, onClick: () => this.runAll() }]);
            } else {
                this.status('All 10 trials complete. Take a <b>fresh rat</b> for the next group.');
                this.actions([{ label: '↺ Next rat', primary: true, disabled: busy, onClick: () => this.resetAnimal() }]);
            }
        }

        getInjectZone() {
            if (this.phase !== 'treat') return null;
            return { x: 240, y: 400, r: 28, label: 'Lower left quadrant (i.p.)', angle: Math.PI / 2 - 0.5 };
        }
        onSelect() { if (this.phase === 'treat') this._refresh(); }

        onInjected(tr) {
            this.given = tr;
            this.floatText(240, 362, `${tr.short} i.p.`, '#fde68a');
            this.phase = 'wait';
            this.setStep(2);
            setTimeout(() => this._refresh(), 900);
        }

        wait() {
            this.timeLapse(60, 3.4, { label: 'Drug acting', onDone: () => { this.phase = 'test'; this.setStep(3); this._refresh(); } });
            this._refresh();
        }

        runTrial(silent) {
            const gen = this.gen, g = this.given;
            const isCar = Math.random() < g.car;
            const isUcr = !isCar && Math.random() < g.ucr;
            this.busy = true;
            this.buzz = 1;
            this.actions([]);
            const climbUp = () => this.tw.add(0.45, e => { if (this.gen === gen) this.climb = e; }, { ease: LAB.ease.out });
            const settle = () => {
                if (this.gen !== gen) return;
                this.trial++;
                if (isCar) { this.car++; this.toast(`Trial ${this.trial}: <b>CAR</b> — climbed on the buzzer`, 'success'); }
                else if (isUcr) { this.ucr++; this.toast(`Trial ${this.trial}: escape only — climbed after the shock`, 'warn'); }
                else { this.fail++; this.toast(`Trial ${this.trial}: <b>no response</b>`, 'warn'); }
                this.buzz = 0; this.shock = 0;
                this.tw.add(0.5, e => { if (this.gen === gen) this.climb = 1 - e; }, { delay: 0.35 });
                setTimeout(() => {
                    if (this.gen !== gen) return;
                    this.busy = false;
                    if (this.trial >= TRIALS) this._finish();
                    else { this._refresh(); if (silent) this.runTrial(true); }
                }, silent ? 240 : 520);
            };
            if (isCar) {
                setTimeout(() => { if (this.gen === gen) { climbUp(); settle(); } }, 420);
            } else {
                setTimeout(() => {
                    if (this.gen !== gen) return;
                    this.shock = 1;
                    if (isUcr) { climbUp(); }
                    setTimeout(settle, 420);
                }, 640);
            }
        }

        runAll() { this.runTrial(true); }

        _finish() {
            const g = this.given;
            const carPct = this.car / TRIALS * 100, ucrPct = (this.car + this.ucr) / TRIALS * 100;
            const blocked = 100 - carPct;
            this.addRow([`<b>${g.short}</b> · R${this.ratNo}`, String(TRIALS), `<b>${this.car}</b> (${carPct.toFixed(0)}%)`, `${this.ucr}`, `${blocked.toFixed(0)}%`], blocked > 60 ? 'up' : '');
            this.results[g.id] = { car: carPct, escape: ucrPct };
            this.toast(`<b>${g.short}</b>: CAR ${carPct.toFixed(0)}%, escape intact in ${ucrPct.toFixed(0)}% of trials`, blocked > 60 ? 'success' : 'info');
            this.phase = 'done';
            this.setStep(5);
            this.markDone(g.id);
            this._chart(); this._infer();
            this._refresh();
        }

        _chart() {
            const ts = this.cfg.treatments.filter(t => this.results[t.id]);
            this.chart.draw({
                xMin: 0, xMax: Math.max(5, ts.length + 1), yMin: 0, yMax: 105,
                xLabel: 'Group', yLabel: '% of trials', barCount: ts.length * 2,
                series: ts.map((t, i) => ({ name: t.short + ' CAR', color: t.color, type: 'bar', points: [[i + 1, this.results[t.id].car]], labels: true }))
                    .concat(ts.map((t, i) => ({ name: t.short + ' escape', color: 'rgba(148,163,184,0.75)', type: 'bar', points: [[i + 1, this.results[t.id].escape]], offset: 0.3 })))
            });
        }

        _infer() {
            const R = this.results;
            const rows = this.cfg.treatments.filter(t => R[t.id]).map(t =>
                `<div class="kv"><span>${t.short} — CAR / escape</span><span>${R[t.id].car.toFixed(0)}% / ${R[t.id].escape.toFixed(0)}%</span></div>`
            ).join('');
            const n = [];
            if (R.halo || R.chlor) n.push('Haloperidol and chlorpromazine abolish the <b>conditioned</b> avoidance response while the <b>escape</b> response to the shock survives — the selective pattern that defines antipsychotic activity, and a correlate of mesolimbic D₂ blockade.');
            if (R.diaz) n.push('Diazepam depresses both responses together. The absence of selectivity marks it as a sedative rather than an antipsychotic.');
            if (!R.saline) n.push('Run the <b>saline control</b> to confirm the CAR was intact before treatment.');
            this.infer(rows + `<p style="margin-top:8px">${n.join(' ')}</p>`);
        }

        update(dt) {
            this.buzzPhase = (this.buzzPhase || 0) + dt * 14;
            if (this.shock > 0 && Math.random() < dt * 24) {
                this.fx.emit({ x: M.rand(BOX.x + 20, BOX.x + BOX.w - 20), y: FLOOR + 4, vy: M.rand(-28, -10), vx: M.rand(-10, 10), r: M.rand(2, 4), life: 0.4, color: 'rgba(250,204,21,0.6)', shape: 'soft' });
            }
            this.hud('l', [{ k: 'Rat', v: '#' + this.ratNo }, { k: 'Group', v: this.given ? this.given.short : 'untreated' }]);
            this.hud('r', [
                { k: 'Trial', v: this.trial + ' / ' + TRIALS },
                { k: 'CAR', v: String(this.car), tone: 'good' },
                { k: 'Escape only', v: String(this.ucr), tone: 'warn' }
            ]);
        }

        draw(ctx) {
            this._chamber(ctx);
            this._rat(ctx);
            this._panel(ctx);
        }

        _chamber(ctx) {
            const { x, y, w, h } = BOX;
            G.shadow(ctx, x + w / 2, y + h + 12, w * 0.5, 12, 0.42);
            // walls
            G.glass(ctx, x, y, w, h, { r: 7, tint: 'rgba(205,230,245,0.06)', edge: 'rgba(225,240,255,0.6)' });
            // grid floor
            G.metal(ctx, x + 5, FLOOR, w - 10, 16, { r: 3, tone: 'dark' });
            const live = this.shock > 0;
            for (let i = 0; i < 22; i++) {
                ctx.fillStyle = live ? (i % 2 ? '#fde68a' : '#facc15') : '#64748b';
                G.rr(ctx, x + 12 + i * ((w - 28) / 22), FLOOR + 2, 3, 12, 1.5); ctx.fill();
            }
            // pole
            const pg = ctx.createLinearGradient(POLE.x - 7, 0, POLE.x + 7, 0);
            pg.addColorStop(0, '#94a3b8'); pg.addColorStop(0.4, '#e2e8f0'); pg.addColorStop(1, '#64748b');
            ctx.fillStyle = pg;
            G.rr(ctx, POLE.x - 6, POLE.top, 12, FLOOR - POLE.top + 4, 4); ctx.fill();
            G.metal(ctx, POLE.x - 16, POLE.top - 8, 32, 10, { r: 3, tone: 'steel' });
            // buzzer
            const on = this.buzz > 0 && Math.sin(this.buzzPhase || 0) > 0;
            G.metal(ctx, x + w - 54, y + 12, 38, 26, { r: 5, tone: 'dark' });
            G.led(ctx, x + w - 35, y + 25, 6, '#38bdf8', on);
            G.text(ctx, 'BUZZER', x + w - 35, y + 48, { size: 7, color: on ? '#7dd3fc' : '#64748b', weight: 800, align: 'center' });
            if (on) {
                ctx.strokeStyle = 'rgba(56,189,248,0.4)'; ctx.lineWidth = 1.6;
                for (let i = 1; i <= 3; i++) {
                    ctx.beginPath(); ctx.arc(x + w - 35, y + 25, 10 + i * 7, -0.8, 0.8); ctx.stroke();
                }
            }
            G.text(ctx, "COOK'S POLE CLIMBING APPARATUS", x + 12, y - 10, { size: 9, color: '#334155', weight: 800 });
        }

        _rat(ctx) {
            const c = this.climb;
            // on the floor the rat sits beside the pole; climbing lifts it up the pole
            const x = c > 0.02 ? POLE.x + 13 : this.ratX;
            const y = FLOOR - 8 - c * (FLOOR - POLE.top - 40);
            ctx.save();
            ctx.translate(x, y);
            if (c > 0.02) ctx.rotate(-0.25);
            // body
            const bg = ctx.createLinearGradient(0, -12, 0, 12);
            bg.addColorStop(0, '#fbfbfc'); bg.addColorStop(1, '#dfe3e8');
            ctx.fillStyle = bg;
            ctx.beginPath(); ctx.ellipse(0, 0, 25, 13, 0, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = 'rgba(100,116,139,0.3)'; ctx.lineWidth = 0.8; ctx.stroke();
            // head towards the pole
            ctx.fillStyle = '#f7f8fa';
            ctx.beginPath(); ctx.ellipse(-22, -3, 11, 9, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#f3c3cd';
            ctx.beginPath(); ctx.ellipse(-20, -11, 5, 5.6, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#1f2937';
            ctx.beginPath(); ctx.arc(-27, -4, 1.9, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#f9a8b4';
            ctx.beginPath(); ctx.arc(-32, -1, 2.2, 0, Math.PI * 2); ctx.fill();
            // fore paws gripping
            ctx.strokeStyle = '#e8ebef'; ctx.lineWidth = 4; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(-14, 8); ctx.lineTo(-20, 14 - c * 8); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(6, 9); ctx.lineTo(2, 16); ctx.stroke();
            // tail
            ctx.strokeStyle = '#eeaab8'; ctx.lineWidth = 2.6;
            ctx.beginPath(); ctx.moveTo(24, 2);
            ctx.quadraticCurveTo(44, 6 + c * 10, 52, 18 + c * 16); ctx.stroke();
            ctx.restore();
        }

        _panel(ctx) {
            const x = 672, y = 206;
            G.metal(ctx, x, y, 176, 120, { r: 7, tone: 'dark' });
            G.lcd(ctx, x + 12, y + 12, 70, 42, String(this.car).padStart(2, '0'), { label: 'CAR', color: '#34f5c5' });
            G.lcd(ctx, x + 94, y + 12, 70, 42, String(this.ucr).padStart(2, '0'), { label: 'ESCAPE', color: '#fbbf24' });
            G.lcd(ctx, x + 12, y + 62, 152, 40, this.trial + ' / ' + TRIALS, { label: 'TRIALS', color: '#7dd3fc' });
            G.led(ctx, x + 160, y + 110, 5, '#f97316', this.shock > 0);
        }
    }

    LAB.register(36, PoleClimbing);
})();
