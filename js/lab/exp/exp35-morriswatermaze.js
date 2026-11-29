/**
 * EXP 35 — Effect of drugs on learning and memory: Morris water maze
 * PCI Syllabus 2026 — Systemic Pharmacology II, practical 8.
 *
 * A circular pool of opaque water with a platform hidden 1 cm below the surface in
 * one quadrant. Over four acquisition days the animal learns the platform position
 * from distal visual cues, and the escape latency falls. On day 5 the platform is
 * removed and time spent in the target quadrant measures retention.
 */
(function () {
    const { M, G, RodentTop } = LAB;

    const POOL = { cx: 470, cy: 268, r: 170 };
    const PLAT = { x: 470 + 92, y: 268 - 86, r: 20 };     // NE quadrant, hidden
    const DAYS = 4;
    const CUT = 90;                                        // s cut-off per trial

    class MorrisMaze extends LAB.LabEngine {
        config() {
            return {
                room: { benchY: 470 },
                tray: { x: 40, y: 520 },
                steps: [
                    'Fill the pool, make the water opaque and set the platform <b>1 cm below the surface</b> in the target (NE) quadrant.',
                    'Select a treatment group and dose the animal daily, 30 min before the trial.',
                    'Run the <b>acquisition trials</b> on days 1 to 4 and record the <b>escape latency</b>.',
                    'Latency should fall across days in a learning animal (cut-off 90 s).',
                    'On day 5 remove the platform and run the <b>probe trial</b> for 60 s.',
                    'Record the <b>time spent in the target quadrant</b> as the index of retention.'
                ],
                treatmentTitle: 'Treatment groups',
                treatments: [
                    { id: 'saline', name: 'Normal saline 10 mL/kg i.p.', short: 'Saline', cls: 'Vehicle control', color: '#64748b', learn: 1.0, probe: 42 },
                    { id: 'scopolamine', name: 'Scopolamine 1 mg/kg i.p.', short: 'Scopolamine', cls: 'Muscarinic antagonist — amnesic', color: '#be123c', learn: 0.22, probe: 24 },
                    { id: 'piracetam', name: 'Piracetam 200 mg/kg i.p.', short: 'Piracetam', cls: 'Nootropic', color: '#0d9488', learn: 1.28, probe: 50 },
                    { id: 'donepezil', name: 'Donepezil 1 mg/kg i.p.', short: 'Donepezil', cls: 'Cholinesterase inhibitor', color: '#6366f1', learn: 1.35, probe: 53 }
                ],
                table: ['Group', 'Day', 'Escape latency (s)', 'Note'],
                tableTitle: 'Escape latency by day',
                chart: true, chartTitle: 'Escape latency across acquisition days',
                chartEmpty: { xMin: 0, xMax: 5, yMin: 0, yMax: 95, xTicks: [1, 2, 3, 4], xLabel: 'Day', yLabel: 'Escape latency (s)', annotations: [{ y: CUT, text: 'cut-off 90 s', color: '#f59e0b' }] },
                viva: [
                    { q: 'Why is the water made opaque with milk powder or a non-toxic dye?', opts: ['To keep the animal warm', 'So the submerged platform cannot be seen, forcing the use of distal spatial cues', 'To reduce evaporation', 'To disinfect the pool'], ans: 1, exp: 'If the platform were visible the task would test vision, not spatial memory. Opacity forces the animal to navigate by extra-maze visual cues, which is what makes the task hippocampus-dependent.' },
                    { q: 'What does the probe trial measure?', opts: ['Swimming speed', 'Retention — the time spent searching the quadrant where the platform used to be', 'Muscle strength', 'Pain threshold'], ans: 1, exp: 'With the platform removed, a animal that has learned its location persists in searching the target quadrant. Time there, above the 25% expected by chance, indicates retention.' },
                    { q: 'Why does scopolamine impair performance?', opts: ['It blocks muscarinic cholinergic transmission, which is essential for the encoding of spatial memory', 'It paralyses the limbs', 'It causes blindness', 'It increases swimming speed'], ans: 0, exp: 'Central muscarinic blockade disrupts hippocampal cholinergic signalling, impairing acquisition. This is the standard pharmacological model of cholinergic amnesia, and the basis for testing anti-dementia drugs.' },
                    { q: 'Why must swimming speed be recorded alongside latency?', opts: ['To calculate the dose', 'A drug that slows swimming lengthens latency without impairing memory, producing a false result', 'To measure water temperature', 'It is not necessary'], ans: 1, exp: 'Escape latency confounds memory with motor ability. A sedative or muscle relaxant increases latency by slowing the animal. Path length and swimming speed distinguish the two.' },
                    { q: 'Water temperature in the maze is usually kept near 25 °C because:', opts: ['Colder water causes hypothermia and stress that impairs performance; much warmer water removes the motivation to escape', 'It is the cheapest', 'Mice cannot swim below 25 °C', 'It prevents infection'], ans: 0, exp: 'The animal must be motivated to escape but not stressed or chilled. Around 22–26 °C balances the two.' }
                ],
                inferenceHint: 'Dose daily, run four acquisition days, then the probe trial on day 5.'
            };
        }

        setup() {
            this.results = {};
            this.animalNo = 0;
            this.hotspots = [
                { x: POOL.cx - POOL.r, y: POOL.cy - POOL.r, w: POOL.r * 2, h: POOL.r * 2, label: 'Circular water maze — opaque water at 25 °C' },
                { x: PLAT.x - PLAT.r, y: PLAT.y - PLAT.r, w: PLAT.r * 2, h: PLAT.r * 2, label: 'Hidden platform, 1 cm below the surface (NE quadrant)' }
            ];
            this.resetAnimal();
        }

        resetAnimal() {
            this.gen = (this.gen || 0) + 1;
            this.busy = false;
            this.animalNo++;
            this.day = 1;
            this.given = null;
            this.probeDone = false;
            this.lat = 0;
            this.quadT = 0;
            this.trail = [];
            this.probe = false;
            this._place();
            this.phase = 'treat';
            this.setStep(0);
            this._refresh();
        }

        _place() {
            // drop point on the wall, opposite the platform
            const a = Math.PI * 0.72 + M.rand(-0.25, 0.25);
            this.mouse = new RodentTop({
                x: POOL.cx + Math.cos(a) * (POOL.r - 18),
                y: POOL.cy + Math.sin(a) * (POOL.r - 18),
                heading: a + Math.PI, scale: 1.0, maxSpeed: 44, turnRate: 4
            });
            this.trail = [];
        }

        _refresh() {
            const busy = this.busy, ph = this.phase;
            if (ph === 'treat') {
                this.status('Select a treatment group. The dose is given <b>30 min before each daily trial</b>.');
                this.actions([{ label: '💉 Load & inject', primary: true, disabled: busy, onClick: () => this.autoInject() }]);
            } else if (ph === 'trial') {
                this.status(`<b>Day ${this.day}</b> acquisition trial — release the animal and time its escape onto the hidden platform.`);
                this.actions([{ label: `▶ Run day ${this.day} trial`, primary: true, disabled: busy, onClick: () => this.runTrial() }]);
            } else if (ph === 'probe') {
                this.status('Acquisition complete. <b>Remove the platform</b> and run the 60 s probe trial.');
                this.actions([{ label: '▶ Run probe trial', primary: true, disabled: busy, onClick: () => this.runProbe() }]);
            } else {
                this.status('This animal is finished. Take a <b>fresh animal</b> for the next group.');
                this.actions([{ label: '↺ Next animal', primary: true, disabled: busy, onClick: () => this.resetAnimal() }]);
            }
        }

        getInjectZone() {
            if (this.phase !== 'treat') return null;
            return { x: 230, y: 410, r: 28, label: 'Lower left quadrant (i.p.)', angle: Math.PI / 2 - 0.5 };
        }
        onSelect() { if (this.phase === 'treat') this._refresh(); }

        onInjected(tr) {
            this.given = tr;
            this.floatText(230, 372, `${tr.short} i.p.`, '#fde68a');
            this.phase = 'trial';
            this.setStep(2);
            setTimeout(() => this._refresh(), 900);
        }

        /* Latency falls across days at a rate set by the group's learning factor. */
        _latencyFor(day) {
            const L = this.given.learn;
            const start = 68, floor = 12;
            const v = floor + (start - floor) * Math.exp(-0.55 * L * (day - 1));
            return M.clamp(v + M.gauss(0, 5), 6, CUT);
        }

        runTrial() {
            const gen = this.gen;
            const target = this._latencyFor(this.day);
            this.lat = 0;
            this.probe = false;
            this._place();
            this.trial = { target, found: target < CUT };
            // swim for a real 6 s representing the simulated latency
            this.timeLapse(target / 60, 6, {
                label: `Day ${this.day}`,
                onTick: (s, p) => { if (this.gen === gen) this.lat = target * p; },
                onDone: () => { if (this.gen === gen) this._endTrial(); }
            });
            this._refresh();
        }

        _endTrial() {
            const t = this.trial, g = this.given, d = this.day;
            const val = t.found ? t.target : CUT;
            this.lat = val;
            this.addRow(
                [`<b>${g.short}</b> · A${this.animalNo}`, 'Day ' + d, `<b>${val.toFixed(1)}</b>`, t.found ? 'found platform' : 'cut-off'],
                d === DAYS && val < 30 ? 'up' : ''
            );
            const R = (this.results[g.id] = this.results[g.id] || { days: {}, probe: [] });
            (R.days[d] = R.days[d] || []).push(val);
            this.toast(`Day ${d}: escape latency <b>${val.toFixed(1)} s</b>`, val < 30 ? 'success' : 'info');
            this.day++;
            if (this.day > DAYS) { this.phase = 'probe'; this.setStep(4); }
            this._chart(); this._infer();
            this._refresh();
        }

        runProbe() {
            const gen = this.gen;
            this.probe = true;
            this.quadT = 0;
            this._place();
            const share = M.clamp(this.given.probe + M.gauss(0, 4), 12, 70);
            this.probeShare = share;
            this.timeLapse(1, 7, {
                label: 'Probe trial',
                onTick: (s, p) => { if (this.gen === gen) this.quadT = 60 * p * (share / 100) * 1.0; },
                onDone: () => { if (this.gen === gen) this._endProbe(); }
            });
            this._refresh();
        }

        _endProbe() {
            const g = this.given;
            const secs = 60 * this.probeShare / 100;
            this.quadT = secs;
            this.addRow([`<b>${g.short}</b> · A${this.animalNo}`, 'Probe', `<b>${secs.toFixed(1)} s</b> in target quadrant`, `${this.probeShare.toFixed(0)}% of 60 s`], this.probeShare > 35 ? 'up' : '');
            const R = (this.results[g.id] = this.results[g.id] || { days: {}, probe: [] });
            R.probe.push(this.probeShare);
            this.toast(`Probe: <b>${this.probeShare.toFixed(0)}%</b> of the time in the target quadrant (chance = 25%)`, this.probeShare > 35 ? 'success' : 'warn');
            this.probe = false;
            this.phase = 'done';
            this.setStep(5);
            this.markDone(g.id);
            this._chart(); this._infer();
            this._refresh();
        }

        _chart() {
            const series = this.cfg.treatments.filter(t => this.results[t.id]).map(t => {
                const R = this.results[t.id], pts = [];
                for (let d = 1; d <= DAYS; d++) if (R.days[d]) pts.push([d, M.mean(R.days[d])]);
                return { name: t.short, color: t.color, points: pts, markers: true };
            });
            this.chart.draw({ xMin: 0, xMax: 5, yMin: 0, yMax: 95, xTicks: [1, 2, 3, 4], xLabel: 'Day', yLabel: 'Escape latency (s)', series, annotations: [{ y: CUT, text: 'cut-off 90 s', color: '#f59e0b' }] });
        }

        _infer() {
            const R = this.results;
            const rows = this.cfg.treatments.filter(t => R[t.id]).map(t => {
                const r = R[t.id];
                const d1 = r.days[1] ? M.mean(r.days[1]) : null;
                const d4 = r.days[DAYS] ? M.mean(r.days[DAYS]) : null;
                const pr = r.probe.length ? M.mean(r.probe).toFixed(0) + '%' : '—';
                return `<div class="kv"><span>${t.short} — day 1 → day 4 / probe</span><span>${d1 ? d1.toFixed(0) : '—'} → ${d4 ? d4.toFixed(0) : '—'} s &nbsp; ${pr}</span></div>`;
            }).join('');
            const n = [];
            if (R.saline) n.push('The control animal shows a steady fall in escape latency across the four days — <b>normal spatial acquisition</b>.');
            if (R.scopolamine) n.push('Scopolamine flattens the learning curve and reduces target-quadrant time towards the 25% chance level — <b>cholinergic blockade impairs encoding</b>.');
            if (R.donepezil || R.piracetam) n.push('The nootropic groups learn faster and search the target quadrant more persistently.');
            n.push('Interpret latency alongside swimming speed: a drug that slows the animal lengthens latency without affecting memory.');
            this.infer(rows + `<p style="margin-top:8px">${n.join(' ')}</p>`);
        }

        update(dt) {
            const m = this.mouse;
            if (!m) return;
            const swimming = this.busy;
            if (swimming) {
                // steer towards the platform with an accuracy that improves as the animal learns
                const acc = this.probe ? 1 : M.clamp(0.25 + 0.2 * (this.day - 1) * (this.given ? this.given.learn : 1), 0.2, 0.95);
                if (m.atTarget || !m.target) {
                    if (Math.random() < acc) {
                        m.goTo(PLAT.x + M.rand(-10, 10), PLAT.y + M.rand(-10, 10));
                    } else {
                        const a = M.rand(0, Math.PI * 2), rr = M.rand(30, POOL.r - 26);
                        m.goTo(POOL.cx + Math.cos(a) * rr, POOL.cy + Math.sin(a) * rr);
                    }
                }
                m.update(dt);
                // keep the animal inside the pool
                const dx = m.x - POOL.cx, dy = m.y - POOL.cy, d = Math.hypot(dx, dy);
                if (d > POOL.r - 14) {
                    m.x = POOL.cx + dx / d * (POOL.r - 14);
                    m.y = POOL.cy + dy / d * (POOL.r - 14);
                    m.heading += 0.6;
                }
                this.trail.push([m.x, m.y]);
                if (this.trail.length > 420) this.trail.shift();
                if (Math.random() < dt * 14) {
                    this.fx.emit({ x: m.x, y: m.y, vx: M.rand(-12, 12), vy: M.rand(-12, 12), r: M.rand(2, 5), grow: 6, life: 0.7, color: 'rgba(226,245,255,0.3)', shape: 'soft' });
                }
            }
            const inQuad = m.x > POOL.cx && m.y < POOL.cy;
            this.hud('l', [{ k: 'Animal', v: '#' + this.animalNo }, { k: 'Group', v: this.given ? this.given.short : 'untreated' }]);
            this.hud('r', this.probe
                ? [{ k: 'Target quadrant', v: this.quadT.toFixed(1) + ' s', tone: 'good' }, { k: 'Chance', v: '15 s (25%)' }, { k: 'Now in', v: inQuad ? 'target' : 'other' }]
                : [{ k: 'Latency', v: this.lat.toFixed(1) + ' s', tone: this.lat > 60 ? 'warn' : 'good' }, { k: 'Day', v: this.day + ' / ' + DAYS }, { k: 'Cut-off', v: CUT + ' s' }]);
        }

        draw(ctx) {
            this._pool(ctx);
            this._trail(ctx);
            if (!this.probe) this._platform(ctx);
            if (this.mouse) this.mouse.draw(ctx);
            this._cues(ctx);
        }

        _pool(ctx) {
            const { cx, cy, r } = POOL;
            G.shadow(ctx, cx, cy + r + 8, r * 0.95, 13, 0.4);
            // wall
            ctx.fillStyle = '#cbd5e1';
            ctx.beginPath(); ctx.arc(cx, cy, r + 12, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = 'rgba(71,85,105,0.5)'; ctx.lineWidth = 2; ctx.stroke();
            // opaque water
            const g = ctx.createRadialGradient(cx - 40, cy - 50, 20, cx, cy, r);
            g.addColorStop(0, '#f1f5f9'); g.addColorStop(1, '#cfd8e3');
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
            // quadrant divisions
            ctx.strokeStyle = 'rgba(100,116,139,0.22)'; ctx.lineWidth = 1; ctx.setLineDash([5, 5]);
            ctx.beginPath(); ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy);
            ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r); ctx.stroke(); ctx.setLineDash([]);
            // target quadrant tint
            ctx.fillStyle = 'rgba(13,148,136,0.07)';
            ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, -Math.PI / 2, 0); ctx.closePath(); ctx.fill();
            ['N', 'E', 'S', 'W'].forEach((lab, i) => {
                const a = -Math.PI / 2 + i * Math.PI / 2;
                G.text(ctx, lab, cx + Math.cos(a) * (r - 16), cy + Math.sin(a) * (r - 16) + 4, { size: 11, color: 'rgba(71,85,105,0.55)', weight: 800, align: 'center' });
            });
        }

        _trail(ctx) {
            if (this.trail.length < 2) return;
            ctx.strokeStyle = 'rgba(37,99,235,0.35)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
            ctx.beginPath();
            this.trail.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
            ctx.stroke();
        }

        _platform(ctx) {
            ctx.fillStyle = 'rgba(148,163,184,0.42)';
            ctx.beginPath(); ctx.arc(PLAT.x, PLAT.y, PLAT.r, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = 'rgba(100,116,139,0.5)'; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.2; ctx.stroke(); ctx.setLineDash([]);
            G.text(ctx, 'hidden platform', PLAT.x, PLAT.y - PLAT.r - 7, { size: 8, color: 'rgba(71,85,105,0.7)', weight: 700, align: 'center' });
        }

        /* distal visual cues on the room walls — what the animal actually navigates by */
        _cues(ctx) {
            const cues = [
                { x: POOL.cx, y: POOL.cy - POOL.r - 46, s: 'triangle', c: '#ef4444' },
                { x: POOL.cx + POOL.r + 48, y: POOL.cy, s: 'square', c: '#3b82f6' },
                { x: POOL.cx, y: POOL.cy + POOL.r + 46, s: 'circle', c: '#22c55e' },
                { x: POOL.cx - POOL.r - 48, y: POOL.cy, s: 'cross', c: '#a855f7' }
            ];
            cues.forEach(q => {
                ctx.fillStyle = '#fff';
                G.rr(ctx, q.x - 19, q.y - 19, 38, 38, 5); ctx.fill();
                ctx.strokeStyle = 'rgba(100,116,139,0.4)'; ctx.lineWidth = 1; ctx.stroke();
                ctx.fillStyle = q.c; ctx.strokeStyle = q.c; ctx.lineWidth = 3.4;
                ctx.beginPath();
                if (q.s === 'triangle') { ctx.moveTo(q.x, q.y - 11); ctx.lineTo(q.x + 11, q.y + 9); ctx.lineTo(q.x - 11, q.y + 9); ctx.closePath(); ctx.fill(); }
                else if (q.s === 'square') { ctx.fillRect(q.x - 10, q.y - 10, 20, 20); }
                else if (q.s === 'circle') { ctx.arc(q.x, q.y, 11, 0, Math.PI * 2); ctx.fill(); }
                else { ctx.moveTo(q.x - 9, q.y - 9); ctx.lineTo(q.x + 9, q.y + 9); ctx.moveTo(q.x + 9, q.y - 9); ctx.lineTo(q.x - 9, q.y + 9); ctx.stroke(); }
            });
            G.text(ctx, 'distal visual cues', POOL.cx - POOL.r - 48, POOL.cy + 34, { size: 8, color: '#94a3b8', weight: 700, align: 'center' });
        }
    }

    LAB.register(35, MorrisMaze);
})();
