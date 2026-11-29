/**
 * EXP 44 — Network pharmacology: construction of drug–target–disease networks
 * PCI Syllabus 2026 — Systemic Pharmacology II, practical 17.
 *
 * Predicted drug targets are intersected with disease genes, the shared nodes are
 * assembled into a protein interaction network, and the hubs are ranked by degree.
 * The shift is conceptual: from one drug acting on one target to a multi-target
 * perturbation of a disease module, which is how polypharmacology is rationalised.
 */
(function () {
    const { M, G } = LAB;
    const CX = 452, CY = 266, R = 150;

    const SETS = [
        { id: 'curc', name: 'Curcumin — inflammation', short: 'Curcumin', cls: 'Multi-target natural product', color: '#d97706',
          targets: ['TNF', 'IL6', 'NFKB1', 'PTGS2', 'STAT3', 'AKT1', 'MAPK1', 'VEGFA'],
          disease: ['TNF', 'IL6', 'NFKB1', 'PTGS2', 'STAT3', 'IL1B', 'TLR4'] },
        { id: 'metf', name: 'Metformin — type 2 diabetes', short: 'Metformin', cls: 'Biguanide', color: '#0d9488',
          targets: ['PRKAA1', 'MTOR', 'INSR', 'IRS1', 'SLC22A1', 'ETFDH'],
          disease: ['PRKAA1', 'MTOR', 'INSR', 'IRS1', 'PPARG', 'TCF7L2', 'GCK'] },
        { id: 'asp', name: 'Aspirin — cardiovascular', short: 'Aspirin', cls: 'Single dominant target', color: '#6366f1',
          targets: ['PTGS1', 'PTGS2', 'NFKB1'],
          disease: ['PTGS1', 'PTGS2', 'F2', 'ITGA2B', 'VWF', 'APOB'] },
        { id: 'quer', name: 'Quercetin — oxidative stress', short: 'Quercetin', cls: 'Flavonoid', color: '#7c3aed',
          targets: ['NFE2L2', 'CAT', 'SOD1', 'AKT1', 'PIK3CA', 'TNF', 'ESR1', 'MAPK1', 'CASP3'],
          disease: ['NFE2L2', 'CAT', 'SOD1', 'TNF', 'CASP3', 'NOS2', 'HMOX1'] }
    ];

    class NetworkPharm extends LAB.LabEngine {
        config() {
            return {
                room: { benchY: 452 }, tray: { x: 40, y: 520 }, syringe: false,
                steps: [
                    'Select a drug and disease pair to load its predicted target list.',
                    'Retrieve <b>predicted drug targets</b> from an activity prediction database.',
                    'Retrieve <b>disease-associated genes</b> from a disease gene database.',
                    'Intersect the two sets to find the <b>common targets</b>.',
                    'Build the <b>protein–protein interaction network</b> of the shared nodes.',
                    'Rank nodes by <b>degree</b> to identify the hubs, and interpret the module.'
                ],
                treatmentTitle: 'Drug – disease pairs',
                treatments: SETS,
                table: ['Pair', 'Drug targets', 'Disease genes', 'Common', 'Top hub (degree)'],
                tableTitle: 'Network statistics',
                chart: true, chartTitle: 'Node degree distribution',
                chartEmpty: { xMin: 0, xMax: 8, yMin: 0, yMax: 8, xLabel: 'Node', yLabel: 'Degree' },
                viva: [
                    { q: 'What does network pharmacology propose that differs from the classical model?', opts: ['That many drugs act by perturbing a module of interacting proteins rather than a single target, so efficacy emerges from multi-target action', 'That drugs have no targets', 'That only one target matters', 'That pharmacokinetics is irrelevant'], ans: 0, exp: 'It reframes polypharmacology as a design goal rather than a defect, and it is particularly useful for herbal and multi-component medicines where a one-drug-one-target account fails.' },
                    { q: 'What is a hub node, and why does it matter?', opts: ['A node with an unusually high degree, that is many interactions; hubs are often essential, so perturbing them produces large effects and also more toxicity', 'A node with no connections', 'The drug molecule itself', 'A database identifier'], ans: 0, exp: 'Degree centrality identifies hubs. Their essentiality is a double-edged property: a strong therapeutic lever and a common source of on-target toxicity.' },
                    { q: 'What are the common targets in such an analysis?', opts: ['The intersection of predicted drug targets and known disease genes — the candidate mechanism of action', 'All human genes', 'Only the drug’s primary receptor', 'Genes with no known function'], ans: 0, exp: 'That intersection is the working hypothesis of the study, and it must then be tested experimentally rather than reported as a result in itself.' },
                    { q: 'What is the chief limitation of a predicted network?', opts: ['It is built from database predictions and literature bias, so it is a hypothesis requiring experimental validation, not a demonstrated mechanism', 'It is always correct', 'It cannot be drawn', 'It needs no software'], ans: 0, exp: 'Well-studied proteins accumulate more recorded interactions, so networks are biased towards them. Docking, enzyme assays or knockdown studies are needed to confirm any proposed link.' },
                    { q: 'Why is network pharmacology well suited to herbal medicine research?', opts: ['A herbal preparation contains many constituents acting weakly at many targets, which a single-target framework cannot represent', 'Herbs have no active constituents', 'Herbs act on exactly one receptor', 'It avoids the need for any chemistry'], ans: 0, exp: 'It provides a formal way to describe additive and synergistic action across a multi-component preparation, and to generate testable hypotheses from it.' }
                ],
                inferenceHint: 'Select a pair, intersect the target and disease gene sets, and build the network.'
            };
        }

        setup() { this.results = {}; this.nodes = []; this.edges = []; this.given = null; this.resetAnimal(); }

        resetAnimal() {
            this.gen = (this.gen || 0) + 1; this.busy = false;
            this.phase = 'pick'; this.given = null; this.nodes = []; this.edges = []; this.stage = 0;
            this.setStep(0); this._refresh();
        }

        _refresh() {
            const b = this.busy, ph = this.phase;
            if (ph === 'pick') { this.status('Select a drug–disease pair and build its network.'); this.actions([{ label: '▶ Build network', primary: true, disabled: b, onClick: () => this.build() }]); }
            else { this.status('Network built. Select another pair to compare topology.'); this.actions([{ label: '↺ Next pair', primary: true, disabled: b, onClick: () => this.resetAnimal() }]); }
            this.hud('l', [{ k: 'Pair', v: this.given ? this.given.short : 'none' }]);
        }

        onSelect() { if (this.phase === 'pick') { this.given = this.tr; this._refresh(); } }

        _layout(s) {
            const common = s.targets.filter(t => s.disease.indexOf(t) >= 0);
            const onlyD = s.targets.filter(t => common.indexOf(t) < 0);
            const onlyS = s.disease.filter(t => common.indexOf(t) < 0);
            const nodes = [];
            common.forEach((g, i) => {
                const a = -Math.PI / 2 + i / Math.max(1, common.length) * Math.PI * 2;
                nodes.push({ g, kind: 'common', x: CX + Math.cos(a) * R * 0.42, y: CY + Math.sin(a) * R * 0.42, deg: 0 });
            });
            onlyD.forEach((g, i) => {
                const a = Math.PI * 0.75 + i / Math.max(1, onlyD.length) * Math.PI * 0.75;
                nodes.push({ g, kind: 'drug', x: CX + Math.cos(a) * R * 0.92, y: CY + Math.sin(a) * R * 0.92, deg: 0 });
            });
            onlyS.forEach((g, i) => {
                const a = -Math.PI * 0.25 + i / Math.max(1, onlyS.length) * Math.PI * 0.75;
                nodes.push({ g, kind: 'disease', x: CX + Math.cos(a) * R * 0.92, y: CY + Math.sin(a) * R * 0.92, deg: 0 });
            });
            // edges: every common node links to every other common node and to its own set
            const edges = [];
            const idx = g => nodes.findIndex(n => n.g === g);
            for (let i = 0; i < common.length; i++)
                for (let j = i + 1; j < common.length; j++)
                    if ((i + j) % 3 !== 2) edges.push([idx(common[i]), idx(common[j])]);
            onlyD.forEach(g => { if (common.length) edges.push([idx(g), idx(common[Math.floor(Math.random() * common.length)])]); });
            onlyS.forEach(g => { if (common.length) edges.push([idx(g), idx(common[Math.floor(Math.random() * common.length)])]); });
            edges.forEach(e => { nodes[e[0]].deg++; nodes[e[1]].deg++; });
            return { nodes, edges, common };
        }

        build() {
            const s = this.tr;
            if (!s) return this.toast('Select a pair first.', 'warn');
            this.given = s;
            const gen = this.gen;
            const L = this._layout(s);
            this.nodes = L.nodes; this.edges = L.edges; this.stage = 0;
            this.timeLapse(3, 3.2, {
                label: 'Building network',
                onTick: (t, p) => { if (this.gen === gen) this.stage = p; },
                onDone: () => {
                    if (this.gen !== gen) return;
                    this.stage = 1;
                    const hub = this.nodes.slice().sort((a, b) => b.deg - a.deg)[0];
                    this.addRow([`<b>${s.short}</b>`, String(s.targets.length), String(s.disease.length), `<b>${L.common.length}</b>`, hub ? `${hub.g} (${hub.deg})` : '—'], L.common.length > 4 ? 'up' : '');
                    this.results[s.id] = { common: L.common.length, hub: hub ? hub.g : '—', deg: hub ? hub.deg : 0, nodes: this.nodes.length, edges: this.edges.length };
                    this.toast(`${L.common.length} common targets; top hub <b>${hub ? hub.g : '—'}</b>`, 'success');
                    this.phase = 'done'; this.setStep(5); this.markDone(s.id); this._chart(); this._infer(); this._refresh();
                }
            });
            this.setStep(4); this._refresh();
        }

        _chart() {
            const top = this.nodes.slice().sort((a, b) => b.deg - a.deg).slice(0, 8);
            this.chart.draw({
                xMin: 0, xMax: 9, yMin: 0, yMax: Math.max(4, top.length ? top[0].deg + 1 : 4),
                xLabel: 'Node (ranked)', yLabel: 'Degree', barCount: top.length,
                series: top.map((n, i) => ({ name: n.g, color: n.kind === 'common' ? '#be123c' : n.kind === 'drug' ? '#0d9488' : '#6366f1', type: 'bar', points: [[i + 1, n.deg]], labels: true }))
            });
        }

        _infer() {
            const s = this.given, r = this.results[s.id];
            if (!r) return;
            const common = s.targets.filter(t => s.disease.indexOf(t) >= 0);
            let h = `<div class="kv"><span>Predicted drug targets</span><span>${s.targets.length}</span></div>
                     <div class="kv"><span>Disease-associated genes</span><span>${s.disease.length}</span></div>
                     <div class="kv"><span>Common targets</span><span><b>${common.length}</b></span></div>
                     <div class="kv"><span>Network</span><span>${r.nodes} nodes, ${r.edges} edges</span></div>
                     <div class="kv"><span>Top hub</span><span><b>${r.hub}</b> (degree ${r.deg})</span></div>`;
            h += `<p style="margin-top:8px"><b>Shared nodes:</b> ${common.join(', ')}.</p>`;
            h += `<p style="margin-top:6px;padding:8px;background:#f5f3ff;border-radius:6px">
                ${common.length > 4
                    ? 'A broad intersection with several high-degree hubs — a <b>multi-target</b> profile. Efficacy is attributed to simultaneous modest perturbation of a disease module rather than potent inhibition of one protein.'
                    : 'A narrow intersection dominated by one or two nodes — closer to the <b>classical single-target</b> model, where potency at the primary target accounts for the effect.'}
            </p>`;
            h += '<p style="margin-top:6px;color:#475569">This network is assembled from predictions and curated literature, both biased towards well-studied proteins. It is a hypothesis to be tested by docking, enzyme assay or knockdown — not a demonstrated mechanism.</p>';
            this.infer(h);
        }

        update(dt) {
            this.t = (this.t || 0) + dt;
            const common = this.nodes.filter(n => n.kind === 'common').length;
            this.hud('r', [
                { k: 'Nodes', v: String(this.nodes.length) },
                { k: 'Edges', v: String(Math.round(this.edges.length * this.stage)) },
                { k: 'Common', v: String(common), tone: common > 4 ? 'good' : '' }
            ]);
        }

        draw(ctx) {
            // venn backdrop
            ctx.fillStyle = 'rgba(13,148,136,0.07)';
            ctx.beginPath(); ctx.arc(CX - 54, CY, R, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = 'rgba(99,102,241,0.07)';
            ctx.beginPath(); ctx.arc(CX + 54, CY, R, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = 'rgba(13,148,136,0.35)'; ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.arc(CX - 54, CY, R, 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = 'rgba(99,102,241,0.35)';
            ctx.beginPath(); ctx.arc(CX + 54, CY, R, 0, Math.PI * 2); ctx.stroke();
            G.text(ctx, 'PREDICTED DRUG TARGETS', CX - 150, CY - R - 12, { size: 9, color: '#0f766e', weight: 800, align: 'center' });
            G.text(ctx, 'DISEASE GENES', CX + 150, CY - R - 12, { size: 9, color: '#4338ca', weight: 800, align: 'center' });

            if (!this.nodes.length) {
                G.text(ctx, 'Select a drug–disease pair', CX, CY, { size: 12, color: '#94a3b8', weight: 700, align: 'center' });
                return;
            }
            // edges appear progressively
            const show = Math.round(this.edges.length * this.stage);
            ctx.strokeStyle = 'rgba(71,85,105,0.3)'; ctx.lineWidth = 1.1;
            for (let i = 0; i < show; i++) {
                const e = this.edges[i], a = this.nodes[e[0]], b = this.nodes[e[1]];
                if (!a || !b) continue;
                ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
            }
            this.nodes.forEach((n, i) => {
                const pulse = n.kind === 'common' ? 1 + Math.sin(this.t * 2 + i) * 0.05 : 1;
                const rr = (n.kind === 'common' ? 10 + n.deg * 1.4 : 8) * pulse;
                ctx.fillStyle = n.kind === 'common' ? '#be123c' : n.kind === 'drug' ? '#0d9488' : '#6366f1';
                if (n.kind === 'common') { ctx.shadowColor = 'rgba(190,18,60,0.5)'; ctx.shadowBlur = 10; }
                ctx.beginPath(); ctx.arc(n.x, n.y, rr, 0, Math.PI * 2); ctx.fill();
                ctx.shadowBlur = 0;
                ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.4; ctx.stroke();
                G.text(ctx, n.g, n.x, n.y - rr - 5, { size: 8.5, color: '#334155', weight: 800, align: 'center' });
            });
            // legend
            const lx = 700, ly = 420;
            [['common target', '#be123c'], ['drug only', '#0d9488'], ['disease only', '#6366f1']].forEach((l, i) => {
                ctx.fillStyle = l[1];
                ctx.beginPath(); ctx.arc(lx, ly + i * 16, 5, 0, Math.PI * 2); ctx.fill();
                G.text(ctx, l[0], lx + 12, ly + 4 + i * 16, { size: 8.5, color: '#475569', weight: 600 });
            });
        }
    }
    LAB.register(44, NetworkPharm);
})();
