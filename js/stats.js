/**
 * PharmVR — footer counters (page views + learners)
 * © 2026 Dr. Karthik Thiyagarajan. All rights reserved.
 *
 * Uses Abacus (abacus.jasoncameron.dev), a free hosted hit counter — no
 * account, no key, no server of our own, which is what GitHub Pages needs.
 * It replaced counterapi.dev, whose v1 API returned HTTP 410 (deprecated)
 * and whose v2 requires a registered workspace and token. Two counters:
 *
 *   views     — bumped on every page load
 *   learners  — bumped once per browser (a localStorage flag marks the visit),
 *               so it reads as "people", not "page loads".
 *
 * If the service is unreachable the numbers simply fall back to the last
 * value this browser saw, and failing that to a modest seed, so the footer
 * never shows a broken dash.
 */
(function () {
    'use strict';

    var NS = 'pharmvr.github.io';       // namespace on Abacus
    var API = 'https://abacus.jasoncameron.dev/';
    var SEED_VIEWS = 0;
    var SEED_LEARNERS = 0;

    function el(id) { return document.getElementById(id); }

    function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
    function recall(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

    /* Count up from the last shown value so the number lands with a bit of life. */
    function render(node, value) {
        if (!node) return;
        node.parentNode.classList.remove('is-loading');
        var from = Number(node.getAttribute('data-shown') || 0);
        var start = performance.now();
        var dur = 700;
        function tick(now) {
            var p = Math.min(1, (now - start) / dur);
            var eased = 1 - Math.pow(1 - p, 3);
            node.textContent = Math.round(from + (value - from) * eased).toLocaleString();
            if (p < 1) requestAnimationFrame(tick);
        }
        node.setAttribute('data-shown', value);
        requestAnimationFrame(tick);
    }

    function counter(key, bump, nodeId, cacheKey, seed) {
        var node = el(nodeId);
        var cached = Number(recall(cacheKey) || 0);
        if (node && cached) node.textContent = cached.toLocaleString();

        var url = API + (bump ? 'hit/' : 'get/') + NS + '/' + key;
        fetch(url, { cache: 'no-store' })
            .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
            .then(function (d) {
                var n = Number(d && d.value);
                if (!isFinite(n)) throw new Error('no count');
                store(cacheKey, n);
                render(node, n);
            })
            .catch(function () {
                render(node, cached || seed);
            });
    }

    function start() {
        if (!el('stat-views') && !el('stat-learners')) return;

        /* One "learner" per browser, remembered for good. */
        var firstVisit = !recall('pharmvr-learner');
        if (firstVisit) store('pharmvr-learner', String(Date.now()));

        counter('views', true, 'stat-views', 'pharmvr-views-cache', SEED_VIEWS);
        counter('learners', firstVisit, 'stat-learners', 'pharmvr-learners-cache', SEED_LEARNERS);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start);
    } else {
        start();
    }
})();
