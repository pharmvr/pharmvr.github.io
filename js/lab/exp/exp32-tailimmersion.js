/**
 * EXP 32 — Analgesic activity: Tail immersion (warm water) method
 * PCI Syllabus 2026 — Systemic Pharmacology II, practical 1 (tail immersion component).
 *
 * The lower 3-5 cm of the tail is dipped in water held at 55 degC. Withdrawal of the
 * tail is a spinally integrated nociceptive reflex, so the test detects centrally
 * acting analgesics and is largely insensitive to NSAIDs. Cut-off 15 s.
 */
(function () {
    const { M, G, Rodent } = LAB;

    const BATH = { x: 540, y: 250, w: 190, h: 150 };   // water bath beaker
    const WATER_Y = BATH.y + 34;                        // water surface
    const CUT = 15;                                     // s cut-off
    const TIMES = [30, 60, 90];
    const BASE_T = 55;                                  // degC

    /* Mouse held above the bath, tail hanging into the water. */
    class DipRat extends Rodent {
        constructor(o) { super(o); this.dip = 0; this.flick = 0; this.heat = 0; }
        _tail(ctx, L) {
            const n = 18, seg = 5;
            let x = -42 * L, y = -16;
            const pts = [[x, y]];
            for (let i = 0; i < n; i++) {
                // the tail falls away and then drops vertically into the beaker
                const drop = Math.min(1, Math.max(0, (i - 4) / 6));
                const a = Math.PI * (1 - 0.5 * drop) - 0.5 * (1 - drop) + this.flick * 0.5 * drop;
                x += Math.cos(a) * seg;
                y += Math.sin(a) * seg + drop * 3.4 * (1 - this.flick);
                pts.push([x, y]);
            }
            ctx.lineCap = 'round';
            for (let i = 0; i < pts.length - 1; i++) {
                const wy = this.y + pts[i][1] * this.scale;
                const wet = wy > WATER_Y ? 1 : 0;
                const hot = this.heat * wet;
                const base = i % 2 ? '#f4b6c2' : '#eeaab8';
                ctx.strokeStyle = hot > 0.02 ? G.mix('#f0a9b7', '#e11d48', Math.min(1, hot)) : base;
                ctx.lineWidth = M.lerp(6.2, 1.8, i / pts.length);
                ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[i + 1][0], pts[i + 1][1]); ctx.stroke();
            }
        }
    }

    class TailImmersion extends LAB.LabEngine {
        config() {
            return {
                room: { benchY: 430 },
                tray: { x: 40, y: 520 },
                steps: [
                    'Check that the water bath is thermostatted at <b>55 ± 0.5 °C</b>.',
                    'Hold the mouse in the restrainer and dip the <b>lower 3–5 cm of the tail</b>. Record the <b>basal withdrawal latency</b>.',
                    'Select a treatment group and inject the dose.',
                    'Re-dip the tail at <b>30 min</b> and record the latency.',
                    'Repeat at <b>60</b> and <b>90 min</b>.',
                    'Calculate <b>% MPE</b> against the 15 s cut-off and compare the groups.'
                ],
                treatmentTitle: 'Treatment groups',
                treatments: [
                    { id: 'saline', name: 'Normal saline 10 mL/kg i.p.', short: 'Saline', cls: 'Vehicle control', color: '#64748b', mpe: 0, peak: 40 },
                    { id: 'morphine', name: 'Morphine 5 mg/kg s.c.', short: 'Morphine', cls: 'μ-opioid agonist', color: '#0d9488', mpe: 0.90, peak: 45 },
                    { id: 'tramadol', name: 'Tramadol 20 mg/kg i.p.', short: 'Tramadol', cls: 'Weak μ agonist + monoamine reuptake inhibitor', color: '#6366f1', mpe: 0.58, peak: 40 },
                    { id: 'diclofenac', name: 'Diclofenac 10 mg/kg i.p.', short: 'Diclofenac', cls: 'NSAID (peripheral COX)', color: '#d97706', mpe: 0.08, peak: 50 }
                ],
                table: ['Group', 'Time', 'Latency (s)', '% MPE'],
                tableTitle: 'Tail withdrawal latency',
                chart: true, chartTitle: 'Withdrawal latency vs time',
                chartEmpty: { xMin: 0, xMax: 90, yMin: 0, yMax: 17, xTicks: [0, 30, 60, 90], xLabel: 'Time after drug (min)', yLabel: 'Latency (s)', annotations: [{ y: CUT, text: 'cut-off 15 s', color: '#f59e0b' }] },
                viva: [
                    { q: 'Why is the water held at 55 °C rather than at a higher temperature?', opts: ['It is the cheapest setting', 'It is just above the nociceptive threshold, giving a measurable latency without scalding the tail', 'Below 55 °C water does not conduct heat', 'It matches mouse body temperature'], ans: 1, exp: 'At 55 °C the basal latency falls in a convenient 2–5 s range. Higher temperatures shorten the latency so much that drug effects cannot be resolved, and they injure the tail.' },
                    { q: 'The tail withdrawal response is integrated at the level of the:', opts: ['Spinal cord', 'Cerebral cortex', 'Cerebellum', 'Peripheral nerve ending only'], ans: 0, exp: 'It is a spinal nociceptive reflex. Opioids acting at the dorsal horn and at supraspinal sites prolong it; the reflex itself needs no cortical participation.' },
                    { q: 'Why does diclofenac produce almost no effect in this test?', opts: ['It is not absorbed after i.p. injection', 'Acute phasic thermal pain in an uninflamed tail is not prostaglandin-mediated', 'It is destroyed by warm water', 'It blocks opioid receptors'], ans: 1, exp: 'NSAIDs act by reducing prostaglandin-mediated sensitisation of nociceptors. A brief thermal stimulus applied to a tail with no inflammation does not depend on prostaglandins, so NSAIDs appear inactive.' },
                    { q: 'How does the tail immersion test differ from the tail-flick test?', opts: ['It uses warm water instead of radiant heat, stimulating a larger surface area uniformly', 'It measures a cortical response', 'It requires no cut-off time', 'It detects only NSAIDs'], ans: 0, exp: 'Both measure the same spinal reflex. Immersion warms a defined length of tail evenly, which some workers consider more reproducible than focusing a radiant beam on one point.' },
                    { q: 'Pretreatment with naloxone would:', opts: ['Abolish the increase in latency produced by morphine', 'Potentiate morphine', 'Have no effect', 'Increase the basal latency'], ans: 0, exp: 'Naloxone is a competitive μ-opioid antagonist. Reversal of the response by naloxone is the standard confirmation that the analgesia is opioid-mediated.' }
                ],
                inferenceHint: 'Record the basal latency, inject, then re-dip at 30, 60 and 90 min.'
            };
        }

        setup() {
            this.results = {};
            this.ratNo = 0;
            this.bathT = BASE_T;
            this.hotspots = [
                { x: BATH.x, y: BATH.y, w: BATH.w, h: BATH.h, label: 'Thermostatted water bath at 55 °C' },
                { x: 250, y: 300, w: 170, h: 80, label: 'Mouse restrainer — tail free' },
                { x: 180, y: 410, w: 200, h: 60, label: 'Digital stopwatch — stops on tail withdrawal' }
            ];
            this.resetAnimal();
        }

        resetAnimal() {
            this.ratNo++;
            this.rat = new DipRat({ x: 430, y: 236, scale: 1.25, kind: 'mouse', facing: -1 });
            this.rat.shadow = false;
            this.rat.set({ sniff: 1 });
            this.phase = 'basal';
            this.basal = null;
            this.injected = null;
            this.drugMin = null;
            this.readIdx = 0;
            this.trial = null;
            this.lat = 0;
            this.setStep(0);
            this._refresh();
        }

        _refresh() {
            const busy = this.busy, ph = this.phase;
            if (ph === 'basal') {
                this.status('Dip the lower tail into the <b>55 °C</b> water and time the withdrawal — this is the <b>basal latency</b> (normally 2–5 s).');
                this.actions([{ label: '🌡 Dip tail — basal', primary: true, disabled: busy, onClick: () => this.dip() }]);
            } else if (ph === 'treat') {
                this.status(`Basal = <b>${this.basal.toFixed(2)} s</b>. Select a group and administer <b>${this.tr ? this.tr.name : 'the drug'}</b>.`);
                this.actions([{ label: '💉 Load & inject', primary: true, disabled: busy, onClick: () => this.autoInject() }]);
            } else if (ph === 'wait') {
                const t = TIMES[this.readIdx];
                this.status(`<b>${this.injected.short}</b> given. Next reading at <b>${t} min</b>.`);
                this.actions([{ label: `⏩ Wait until ${t} min`, primary: true, disabled: busy, onClick: () => this.wait() }]);
            } else if (ph === 'read') {
                const t = TIMES[this.readIdx];
                this.status(`T = ${t} min. Dip the tail and record the latency.`);
                this.actions([{ label: `🌡 Dip tail — ${t} min`, primary: true, disabled: busy, onClick: () => this.dip() }]);
            } else {
                this.status('All readings recorded for this mouse. Take a <b>fresh mouse</b> for the next group.');
                this.actions([{ label: '↺ Next mouse', primary: true, disabled: busy, onClick: () => this.resetAnimal() }]);
            }
        }

        getInjectZone() {
            if (this.phase !== 'treat') return null;
            return { x: this.rat.x - 16, y: this.rat.y - 14, r: 26, label: this.tr && this.tr.id === 'morphine' ? 'Scruff (s.c.)' : 'Lower left quadrant (i.p.)', angle: Math.PI / 2 - 0.5 };
        }
        onSelect() { if (this.phase === 'treat') this._refresh(); }

        onInjected(tr) {
            this.injected = tr;
            this.drugMin = 0;
            this.floatText(this.rat.x - 16, this.rat.y - 40, `${tr.short} given`, '#fde68a');
            this.phase = 'wait';
            this.readIdx = 0;
            this.setStep(3);
            setTimeout(() => this._refresh(), 900);
        }

        wait() {
            const target = TIMES[this.readIdx], from = this.drugMin;
            this.timeLapse(target - from, 3.4, {
                label: 'Waiting',
                onTick: (s, p) => { this.drugMin = from + (target - from) * p; },
                onDone: () => { this.drugMin = target; this.phase = 'read'; this._refresh(); }
            });
            this._refresh();
        }

        _latency() {
            if (!this.injected) return M.clamp(M.gauss(3.4, 0.5), 2.0, 5.2);
            const d = this.injected, t = this.drugMin;
            const f = (t / d.peak) * Math.exp(1 - t / d.peak);
            return M.clamp(this.basal + (CUT - this.basal) * d.mpe * f + M.gauss(0, 0.4), 1.6, 18);
        }

        dip() {
            if (this.busy) return;
            this.busy = true;
            const L = this._latency();
            this.trial = { t: 0, L: Math.min(L, CUT), cut: L >= CUT, done: false };
            this.lat = 0;
            this.actions([]);
            this.status('Tail immersed — timing the withdrawal…');
        }

        _finish() {
            const h = this.trial;
            if (!h) return;
            const val = h.cut ? CUT : h.L;
            if (this.phase === 'basal') {
                this.basal = val;
                this.toast(`Basal withdrawal latency: <b>${val.toFixed(2)} s</b>`, 'success');
                this.phase = 'treat';
                this.setStep(2);
            } else {
                const t = TIMES[this.readIdx];
                const mpe = M.clamp((val - this.basal) / (CUT - this.basal) * 100, -50, 100);
                const g = this.injected;
                this.addRow([`<b>${g.short}</b> · M${this.ratNo}`, `${t} min`, `<b>${val.toFixed(2)}</b>${h.cut ? ' (cut-off)' : ''}`, `${mpe.toFixed(0)}%`], mpe > 30 ? 'up' : '');
                const R = (this.results[g.id] = this.results[g.id] || {});
                R[t] = (R[t] || []).concat([{ lat: val, mpe }]);
                if (this.readIdx === 0) R.basal = (R.basal || []).concat([this.basal]);
                this.toast(h.cut ? `Cut-off ${CUT} s reached at ${t} min — tail removed to avoid injury.` : `${t} min: latency <b>${val.toFixed(2)} s</b> (%MPE ${mpe.toFixed(0)})`, mpe > 30 ? 'success' : 'info');
                this.readIdx++;
                if (this.readIdx >= TIMES.length) { this.phase = 'done'; this.setStep(5); this.markDone(g.id); }
                else { this.phase = 'wait'; this.setStep(4); }
                this._chart(); this._infer();
            }
            this.busy = false;
            this._refresh();
        }

        _chart() {
            const series = this.cfg.treatments.filter(t => this.results[t.id]).map(t => {
                const r = this.results[t.id];
                const pts = [[0, M.mean(r.basal || [3.4])]];
                TIMES.forEach(tt => { if (r[tt]) pts.push([tt, M.mean(r[tt].map(x => x.lat))]); });
                return { name: t.short, color: t.color, points: pts, markers: true };
            });
            this.chart.draw({ xMin: 0, xMax: 90, yMin: 0, yMax: 17, xTicks: [0, 30, 60, 90], xLabel: 'Time after drug (min)', yLabel: 'Latency (s)', series, annotations: [{ y: CUT, text: 'cut-off 15 s', color: '#f59e0b' }] });
        }

        _infer() {
            const R = this.results;
            const rows = this.cfg.treatments.filter(t => R[t.id]).map(t => {
                const vals = TIMES.filter(x => R[t.id][x]).map(x => M.mean(R[t.id][x].map(y => y.mpe)));
                const best = vals.length ? Math.max.apply(null, vals) : 0;
                return `<div class="kv"><span>${t.short} — peak %MPE</span><span>${best.toFixed(0)}%</span></div>`;
            }).join('');
            const n = [];
            if (R.morphine) n.push('Morphine markedly prolongs the withdrawal latency, peaking near 45 min — <b>central μ-opioid analgesia</b>.');
            if (R.tramadol) n.push('Tramadol gives an intermediate effect, consistent with weak μ agonism combined with monoamine reuptake inhibition.');
            if (R.diclofenac) n.push('Diclofenac is essentially <b>inactive</b>: acute thermal nociception is not prostaglandin-dependent, so the test does not detect NSAIDs.');
            this.infer(rows + (n.length ? `<p style="margin-top:8px">${n.join(' ')}</p>` : ''));
        }

        update(dt) {
            const r = this.rat, h = this.trial;
            if (this.injected && this.drugMin !== null) {
                const d = this.injected, t = this.drugMin;
                const f = t > 0 ? (t / d.peak) * Math.exp(1 - t / d.peak) : 0;
                r.set({ sedation: d.mpe * f * 0.4, sniff: 1 - d.mpe * f * 0.55 });
            }
            if (h && !h.done) {
                h.t += dt;
                this.lat = Math.min(h.t, h.L);
                r.heat = Math.min(1, h.t / Math.max(1.5, h.L)) * 0.95;
                if (h.t >= h.L) {
                    h.done = true;
                    if (!h.cut) {
                        this.tw.add(0.14, e => { r.flick = e; }, { ease: LAB.ease.out, onDone: () => this.tw.add(0.8, e => { r.flick = 1 - e; }, { delay: 0.4 }) });
                        this.floatText(BATH.x + BATH.w / 2, WATER_Y - 48, `Withdrawal! ${h.L.toFixed(2)} s`, '#fda4af');
                    } else {
                        this.floatText(BATH.x + BATH.w / 2, WATER_Y - 48, `Cut-off ${CUT} s — no withdrawal`, '#fde68a');
                    }
                    setTimeout(() => { if (this.trial === h) this._finish(); }, 700);
                }
            } else {
                r.heat = Math.max(0, r.heat - dt * 0.6);
            }
            // steam wisps from the warm bath
            if (Math.random() < dt * 8) {
                this.fx.emit({ x: BATH.x + M.rand(20, BATH.w - 20), y: WATER_Y - 2, vy: M.rand(-26, -12), vx: M.rand(-6, 6), r: M.rand(4, 9), grow: 10, life: 1.4, color: 'rgba(226,240,255,0.18)', shape: 'soft' });
            }
            this.bathT = BASE_T + Math.sin(performance.now() / 2600) * 0.18;
            r.update(dt);
            this.hud('l', [{ k: 'Mouse', v: '#' + this.ratNo }, { k: 'Group', v: this.injected ? this.injected.short : 'untreated' }]);
            this.hud('r', [
                { k: 'Latency', v: this.lat.toFixed(2) + ' s', tone: h && h.done ? (h.cut ? 'warn' : 'good') : '' },
                { k: 'Bath', v: this.bathT.toFixed(1) + ' °C', tone: 'good' },
                { k: 'Since injection', v: this.drugMin !== null ? Math.round(this.drugMin) + ' min' : '—' }
            ]);
        }

        draw(ctx) {
            this._bench(ctx);
            this._bathBack(ctx);
            this.rat.draw(ctx);
            this._bathFront(ctx);
            this._timer(ctx);
        }

        _bench(ctx) {
            G.shadow(ctx, 480, 436, 330, 11, 0.45);
            G.metal(ctx, 150, 404, 660, 14, { r: 4, tone: 'steel' });
        }

        _bathBack(ctx) {
            const { x, y, w, h } = BATH;
            // hot plate / thermostat unit under the beaker
            G.metal(ctx, x - 26, y + h - 6, w + 52, 22, { r: 5, tone: 'dark' });
            G.text(ctx, 'THERMOSTATIC BATH', x + w / 2, y + h + 9, { size: 8, color: '#94a3b8', weight: 800, align: 'center' });
            // water body
            const g = ctx.createLinearGradient(0, WATER_Y, 0, y + h);
            g.addColorStop(0, 'rgba(125,211,252,0.55)'); g.addColorStop(1, 'rgba(14,116,144,0.55)');
            ctx.fillStyle = g;
            G.rr(ctx, x + 4, WATER_Y, w - 8, y + h - WATER_Y - 6, 5); ctx.fill();
        }

        _bathFront(ctx) {
            const { x, y, w, h } = BATH;
            G.glass(ctx, x, y, w, h - 6, { r: 6, tint: 'rgba(210,235,250,0.07)', edge: 'rgba(225,240,255,0.65)' });
            // meniscus
            ctx.strokeStyle = 'rgba(224,245,255,0.8)'; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(x + 5, WATER_Y); ctx.lineTo(x + w - 5, WATER_Y); ctx.stroke();
            // graduations
            ctx.fillStyle = 'rgba(226,232,240,0.6)';
            for (let i = 1; i <= 4; i++) G.rr(ctx, x + w - 22, y + 30 + i * 22, 12, 1.4, 1), ctx.fill();
            // thermometer
            G.metal(ctx, x + w - 44, y + 6, 7, h - 40, { r: 3, tone: 'chrome', vertical: true });
            ctx.fillStyle = '#e11d48';
            G.rr(ctx, x + w - 42.5, y + 40, 4, h - 78, 2); ctx.fill();
            G.lcd(ctx, x + w + 14, y + 10, 76, 40, this.bathT.toFixed(1) + '°', { label: 'WATER', color: '#fb7185' });
        }

        _timer(ctx) {
            const h = this.trial;
            G.metal(ctx, 176, 338, 212, 64, { r: 6, tone: 'dark' });
            G.lcd(ctx, 188, 346, 130, 48, this.lat.toFixed(2).padStart(5, '0') + ' s', { label: 'LATENCY', color: h && h.done && !h.cut ? '#fb7185' : '#34f5c5' });
            G.lcd(ctx, 326, 346, 52, 48, CUT + 's', { label: 'CUT', color: '#7dd3fc' });
            G.text(ctx, 'TAIL IMMERSION', 186, 332, { size: 9, color: '#334155', weight: 800 });
        }
    }

    LAB.register(32, TailImmersion);
})();
