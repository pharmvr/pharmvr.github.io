/**
 * EXP 37 — Antiulcer activity: pylorus ligation (Shay rat) and indomethacin models
 * PCI Syllabus 2026 — Systemic Pharmacology II, practical 9.
 *
 * Pylorus ligation causes accumulation of gastric secretion; the retained acid and
 * pepsin digest the rumenal mucosa over 19 h. Indomethacin instead removes the
 * cytoprotective prostaglandins. The stomach is opened along the greater curvature
 * and lesions are scored, and the aspirated juice gives volume, pH and acid output.
 */
(function () {
    const { M, G } = LAB;

    const STOM = { x: 470, y: 250 };     // centre of the dissected stomach drawing

    class AntiUlcer extends LAB.LabEngine {
        config() {
            return {
                room: { benchY: 452 },
                tray: { x: 40, y: 520 },
                steps: [
                    'Fast the rat for <b>24 h</b> with free access to water.',
                    'Select a treatment group and give the dose <b>30 min before</b> the ulcerogenic procedure.',
                    'Apply the model: <b>pylorus ligation</b> under anaesthesia, or <b>indomethacin 20 mg/kg p.o.</b>',
                    'Maintain for <b>19 h</b> (pylorus ligation) or <b>6 h</b> (indomethacin).',
                    'Open the stomach along the greater curvature, rinse, and <b>score the lesions</b>.',
                    'Measure gastric volume, pH and total acidity; calculate the <b>ulcer index</b> and <b>% protection</b>.'
                ],
                treatmentTitle: 'Treatment groups',
                treatments: [
                    { id: 'control', name: 'Normal saline 10 mL/kg p.o.', short: 'Control', cls: 'Ulcerogenic control', color: '#be123c', prot: 0 },
                    { id: 'omep', name: 'Omeprazole 20 mg/kg p.o.', short: 'Omeprazole', cls: 'Proton pump inhibitor', color: '#0d9488', prot: 0.78 },
                    { id: 'ranit', name: 'Ranitidine 50 mg/kg p.o.', short: 'Ranitidine', cls: 'H₂ receptor antagonist', color: '#6366f1', prot: 0.62 },
                    { id: 'sucral', name: 'Sucralfate 500 mg/kg p.o.', short: 'Sucralfate', cls: 'Cytoprotective — adherent barrier', color: '#d97706', prot: 0.48 }
                ],
                table: ['Group', 'Model', 'Volume (mL)', 'pH', 'Ulcer index', '% protection'],
                tableTitle: 'Gastric parameters and ulcer index',
                chart: true, chartTitle: 'Ulcer index by group',
                chartEmpty: { xMin: 0, xMax: 5, yMin: 0, yMax: 28, xLabel: 'Group', yLabel: 'Ulcer index' },
                viva: [
                    { q: 'Why does pylorus ligation produce ulcers?', opts: ['The ligature cuts off the blood supply', 'Gastric secretion cannot leave the stomach, so accumulated acid and pepsin digest the rumenal mucosa', 'It causes infection', 'It stimulates prostaglandin release'], ans: 1, exp: 'Shay’s model works by retention. Acid and pepsin accumulate against a mucosa that has no food to buffer them, and autodigestion of the rumenal portion follows within about 19 h.' },
                    { q: 'Why is the rat fasted for 24 h beforehand?', opts: ['To empty the stomach so that food neither buffers the acid nor obscures the lesions', 'To make the animal lighter', 'To increase prostaglandin synthesis', 'To prevent anaesthesia'], ans: 0, exp: 'Residual food buffers acid, alters secretion volume and makes lesion scoring unreliable. Water is allowed because dehydration itself alters secretion.' },
                    { q: 'The mechanism of indomethacin-induced ulceration is:', opts: ['Inhibition of COX-1, removing the prostaglandins that maintain mucus, bicarbonate and mucosal blood flow', 'Direct caustic burn only', 'Stimulation of gastrin release', 'Blockade of H₂ receptors'], ans: 0, exp: 'Prostaglandin E₂ maintains the mucus-bicarbonate barrier and mucosal perfusion. COX-1 inhibition withdraws that defence, so the normal acid load becomes ulcerogenic.' },
                    { q: 'Why does sucralfate reduce lesions without raising gastric pH?', opts: ['It is a physical cytoprotective agent, polymerising in acid to coat the ulcer base; it does not inhibit secretion', 'It neutralises all the acid', 'It blocks the proton pump', 'It is an antibiotic'], ans: 0, exp: 'Sucralfate requires an acid pH to polymerise and bind to the ulcer crater. Protection with an unchanged pH is the signature of a cytoprotective rather than an antisecretory drug.' },
                    { q: 'Total acidity of the aspirated juice is determined by:', opts: ['Titration with 0.01 N NaOH using Topfer’s reagent and phenolphthalein', 'Weighing the sample', 'Counting the lesions', 'Measuring the volume alone'], ans: 0, exp: 'Free acidity is titrated to the Topfer’s reagent endpoint and total acidity to the phenolphthalein endpoint, expressed as mEq/L and multiplied by volume for acid output.' }
                ],
                inferenceHint: 'Treat, apply the model, maintain, then open the stomach and score.'
            };
        }

        setup() {
            this.results = {};
            this.ratNo = 0;
            this.model = 'pylorus';
            this.hotspots = [
                { x: STOM.x - 110, y: STOM.y - 90, w: 220, h: 190, label: 'Stomach opened along the greater curvature' }
            ];
            this.resetAnimal();
        }

        resetAnimal() {
            this.gen = (this.gen || 0) + 1;
            this.busy = false;
            this.ratNo++;
            this.phase = 'treat';
            this.given = null;
            this.open = false;
            this.lesions = [];
            this.vol = 0; this.ph = 0; this.ui = 0;
            this.setStep(0);
            this._refresh();
        }

        _refresh() {
            const busy = this.busy, ph = this.phase;
            if (ph === 'treat') {
                this.status(`Rat fasted 24 h. Model: <b>${this.model === 'pylorus' ? 'pylorus ligation' : 'indomethacin'}</b>. Select a group and dose it.`);
                this.actions([
                    { label: '💉 Load & give drug', primary: true, disabled: busy, onClick: () => this.autoInject() },
                    { label: this.model === 'pylorus' ? 'Switch to indomethacin model' : 'Switch to pylorus ligation', disabled: busy, onClick: () => { this.model = this.model === 'pylorus' ? 'indo' : 'pylorus'; this._refresh(); } }
                ]);
            } else if (ph === 'induce') {
                this.status(this.model === 'pylorus'
                    ? 'Anaesthetise, open the abdomen and <b>ligate the pylorus</b>, then close.'
                    : 'Administer <b>indomethacin 20 mg/kg p.o.</b> to induce ulceration.');
                this.actions([{ label: this.model === 'pylorus' ? '✂ Ligate pylorus' : '💊 Give indomethacin', primary: true, disabled: busy, onClick: () => this.induce() }]);
            } else if (ph === 'maintain') {
                const h = this.model === 'pylorus' ? 19 : 6;
                this.status(`Maintain the animal for <b>${h} h</b> before sacrifice.`);
                this.actions([{ label: `⏩ Wait ${h} h`, primary: true, disabled: busy, onClick: () => this.maintain() }]);
            } else if (ph === 'open') {
                this.status('Sacrifice, remove the stomach and <b>open it along the greater curvature</b>. Collect the gastric juice.');
                this.actions([{ label: '✂ Open stomach & score', primary: true, disabled: busy, onClick: () => this.score() }]);
            } else {
                this.status('Scoring complete. Take a <b>fresh rat</b> for the next group.');
                this.actions([{ label: '↺ Next rat', primary: true, disabled: busy, onClick: () => this.resetAnimal() }]);
            }
        }

        getInjectZone() {
            if (this.phase !== 'treat') return null;
            return { x: 250, y: 396, r: 28, label: 'Oral gavage', angle: 0.3 };
        }
        onSelect() { if (this.phase === 'treat') this._refresh(); }

        onInjected(tr) {
            this.given = tr;
            this.floatText(250, 358, `${tr.short} p.o.`, '#fde68a');
            this.phase = 'induce';
            this.setStep(2);
            setTimeout(() => this._refresh(), 900);
        }

        induce() {
            this.toast(this.model === 'pylorus' ? 'Pylorus ligated — secretion now accumulates.' : 'Indomethacin given — mucosal prostaglandins falling.', 'info');
            this.phase = 'maintain';
            this.setStep(3);
            this._refresh();
        }

        maintain() {
            const h = this.model === 'pylorus' ? 19 : 6;
            this.timeLapse(h * 60, 5, { label: 'Maintaining', onDone: () => { this.phase = 'open'; this.setStep(4); this._refresh(); } });
            this._refresh();
        }

        score() {
            const g = this.given, p = g.prot;
            const pyl = this.model === 'pylorus';
            // gastric parameters
            this.vol = pyl ? M.clamp(M.gauss(5.6 - p * 2.6, 0.5), 1.2, 9) : M.clamp(M.gauss(2.4, 0.4), 0.8, 4);
            const antisecretory = (g.id === 'omep' || g.id === 'ranit') ? p : 0;
            this.ph = M.clamp(M.gauss(1.9 + antisecretory * 3.4, 0.25), 1.1, 6.5);
            const baseUI = pyl ? 18 : 22;
            this.ui = M.clamp(baseUI * (1 - p) * M.rand(0.85, 1.15), 0, 30);
            // draw lesions proportional to the index
            const n = Math.round(this.ui * 0.9);
            this.lesions = [];
            for (let i = 0; i < n; i++) {
                const a = M.rand(-0.9, 0.9), rr = M.rand(10, 52);
                this.lesions.push({ x: STOM.x - 18 + Math.cos(a) * rr * 0.8, y: STOM.y - 20 + Math.sin(a) * rr, r: M.rand(1.8, 4.6), a: M.rand(0, 3) });
            }
            this.open = true;
            const ctrl = this.results.control ? this.results.control.ui : null;
            const prot = ctrl ? M.clamp((ctrl - this.ui) / ctrl * 100, -20, 100) : null;
            this.addRow(
                [`<b>${g.short}</b> · R${this.ratNo}`, pyl ? 'Pylorus' : 'Indometh.', this.vol.toFixed(1), this.ph.toFixed(2), `<b>${this.ui.toFixed(1)}</b>`, prot === null ? '—' : `${prot.toFixed(0)}%`],
                prot !== null && prot > 40 ? 'up' : ''
            );
            this.results[g.id] = { ui: this.ui, vol: this.vol, ph: this.ph };
            this.toast(`Ulcer index <b>${this.ui.toFixed(1)}</b>, pH ${this.ph.toFixed(2)}${prot === null ? '' : ` — ${prot.toFixed(0)}% protection`}`, prot !== null && prot > 40 ? 'success' : 'info');
            this.phase = 'done';
            this.setStep(5);
            this.markDone(g.id);
            this._chart(); this._infer();
            this._refresh();
        }

        _chart() {
            const ts = this.cfg.treatments.filter(t => this.results[t.id]);
            this.chart.draw({
                xMin: 0, xMax: Math.max(5, ts.length + 1), yMin: 0, yMax: 28,
                xLabel: 'Group', yLabel: 'Ulcer index', barCount: ts.length,
                series: ts.map((t, i) => ({ name: t.short, color: t.color, type: 'bar', points: [[i + 1, this.results[t.id].ui]], labels: true }))
            });
        }

        _infer() {
            const R = this.results;
            const rows = this.cfg.treatments.filter(t => R[t.id]).map(t =>
                `<div class="kv"><span>${t.short} — UI / pH</span><span>${R[t.id].ui.toFixed(1)} &nbsp; pH ${R[t.id].ph.toFixed(2)}</span></div>`
            ).join('');
            const n = [];
            if (R.omep) n.push('Omeprazole gives the greatest protection with a <b>marked rise in pH</b> and a fall in secretion volume — irreversible inhibition of the H⁺/K⁺-ATPase.');
            if (R.ranit) n.push('Ranitidine protects substantially, with a smaller pH rise, consistent with blocking only the histamine limb of acid stimulation.');
            if (R.sucral) n.push('Sucralfate reduces the ulcer index with <b>little change in pH</b> — the hallmark of cytoprotection rather than acid suppression.');
            if (!R.control) n.push('Run the <b>ulcerogenic control</b> — % protection cannot be calculated without it.');
            this.infer(rows + `<p style="margin-top:8px">${n.join(' ')}</p>`);
        }

        update(dt) {
            this.hud('l', [{ k: 'Rat', v: '#' + this.ratNo }, { k: 'Model', v: this.model === 'pylorus' ? 'Pylorus ligation' : 'Indomethacin' }]);
            this.hud('r', [
                { k: 'Ulcer index', v: this.open ? this.ui.toFixed(1) : '—', tone: this.open ? (this.ui > 12 ? 'bad' : 'good') : '' },
                { k: 'Gastric pH', v: this.open ? this.ph.toFixed(2) : '—' },
                { k: 'Volume', v: this.open ? this.vol.toFixed(1) + ' mL' : '—' }
            ]);
        }

        draw(ctx) {
            this._tray(ctx);
            this._stomach(ctx);
            if (this.open) this._readout(ctx);
        }

        _tray(ctx) {
            G.shadow(ctx, STOM.x, STOM.y + 128, 180, 12, 0.4);
            G.metal(ctx, STOM.x - 170, STOM.y - 120, 340, 250, { r: 10, tone: 'steel' });
            ctx.fillStyle = 'rgba(15,23,42,0.05)';
            G.rr(ctx, STOM.x - 158, STOM.y - 108, 316, 226, 8); ctx.fill();
            G.text(ctx, 'DISSECTION TRAY', STOM.x - 152, STOM.y - 126, { size: 9, color: '#475569', weight: 800 });
        }

        _stomach(ctx) {
            const { x, y } = STOM;
            ctx.save();
            ctx.translate(x, y);
            if (!this.open) {
                // intact, inflated stomach with the pylorus ligature
                const g = ctx.createLinearGradient(-70, -80, 60, 90);
                g.addColorStop(0, '#f6c6bd'); g.addColorStop(1, '#d98b82');
                ctx.fillStyle = g;
                ctx.beginPath();
                ctx.moveTo(-54, -72);
                ctx.bezierCurveTo(28, -96, 78, -30, 54, 36);
                ctx.bezierCurveTo(36, 86, -34, 92, -58, 44);
                ctx.bezierCurveTo(-78, 4, -82, -48, -54, -72);
                ctx.fill();
                ctx.strokeStyle = 'rgba(140,70,66,0.5)'; ctx.lineWidth = 1.4; ctx.stroke();
                // duodenum stub + ligature
                ctx.fillStyle = '#e3a79c';
                G.rr(ctx, 48, 24, 46, 20, 9); ctx.fill();
                if (this.phase !== 'treat' && this.model === 'pylorus') {
                    ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 3.4;
                    ctx.beginPath(); ctx.moveTo(72, 18); ctx.lineTo(72, 50); ctx.stroke();
                    G.text(ctx, 'pyloric ligature', 96, 36, { size: 9, color: '#334155', weight: 700 });
                }
                G.text(ctx, 'stomach (intact)', 0, 112, { size: 9, color: '#64748b', weight: 700, align: 'center' });
            } else {
                // opened along the greater curvature: mucosal surface exposed
                const g = ctx.createLinearGradient(-80, -80, 70, 90);
                g.addColorStop(0, '#fadbd4'); g.addColorStop(1, '#e8a79c');
                ctx.fillStyle = g;
                ctx.beginPath();
                ctx.moveTo(-72, -64);
                ctx.bezierCurveTo(16, -92, 84, -24, 58, 44);
                ctx.bezierCurveTo(30, 96, -46, 92, -74, 40);
                ctx.closePath(); ctx.fill();
                ctx.strokeStyle = 'rgba(150,80,74,0.55)'; ctx.lineWidth = 1.6; ctx.stroke();
                // rugae
                ctx.strokeStyle = 'rgba(190,120,112,0.45)'; ctx.lineWidth = 1.5;
                for (let i = 0; i < 7; i++) {
                    ctx.beginPath();
                    ctx.moveTo(-62 + i * 4, -52 + i * 14);
                    ctx.quadraticCurveTo(-6, -44 + i * 15, 46, -56 + i * 15);
                    ctx.stroke();
                }
                // rumenal (non-glandular) strip — where Shay lesions appear
                ctx.fillStyle = 'rgba(255,255,255,0.35)';
                ctx.beginPath(); ctx.ellipse(-22, -22, 56, 42, -0.25, 0, Math.PI * 2); ctx.fill();
                // lesions
                this.lesions.forEach(L => {
                    ctx.save();
                    ctx.translate(L.x - x, L.y - y);
                    ctx.rotate(L.a);
                    ctx.fillStyle = 'rgba(153,27,27,0.85)';
                    ctx.beginPath(); ctx.ellipse(0, 0, L.r * 1.7, L.r * 0.8, 0, 0, Math.PI * 2); ctx.fill();
                    ctx.restore();
                });
                G.text(ctx, 'opened along the greater curvature', 0, 112, { size: 9, color: '#64748b', weight: 700, align: 'center' });
            }
            ctx.restore();
        }

        _readout(ctx) {
            const x = 690, y = 206;
            G.metal(ctx, x, y, 168, 124, { r: 7, tone: 'dark' });
            G.lcd(ctx, x + 12, y + 12, 144, 40, this.ui.toFixed(1), { label: 'ULCER INDEX', color: this.ui > 12 ? '#fb7185' : '#34f5c5' });
            G.lcd(ctx, x + 12, y + 58, 68, 36, this.ph.toFixed(2), { label: 'pH', color: '#7dd3fc' });
            G.lcd(ctx, x + 88, y + 58, 68, 36, this.vol.toFixed(1), { label: 'VOL mL', color: '#fbbf24' });
            G.text(ctx, this.model === 'pylorus' ? 'PYLORUS LIGATION' : 'INDOMETHACIN', x + 84, y + 112, { size: 8, color: '#94a3b8', weight: 800, align: 'center' });
        }
    }

    LAB.register(37, AntiUlcer);
})();
