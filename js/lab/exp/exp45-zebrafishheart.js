/**
 * EXP 45 — Zebrafish larval heart rate (cardiac safety screen)
 *
 * 72–96 hpf larvae are transparent, so the beating heart is counted directly under
 * a stereomicroscope. The larva absorbs drug from the embryo medium — no injection.
 * Adrenaline raises the rate (beta-1), propranolol blocks that rise and lowers the
 * baseline, verapamil slows conduction, and terfenadine produces the hERG-type
 * bradycardia with 2:1 block that makes the larva a cardiotoxicity screen.
 *
 * The larva is NOT a protected animal until 5 days post-fertilisation, which is why
 * this assay counts as a 3Rs replacement for the mammalian cardiovascular experiment.
 */
(function () {
    const { M, G } = LAB;

    const FIELD = { cx: 300, cy: 250, r: 164 };      // microscope field
    const UNIT = { x: 520, y: 126, w: 416, h: 286 }; // beat counter
    const COUNT_SEC = 20;                            // beats counted over 20 s, ×3
    const BASE_HR = 168;                             // bpm at 28.5 °C

    class ZfHeart extends LAB.LabEngine {
        config() {
            return {
                room: { benchY: 452, seed: 9 },
                syringe: false,
                steps: [
                    'Transfer one <b>96 hpf larva</b> to a well in E3 embryo medium and let it settle under the stereomicroscope.',
                    'Count the <b>baseline heart rate</b> over 20 s and multiply by 3 to get beats per minute.',
                    'Select a treatment and <b>add it to the medium</b> — the larva absorbs the drug through skin and gills.',
                    'Allow <b>15 min</b> exposure at 28.5 °C.',
                    'Count the heart rate again and record the <b>% change from baseline</b>.',
                    'Watch for <b>arrhythmia</b>: 2:1 atrioventricular block marks a hERG-type cardiotoxic drug.'
                ],
                treatmentTitle: 'Drug added to the medium',
                treatments: [
                    { id: 'e3', name: 'E3 medium (vehicle)', short: 'Control', cls: 'Vehicle — time control', color: '#64748b', d: 0, arr: 0 },
                    { id: 'adr', name: 'Adrenaline 10 µM', short: 'Adrenaline', cls: 'β₁ agonist', color: '#dc2626', d: 0.26, arr: 0 },
                    { id: 'iso', name: 'Isoprenaline 10 µM', short: 'Isoprenaline', cls: 'Non-selective β agonist', color: '#ea580c', d: 0.34, arr: 0 },
                    { id: 'prop', name: 'Propranolol 10 µM', short: 'Propranolol', cls: 'β blocker', color: '#0d9488', d: -0.22, arr: 0, block: 0.85 },
                    { id: 'atr', name: 'Atropine 10 µM', short: 'Atropine', cls: 'Muscarinic antagonist', color: '#7c3aed', d: 0.07, arr: 0 },
                    { id: 'ver', name: 'Verapamil 10 µM', short: 'Verapamil', cls: 'L-type Ca²⁺ channel blocker', color: '#2563eb', d: -0.38, arr: 0.3 },
                    { id: 'terf', name: 'Terfenadine 1 µM', short: 'Terfenadine', cls: 'hERG blocker — withdrawn drug', color: '#be123c', d: -0.44, arr: 0.9 }
                ],
                table: ['Larva', 'Treatment', 'Baseline', 'After (bpm)', '% change', 'Rhythm'],
                tableTitle: 'Heart rate, 96 hpf larvae',
                chart: true, chartTitle: 'Change in heart rate from baseline',
                chartEmpty: { xMin: 0.4, xMax: 7.6, yMin: -60, yMax: 60, xTicks: [1, 2, 3, 4, 5, 6, 7], xLabel: 'Treatment', yLabel: '% change in rate' },
                viva: [
                    { q: 'Why is a zebrafish larva below 5 days post-fertilisation not counted as a protected animal?', opts: ['It is not yet free-feeding and is regarded as a non-protected life stage, so the assay is an accepted 3Rs replacement', 'It has no heart', 'It is too small to feel anything', 'Fish are never protected'], ans: 0, exp: 'Protection under most animal legislation begins when the larva starts independent feeding, around 120 hpf. Working below that stage is the reason this screen replaces mammalian cardiovascular work.' },
                    { q: 'Why can the heart be counted without any dissection or dye?', opts: ['The larva is optically transparent, so the beating heart is visible directly through the body wall', 'The heart is outside the body', 'A contrast agent is added to the water', 'The skin is removed first'], ans: 0, exp: 'Transparency is the whole advantage of the model. The two-chambered heart, the blood flow and the circulation can all be watched in an intact, living animal.' },
                    { q: 'The drug is simply added to the water rather than injected. Why does that work?', opts: ['The larva absorbs small molecules across the skin and gills directly from the medium', 'The larva drinks the medium', 'Drugs diffuse through the chorion only', 'It does not work; injection is always needed'], ans: 0, exp: 'Waterborne dosing makes the assay fast and suits 96-well plates. The limitation is that the concentration in the water is not the concentration reaching the heart, so potency here is not directly comparable with mammalian doses.' },
                    { q: 'Terfenadine slows the larval heart and produces 2:1 block. What does that predict?', opts: ['hERG potassium channel block, QT prolongation and a risk of torsades de pointes in humans', 'Liver toxicity', 'Nephrotoxicity', 'Antihistaminic potency'], ans: 0, exp: 'Terfenadine was withdrawn for exactly this. The zebrafish heart expresses zERG, the orthologue of human hERG, so bradycardia with atrioventricular block in the larva has become a standard early cardiotoxicity flag.' },
                    { q: 'Why does propranolol both lower the baseline rate and prevent the response to adrenaline?', opts: ['It blocks β adrenoceptors, removing both the resting sympathetic tone and the agonist response', 'It blocks calcium channels', 'It destroys adrenaline chemically', 'It anaesthetises the larva'], ans: 0, exp: 'The same receptor block explains both effects. That double result is the cleanest demonstration of competitive antagonism this assay offers.' },
                    { q: 'Why must the temperature be held at 28.5 °C?', opts: ['The zebrafish is poikilothermic, so heart rate varies directly with water temperature and an uncontrolled temperature would confound every drug effect', 'To keep the drug dissolved', 'To prevent evaporation', 'To keep the larva asleep'], ans: 0, exp: 'Rate changes by roughly 10 beats per minute per degree. Temperature is the single biggest source of error in this experiment, which is why the baseline is always counted in the same conditions as the treated reading.' }
                ],
                inferenceHint: 'Count the baseline first, then add the drug and count again after 15 min.'
            };
        }

        setup() {
            this.results = {};
            this.larvaNo = 0;
            this.tempC = 28.5;
            this.controls(`
                <div class="lab2-card-h"><span>Incubation temperature</span></div>
                <div class="lab2-field">
                    <label><span>Medium</span><b id="zf-t">28.5 °C</b></label>
                    <input type="range" id="zf-temp" min="22" max="33" step="0.5" value="28.5">
                </div>
                <p style="font-size:.72rem;color:#64748b;margin-top:8px">The zebrafish is poikilothermic — the heart runs about 10 bpm faster per degree. 28.5 °C is the standard rearing temperature; drift away from it and the drug effect is swamped by the temperature effect.</p>`);
            this.ctrl.querySelector('#zf-temp').oninput = e => {
                this.tempC = +e.target.value;
                this.ctrl.querySelector('#zf-t').textContent = this.tempC.toFixed(1) + ' °C';
            };
            this.hotspots = [
                { x: FIELD.cx - FIELD.r, y: FIELD.cy - FIELD.r, w: FIELD.r * 2, h: FIELD.r * 2, label: 'Stereomicroscope field — 96 hpf larva, ×40' },
                { x: UNIT.x, y: UNIT.y, w: UNIT.w, h: UNIT.h, label: 'Beat counter' }
            ];
            this.resetAnimal();
        }

        resetAnimal() {
            this.gen = (this.gen || 0) + 1;
            this.busy = false;
            this.larvaNo++;
            this.phase = 'base';
            this.given = null;
            this.baseline = null;
            this.after = null;
            this.arrhythmia = 0;
            this.beatT = 0;
            this.beat = 0;
            this.skipBeat = false;
            this.counting = null;
            this.tint = 0;
            this.setStep(0);
            this._refresh();
        }

        /* heart rate the larva is actually running at, right now */
        _hr() {
            const t = BASE_HR + (this.tempC - 28.5) * 10;
            if (!this.given) return t;
            return Math.max(20, t * (1 + this.given.d * (this.exposure || 1)));
        }

        _refresh() {
            const b = this.busy;
            if (this.phase === 'base') {
                this.status(`Larva #${this.larvaNo} in E3 medium. Count the <b>baseline</b> heart rate for ${COUNT_SEC} s.`);
                this.actions([{ label: '⏱ Count baseline (20 s)', primary: true, disabled: b, onClick: () => this._count('base') }]);
            } else if (this.phase === 'treat') {
                this.status(`Baseline <b>${this.baseline} bpm</b>. Add <b>${this.tr.name}</b> to the medium.`);
                this.actions([{ label: '💧 Add drug to medium', primary: true, disabled: b, onClick: () => this._add() }]);
            } else if (this.phase === 'wait') {
                this.status(`<b>${this.given.name}</b> added. Allow 15 min exposure at ${this.tempC.toFixed(1)} °C.`);
                this.actions([{ label: '⏩ Wait 15 min', primary: true, disabled: b, onClick: () => this._wait() }]);
            } else if (this.phase === 'after') {
                this.status('Exposure complete. Count the heart rate again.');
                this.actions([{ label: '⏱ Count after drug (20 s)', primary: true, disabled: b, onClick: () => this._count('after') }]);
            } else if (this.phase === 'counting') {
                const c = this.counting;
                this.status(`Counting — <b>${c.beats}</b> beats in ${c.t.toFixed(0)} s.`);
                this.actions([{ label: 'Counting…', disabled: true, onClick: () => { } }]);
            } else if (this.phase === 'done') {
                this.status('Reading recorded. Use a <b>fresh larva</b> for the next treatment.');
                this.actions([{ label: '↺ Next larva', primary: true, disabled: b, onClick: () => this.resetAnimal() }]);
            }
        }

        onSelect() { if (this.phase === 'treat') this._refresh(); }

        _count(which) {
            this.counting = { t: 0, beats: 0, which };
            this.phase = 'counting';
            this.busy = true;
            this._refresh();
        }

        _finishCount() {
            const c = this.counting;
            const bpm = Math.round(c.beats * (60 / COUNT_SEC));
            this.counting = null;
            this.busy = false;
            if (c.which === 'base') {
                this.baseline = bpm;
                this.phase = 'treat';
                this.setStep(2);
                this.toast(`Baseline <b>${bpm} bpm</b>.`, 'info');
            } else {
                this.after = bpm;
                this._record();
                return;
            }
            this._refresh();
        }

        _add() {
            if (this.busy) return;
            this.given = this.tr;
            this.exposure = 0;
            this.tint = 1;
            this.floatText(FIELD.cx, FIELD.cy - 110, this.tr.short + ' added', this.tr.color);
            this.phase = 'wait';
            this.setStep(3);
            this._refresh();
        }

        _wait() {
            const gen = this.gen;
            this.timeLapse(15, 3, {
                label: 'Exposure',
                onTick: (s, p) => { if (gen === this.gen) this.exposure = p; },
                onDone: () => {
                    if (gen !== this.gen) return;
                    this.exposure = 1;
                    this.arrhythmia = this.given.arr;
                    this.phase = 'after';
                    this.setStep(4);
                    this._refresh();
                }
            });
            this._refresh();
        }

        _record() {
            const g = this.given, pc = (this.after - this.baseline) / this.baseline * 100;
            const rhythm = g.arr > 0.6 ? '2:1 block' : (g.arr > 0.2 ? 'Irregular' : 'Regular');
            (this.results[g.id] = this.results[g.id] || []).push({ pc, after: this.after, base: this.baseline, arr: g.arr });
            this.addRow([
                `L${this.larvaNo}`, `<b>${g.short}</b>`, String(this.baseline),
                `<b>${this.after}</b>`,
                `<b style="color:${pc > 3 ? '#be123c' : pc < -3 ? '#1d4ed8' : '#475569'}">${pc > 0 ? '+' : ''}${pc.toFixed(0)}%</b>`,
                g.arr > 0.2 ? `<b style="color:#be123c">${rhythm}</b>` : rhythm
            ], Math.abs(pc) > 10 ? (pc > 0 ? 'up' : 'down') : '');
            this.toast(`${g.short}: ${this.after} bpm (${pc > 0 ? '+' : ''}${pc.toFixed(0)}%)`, Math.abs(pc) > 10 ? 'success' : 'info');
            this.markDone(g.id);
            this.phase = 'done';
            this.setStep(5);
            this._refresh();
            this._chart();
            this._infer();
        }

        _chart() {
            const trs = this.cfg.treatments, pts = [];
            trs.forEach((t, i) => {
                const r = this.results[t.id];
                if (!r) return;
                pts.push([i + 1, M.mean(r.map(x => x.pc)), r.length > 1 ? M.sem(r.map(x => x.pc)) : 0]);
            });
            this.chart.draw(Object.assign({}, this.cfg.chartEmpty, {
                xFmt: v => (trs[v - 1] ? trs[v - 1].short : ''),
                series: [{ name: '% change', color: '#0d9488', type: 'bar', points: pts, barWidth: 0.5, labels: true }],
                annotations: [{ y: 0, text: 'baseline', color: '#64748b' }]
            }));
        }

        _infer() {
            const R = this.results, T = this.cfg.treatments;
            const mean = id => R[id] ? M.mean(R[id].map(x => x.pc)) : null;
            let html = T.filter(t => R[t.id]).map(t => {
                const m = mean(t.id);
                return `<div class="kv"><span>${t.short} (n=${R[t.id].length})</span><span>${m > 0 ? '+' : ''}${m.toFixed(0)}%</span></div>`;
            }).join('');
            const n = [];
            if (R.adr || R.iso) n.push('β agonists raise the rate — the larval heart carries functional β adrenoceptors by 72 hpf.');
            if (R.prop) n.push('Propranolol lowers the baseline and would abolish the adrenaline response, confirming β blockade.');
            if (R.ver) n.push('Verapamil slows the heart by blocking L-type calcium current, the same mechanism as in mammals.');
            if (R.terf) n.push('<b>Terfenadine</b> produces bradycardia with 2:1 atrioventricular block — the zERG/hERG signature that predicts QT prolongation and led to the drug being withdrawn.');
            if (R.atr) n.push('Atropine changes the rate only slightly: vagal tone on the larval heart is still minimal at this stage.');
            if (!Object.keys(R).length) n.push('Run the <b>vehicle control</b> first to show the rate is stable without drug.');
            this.infer(html + (n.length ? `<p style="margin-top:8px">${n.join(' ')}</p>` : ''));
        }

        /* ---------- simulation ---------- */
        update(dt) {
            const hr = this._hr();
            this.beatT += dt;
            const period = 60 / hr;
            if (this.beatT >= period) {
                this.beatT -= period;
                // 2:1 atrioventricular block drops every other ventricular beat
                const drop = this.arrhythmia > 0.6 ? !this.skipBeat : (Math.random() < this.arrhythmia * 0.25);
                this.skipBeat = this.arrhythmia > 0.6 ? !this.skipBeat : false;
                if (!drop) {
                    this.beat = 1;
                    if (this.counting) this.counting.beats++;
                }
            }
            this.beat = M.approach(this.beat, 0, 7, dt);
            this.tint = M.approach(this.tint, 0, 1.2, dt);

            if (this.counting) {
                this.counting.t = Math.min(COUNT_SEC, this.counting.t + dt);
                this._refresh();
                if (this.counting.t >= COUNT_SEC) this._finishCount();
            }

            this.hud('l', [
                { k: 'Larva', v: '#' + this.larvaNo + ' · 96 hpf' },
                { k: 'Medium', v: this.given ? this.given.short : 'E3' }
            ]);
            this.hud('r', [
                { k: 'Temp', v: this.tempC.toFixed(1) + ' °C', tone: Math.abs(this.tempC - 28.5) > 2 ? 'warn' : '' },
                { k: 'Rate', v: Math.round(hr) + ' bpm' },
                { k: 'Rhythm', v: this.arrhythmia > 0.6 ? '2:1 block' : this.arrhythmia > 0.2 ? 'irregular' : 'regular', tone: this.arrhythmia > 0.2 ? 'bad' : 'good' }
            ]);
        }

        /* ---------- drawing ---------- */
        draw(ctx) {
            this._scope(ctx);
            this._counter(ctx);
        }

        _scope(ctx) {
            const f = FIELD;
            G.shadow(ctx, f.cx, f.cy + f.r + 10, f.r * 0.8, 12, 0.45);
            // barrel
            G.metal(ctx, f.cx - f.r - 14, f.cy - f.r - 14, (f.r + 14) * 2, (f.r + 14) * 2, { r: f.r + 14, tone: 'dark' });
            // bright field
            const g = ctx.createRadialGradient(f.cx - 40, f.cy - 50, 10, f.cx, f.cy, f.r);
            g.addColorStop(0, '#fdfdf6'); g.addColorStop(0.7, '#edf3f0'); g.addColorStop(1, '#cfdcd6');
            ctx.save();
            ctx.beginPath(); ctx.arc(f.cx, f.cy, f.r, 0, Math.PI * 2); ctx.clip();
            ctx.fillStyle = g; ctx.fillRect(f.cx - f.r, f.cy - f.r, f.r * 2, f.r * 2);
            if (this.tint > 0.01 && this.given) {
                ctx.fillStyle = G.hexA(this.given.color, 0.16 * this.tint);
                ctx.fillRect(f.cx - f.r, f.cy - f.r, f.r * 2, f.r * 2);
            }
            this._larva(ctx, f.cx - 54, f.cy + 14);
            ctx.restore();
            // eyepiece ring + graticule
            ctx.strokeStyle = 'rgba(15,23,42,0.55)'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(f.cx, f.cy, f.r, 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = 'rgba(71,85,105,0.3)'; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(f.cx - 18, f.cy - f.r + 16); ctx.lineTo(f.cx + 18, f.cy - f.r + 16); ctx.stroke();
            G.text(ctx, '×40', f.cx, f.cy - f.r + 12, { size: 9, color: '#475569', weight: 800, align: 'center' });
            G.text(ctx, '96 hpf LARVA — E3 MEDIUM', f.cx, f.cy + f.r + 28, { size: 9, color: '#cbd5e1', weight: 800, align: 'center' });
        }

        /* a transparent larva, lateral view, tail to the right */
        _larva(ctx, x, y) {
            const t = performance.now() / 1000;
            ctx.save();
            ctx.translate(x, y);
            // yolk sac
            ctx.fillStyle = 'rgba(253,230,138,0.85)';
            ctx.beginPath(); ctx.ellipse(10, 16, 26, 17, -0.1, 0, Math.PI * 2); ctx.fill();
            // body outline, transparent
            ctx.fillStyle = 'rgba(203,225,235,0.42)';
            ctx.strokeStyle = 'rgba(71,85,105,0.55)'; ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(-26, 2);
            ctx.quadraticCurveTo(-14, -18, 16, -13);
            const wag = Math.sin(t * 2.2) * 5;
            ctx.quadraticCurveTo(96, -14 + wag, 164, -22 + wag * 2.4);
            ctx.lineTo(166, 16 + wag * 2.4);
            ctx.quadraticCurveTo(96, 8 + wag, 20, 12);
            ctx.quadraticCurveTo(-16, 16, -26, 2);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            // eye
            ctx.fillStyle = '#1e293b';
            ctx.beginPath(); ctx.ellipse(-16, -2, 10, 9, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = 'rgba(226,232,240,0.5)';
            ctx.beginPath(); ctx.arc(-19, -5, 3, 0, Math.PI * 2); ctx.fill();
            // notochord
            ctx.strokeStyle = 'rgba(100,116,139,0.35)'; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(22, 0); ctx.quadraticCurveTo(96, -3 + wag, 162, -3 + wag * 2.4); ctx.stroke();
            // somite chevrons
            for (let i = 0; i < 9; i++) {
                const sx = 34 + i * 14, sw = Math.sin(t * 2.2) * (i / 9) * 5;
                ctx.beginPath(); ctx.moveTo(sx, -11 + sw); ctx.lineTo(sx + 6, 0 + sw); ctx.lineTo(sx, 9 + sw); ctx.stroke();
            }
            // the beating heart, just behind the eye above the yolk
            const b = this.beat;
            const hx = 2, hy = 4, s = 1 + b * 0.3;
            ctx.save(); ctx.translate(hx, hy); ctx.scale(s, 1 / s * 1.06);
            ctx.fillStyle = `rgba(${190 + b * 50},${30 + b * 20},${60},0.92)`;
            ctx.beginPath(); ctx.ellipse(0, 0, 9, 6, -0.35, 0, Math.PI * 2); ctx.fill();   // ventricle
            ctx.fillStyle = `rgba(${150 + b * 40},${40},${80},0.8)`;
            ctx.beginPath(); ctx.ellipse(-9, -4, 6, 4.5, -0.4, 0, Math.PI * 2); ctx.fill(); // atrium
            ctx.restore();
            // pericardial glow on each beat
            if (b > 0.05) {
                ctx.fillStyle = `rgba(244,63,94,${b * 0.22})`;
                ctx.beginPath(); ctx.arc(hx - 2, hy - 1, 22, 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();
            // label
            G.callout(ctx, 'heart', x + 2, y + 2, x - 34, y - 66, { size: 10 });
        }

        _counter(ctx) {
            const u = UNIT, c = this.counting;
            G.shadow(ctx, u.x + u.w / 2, u.y + u.h + 2, u.w * 0.55, 10, 0.5);
            const g = ctx.createLinearGradient(0, u.y, 0, u.y + u.h);
            g.addColorStop(0, '#e8edf2'); g.addColorStop(0.1, '#cfd8e1'); g.addColorStop(1, '#8b97a4');
            ctx.fillStyle = g; G.rr(ctx, u.x, u.y, u.w, u.h, 10); ctx.fill();
            ctx.strokeStyle = 'rgba(15,23,42,0.3)'; ctx.lineWidth = 1; ctx.stroke();
            [[u.x + 10, u.y + 10], [u.x + u.w - 10, u.y + 10], [u.x + 10, u.y + u.h - 10], [u.x + u.w - 10, u.y + u.h - 10]]
                .forEach(([x, y]) => G.screw(ctx, x, y, 3.5));
            G.text(ctx, 'LARVAL HEART RATE COUNTER', u.x + 22, u.y + 26, { size: 11, weight: 800, color: '#1e293b' });
            G.text(ctx, 'DANIO RERIO · 96 hpf · CARDIAC SAFETY SCREEN', u.x + 22, u.y + 40, { size: 8, weight: 700, color: '#64748b' });
            G.metal(ctx, u.x + 18, u.y + 50, u.w - 36, u.h - 70, { r: 8, tone: 'dark' });

            const hr = Math.round(this._hr());
            G.lcd(ctx, u.x + 32, u.y + 62, 170, 52, String(hr).padStart(3, '0') + ' bpm',
                { label: 'LIVE RATE', color: this.arrhythmia > 0.6 ? '#fb7185' : '#34f5c5' });
            G.lcd(ctx, u.x + 214, u.y + 62, 170, 52, c ? String(c.beats) : '0',
                { label: `BEATS IN ${COUNT_SEC} s`, color: '#34f5c5' });
            G.lcd(ctx, u.x + 32, u.y + 126, 170, 52, this.baseline ? this.baseline + ' bpm' : '---',
                { label: 'BASELINE', color: '#8ab4ff' });
            const pc = this.baseline && this.after ? (this.after - this.baseline) / this.baseline * 100 : null;
            G.lcd(ctx, u.x + 214, u.y + 126, 170, 52,
                pc === null ? '---' : (pc > 0 ? '+' : '') + pc.toFixed(0) + ' %',
                { label: 'CHANGE FROM BASELINE', color: pc === null ? '#34f5c5' : pc > 0 ? '#fb7185' : '#8ab4ff' });

            // beat trace
            const bx = u.x + 32, by = u.y + 196, bw = u.w - 64, bh = 34;
            ctx.fillStyle = 'rgba(4,17,13,0.9)'; G.rr(ctx, bx, by, bw, bh, 4); ctx.fill();
            ctx.strokeStyle = this.arrhythmia > 0.6 ? '#fb7185' : '#34f5c5'; ctx.lineWidth = 1.4;
            ctx.beginPath();
            const per = 60 / Math.max(20, this._hr());
            for (let i = 0; i <= bw; i++) {
                const tt = (performance.now() / 1000 - (bw - i) * 0.012) / per;
                let ph = tt - Math.floor(tt);
                let a = Math.exp(-Math.pow((ph - 0.12) / 0.05, 2));
                if (this.arrhythmia > 0.6 && Math.floor(tt) % 2 === 1) a *= 0.12;
                const yy = by + bh / 2 - a * (bh / 2 - 4);
                i ? ctx.lineTo(bx + i, yy) : ctx.moveTo(bx + i, yy);
            }
            ctx.stroke();

            G.led(ctx, u.x + 44, u.y + 250, 6, '#ef4444', this.beat > 0.25);
            G.text(ctx, 'BEAT', u.x + 56, u.y + 254, { size: 8, color: '#cbd5e1', weight: 700 });
            G.led(ctx, u.x + 128, u.y + 250, 6, '#f59e0b', !!c);
            G.text(ctx, 'COUNTING', u.x + 140, u.y + 254, { size: 8, color: '#cbd5e1', weight: 700 });
            G.led(ctx, u.x + 240, u.y + 250, 6, '#22c55e', Math.abs(this.tempC - 28.5) <= 2);
            G.text(ctx, '28.5 °C', u.x + 252, u.y + 254, { size: 8, color: '#cbd5e1', weight: 700 });

            if (c) {
                const px = u.x + 32, py = u.y + 238, pw = u.w - 64;
                ctx.fillStyle = 'rgba(15,23,42,0.6)'; G.rr(ctx, px, py, pw, 5, 2.5); ctx.fill();
                ctx.fillStyle = '#34f5c5'; G.rr(ctx, px, py, pw * (c.t / COUNT_SEC), 5, 2.5); ctx.fill();
            }
        }
    }

    LAB.register(45, ZfHeart);
})();
