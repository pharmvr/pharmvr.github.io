/**
 * EXP 47 — Zebrafish embryo acute toxicity and teratogenicity (OECD TG 236, FET test)
 *
 * Newly fertilised eggs are exposed for 96 h in a 24-well plate. Four apical end-points
 * define lethality — coagulation, no somites, no tail detachment, no heartbeat — and the
 * sublethal end-points define teratogenicity: pericardial oedema, yolk sac oedema, a bent
 * spine, and failure to hatch.
 *
 * The teaching point is the separation of LC50 from EC50: a compound that kills and
 * deforms at the same concentration is a general poison, while one that deforms well below
 * the lethal concentration (teratogenic index = LC50/EC50 ≫ 1) is a true teratogen.
 * Valproate and retinoic acid show this; ethanol kills and deforms together.
 */
(function () {
    const { M, G } = LAB;

    const PLATE = { x: 34, y: 136, w: 488, h: 310 };
    const UNIT = { x: 552, y: 126, w: 386, h: 320 };
    const N = 20;                // embryos scored per concentration
    const DOSES = [0, 0.1, 0.3, 1, 3, 10, 30];   // × reference concentration

    class ZfEmbryo extends LAB.LabEngine {
        config() {
            return {
                room: { benchY: 470, seed: 11 },
                syringe: false,
                steps: [
                    'Collect <b>newly fertilised eggs</b> and select healthy ones within 90 min of fertilisation.',
                    'Distribute <b>20 embryos</b> per concentration into a 24-well plate in E3 medium.',
                    'Select a test compound and a <b>concentration</b>, then start the exposure.',
                    'Incubate at <b>26 °C for 96 h</b>, renewing the medium daily (semi-static design).',
                    'Score the four <b>lethal</b> end-points and the <b>teratogenic</b> end-points at 24, 48, 72 and 96 hpf.',
                    'Plot both curves, read <b>LC₅₀</b> and <b>EC₅₀</b>, and calculate the <b>teratogenic index = LC₅₀ / EC₅₀</b>.'
                ],
                treatmentTitle: 'Test compound',
                treatments: [
                    { id: 'e3', name: 'E3 medium (negative control)', short: 'Control', cls: 'Vehicle — must show ≥90% survival', color: '#64748b', unit: '', ref: 1, lc50: 1e9, ec50: 1e9, slope: 1, sign: 'none' },
                    { id: 'vpa', name: 'Sodium valproate', short: 'Valproate', cls: 'Known human teratogen', color: '#7c3aed', unit: 'µM', ref: 50, lc50: 9.4, ec50: 1.1, slope: 1.5, sign: 'spine' },
                    { id: 'ra', name: 'All-trans retinoic acid', short: 'Retinoic acid', cls: 'Classical teratogen', color: '#d97706', unit: 'nM', ref: 10, lc50: 12, ec50: 0.6, slope: 1.4, sign: 'axis' },
                    { id: 'etoh', name: 'Ethanol', short: 'Ethanol', cls: 'Narcotic — kills and deforms together', color: '#be123c', unit: '%', ref: 1, lc50: 2.4, ec50: 1.5, slope: 2.2, sign: 'mixed' },
                    { id: 'caf', name: 'Caffeine', short: 'Caffeine', cls: 'Weak, high-dose only', color: '#0d9488', unit: 'mM', ref: 1, lc50: 6.5, ec50: 4.4, slope: 2.4, sign: 'oedema' },
                    { id: 'asa', name: 'Ascorbic acid', short: 'Ascorbic acid', cls: 'Negative reference — non-toxic', color: '#16a34a', unit: 'mM', ref: 1, lc50: 120, ec50: 90, slope: 2.5, sign: 'none' },
                    { id: '34dca', name: '3,4-dichloroaniline', short: '3,4-DCA', cls: 'OECD positive control', color: '#dc2626', unit: 'mg/L', ref: 4, lc50: 1.1, ec50: 0.8, slope: 2.8, sign: 'mixed' }
                ],
                table: ['Compound', 'Conc.', 'Dead / 20', 'Malformed / 20', '% lethal', '% teratogenic'],
                tableTitle: 'FET scoring at 96 hpf',
                chart: true, chartTitle: 'Lethality and teratogenicity',
                chartEmpty: { xMin: 0.05, xMax: 50, yMin: 0, yMax: 100, logX: true, xLabel: 'Concentration (× reference)', yLabel: '% affected' },
                viva: [
                    { q: 'Which four end-points define lethality in OECD TG 236?', opts: ['Coagulation of the embryo, lack of somite formation, non-detachment of the tail, and absence of a heartbeat', 'Any malformation', 'Failure to hatch alone', 'Reduced pigmentation'], ans: 0, exp: 'Those four apical observations are the only ones that count as lethal under the guideline. Everything else — oedema, a bent spine, delayed hatching — is sublethal and is scored separately as a teratogenic effect.' },
                    { q: 'Why is the test limited to 96 h post-fertilisation?', opts: ['The embryo is not independently feeding before 120 hpf, so the test is a non-animal alternative under most regulations', 'The embryo dies after 96 h', 'The chemical degrades', 'The plate dries out'], ans: 0, exp: 'Staying inside the non-protected window is the regulatory basis of the whole assay. It is why the FET test is accepted as a replacement for the acute fish toxicity test on juveniles.' },
                    { q: 'What does a teratogenic index (LC₅₀/EC₅₀) much greater than 1 indicate?', opts: ['The compound causes malformations at concentrations well below those that kill — a specific teratogenic hazard', 'The compound is harmless', 'The compound is a general cytotoxin', 'The test failed'], ans: 0, exp: 'A high index separates a true teratogen from a general poison. Valproate and retinoic acid deform the embryo at a fraction of their lethal concentration; ethanol does not, because it kills and deforms over the same range.' },
                    { q: 'Why may a large or highly lipophilic chemical appear falsely non-toxic in this test?', opts: ['The chorion acts as a barrier and may prevent the chemical from reaching the embryo', 'Large molecules are always safe', 'The medium dissolves them', 'The scoring misses them'], ans: 0, exp: 'Limited chorion permeability is the best-known limitation of the FET test. For such compounds the chorion is sometimes removed enzymatically, or results are interpreted with that caveat stated.' },
                    { q: 'Why is 3,4-dichloroaniline included?', opts: ['It is the prescribed positive control: the test is only valid if it produces the expected lethality range', 'It is a teratogen of interest', 'It stains the embryos', 'It preserves the medium'], ans: 0, exp: 'Guideline validity criteria require ≥90% survival in the negative control and the expected response to the positive control. Without both, the run is discarded whatever the test compound did.' },
                    { q: 'Why is the medium renewed every 24 h?', opts: ['To hold the exposure concentration roughly constant against degradation, evaporation and uptake', 'To feed the embryos', 'To remove hatched larvae', 'To change the temperature'], ans: 0, exp: 'This is the semi-static design. Without renewal the actual exposure falls over 96 h and the LC₅₀ is overestimated — the measured concentration, not the nominal one, is what the result depends on.' }
                ],
                inferenceHint: 'Run the control first, then a full concentration series for one compound.'
            };
        }

        setup() {
            this.results = {};
            this.runNo = 0;
            this.di = 3;
            this.controls(`
                <div class="lab2-card-h"><span>Exposure concentration</span></div>
                <div class="lab2-field">
                    <label><span>Multiple of reference</span><b id="ze-c">1×</b></label>
                    <input type="range" id="ze-dose" min="0" max="6" step="1" value="3">
                </div>
                <p style="font-size:.72rem;color:#64748b;margin-top:8px">Run the whole series (0 → 30×) for one compound to build both curves. The reference concentration differs per compound and is shown on the readout.</p>`);
            this.ctrl.querySelector('#ze-dose').oninput = e => {
                this.di = +e.target.value;
                this.ctrl.querySelector('#ze-c').textContent = DOSES[this.di] + '×';
            };
            this.hotspots = [
                { x: PLATE.x, y: PLATE.y, w: PLATE.w, h: PLATE.h, label: 'Microscope field — 24-well plate, 96 hpf' },
                { x: UNIT.x, y: UNIT.y, w: UNIT.w, h: UNIT.h, label: 'FET scoring sheet' }
            ];
            this.resetAnimal();
        }

        resetAnimal() {
            this.gen = (this.gen || 0) + 1;
            this.busy = false;
            this.runNo++;
            this.phase = 'load';
            this.given = null;
            this.hpf = 0;
            this.scored = null;
            this.embryos = [];
            for (let i = 0; i < N; i++) {
                this.embryos.push({ x: 0, y: 0, seed: M.rand(0, 10), dead: false, mal: false, hatched: false, wob: M.rand(0, 6) });
            }
            this.setStep(0);
            this._refresh();
        }

        onSelect() { if (this.phase === 'load') this._refresh(); }

        _conc() { return DOSES[this.di]; }

        _label() {
            const t = this.given || this.tr;
            const c = this._conc();
            if (!t || t.id === 'e3' || c === 0) return 'control';
            return (c * t.ref).toFixed(c * t.ref < 1 ? 2 : 1) + ' ' + t.unit;
        }

        _refresh() {
            const b = this.busy;
            if (this.phase === 'load') {
                this.status(`20 embryos loaded. Expose to <b>${this.tr.short}</b> at <b>${this._label()}</b>.`);
                this.actions([{ label: '💧 Start 96 h exposure', primary: true, disabled: b, onClick: () => this._start() }]);
            } else if (this.phase === 'incubate') {
                this.status(`Incubating at 26 °C — <b>${this.hpf.toFixed(0)} hpf</b>.`);
                this.actions([{ label: 'Incubating…', disabled: true, onClick: () => { } }]);
            } else if (this.phase === 'score') {
                this.status('96 h reached. Score the plate under the stereomicroscope.');
                this.actions([{ label: '🔬 Score all end-points', primary: true, disabled: b, onClick: () => this._score() }]);
            } else if (this.phase === 'done') {
                const s = this.scored;
                this.status(`Scored: <b>${s.dead}</b> dead, <b>${s.mal}</b> malformed of ${N}.`);
                this.actions([{ label: '↺ Next concentration', primary: true, disabled: b, onClick: () => this.resetAnimal() }]);
            }
        }

        _start() {
            if (this.busy) return;
            this.given = this.tr;
            this.conc = this._conc();
            this.phase = 'incubate';
            this.setStep(3);
            const gen = this.gen;
            this.timeLapse(96 * 60, 5.5, {
                label: 'Incubation 96 h',
                onTick: (s, p) => { if (gen === this.gen) this.hpf = 96 * p; },
                onDone: () => {
                    if (gen !== this.gen) return;
                    this.hpf = 96;
                    this._develop();
                    this.phase = 'score';
                    this.setStep(4);
                    this._refresh();
                }
            });
            this._refresh();
        }

        /* decide the fate of each embryo from the concentration–response model */
        _develop() {
            const t = this.given, c = this.conc;
            const p = (c50) => c <= 0 ? 0.004 : 1 / (1 + Math.pow(c50 / c, t.slope * 1.6));
            const pL = M.clamp(p(t.lc50), 0, 0.99);
            const pM = M.clamp(p(t.ec50), 0, 0.99);
            this.embryos.forEach(e => {
                e.dead = Math.random() < pL;
                e.mal = !e.dead && Math.random() < pM;
                e.hatched = !e.dead && !(e.mal && Math.random() < 0.6);
                e.sign = e.mal ? t.sign : 'none';
            });
        }

        _score() {
            if (this.busy) return;
            const dead = this.embryos.filter(e => e.dead).length;
            const mal = this.embryos.filter(e => e.mal).length;
            const t = this.given, c = this.conc;
            this.scored = { dead, mal };
            (this.results[t.id] = this.results[t.id] || []).push({
                c, dead, mal, pl: dead / N * 100, pm: mal / N * 100
            });
            this.addRow([
                `<b>${t.short}</b>`, this._label(), String(dead), String(mal),
                `<b style="color:${dead > N / 2 ? '#be123c' : '#475569'}">${(dead / N * 100).toFixed(0)}%</b>`,
                `<b style="color:${mal > N / 4 ? '#b45309' : '#475569'}">${(mal / N * 100).toFixed(0)}%</b>`
            ], dead > N / 2 ? 'down' : (mal > N / 4 ? '' : 'up'));
            this.markDone(t.id);
            this.toast(`${t.short} ${this._label()}: ${dead} dead, ${mal} malformed.`, dead > N / 2 ? 'warn' : 'info');
            this.phase = 'done';
            this.setStep(5);
            this._refresh();
            this._chart();
            this._infer();
        }

        /* interpolate the concentration giving 50% from the recorded points */
        _fifty(rows, key) {
            const pts = rows.filter(r => r.c > 0).sort((a, b) => a.c - b.c);
            for (let i = 1; i < pts.length; i++) {
                const a = pts[i - 1], b = pts[i];
                if (a[key] < 50 && b[key] >= 50) {
                    const f = (50 - a[key]) / (b[key] - a[key]);
                    return Math.pow(10, Math.log10(a.c) + f * (Math.log10(b.c) - Math.log10(a.c)));
                }
            }
            return null;
        }

        _chart() {
            const series = [];
            Object.keys(this.results).forEach(id => {
                const t = this.cfg.treatments.find(x => x.id === id);
                const rows = this.results[id].filter(r => r.c > 0).sort((a, b) => a.c - b.c);
                if (!rows.length) return;
                series.push({ name: t.short + ' lethal', color: t.color, type: 'line', markers: true, points: rows.map(r => [r.c, r.pl]) });
                series.push({ name: t.short + ' malformed', color: t.color, type: 'line', dashed: true, markers: true, points: rows.map(r => [r.c, r.pm]) });
            });
            this.chart.draw(Object.assign({}, this.cfg.chartEmpty, {
                series, annotations: [{ y: 50, text: '50%', color: '#64748b' }]
            }));
        }

        _infer() {
            const R = this.results, T = this.cfg.treatments;
            let html = '', notes = [];
            T.forEach(t => {
                const rows = R[t.id];
                if (!rows || t.id === 'e3') return;
                const lc = this._fifty(rows, 'pl'), ec = this._fifty(rows, 'pm');
                html += `<div class="kv"><span>${t.short} LC₅₀ / EC₅₀ (×ref)</span><span>${lc ? lc.toFixed(2) : '—'} / ${ec ? ec.toFixed(2) : '—'}</span></div>`;
                if (lc && ec) {
                    const ti = lc / ec;
                    html += `<div class="kv"><span>${t.short} teratogenic index</span><span><b>${ti.toFixed(1)}</b></span></div>`;
                    notes.push(ti > 3
                        ? `<b>${t.short}</b> deforms at roughly ${ti.toFixed(0)}× below its lethal concentration — a specific teratogenic hazard, not general cytotoxicity.`
                        : `<b>${t.short}</b> gives a teratogenic index of only ${ti.toFixed(1)}: malformation and death track together, the signature of a general poison rather than a selective teratogen.`);
                }
            });
            if (R.e3) {
                const ctl = R.e3[R.e3.length - 1];
                notes.unshift(ctl.dead <= 2
                    ? `Negative control survival is ${(100 - ctl.pl).toFixed(0)}% — the run meets the ≥90% validity criterion.`
                    : `<b>Negative control survival is only ${(100 - ctl.pl).toFixed(0)}%</b>, below the 90% validity criterion. The run would be discarded.`);
            } else {
                notes.unshift('Run the <b>negative control</b> first — the guideline requires ≥90% survival for the test to be valid.');
            }
            if (!R['34dca']) notes.push('The positive control, 3,4-dichloroaniline, should also be run to confirm the batch of embryos responds as expected.');
            this.infer(html + (notes.length ? `<p style="margin-top:8px">${notes.join(' ')}</p>` : ''));
        }

        /* ---------- simulation ---------- */
        update(dt) {
            this.hud('l', [
                { k: 'Plate', v: 'run #' + this.runNo + ' · ' + N + ' embryos' },
                { k: 'Compound', v: this.given ? this.given.short : (this.tr ? this.tr.short : '—') }
            ]);
            this.hud('r', [
                { k: 'Conc.', v: this._label() },
                { k: 'Age', v: this.hpf.toFixed(0) + ' hpf' },
                {
                    k: 'Stage',
                    v: this.hpf < 24 ? 'somites' : this.hpf < 48 ? 'tail bud' : this.hpf < 72 ? 'heartbeat' : 'hatching',
                    tone: this.hpf >= 96 ? 'good' : ''
                }
            ]);
        }

        /* ---------- drawing ---------- */
        draw(ctx) {
            this._plate(ctx);
            this._sheet(ctx);
        }

        _plate(ctx) {
            const p = PLATE;
            G.shadow(ctx, p.x + p.w / 2, p.y + p.h + 6, p.w * 0.5, 12, 0.45);
            G.metal(ctx, p.x, p.y, p.w, p.h, { r: 10, tone: 'chrome' });
            G.text(ctx, '24-WELL PLATE — ONE EMBRYO PER WELL, E3 MEDIUM', p.x + 14, p.y - 10,
                { size: 9, color: 'rgba(226,232,240,0.75)', weight: 800 });

            const cols = 5, rows = 4, cw = p.w / cols, ch = (p.h - 20) / rows;
            this.embryos.forEach((e, i) => {
                if (i >= cols * rows) return;
                const cx = p.x + cw * (i % cols) + cw / 2;
                const cy = p.y + 16 + ch * Math.floor(i / cols) + ch / 2;
                const r = Math.min(cw, ch) / 2 - 7;
                const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, 2, cx, cy, r);
                g.addColorStop(0, '#f4faf7'); g.addColorStop(1, '#ccdcd5');
                ctx.fillStyle = g;
                ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
                if (this.given && this.given.id !== 'e3' && this.conc > 0) {
                    ctx.fillStyle = G.hexA(this.given.color, 0.1);
                    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
                }
                ctx.strokeStyle = 'rgba(15,23,42,0.4)'; ctx.lineWidth = 1.4;
                ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
                this._embryo(ctx, cx, cy, Math.min(r * 0.92, 24), e);
            });
        }

        _embryo(ctx, cx, cy, r, e) {
            const t = performance.now() / 1000;
            const hpf = this.hpf;
            ctx.save();
            ctx.translate(cx, cy);

            if (e.dead && hpf >= 96) {
                // coagulated: opaque white ball
                ctx.fillStyle = 'rgba(248,250,252,0.95)';
                ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2); ctx.fill();
                ctx.strokeStyle = 'rgba(100,116,139,0.6)'; ctx.lineWidth = 1;
                ctx.stroke();
                ctx.fillStyle = 'rgba(148,163,184,0.55)';
                for (let k = 0; k < 7; k++) {
                    const a = k * 1.1 + e.seed;
                    ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.3, r * 0.14, 0, Math.PI * 2); ctx.fill();
                }
                G.text(ctx, 'coagulated', 0, r * 0.95, { size: 7, color: '#be123c', weight: 800, align: 'center' });
                ctx.restore();
                return;
            }

            // chorion, until hatching
            if (hpf < 72 || !e.hatched) {
                ctx.strokeStyle = 'rgba(203,213,225,0.9)'; ctx.lineWidth = 1.2;
                ctx.beginPath(); ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2); ctx.stroke();
            }

            if (hpf < 20) {
                // early: yolk ball with a cap of cells
                ctx.fillStyle = 'rgba(253,230,138,0.9)';
                ctx.beginPath(); ctx.arc(0, 2, r * 0.56, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = 'rgba(226,232,240,0.85)';
                ctx.beginPath(); ctx.ellipse(0, -r * 0.3, r * 0.4, r * 0.22, 0, 0, Math.PI * 2); ctx.fill();
            } else {
                // yolk
                ctx.fillStyle = 'rgba(253,230,138,0.9)';
                ctx.beginPath(); ctx.ellipse(-r * 0.12, r * 0.22, r * 0.44, r * 0.32, 0, 0, Math.PI * 2); ctx.fill();
                // oedema shows as a clear swelling over the yolk / pericardium
                if (e.mal && (e.sign === 'oedema' || e.sign === 'mixed') && hpf > 48) {
                    ctx.fillStyle = 'rgba(186,230,253,0.65)';
                    ctx.beginPath(); ctx.ellipse(-r * 0.3, r * 0.05, r * 0.34, r * 0.26, 0, 0, Math.PI * 2); ctx.fill();
                }
                // body curled round the yolk, bent if malformed
                const bend = e.mal && (e.sign === 'spine' || e.sign === 'axis' || e.sign === 'mixed') ? 1 : 0;
                const wig = e.hatched && hpf >= 96 ? Math.sin(t * 3 + e.wob) * 0.12 : 0;
                ctx.strokeStyle = 'rgba(100,116,139,0.9)';
                ctx.lineWidth = r * 0.17;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(-r * 0.42, -r * 0.2);
                if (bend) {
                    ctx.quadraticCurveTo(r * 0.1, -r * 0.75, r * 0.1, -r * 0.05);
                    ctx.quadraticCurveTo(r * 0.12, r * 0.5, r * 0.56, r * 0.3);
                } else {
                    ctx.quadraticCurveTo(r * 0.3, -r * 0.55 + wig * r, r * 0.62, -r * 0.05 + wig * r);
                }
                ctx.stroke();
                // head and eye
                ctx.fillStyle = 'rgba(148,163,184,0.95)';
                ctx.beginPath(); ctx.arc(-r * 0.42, -r * 0.2, r * 0.17, 0, Math.PI * 2); ctx.fill();
                if (hpf > 48) {
                    ctx.fillStyle = '#0f172a';
                    ctx.beginPath(); ctx.arc(-r * 0.46, -r * 0.22, r * 0.07, 0, Math.PI * 2); ctx.fill();
                }
                // beating heart from 48 hpf
                if (hpf > 48) {
                    const b = (Math.sin(t * 5 + e.seed) + 1) / 2;
                    ctx.fillStyle = `rgba(225,29,72,${0.5 + b * 0.4})`;
                    ctx.beginPath(); ctx.arc(-r * 0.3, 0, r * 0.08 * (1 + b * 0.25), 0, Math.PI * 2); ctx.fill();
                }
            }

            if (hpf >= 96) {
                const lab = e.mal
                    ? ({ spine: 'bent spine', axis: 'axis defect', oedema: 'oedema', mixed: 'oedema + bend', none: 'malformed' })[e.sign] || 'malformed'
                    : (e.hatched ? 'normal' : 'unhatched');
                G.text(ctx, lab, 0, r * 0.98, {
                    size: 7, weight: 800, align: 'center',
                    color: e.mal ? '#b45309' : (e.hatched ? '#15803d' : '#64748b')
                });
            }
            ctx.restore();
        }

        _sheet(ctx) {
            const u = UNIT, s = this.scored;
            G.shadow(ctx, u.x + u.w / 2, u.y + u.h + 2, u.w * 0.55, 10, 0.5);
            const g = ctx.createLinearGradient(0, u.y, 0, u.y + u.h);
            g.addColorStop(0, '#e8edf2'); g.addColorStop(0.1, '#cfd8e1'); g.addColorStop(1, '#8b97a4');
            ctx.fillStyle = g; G.rr(ctx, u.x, u.y, u.w, u.h, 10); ctx.fill();
            ctx.strokeStyle = 'rgba(15,23,42,0.3)'; ctx.lineWidth = 1; ctx.stroke();
            [[u.x + 10, u.y + 10], [u.x + u.w - 10, u.y + 10], [u.x + 10, u.y + u.h - 10], [u.x + u.w - 10, u.y + u.h - 10]]
                .forEach(([x, y]) => G.screw(ctx, x, y, 3.5));
            G.text(ctx, 'FET SCORING STATION', u.x + 22, u.y + 26, { size: 11, weight: 800, color: '#1e293b' });
            G.text(ctx, 'OECD TG 236 · FISH EMBRYO ACUTE TOXICITY', u.x + 22, u.y + 40, { size: 8, weight: 700, color: '#64748b' });
            G.metal(ctx, u.x + 18, u.y + 50, u.w - 36, u.h - 70, { r: 8, tone: 'dark' });

            G.lcd(ctx, u.x + 32, u.y + 62, 156, 46, this.hpf.toFixed(0) + ' h',
                { label: 'AGE (hpf)', color: this.hpf >= 96 ? '#4ade80' : '#34f5c5' });
            G.lcd(ctx, u.x + 200, u.y + 62, 154, 46, this._label(),
                { label: 'EXPOSURE', color: '#8ab4ff' });
            G.lcd(ctx, u.x + 32, u.y + 120, 156, 46, s ? s.dead + ' / ' + N : '-- / ' + N,
                { label: 'LETHAL', color: s && s.dead > N / 2 ? '#fb7185' : '#34f5c5' });
            G.lcd(ctx, u.x + 200, u.y + 120, 154, 46, s ? s.mal + ' / ' + N : '-- / ' + N,
                { label: 'MALFORMED', color: s && s.mal > N / 4 ? '#fbbf24' : '#34f5c5' });

            // the four lethal end-points, as a checklist
            G.text(ctx, 'LETHAL END-POINTS (TG 236)', u.x + 34, u.y + 186, { size: 8, color: '#94a3b8', weight: 800 });
            ['Coagulation', 'No somites', 'Tail not detached', 'No heartbeat'].forEach((lab, i) => {
                const yy = u.y + 204 + i * 17;
                const on = !!(s && s.dead > 0);
                G.led(ctx, u.x + 42, yy, 4.5, on ? '#ef4444' : '#334155', on);
                G.text(ctx, lab, u.x + 54, yy + 3.5, { size: 8, color: '#cbd5e1', weight: 600 });
            });
            G.text(ctx, 'TERATOGENIC', u.x + 216, u.y + 186, { size: 8, color: '#94a3b8', weight: 800 });
            ['Pericardial oedema', 'Yolk sac oedema', 'Bent spine / axis', 'Not hatched'].forEach((lab, i) => {
                const yy = u.y + 204 + i * 17;
                const on = !!(s && s.mal > 0);
                G.led(ctx, u.x + 224, yy, 4.5, on ? '#f59e0b' : '#334155', on);
                G.text(ctx, lab, u.x + 236, yy + 3.5, { size: 8, color: '#cbd5e1', weight: 600 });
            });

            if (this.phase === 'incubate') {
                const bx = u.x + 32, by = u.y + 278, bw = u.w - 64;
                ctx.fillStyle = 'rgba(15,23,42,0.6)'; G.rr(ctx, bx, by, bw, 7, 3.5); ctx.fill();
                ctx.fillStyle = '#34f5c5'; G.rr(ctx, bx, by, bw * (this.hpf / 96), 7, 3.5); ctx.fill();
                [24, 48, 72].forEach(h => {
                    ctx.fillStyle = '#94a3b8';
                    ctx.fillRect(bx + bw * (h / 96) - 1, by - 3, 2, 13);
                });
            }
        }
    }

    LAB.register(47, ZfEmbryo);
})();
