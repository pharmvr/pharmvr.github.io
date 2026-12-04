/**
 * EXP 46 — Zebrafish larval PTZ seizure assay (anticonvulsant screen)
 *
 * The larval counterpart of exp 9. Larvae in a 96-well plate are tracked from above;
 * pentylenetetrazol 15 mM in the medium produces a stereotyped three-stage response:
 *
 *   Stage I   — a sharp rise in swimming activity
 *   Stage II  — rapid whirling, "corkscrew" circling
 *   Stage III — clonus-like convulsion, loss of posture, the larva falls on its side
 *
 * The end-points are the latency to stage III and the total distance moved. Valproate
 * and diazepam protect; phenytoin is weak here, exactly as in the rodent PTZ test, so
 * the pairing with exp 9 is the teaching point.
 */
(function () {
    const { M, G } = LAB;

    const PLATE = { x: 40, y: 150, w: 470, h: 300 };   // tracking arena (one row of wells)
    const UNIT = { x: 544, y: 140, w: 392, h: 300 };
    const OBS_MIN = 30;
    const OBS_SEC = OBS_MIN * 60;
    const N_WELLS = 6;

    class ZfPTZ extends LAB.LabEngine {
        config() {
            return {
                room: { benchY: 470, seed: 6 },
                syringe: false,
                steps: [
                    'Load <b>six 7 dpf larvae</b>, one per well, in 100 µL of E3 medium and let them acclimatise in the dark.',
                    'Select a treatment and <b>pre-incubate</b> the larvae in the drug for 20 min — dosing is through the water.',
                    'Add <b>pentylenetetrazol 15 mM</b> to every well and start the tracker.',
                    'Record for <b>30 min</b>: the camera scores <b>stage I</b> hyperactivity, <b>stage II</b> whirling and <b>stage III</b> clonus.',
                    'Note the <b>latency to stage III</b> and the <b>total distance moved</b>.',
                    'Compare with the mouse PTZ test (exp 9) — the same drugs should rank in the same order.'
                ],
                treatmentTitle: 'Pre-incubation (20 min, in medium)',
                treatments: [
                    { id: 'e3', name: 'E3 medium (vehicle)', short: 'Control', cls: 'Vehicle control', color: '#64748b', pProt: 0.03, lat: 230, act: 1 },
                    { id: 'vpa', name: 'Sodium valproate 5 mM', short: 'Valproate', cls: 'Broad-spectrum — gold standard here', color: '#7c3aed', pProt: 0.82, lat: 980, act: 0.42 },
                    { id: 'dzp', name: 'Diazepam 50 µM', short: 'Diazepam', cls: 'GABA-A positive modulator', color: '#0d9488', pProt: 0.88, lat: 1180, act: 0.3, sed: 0.55 },
                    { id: 'eth', name: 'Ethosuximide 10 mM', short: 'Ethosux', cls: 'T-type Ca²⁺ blocker', color: '#16a34a', pProt: 0.6, lat: 620, act: 0.62 },
                    { id: 'phy', name: 'Phenytoin 100 µM', short: 'Phenytoin', cls: 'Na⁺ channel blocker — weak in PTZ', color: '#dc2626', pProt: 0.14, lat: 300, act: 0.88 },
                    { id: 'topi', name: 'Topiramate 100 µM', short: 'Topiramate', cls: 'Mixed mechanism', color: '#d97706', pProt: 0.55, lat: 560, act: 0.66 }
                ],
                table: ['Run', 'Treatment', 'Stage III latency', 'Max stage', 'Distance (mm)', 'Protected'],
                tableTitle: 'Seizure scoring, 7 dpf larvae (n = 6 per run)',
                chart: true, chartTitle: 'Latency to stage III seizure',
                chartEmpty: { xMin: 0.4, xMax: 6.6, yMin: 0, yMax: 1900, xTicks: [1, 2, 3, 4, 5, 6], xLabel: 'Treatment', yLabel: 'Latency (s)' },
                viva: [
                    { q: 'What defines a stage III response in the larval PTZ model?', opts: ['A clonus-like convulsion with loss of posture, the larva briefly lying on its side', 'Any increase in swimming', 'Circular swimming', 'Death of the larva'], ans: 0, exp: 'Stage III is the end-point because it corresponds to a true convulsion and is accompanied by epileptiform discharges on field recordings from the larval forebrain. Stages I and II grade the approach to it.' },
                    { q: 'Why is this assay run in a 96-well plate with automatic tracking?', opts: ['One operator can screen dozens of compounds at once and scoring is objective rather than observer-dependent', 'Larvae only seize in plastic', 'To keep the larvae warm', 'To avoid using medium'], ans: 0, exp: 'Throughput and objectivity are the reasons the model exists. The rodent PTZ test gives one animal at a time scored by eye; this gives a distance-moved trace for every well.' },
                    { q: 'Phenytoin protects poorly here. What does that tell you?', opts: ['The larval PTZ model, like the rodent one, reflects seizure threshold rather than seizure spread, so Na⁺ channel blockers perform badly', 'The larva cannot absorb phenytoin at all', 'Phenytoin is not an antiepileptic', 'The dose was toxic'], ans: 0, exp: 'The rank order of drugs in the larval model matches the rodent PTZ test closely, and that correlation is what validates it as a first-pass screen. Phenytoin failing in both is the clearest example.' },
                    { q: 'How does pentylenetetrazol reach the larval brain when it is only added to the water?', opts: ['It is absorbed across the skin and gills, and the larva has no mature blood–brain barrier restricting it', 'By injection into the yolk', 'Through the food', 'It does not reach the brain'], ans: 0, exp: 'Waterborne exposure plus an immature barrier is why the larva responds to drugs at micromolar bath concentrations. It also means the concentration in the well is not the concentration at the target.' },
                    { q: 'Why must the larvae be acclimatised in the dark before the run?', opts: ['Light transitions themselves change larval swimming, so an unacclimatised baseline would be mistaken for drug or seizure activity', 'Light destroys PTZ', 'They sleep better', 'To save power'], ans: 0, exp: 'Larval locomotion is strongly light-driven. The standard protocol holds the light conditions constant and allows an acclimatisation period precisely so the measured activity reflects the drug.' },
                    { q: 'A sedative dose of diazepam reduces distance moved even before PTZ. Why does that matter?', opts: ['Reduced movement from sedation can be mistaken for anticonvulsant protection, so baseline activity must always be checked', 'It does not matter', 'Sedation increases seizures', 'Diazepam is not sedative'], ans: 0, exp: 'This false positive is the main pitfall of any locomotion-based screen. A genuine anticonvulsant raises the stage III latency without flattening normal baseline swimming.' }
                ],
                inferenceHint: 'Run the vehicle control first, then compare valproate, diazepam and phenytoin.'
            };
        }

        setup() {
            this.results = {};
            this.runNo = 0;
            this.ptzMM = 15;
            this.controls(`
                <div class="lab2-card-h"><span>Convulsant concentration</span></div>
                <div class="lab2-field">
                    <label><span>Pentylenetetrazol</span><b id="zp-mm">15 mM</b></label>
                    <input type="range" id="zp-ptz" min="2" max="25" step="1" value="15">
                </div>
                <p style="font-size:.72rem;color:#64748b;margin-top:8px">15 mM is the standard concentration: nearly every untreated larva reaches stage III within 30 min. Below about 5 mM the response stops at stage I and the assay loses its end-point.</p>`);
            this.ctrl.querySelector('#zp-ptz').oninput = e => {
                this.ptzMM = +e.target.value;
                this.ctrl.querySelector('#zp-mm').textContent = this.ptzMM + ' mM';
            };
            this.hotspots = [
                { x: PLATE.x, y: PLATE.y, w: PLATE.w, h: PLATE.h, label: 'Tracking arena — 96-well plate, one row shown' },
                { x: UNIT.x, y: UNIT.y, w: UNIT.w, h: UNIT.h, label: 'Behaviour tracker' }
            ];
            this.resetAnimal();
        }

        resetAnimal() {
            this.gen = (this.gen || 0) + 1;
            this.busy = false;
            this.runNo++;
            this.phase = 'treat';
            this.given = null;
            this.obs = null;
            this.exposure = 0;
            this.tint = 0;
            this.larvae = [];
            for (let i = 0; i < N_WELLS; i++) {
                this.larvae.push({
                    a: M.rand(0, Math.PI * 2), r: M.rand(0, 18), spin: 0,
                    stage: 0, flop: 0, dist: 0, bias: M.rand(0.85, 1.15), head: M.rand(0, Math.PI * 2)
                });
            }
            this.setStep(0);
            this._refresh();
        }

        onSelect() { if (this.phase === 'treat') this._refresh(); }

        _refresh() {
            const b = this.busy;
            if (this.phase === 'treat') {
                this.status(`Six larvae loaded. Pre-incubate in <b>${this.tr.name}</b>.`);
                this.actions([{ label: '💧 Add drug & pre-incubate', primary: true, disabled: b, onClick: () => this._pre() }]);
            } else if (this.phase === 'wait') {
                this.status(`<b>${this.given.name}</b> in the medium. Allow 20 min pre-incubation.`);
                this.actions([{ label: '⏩ Wait 20 min', primary: true, disabled: b, onClick: () => this._wait() }]);
            } else if (this.phase === 'ptz') {
                this.status(`Pre-incubation complete. Add <b>PTZ ${this.ptzMM} mM</b> and start the tracker.`);
                this.actions([{ label: `💧 Add PTZ ${this.ptzMM} mM`, primary: true, danger: true, disabled: b, onClick: () => this._startObs() }]);
            } else if (this.phase === 'observe') {
                const o = this.obs;
                this.status(o.maxStage >= 3
                    ? `<b style="color:#be123c">Stage III convulsion</b> recorded at ${o.lat3.toFixed(0)} s.`
                    : `Tracking — current maximum <b>stage ${o.maxStage}</b>.`);
                this.actions([{ label: '⏩ Skip to end of recording', always: true, onClick: () => { o.skip = true; } }]);
            } else if (this.phase === 'done') {
                this.status('Recording complete. Load a <b>fresh plate</b> for the next treatment.');
                this.actions([{ label: '↺ Next run', primary: true, disabled: b, onClick: () => this.resetAnimal() }]);
            }
        }

        _pre() {
            if (this.busy) return;
            this.given = this.tr;
            this.tint = 1;
            this.floatText(PLATE.x + PLATE.w / 2, PLATE.y + 40, this.tr.short + ' added', this.tr.color);
            this.phase = 'wait';
            this.setStep(1);
            this._refresh();
        }

        _wait() {
            const gen = this.gen;
            this.timeLapse(20, 3, {
                label: 'Pre-incubation',
                onTick: (s, p) => { if (gen === this.gen) this.exposure = p; },
                onDone: () => {
                    if (gen !== this.gen) return;
                    this.exposure = 1;
                    this.phase = 'ptz';
                    this.setStep(2);
                    this._refresh();
                }
            });
            this._refresh();
        }

        _startObs() {
            if (this.busy) return;
            const d = this.given;
            const potency = M.clamp((this.ptzMM - 3) / 10, 0, 1.4);
            const pProt = 1 - (1 - d.pProt) * M.clamp(potency, 0, 1);
            const protect = Math.random() < pProt;
            const sc = M.clamp(M.gauss(1, 0.16), 0.65, 1.6);
            const lat1 = M.clamp(60 * sc / Math.max(0.4, potency), 20, OBS_SEC);
            const lat2 = M.clamp(lat1 * 1.9, 40, OBS_SEC);
            const lat3 = M.clamp(d.lat * sc / Math.max(0.4, potency), 60, OBS_SEC * 2);

            this.obs = {
                sec: 0, skip: false, protect,
                lat1, lat2, lat3: protect ? null : (lat3 < OBS_SEC ? lat3 : null),
                maxStage: 0, dist: 0, potency
            };
            this.tint = 1;
            this.floatText(PLATE.x + PLATE.w / 2, PLATE.y + 40, `PTZ ${this.ptzMM} mM`, '#fca5a5');
            this.phase = 'observe';
            this.setStep(3);
            this.toast(`PTZ added. Tracking for ${OBS_MIN} min.`, 'info');
            this._refresh();
        }

        _finishObs() {
            const o = this.obs, g = this.given;
            if (!o || !g) return;
            const protectedNow = o.lat3 === null;
            (this.results[g.id] = this.results[g.id] || []).push({
                lat: protectedNow ? OBS_SEC : o.lat3, dist: o.dist, stage: o.maxStage, protect: protectedNow
            });
            this.addRow([
                `R${this.runNo}`, `<b>${g.short}</b>`,
                protectedNow ? `<b style="color:#0f766e">&gt;${OBS_SEC}</b> s` : `<b>${o.lat3.toFixed(0)}</b> s`,
                o.maxStage >= 3 ? `<b style="color:#be123c">III</b>` : (o.maxStage === 2 ? 'II' : (o.maxStage === 1 ? 'I' : '0')),
                o.dist.toFixed(0),
                protectedNow ? '<span style="color:#15803d">Yes</span>' : '<span style="color:#be123c">No</span>'
            ], protectedNow ? 'up' : '');
            this.toast(protectedNow
                ? `No stage III in ${OBS_MIN} min — <b>protected</b>.`
                : `Stage III at <b>${o.lat3.toFixed(0)} s</b> — not protected.`,
                protectedNow ? 'success' : 'info', 3200);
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
                pts.push([i + 1, M.mean(r.map(x => x.lat)), r.length > 1 ? M.sem(r.map(x => x.lat)) : 0]);
            });
            this.chart.draw(Object.assign({}, this.cfg.chartEmpty, {
                xFmt: v => (trs[v - 1] ? trs[v - 1].short : ''),
                series: [{ name: 'Latency to stage III (s)', color: '#7c3aed', type: 'bar', points: pts, barWidth: 0.5, labels: true }],
                annotations: [{ y: OBS_SEC, text: 'no stage III in 30 min', color: '#15803d' }]
            }));
        }

        _infer() {
            const R = this.results, T = this.cfg.treatments;
            const pct = id => R[id].filter(x => x.protect).length / R[id].length * 100;
            let html = T.filter(t => R[t.id]).map(t => {
                const r = R[t.id];
                return `<div class="kv"><span>${t.short} (n=${r.length}) latency / protection</span><span>${M.mean(r.map(x => x.lat)).toFixed(0)} s / ${pct(t.id).toFixed(0)}%</span></div>`;
            }).join('');
            const n = [];
            if (R.e3) {
                if (R.vpa) n.push('Valproate gives the largest shift in stage III latency — it is the reference compound for this model.');
                if (R.phy) n.push('<b>Phenytoin is weak here</b>, just as it fails the rodent PTZ test in exp 9: Na⁺ channel block prevents seizure spread but does not raise the threshold PTZ lowers.');
                if (R.dzp) n.push('Diazepam protects strongly, but also flattens baseline swimming — check the distance column before calling it anticonvulsant rather than sedative.');
                if (R.eth || R.topi) n.push('Ethosuximide and topiramate give intermediate protection, which is the expected rank order.');
                n.push('The drug ranking reproduces the mammalian PTZ test, which is what qualifies the larval assay as a 3Rs-compliant first-pass screen.');
            } else if (Object.keys(R).length) {
                n.push('Run the <b>vehicle control</b> to establish the untreated stage III latency.');
            }
            this.infer(html + (n.length ? `<p style="margin-top:8px">${n.join(' ')}</p>` : ''));
        }

        /* ---------- simulation ---------- */
        update(dt) {
            const o = this.obs;
            this.tint = M.approach(this.tint, 0, 1.1, dt);
            let stage = 0;

            if (o && this.phase === 'observe') {
                const rate = o.skip ? 220 : 26;
                o.sec = Math.min(OBS_SEC, o.sec + dt * rate);
                if (o.lat3 !== null && o.sec >= o.lat3) stage = 3;
                else if (o.sec >= o.lat2 && !o.protect) stage = 2;
                else if (o.sec >= o.lat1) stage = 1;
                if (stage > o.maxStage) {
                    o.maxStage = stage;
                    this.floatText(PLATE.x + PLATE.w / 2, PLATE.y + 26,
                        `stage ${['0', 'I', 'II', 'III'][stage]}`, stage >= 3 ? '#fda4af' : '#fde68a');
                }
                this._refresh();
            }

            const sed = this.given && this.phase !== 'treat' ? (this.given.sed || 0) * this.exposure : 0;
            const act = this.given ? this.given.act : 1;
            const spd = stage === 3 ? 0 : (stage === 2 ? 190 : (stage === 1 ? 110 : 34)) * (1 - sed * 0.7) * (stage ? 1 : act);

            this.larvae.forEach(L => {
                if (stage === 3) {
                    L.flop = M.approach(L.flop, 1, 6, dt);
                    L.spin += dt * 24 * Math.sin(performance.now() / 90 + L.head);
                } else {
                    L.flop = M.approach(L.flop, 0, 4, dt);
                    const turn = stage === 2 ? 5.5 : (stage === 1 ? 1.6 : 0.8);
                    L.head += (Math.random() - 0.5) * turn * dt * 10;
                    if (stage === 2) L.head += dt * 6 * L.bias;   // whirling
                    const v = spd * L.bias * dt;
                    L.r += Math.cos(L.head) * v * 0.04;
                    L.a += Math.sin(L.head) * v * 0.004;
                    L.r = M.clamp(L.r, 0, 26);
                    L.dist += v * 0.1;
                    if (o && !o.skip) o.dist += v * 0.016 * dt * 8;
                }
            });
            if (o && o.skip) o.dist += spd * dt * 0.9;

            if (o && o.sec >= OBS_SEC) this._finishObs();

            this.hud('l', [
                { k: 'Plate', v: 'run #' + this.runNo + ' · 6 larvae' },
                { k: 'Medium', v: this.given ? this.given.short : 'E3' }
            ]);
            this.hud('r', [
                { k: 'PTZ', v: this.ptzMM + ' mM', tone: this.ptzMM < 6 ? 'warn' : '' },
                { k: 'Elapsed', v: o ? LAB.fmtClock(o.sec / 60) : '—' },
                { k: 'Stage', v: o ? ['0', 'I', 'II', 'III'][o.maxStage] : '—', tone: o && o.maxStage >= 3 ? 'bad' : (o && o.maxStage === 0 && o.sec > 60 ? 'good' : '') }
            ]);
        }

        /* ---------- drawing ---------- */
        draw(ctx) {
            this._plate(ctx);
            this._tracker(ctx);
        }

        _plate(ctx) {
            const p = PLATE;
            G.shadow(ctx, p.x + p.w / 2, p.y + p.h + 6, p.w * 0.5, 12, 0.45);
            G.metal(ctx, p.x, p.y, p.w, p.h, { r: 10, tone: 'chrome' });
            G.text(ctx, '96-WELL PLATE — INFRARED TRACKING STAGE', p.x + 14, p.y - 10,
                { size: 9, color: 'rgba(226,232,240,0.75)', weight: 800 });

            const cols = 3, rows = 2, cw = p.w / cols, ch = (p.h - 26) / rows;
            this.larvae.forEach((L, i) => {
                const cx = p.x + cw * (i % cols) + cw / 2;
                const cy = p.y + 20 + ch * Math.floor(i / cols) + ch / 2;
                const r = Math.min(cw, ch) / 2 - 12;
                // well
                const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, 2, cx, cy, r);
                g.addColorStop(0, '#f1f7f5'); g.addColorStop(1, '#c6d6d0');
                ctx.fillStyle = g;
                ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
                if (this.tint > 0.01 && this.given) {
                    ctx.fillStyle = G.hexA(this.given.color, 0.2 * this.tint);
                    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
                }
                ctx.strokeStyle = 'rgba(15,23,42,0.4)'; ctx.lineWidth = 1.6;
                ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();

                // track trail
                const o = this.obs;
                if (o && o.maxStage >= 1) {
                    ctx.strokeStyle = o.maxStage >= 3 ? 'rgba(190,18,60,0.35)' : (o.maxStage === 2 ? 'rgba(217,119,6,0.3)' : 'rgba(13,148,136,0.28)');
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    for (let k = 0; k < 34; k++) {
                        const tt = performance.now() / 1000 - k * 0.1;
                        const rr = (o.maxStage === 2 ? 0.7 : 0.45) * r;
                        const xx = cx + Math.cos(tt * (o.maxStage === 2 ? 4 : 1.2) * L.bias + L.a) * rr;
                        const yy = cy + Math.sin(tt * (o.maxStage === 2 ? 4 : 1.2) * L.bias + L.a) * rr * 0.9;
                        k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy);
                    }
                    ctx.stroke();
                }

                // the larva, top view
                const lx = cx + Math.cos(L.a) * L.r * 0.7, ly = cy + Math.sin(L.a) * L.r * 0.7;
                ctx.save();
                ctx.translate(lx, ly);
                ctx.rotate(L.head + L.spin * 0.02);
                const wag = Math.sin(performance.now() / (L.flop > 0.5 ? 60 : 160) + L.bias) * (3 + L.flop * 5);
                ctx.fillStyle = L.flop > 0.5 ? 'rgba(148,163,184,0.85)' : 'rgba(100,116,139,0.8)';
                ctx.beginPath();
                ctx.moveTo(-7, 0);
                ctx.quadraticCurveTo(0, -3.4, 9, -1.6 + wag * 0.3);
                ctx.quadraticCurveTo(15, -1 + wag, 19, -4 + wag);
                ctx.lineTo(19, 2 + wag);
                ctx.quadraticCurveTo(15, 1 + wag, 9, 1.6 + wag * 0.3);
                ctx.quadraticCurveTo(0, 3.4, -7, 0);
                ctx.closePath(); ctx.fill();
                ctx.fillStyle = '#0f172a';
                ctx.beginPath(); ctx.arc(-4.5, -1.6, 1.5, 0, Math.PI * 2); ctx.fill();
                ctx.beginPath(); ctx.arc(-4.5, 1.6, 1.5, 0, Math.PI * 2); ctx.fill();
                ctx.restore();

                G.text(ctx, 'W' + (i + 1), cx - r + 2, cy + r + 10, { size: 8, color: 'rgba(226,232,240,0.6)', weight: 700 });
            });
        }

        _tracker(ctx) {
            const u = UNIT, o = this.obs;
            G.shadow(ctx, u.x + u.w / 2, u.y + u.h + 2, u.w * 0.55, 10, 0.5);
            const g = ctx.createLinearGradient(0, u.y, 0, u.y + u.h);
            g.addColorStop(0, '#e8edf2'); g.addColorStop(0.1, '#cfd8e1'); g.addColorStop(1, '#8b97a4');
            ctx.fillStyle = g; G.rr(ctx, u.x, u.y, u.w, u.h, 10); ctx.fill();
            ctx.strokeStyle = 'rgba(15,23,42,0.3)'; ctx.lineWidth = 1; ctx.stroke();
            [[u.x + 10, u.y + 10], [u.x + u.w - 10, u.y + 10], [u.x + 10, u.y + u.h - 10], [u.x + u.w - 10, u.y + u.h - 10]]
                .forEach(([x, y]) => G.screw(ctx, x, y, 3.5));
            G.text(ctx, 'LARVAL BEHAVIOUR TRACKER', u.x + 22, u.y + 26, { size: 11, weight: 800, color: '#1e293b' });
            G.text(ctx, 'PTZ SEIZURE ASSAY · DANIO RERIO 7 dpf', u.x + 22, u.y + 40, { size: 8, weight: 700, color: '#64748b' });
            G.metal(ctx, u.x + 18, u.y + 50, u.w - 36, u.h - 70, { r: 8, tone: 'dark' });

            G.lcd(ctx, u.x + 32, u.y + 62, 160, 46, o ? LAB.fmtClock(o.sec / 60) : '—',
                { label: 'ELAPSED', color: '#34f5c5' });
            G.lcd(ctx, u.x + 204, u.y + 62, 152, 46, o ? ['0', 'I', 'II', 'III'][o.maxStage] : '0',
                { label: 'MAX STAGE', color: o && o.maxStage >= 3 ? '#fb7185' : (o && o.maxStage === 2 ? '#fbbf24' : '#34f5c5') });
            const l3 = o && o.lat3 !== null && o.sec >= o.lat3 ? o.lat3 : null;
            G.lcd(ctx, u.x + 32, u.y + 120, 324, 46,
                l3 !== null ? l3.toFixed(0).padStart(4, '0') + ' s' : (o && o.sec >= OBS_SEC ? 'NO STAGE III' : '----'),
                { label: 'LATENCY TO STAGE III', color: l3 !== null ? '#fb7185' : (o && o.sec >= OBS_SEC ? '#4ade80' : '#34f5c5') });
            G.lcd(ctx, u.x + 32, u.y + 178, 324, 40, o ? o.dist.toFixed(0) + ' mm' : '0 mm',
                { label: 'TOTAL DISTANCE MOVED (6 WELLS)', color: '#8ab4ff' });

            // stage lamps
            const lamps = [['I', 1, '#fde68a'], ['II', 2, '#fbbf24'], ['III', 3, '#ef4444']];
            lamps.forEach(([lab, st, col], i) => {
                const lx = u.x + 44 + i * 104;
                G.led(ctx, lx, u.y + 240, 6, col, !!(o && o.maxStage >= st));
                G.text(ctx, 'STAGE ' + lab, lx + 12, u.y + 244, { size: 8, color: '#cbd5e1', weight: 700 });
            });

            if (o) {
                const bx = u.x + 32, by = u.y + 258, bw = u.w - 64;
                ctx.fillStyle = 'rgba(15,23,42,0.6)'; G.rr(ctx, bx, by, bw, 7, 3.5); ctx.fill();
                ctx.fillStyle = '#34f5c5'; G.rr(ctx, bx, by, bw * (o.sec / OBS_SEC), 7, 3.5); ctx.fill();
                [[o.lat1, '#fde68a'], [o.lat2, '#fbbf24'], [o.lat3, '#fb7185']].forEach(([t, c]) => {
                    if (t === null || t > o.sec || t > OBS_SEC) return;
                    ctx.fillStyle = c;
                    ctx.fillRect(bx + bw * (t / OBS_SEC) - 1, by - 3, 2, 13);
                });
            }
        }
    }

    LAB.register(46, ZfPTZ);
})();
