/**
 * EXP 33 — Analgesic activity: Acetic acid induced writhing test
 * PCI Syllabus 2026 — Systemic Pharmacology II, practical 1 (writhing component).
 *
 * 0.6% v/v acetic acid i.p. causes a peritoneal inflammatory response in which
 * prostaglandins sensitise visceral nociceptors. The mouse shows a characteristic
 * writhe: abdominal constriction, trunk stretched, hind limbs extended. Writhes are
 * counted for 20 min from 5 min after the acid. This is a chemical, inflammatory,
 * visceral pain model, so unlike the thermal tests it detects NSAIDs strongly.
 */
(function () {
    const { M, G, Rodent } = LAB;

    const BOX = { x: 300, y: 196, w: 380, h: 220 };     // glass observation box
    const FLOOR = BOX.y + BOX.h - 16;
    const COUNT_FROM = 5, COUNT_TO = 25;                 // min after acid
    const ACID = 'acetic acid 0.6% v/v, 10 mL/kg i.p.';

    class Writher extends Rodent {
        constructor(o) { super(o); this.writhe = 0; }
    }

    class Writhing extends LAB.LabEngine {
        config() {
            return {
                room: { benchY: 440 },
                tray: { x: 40, y: 520 },
                steps: [
                    'Place the mouse in the observation chamber and allow it to acclimatise.',
                    'Select a treatment group and give the <b>pretreatment</b>.',
                    'Wait <b>30 min</b> for the pretreatment to take effect.',
                    `Inject <b>${ACID}</b>.`,
                    'Wait <b>5 min</b>, then count writhes for <b>20 min</b>.',
                    'Compare mean writhe counts and calculate <b>% inhibition</b> against the control.'
                ],
                treatmentTitle: 'Pretreatment groups',
                treatments: [
                    { id: 'saline', name: 'Normal saline 10 mL/kg i.p.', short: 'Saline', cls: 'Vehicle control', color: '#64748b', inhib: 0 },
                    { id: 'aspirin', name: 'Aspirin 100 mg/kg p.o.', short: 'Aspirin', cls: 'Non-selective COX inhibitor', color: '#d97706', inhib: 0.56 },
                    { id: 'indometh', name: 'Indomethacin 10 mg/kg i.p.', short: 'Indometh.', cls: 'Potent non-selective COX inhibitor', color: '#be123c', inhib: 0.72 },
                    { id: 'morphine', name: 'Morphine 5 mg/kg s.c.', short: 'Morphine', cls: 'μ-opioid agonist', color: '#0d9488', inhib: 0.85 }
                ],
                table: ['Group', 'Mouse', 'Writhes / 20 min', '% inhibition'],
                tableTitle: 'Writhe counts',
                chart: true, chartTitle: 'Mean writhes per 20 min',
                chartEmpty: { xMin: 0, xMax: 5, yMin: 0, yMax: 60, xLabel: 'Group', yLabel: 'Writhes / 20 min' },
                viva: [
                    { q: 'What constitutes one writhe?', opts: ['A single sneeze', 'Abdominal constriction with trunk stretching and extension of the hind limbs', 'Any movement of the mouse', 'Grooming of the face'], ans: 1, exp: 'The complete writhe is a stereotyped sequence: the abdomen is constricted, the trunk is stretched along the floor and one or both hind limbs are extended backwards. Partial movements are not counted.' },
                    { q: 'Why does aspirin work well here but not in the tail-flick test?', opts: ['The dose is higher', 'Acetic acid pain is prostaglandin-mediated inflammatory visceral pain, which NSAIDs suppress', 'Aspirin is only absorbed intraperitoneally', 'The tail has no nociceptors'], ans: 1, exp: 'Acetic acid releases prostaglandins and other mediators into the peritoneum, sensitising visceral nociceptors. NSAIDs block prostaglandin synthesis and so reduce writhing. Acute thermal tail pain is not prostaglandin-dependent.' },
                    { q: 'Why is counting started 5 minutes after the acetic acid injection?', opts: ['To allow the acid to distribute and the response to develop, giving a steady writhing rate', 'To let the drug be excreted', 'To allow the mouse to sleep', 'There is no reason'], ans: 0, exp: 'Writhing begins after a short latent period and then proceeds at a fairly constant rate. Counting from 5 to 25 min avoids the irregular onset phase and gives reproducible counts.' },
                    { q: 'A criticism of the writhing test is that it:', opts: ['Is highly specific for analgesics', 'Gives false positives with any drug that reduces spontaneous movement, such as sedatives and muscle relaxants', 'Cannot be performed in mice', 'Requires anaesthesia'], ans: 1, exp: 'The endpoint is a movement. Anything that impairs movement — sedatives, muscle relaxants, antihistamines — reduces the count without being analgesic. Confirmation in a second model is therefore essential.' },
                    { q: 'Percentage inhibition of writhing is calculated as:', opts: ['(Control mean − Test mean) / Control mean × 100', 'Test mean / Control mean × 100', 'Control mean − Test mean', '(Test − Control) / Test × 100'], ans: 0, exp: 'The reduction in writhes relative to the vehicle control group is expressed as a percentage of the control count.' }
                ],
                inferenceHint: 'Pretreat, wait 30 min, give the acetic acid, then count writhes from 5 to 25 min.'
            };
        }

        setup() {
            this.results = {};
            this.mouseNo = 0;
            this.hotspots = [
                { x: BOX.x, y: BOX.y, w: BOX.w, h: BOX.h, label: 'Glass observation chamber' },
                { x: 718, y: 232, w: 150, h: 92, label: 'Tally counter — one click per complete writhe' }
            ];
            this.resetAnimal();
        }

        resetAnimal() {
            this.mouseNo++;
            this.mouse = new Writher({ x: BOX.x + BOX.w / 2, y: FLOOR, scale: 1.2, kind: 'mouse', facing: -1 });
            this.mouse.groundY = FLOOR;
            this.mouse.set({ sniff: 1, walk: 0.3 });
            this.phase = 'pretreat';
            this.pre = null;
            this.acidMin = null;
            this.count = 0;
            this.expected = 0;
            this.nextWrithe = 0;
            this.setStep(0);
            this._refresh();
        }

        _refresh() {
            const busy = this.busy, ph = this.phase;
            if (ph === 'pretreat') {
                this.status('Select a pretreatment group and give the dose.');
                this.actions([{ label: '💉 Load & give pretreatment', primary: true, disabled: busy, onClick: () => this.autoInject() }]);
            } else if (ph === 'absorb') {
                this.status(`<b>${this.pre.short}</b> given. Allow <b>30 min</b> for absorption before the acid.`);
                this.actions([{ label: '⏩ Wait 30 min', primary: true, disabled: busy, onClick: () => this.absorb() }]);
            } else if (ph === 'acid') {
                this.status(`Now inject <b>${ACID}</b> into the peritoneal cavity.`);
                this.actions([{ label: '💉 Inject acetic acid', primary: true, disabled: busy, onClick: () => this.giveAcid() }]);
            } else if (ph === 'latent') {
                this.status('Acid given. Allow the <b>5 min</b> latent period before counting.');
                this.actions([{ label: '⏩ Wait 5 min', primary: true, disabled: busy, onClick: () => this.latent() }]);
            } else if (ph === 'count') {
                this.status('Counting writhes for <b>20 min</b> — watch for abdominal constriction with hind-limb extension.');
                this.actions([{ label: '▶ Count for 20 min', primary: true, disabled: busy, onClick: () => this.runCount() }]);
            } else {
                this.status('Count complete for this mouse. Take a <b>fresh mouse</b> for the next group.');
                this.actions([{ label: '↺ Next mouse', primary: true, disabled: busy, onClick: () => this.resetAnimal() }]);
            }
        }

        getInjectZone() {
            if (this.phase !== 'pretreat' && this.phase !== 'acid') return null;
            const oral = this.phase === 'pretreat' && this.tr && this.tr.id === 'aspirin';
            return {
                x: this.mouse.x + (oral ? -34 : -8),
                y: this.mouse.y - (oral ? 26 : 14),
                r: 26,
                label: oral ? 'Mouth (oral gavage)' : 'Lower left quadrant (i.p.)',
                angle: Math.PI / 2 - 0.4
            };
        }
        onSelect() { if (this.phase === 'pretreat') this._refresh(); }

        onInjected(tr) {
            if (this.phase === 'pretreat') {
                this.pre = tr;
                this.floatText(this.mouse.x, this.mouse.y - 60, `${tr.short} given`, '#fde68a');
                this.phase = 'absorb';
                this.setStep(2);
            } else {
                this._acidGiven();
            }
            setTimeout(() => this._refresh(), 900);
        }

        absorb() {
            this.timeLapse(30, 3.2, {
                label: 'Absorbing',
                onDone: () => { this.phase = 'acid'; this.setStep(3); this._refresh(); }
            });
            this._refresh();
        }

        giveAcid() { this._acidGiven(); }

        _acidGiven() {
            this.acidMin = 0;
            this.floatText(this.mouse.x, this.mouse.y - 60, 'Acetic acid 0.6% i.p.', '#fca5a5');
            this.toast('Acetic acid injected — allow the 5 min latent period.', 'info');
            // the expected count for this animal, from the control rate and the pretreatment
            const base = M.clamp(M.gauss(48, 5), 30, 64);
            this.expected = Math.round(base * (1 - (this.pre ? this.pre.inhib : 0)) * M.rand(0.9, 1.1));
            this.phase = 'latent';
            this.setStep(4);
        }

        latent() {
            this.timeLapse(COUNT_FROM, 2.0, {
                label: 'Latent period',
                onTick: (s, p) => { this.acidMin = COUNT_FROM * p; },
                onDone: () => { this.acidMin = COUNT_FROM; this.phase = 'count'; this._refresh(); }
            });
            this._refresh();
        }

        runCount() {
            this.count = 0;
            this.nextWrithe = 0;
            const span = COUNT_TO - COUNT_FROM;
            this.timeLapse(span, 9, {
                label: 'Counting',
                onTick: (s, p) => { this.acidMin = COUNT_FROM + span * p; },
                onDone: () => this._finish()
            });
            this._refresh();
        }

        _finish() {
            const g = this.pre;
            const n = this.count;
            const ctrl = this.results.saline ? M.mean(this.results.saline) : null;
            const inh = (ctrl && g.id !== 'saline') ? M.clamp((ctrl - n) / ctrl * 100, -20, 100) : null;
            this.addRow(
                [`<b>${g.short}</b>`, 'M' + this.mouseNo, `<b>${n}</b>`, inh === null ? '—' : `${inh.toFixed(0)}%`],
                inh !== null && inh > 30 ? 'up' : ''
            );
            (this.results[g.id] = this.results[g.id] || []).push(n);
            this.toast(`<b>${n}</b> writhes in 20 min${inh === null ? '' : ` — ${inh.toFixed(0)}% inhibition`}`, inh !== null && inh > 30 ? 'success' : 'info');
            this.phase = 'done';
            this.setStep(5);
            this.markDone(g.id);
            this._chart(); this._infer();
            this._refresh();
        }

        _chart() {
            const ts = this.cfg.treatments.filter(t => this.results[t.id]);
            this.chart.draw({
                xMin: 0, xMax: Math.max(5, ts.length + 1), yMin: 0, yMax: 60,
                xLabel: 'Group', yLabel: 'Writhes / 20 min', barCount: ts.length,
                series: ts.map((t, i) => ({
                    name: t.short, color: t.color, type: 'bar',
                    points: [[i + 1, M.mean(this.results[t.id])]], labels: true
                }))
            });
        }

        _infer() {
            const R = this.results;
            const rows = this.cfg.treatments.filter(t => R[t.id]).map(t =>
                `<div class="kv"><span>${t.short} — mean writhes</span><span>${M.mean(R[t.id]).toFixed(1)} (n=${R[t.id].length})</span></div>`
            ).join('');
            const n = [];
            if (R.saline && (R.aspirin || R.indometh)) n.push('The NSAIDs markedly reduce writhing — acetic acid pain is <b>prostaglandin-mediated</b>, so COX inhibition is effective here even though the same drugs fail in the thermal tests.');
            if (R.morphine) n.push('Morphine also suppresses writhing, acting centrally; it is effective in both chemical and thermal models.');
            if (!R.saline) n.push('Run the <b>saline control</b> group — % inhibition cannot be calculated without it.');
            this.infer(rows + (n.length ? `<p style="margin-top:8px">${n.join(' ')}</p>` : ''));
        }

        update(dt) {
            const m = this.mouse;
            const counting = this.phase === 'count' && this.busy;
            // writhe timing: spread the expected number across the 20 min window
            if (counting && this.expected > 0) {
                this.nextWrithe -= dt;
                if (this.nextWrithe <= 0) {
                    const remainingReal = Math.max(0.3, 9 * (1 - (this.acidMin - COUNT_FROM) / (COUNT_TO - COUNT_FROM)));
                    const remainingN = Math.max(1, this.expected - this.count);
                    this.nextWrithe = M.clamp(remainingReal / remainingN, 0.12, 2.4);
                    if (this.count < this.expected) {
                        this.count++;
                        m.writhe = 1;
                        this.tw.add(0.75, e => { m.writhe = 1 - e; }, { ease: LAB.ease.out });
                        this.floatText(m.x + M.rand(-14, 14), m.y - 54, 'writhe', 'rgba(251,113,133,0.9)');
                    }
                }
            }
            const w = m.writhe || 0;
            m.set({
                hunch: 0.25 + w * 0.75,
                crouch: 0.2 + w * 0.6,
                walk: counting ? (1 - w) * 0.25 : 0.3,
                sniff: counting ? 0.3 : 1
            });
            if (counting && Math.random() < dt * 0.6) {
                m.goTarget = M.rand(BOX.x + 50, BOX.x + BOX.w - 50);
            }
            if (m.goTarget) {
                const d = m.goTarget - m.x;
                if (Math.abs(d) > 3) { m.x += Math.sign(d) * Math.min(Math.abs(d), dt * 22) * (1 - w); m.facing = Math.sign(d) || -1; }
            }
            m.update(dt);
            const rate = this.acidMin > COUNT_FROM ? this.count / Math.max(0.1, this.acidMin - COUNT_FROM) : 0;
            this.hud('l', [{ k: 'Mouse', v: '#' + this.mouseNo }, { k: 'Pretreatment', v: this.pre ? this.pre.short : 'none' }]);
            this.hud('r', [
                { k: 'Writhes', v: String(this.count), tone: this.count > 30 ? 'bad' : 'good' },
                { k: 'Rate', v: rate.toFixed(1) + ' /min' },
                { k: 'After acid', v: this.acidMin === null ? '—' : Math.round(this.acidMin) + ' min' }
            ]);
        }

        draw(ctx) {
            this._boxBack(ctx);
            this.mouse.draw(ctx);
            this._boxFront(ctx);
            this._counter(ctx);
        }

        _boxBack(ctx) {
            const { x, y, w, h } = BOX;
            G.shadow(ctx, x + w / 2, y + h + 10, w * 0.52, 11, 0.45);
            // bedding / floor
            ctx.fillStyle = '#e8e2d4'; G.rr(ctx, x + 5, FLOOR - 4, w - 10, 22, 4); ctx.fill();
            ctx.fillStyle = 'rgba(160,145,115,0.35)';
            for (let i = 0; i < 26; i++) {
                const px = x + 12 + (i * 37) % (w - 24), py = FLOOR + 2 + (i % 3) * 5;
                G.rr(ctx, px, py, 7, 2.2, 1); ctx.fill();
            }
        }

        _boxFront(ctx) {
            const { x, y, w, h } = BOX;
            G.glass(ctx, x, y, w, h, { r: 7, tint: 'rgba(205,230,245,0.06)', edge: 'rgba(225,240,255,0.6)' });
            G.metal(ctx, x - 5, y - 8, w + 10, 11, { r: 3, tone: 'steel' });
            G.text(ctx, 'OBSERVATION CHAMBER', x + 14, y - 12, { size: 9, color: '#334155', weight: 800 });
        }

        _counter(ctx) {
            const x = 712, y = 226;
            G.metal(ctx, x, y, 158, 96, { r: 7, tone: 'dark' });
            G.lcd(ctx, x + 12, y + 14, 134, 44, String(this.count).padStart(3, '0'), { label: 'WRITHE COUNT', color: '#fb7185' });
            G.text(ctx, this.phase === 'count' ? 'COUNTING' : 'STANDBY', x + 79, y + 76, { size: 9, color: this.phase === 'count' ? '#4ade80' : '#64748b', weight: 800, align: 'center' });
            G.led(ctx, x + 136, y + 76, 5, '#22c55e', this.phase === 'count');
        }
    }

    LAB.register(33, Writhing);
})();
