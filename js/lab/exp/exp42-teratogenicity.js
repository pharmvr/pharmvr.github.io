/**
 * EXP 42 — Software-based prediction of teratogenicity
 * PCI Syllabus 2026 — General Pharmacology, practical 17.
 *
 * Structural alerts, physicochemical properties governing placental transfer, and the
 * timing of exposure are combined into a predicted risk. The teaching point is that
 * teratogenicity depends on DOSE, STAGE and SPECIES as much as on structure: the same
 * agent is harmless before implantation and devastating during organogenesis.
 */
(function () {
    const { M, G } = LAB;

    const AGENTS = [
        { id: 'thal', name: 'Thalidomide', short: 'Thalidomide', cls: 'Anti-angiogenic — historical disaster', color: '#be123c', mw: 258, logp: 0.33, pb: 55, alerts: ['Glutarimide ring — cereblon binding', 'Anti-angiogenic'], cat: 'X', defect: 'Phocomelia; limb reduction, ear and cardiac defects', window: [20, 36] },
        { id: 'isotret', name: 'Isotretinoin', short: 'Isotretinoin', cls: 'Retinoid', color: '#dc2626', mw: 300, logp: 6.8, pb: 99, alerts: ['Retinoid — RAR activation', 'High lipophilicity'], cat: 'X', defect: 'Craniofacial, CNS and conotruncal cardiac defects', window: [15, 60] },
        { id: 'valp', name: 'Valproate', short: 'Valproate', cls: 'Antiepileptic', color: '#7c3aed', mw: 144, logp: 2.75, pb: 90, alerts: ['Branched carboxylic acid', 'HDAC inhibition', 'Folate antagonism'], cat: 'D', defect: 'Neural tube defects (spina bifida); reduced IQ', window: [17, 30] },
        { id: 'pcm', name: 'Paracetamol', short: 'Paracetamol', cls: 'Analgesic — comparator', color: '#0d9488', mw: 151, logp: 0.46, pb: 20, alerts: [], cat: 'B', defect: 'No established structural teratogenicity at therapeutic dose', window: null }
    ];

    class Teratogenicity extends LAB.LabEngine {
        config() {
            return {
                room: { benchY: 452 }, tray: { x: 40, y: 520 }, syringe: false,
                steps: [
                    'Select an agent to load its structure and physicochemical descriptors.',
                    'Review the <b>structural alerts</b> flagged by the model.',
                    'Check the properties governing <b>placental transfer</b>: MW, log P, protein binding.',
                    'Set the <b>day of gestation</b> at which exposure occurs.',
                    'Run the prediction and read the risk together with the predicted defect.',
                    'Confirm against the known pregnancy risk category and species data.'
                ],
                treatmentTitle: 'Agents',
                treatments: AGENTS,
                table: ['Agent', 'MW', 'log P', 'Day', 'Predicted risk', 'Category'],
                tableTitle: 'Predictions',
                chart: true, chartTitle: 'Risk against gestational day',
                chartEmpty: { xMin: 0, xMax: 70, yMin: 0, yMax: 100, xTicks: [0, 17, 35, 56, 70], xLabel: 'Gestational day (human)', yLabel: 'Predicted risk (%)' },
                viva: [
                    { q: 'Which period of gestation carries the highest risk of major structural malformation?', opts: ['Organogenesis, roughly days 17–56 in the human', 'The first week after fertilisation', 'The third trimester', 'Labour'], ans: 0, exp: 'Organ primordia form during this window, so an insult produces gross structural defects. Before implantation the response is all-or-none, and later exposure causes growth or functional deficits rather than malformation.' },
                    { q: 'What is the all-or-none phenomenon?', opts: ['Before implantation, damage either kills the conceptus or is fully repaired by the still-totipotent cells, so no malformation results', 'All drugs are teratogenic', 'No drug crosses the placenta', 'All defects appear at birth'], ans: 0, exp: 'Cells at that stage are totipotent and can replace losses completely. It explains why very early exposure usually produces either miscarriage or an entirely normal infant.' },
                    { q: 'Which properties favour placental transfer of a drug?', opts: ['Low molecular weight, moderate lipophilicity, low protein binding and a non-ionised state at physiological pH', 'High molecular weight and high protein binding', 'Permanent positive charge', 'Insolubility in lipid'], ans: 0, exp: 'Transfer is mainly passive diffusion. Heparin, with high MW and strong charge, does not cross and is therefore the anticoagulant of choice in pregnancy, unlike warfarin.' },
                    { q: 'Why did animal testing fail to predict the thalidomide disaster?', opts: ['Marked species differences — the rat and mouse are resistant, while rabbit and primate are sensitive', 'The dose used was too high', 'The drug was never tested', 'The defect appears only after puberty'], ans: 0, exp: 'Testing in rodents alone gave false reassurance. Current guidelines require two species, one of them a non-rodent, precisely because of this episode.' },
                    { q: 'A computational structural alert indicates:', opts: ['A substructure statistically associated with the hazard, which flags a compound for testing but does not prove it is teratogenic', 'A definite teratogen', 'A safe compound', 'A manufacturing fault'], ans: 0, exp: 'Alerts are hypothesis-generating. They prioritise compounds for experimental study, and a prediction never substitutes for the regulatory reproductive toxicity package.' }
                ],
                inferenceHint: 'Select an agent, set the gestational day and run the prediction.'
            };
        }

        setup() { this.results = {}; this.day = 28; this.given = null; this.risk = 0; this._controls(); this.resetAnimal(); }

        resetAnimal() { this.gen = (this.gen || 0) + 1; this.busy = false; this.phase = 'pick'; this.given = null; this.risk = 0; this.setStep(0); this._controls(); this._refresh(); }

        _controls() {
            this.controls(`
                <div style="font-size:11.5px;font-weight:700;color:#334155;margin-bottom:6px">Gestational day</div>
                <input id="tg-day" type="range" min="1" max="70" value="${this.day}" style="width:100%">
                <div style="font-size:11px;color:#64748b;margin-top:4px">Day <b id="tg-dayv">${this.day}</b> —
                    ${this.day < 17 ? 'pre-implantation / all-or-none' : this.day <= 56 ? '<b style="color:#be123c">organogenesis</b>' : 'fetal period — growth &amp; function'}</div>
                <div style="font-size:10.5px;color:#64748b;margin-top:10px;line-height:1.5">
                    Risk is highest during organogenesis (days 17–56) when organ primordia are forming.
                </div>
            `);
            const s = this.$('tg-day');
            if (s) s.oninput = () => { this.day = +s.value; this._controls(); this._refresh(); };
        }

        _refresh() {
            const b = this.busy;
            if (this.phase === 'pick') {
                this.status('Select an agent, set the gestational day, then run the prediction.');
                this.actions([{ label: '▶ Run prediction', primary: true, disabled: b, onClick: () => this.predict() }]);
            } else {
                this.status('Prediction complete. Select another agent to compare, or change the day.');
                this.actions([{ label: '↺ New prediction', primary: true, disabled: b, onClick: () => this.resetAnimal() }]);
            }
            this.hud('l', [{ k: 'Agent', v: this.given ? this.given.short : 'none' }, { k: 'Day', v: String(this.day) }]);
        }

        onSelect() { if (this.phase === 'pick') { this.given = this.tr; this._refresh(); } }

        /* window factor × structural alert load × transfer likelihood */
        _risk(a, day) {
            if (!a.window) return M.clamp(3 + a.alerts.length * 2, 0, 12);
            const [s, e] = a.window;
            let win;
            if (day < 17) win = 0.08;
            else if (day < s) win = 0.35;
            else if (day <= e) win = 1.0;
            else if (day <= 56) win = 0.45;
            else win = 0.15;
            const transfer = M.clamp((500 - a.mw) / 400, 0.3, 1) * M.clamp(1 - a.pb / 160, 0.3, 1) * M.clamp(0.5 + a.logp / 10, 0.4, 1.1);
            const base = a.cat === 'X' ? 92 : a.cat === 'D' ? 72 : 10;
            return M.clamp(base * win * (0.6 + 0.4 * transfer), 0, 99);
        }

        predict() {
            const a = this.tr;
            if (!a) return this.toast('Select an agent first.', 'warn');
            this.given = a;
            const gen = this.gen;
            this.timeLapse(1, 1.6, {
                label: 'Computing',
                onDone: () => {
                    if (this.gen !== gen) return;
                    const r = this._risk(a, this.day);
                    this.risk = r;
                    this.addRow([`<b>${a.short}</b>`, String(a.mw), a.logp.toFixed(2), String(this.day), `<b>${r.toFixed(0)}%</b>`, a.cat], r > 50 ? 'up' : '');
                    this.results[a.id] = { risk: r, day: this.day };
                    this.toast(`${a.short} at day ${this.day}: predicted risk <b>${r.toFixed(0)}%</b> (category ${a.cat})`, r > 50 ? 'warn' : 'success');
                    this.phase = 'done'; this.markDone(a.id); this._chart(); this._infer(); this._refresh();
                }
            });
            this._refresh();
        }

        _chart() {
            const series = AGENTS.filter(a => this.results[a.id]).map(a => {
                const pts = [];
                for (let d = 1; d <= 70; d += 2) pts.push([d, this._risk(a, d)]);
                return { name: a.short, color: a.color, points: pts, width: 1.8 };
            });
            this.chart.draw({
                xMin: 0, xMax: 70, yMin: 0, yMax: 100, xTicks: [0, 17, 35, 56, 70],
                xLabel: 'Gestational day (human)', yLabel: 'Predicted risk (%)',
                annotations: [{ x: 17, color: '#f59e0b', text: 'organogenesis' }, { x: 56, color: '#f59e0b' }],
                series
            });
        }

        _infer() {
            const a = this.given;
            if (!a) return;
            let h = `<div class="kv"><span>Agent</span><span><b>${a.name}</b></span></div>
                     <div class="kv"><span>MW / log P / PPB</span><span>${a.mw} &nbsp; ${a.logp} &nbsp; ${a.pb}%</span></div>
                     <div class="kv"><span>Pregnancy category</span><span><b>${a.cat}</b></span></div>
                     <div class="kv"><span>Predicted risk at day ${this.day}</span><span><b>${this.risk.toFixed(0)}%</b></span></div>`;
            h += '<p style="margin-top:8px"><b>Structural alerts:</b> ' + (a.alerts.length ? a.alerts.join('; ') : 'none flagged') + '.</p>';
            h += `<p style="margin-top:6px"><b>Known effect:</b> ${a.defect}.</p>`;
            h += `<p style="margin-top:6px;padding:8px;background:#fef2f2;border-radius:6px">
                  ${this.day < 17 ? 'Exposure here falls <b>before implantation</b>, where the all-or-none rule applies: the conceptus is either lost or repairs completely.'
                    : this.day <= 56 ? 'Exposure falls within <b>organogenesis</b>, the period of maximum susceptibility to structural malformation.'
                    : 'Exposure falls in the <b>fetal period</b>, where growth restriction and functional deficits are more likely than gross malformation.'}
                  </p>`;
            h += '<p style="margin-top:6px;color:#475569">A prediction is a screening aid only. It never replaces the two-species reproductive toxicity study required by regulators.</p>';
            this.infer(h);
        }

        update(dt) {
            this.hud('r', [
                { k: 'Predicted risk', v: this.phase === 'done' ? this.risk.toFixed(0) + '%' : '—', tone: this.risk > 50 ? 'bad' : 'good' },
                { k: 'Alerts', v: this.given ? String(this.given.alerts.length) : '—' },
                { k: 'Stage', v: this.day < 17 ? 'pre-implant' : this.day <= 56 ? 'organogenesis' : 'fetal' }
            ]);
        }

        draw(ctx) {
            // gestational timeline with the susceptibility band
            const x0 = 180, x1 = 790, y = 196, w = x1 - x0;
            G.metal(ctx, x0 - 16, y - 36, w + 32, 220, { r: 10, tone: 'steel' });
            ctx.fillStyle = 'rgba(15,23,42,0.04)'; G.rr(ctx, x0 - 6, y - 26, w + 12, 198, 8); ctx.fill();
            G.text(ctx, 'HUMAN GESTATIONAL TIMELINE', x0, y - 40, { size: 9, color: '#475569', weight: 800 });
            // bands
            const px = d => x0 + (d / 70) * w;
            ctx.fillStyle = 'rgba(148,163,184,0.25)'; G.rr(ctx, px(0), y, px(17) - px(0), 26, 4); ctx.fill();
            ctx.fillStyle = 'rgba(190,18,60,0.18)'; G.rr(ctx, px(17), y, px(56) - px(17), 26, 4); ctx.fill();
            ctx.fillStyle = 'rgba(13,148,136,0.16)'; G.rr(ctx, px(56), y, px(70) - px(56), 26, 4); ctx.fill();
            G.text(ctx, 'all-or-none', (px(0) + px(17)) / 2, y + 42, { size: 8.5, color: '#64748b', weight: 700, align: 'center' });
            G.text(ctx, 'ORGANOGENESIS — maximum susceptibility', (px(17) + px(56)) / 2, y + 42, { size: 9, color: '#be123c', weight: 800, align: 'center' });
            G.text(ctx, 'fetal period', (px(56) + px(70)) / 2, y + 42, { size: 8.5, color: '#0f766e', weight: 700, align: 'center' });
            // day marker
            const mx = px(this.day);
            ctx.strokeStyle = '#1d4ed8'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(mx, y - 12); ctx.lineTo(mx, y + 32); ctx.stroke();
            ctx.fillStyle = '#1d4ed8';
            ctx.beginPath(); ctx.moveTo(mx, y - 14); ctx.lineTo(mx - 6, y - 24); ctx.lineTo(mx + 6, y - 24); ctx.closePath(); ctx.fill();
            G.text(ctx, 'day ' + this.day, mx, y - 30, { size: 9, color: '#1d4ed8', weight: 800, align: 'center' });
            // risk gauge
            const gx = x0 + 10, gy = y + 68;
            G.metal(ctx, gx, gy, 250, 96, { r: 8, tone: 'dark' });
            G.lcd(ctx, gx + 12, gy + 12, 136, 46, (this.phase === 'done' ? this.risk.toFixed(0) : '--') + '%', { label: 'PREDICTED RISK', color: this.risk > 50 ? '#fb7185' : '#34f5c5' });
            G.lcd(ctx, gx + 158, gy + 12, 80, 46, this.given ? this.given.cat : '–', { label: 'CATEGORY', color: '#fbbf24' });
            ctx.fillStyle = 'rgba(148,163,184,0.3)'; G.rr(ctx, gx + 12, gy + 68, 226, 12, 6); ctx.fill();
            ctx.fillStyle = this.risk > 50 ? '#fb7185' : '#34d399';
            G.rr(ctx, gx + 12, gy + 68, 226 * (this.risk / 100), 12, 6); ctx.fill();
            // alerts panel
            const ax = gx + 268;
            G.metal(ctx, ax, gy, 262, 96, { r: 8, tone: 'dark' });
            G.text(ctx, 'STRUCTURAL ALERTS', ax + 12, gy + 20, { size: 9, color: '#94a3b8', weight: 800 });
            const al = this.given ? this.given.alerts : [];
            if (!al.length) G.text(ctx, this.given ? 'none flagged' : 'select an agent', ax + 12, gy + 46, { size: 9.5, color: '#64748b', weight: 600 });
            al.slice(0, 3).forEach((a, i) => {
                ctx.fillStyle = '#fb7185';
                ctx.beginPath(); ctx.arc(ax + 17, gy + 40 + i * 20, 3, 0, Math.PI * 2); ctx.fill();
                G.text(ctx, a, ax + 26, gy + 44 + i * 20, { size: 8.5, color: '#cbd5e1', weight: 600 });
            });
        }
    }
    LAB.register(42, Teratogenicity);
})();
