/**
 * PharmVR — star rating widget
 * © 2026 Dr. Karthik Thiyagarajan. All rights reserved.
 *
 * Same backend trick as js/stats.js: Abacus (abacus.jasoncameron.dev), a free
 * hosted counter with no account and no server of our own — which is all
 * GitHub Pages can host. Five counters, one per star:
 *
 *   rating-1 … rating-5
 *
 * Casting a vote bumps that counter once; the average is Σ(star × count) / Σcount,
 * read back from all five. One vote per browser (localStorage flag), which is
 * honest enough for a teaching site and needs no login.
 *
 * Usage: put <div class="pv-rating" data-rating></div> anywhere and load this file.
 */
(function () {
    'use strict';

    var NS = 'pharmvr.github.io';
    var API = 'https://abacus.jasoncameron.dev/';
    var VOTE_KEY = 'pharmvr-rating-vote';

    function recall(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

    function star(filled) {
        return '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" class="' + (filled ? 'on' : '') + '">' +
               '<path d="M12 2.6l2.9 5.88 6.5.95-4.7 4.58 1.1 6.47L12 17.43 6.2 20.48l1.1-6.47-4.7-4.58 6.5-.95z"/></svg>';
    }

    function Widget(el) {
        this.el = el;
        this.counts = [0, 0, 0, 0, 0];
        this.voted = Number(recall(VOTE_KEY) || 0);
        this.hover = 0;
        this.build();
        this.load();
    }

    Widget.prototype.build = function () {
        var self = this;

        this.el.innerHTML =
            '<div class="pv-rating-stars" role="radiogroup" aria-label="Rate PharmVR out of five stars"></div>' +
            '<div class="pv-rating-meta"><span class="pv-rating-score">—</span>' +
            '<span class="pv-rating-count">loading ratings…</span></div>' +
            '<div class="pv-rating-thanks" hidden>Thank you — your rating was counted.</div>';

        var row = this.el.querySelector('.pv-rating-stars');

        this.btns = [];
        for (var i = 1; i <= 5; i++) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'pv-star';
            b.setAttribute('role', 'radio');
            b.setAttribute('aria-checked', 'false');
            b.setAttribute('aria-label', i + (i === 1 ? ' star' : ' stars'));
            b.dataset.value = String(i);
            b.innerHTML = star(false);
            row.appendChild(b);
            this.btns.push(b);
        }

        row.addEventListener('click', function (e) {
            var b = e.target.closest ? e.target.closest('.pv-star') : null;
            if (b) self.vote(Number(b.dataset.value));
        });
        row.addEventListener('mouseover', function (e) {
            var b = e.target.closest ? e.target.closest('.pv-star') : null;
            if (b && !self.voted) { self.hover = Number(b.dataset.value); self.paint(); }
        });
        row.addEventListener('mouseleave', function () {
            if (self.hover) { self.hover = 0; self.paint(); }
        });
        row.addEventListener('focusin', function (e) {
            var b = e.target.closest ? e.target.closest('.pv-star') : null;
            if (b && !self.voted) { self.hover = Number(b.dataset.value); self.paint(); }
        });

        if (this.voted) this.el.classList.add('has-voted');
        this.paint();
    };

    /* Fill stars to the hovered value, the user's own vote, or the live average. */
    Widget.prototype.paint = function () {
        var shown = this.hover || this.voted || Math.round(this.average());
        for (var i = 0; i < 5; i++) {
            var on = i < shown;
            this.btns[i].innerHTML = star(on);
            this.btns[i].classList.toggle('is-on', on);
            this.btns[i].setAttribute('aria-checked', String(i + 1 === this.voted));
            this.btns[i].disabled = !!this.voted;
        }
    };

    Widget.prototype.total = function () {
        return this.counts.reduce(function (a, b) { return a + b; }, 0);
    };

    Widget.prototype.average = function () {
        var n = this.total();
        if (!n) return 0;
        var sum = 0;
        for (var i = 0; i < 5; i++) sum += (i + 1) * this.counts[i];
        return sum / n;
    };

    Widget.prototype.render = function () {
        var n = this.total();
        var score = this.el.querySelector('.pv-rating-score');
        var count = this.el.querySelector('.pv-rating-count');
        if (!n) {
            score.textContent = '—';
            count.textContent = 'Be the first to rate PharmVR';
        } else {
            score.textContent = this.average().toFixed(1) + ' / 5';
            count.textContent = n.toLocaleString() + (n === 1 ? ' rating' : ' ratings');
        }
        this.paint();
    };

    Widget.prototype.load = function () {
        var self = this;
        var jobs = [];
        for (var i = 1; i <= 5; i++) jobs.push(this.read(i));
        Promise.all(jobs).then(function (vals) {
            self.counts = vals;
            self.render();
        }).catch(function () {
            self.el.querySelector('.pv-rating-count').textContent =
                self.voted ? 'Your rating was counted.' : 'Ratings are unavailable right now.';
            self.paint();
        });
    };

    Widget.prototype.read = function (starValue) {
        return fetch(API + 'get/' + NS + '/rating-' + starValue, { cache: 'no-store' })
            .then(function (r) { return r.ok ? r.json() : { value: 0 }; })
            .then(function (d) { return Number(d && d.value) || 0; })
            .catch(function () { return 0; });
    };

    Widget.prototype.vote = function (value) {
        if (this.voted) return;
        var self = this;

        this.voted = value;
        store(VOTE_KEY, String(value));
        this.el.classList.add('has-voted');
        this.hover = 0;
        this.counts[value - 1] += 1;
        this.render();

        var thanks = this.el.querySelector('.pv-rating-thanks');
        if (thanks) thanks.hidden = false;

        fetch(API + 'hit/' + NS + '/rating-' + value, { cache: 'no-store' })
            .then(function () { self.load(); })
            .catch(function () {});

        this.el.dispatchEvent(new CustomEvent('pv-rated', { bubbles: true, detail: { value: value } }));
    };

    function start() {
        var nodes = document.querySelectorAll('[data-rating]');
        for (var i = 0; i < nodes.length; i++) new Widget(nodes[i]);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start);
    } else {
        start();
    }
})();
