/**
 * PharmVR — event log
 * © 2026 Dr. Karthik Thiyagarajan. All rights reserved.
 *
 * GitHub Pages has no server, so a log needs somewhere off-site to write rows.
 * The free option with no hosting is a Google Form backed by a Sheet: posting
 * to a form's /formResponse URL appends a row, and the Sheet is the log you
 * open any time. Nothing here works until CFG below is filled in.
 *
 * HOW TO SWITCH IT ON (5 minutes, once):
 *  1. forms.google.com → blank form, five SHORT-ANSWER questions, in order:
 *       event · rating · detail · page · referrer
 *  2. Responses tab → link it to a Google Sheet. That Sheet is your log.
 *  3. Send → link → copy the /d/e/FORM_ID/viewform URL.
 *  4. On the form, right-click → View page source, search "entry." — you get
 *     five ids like entry.123456789, in the same order as the questions.
 *  5. Paste the form id and the five entry ids into CFG. Done.
 *
 * Rows are anonymous by design: no cookies, no IP, no fingerprint — just what
 * happened, on which page, and where the visitor came from.
 */
(function () {
    'use strict';

    var CFG = {
        formId:  '1FAIpQLScRqJzJ42G5NMhLK1_lqRtU-7cDCIhuAhxVEqtFfAva81KfPA',
        event:    'entry.1197287262',
        rating:   'entry.751217858',
        detail:   'entry.360002943',
        page:     'entry.341621836',
        referrer: 'entry.624971097'
    };

    var MIRROR = 'pharmvr-log';   // local copy, so you can see rows before step 5
    var MAX = 200;

    function ready() { return !!(CFG.formId && CFG.event); }

    /* Keep the last few rows in this browser too — useful while testing. */
    function mirror(row) {
        try {
            var all = JSON.parse(localStorage.getItem(MIRROR) || '[]');
            all.push(row);
            if (all.length > MAX) all = all.slice(-MAX);
            localStorage.setItem(MIRROR, JSON.stringify(all));
        } catch (e) {}
    }

    function send(data) {
        var row = {
            at: new Date().toISOString(),
            event: data.event || 'event',
            rating: data.rating == null ? '' : String(data.rating),
            detail: data.detail || '',
            page: location.pathname + location.search,
            referrer: document.referrer || 'direct'
        };
        mirror(row);
        if (!ready()) return;

        var body = new FormData();
        body.append(CFG.event, row.event);
        if (CFG.rating)   body.append(CFG.rating, row.rating);
        if (CFG.detail)   body.append(CFG.detail, row.detail);
        if (CFG.page)     body.append(CFG.page, row.page);
        if (CFG.referrer) body.append(CFG.referrer, row.referrer);

        /* no-cors: Google answers with an opaque response, which is fine —
           the row lands in the Sheet either way. */
        fetch('https://docs.google.com/forms/d/e/' + CFG.formId + '/formResponse',
              { method: 'POST', mode: 'no-cors', body: body }).catch(function () {});
    }

    function history() {
        try { return JSON.parse(localStorage.getItem(MIRROR) || '[]'); }
        catch (e) { return []; }
    }

    window.PVLOG = { send: send, history: history, ready: ready, clear: function () {
        try { localStorage.removeItem(MIRROR); } catch (e) {}
    } };

    /* The rating widget already announces itself; just listen. */
    document.addEventListener('pv-rated', function (e) {
        send({ event: 'rating', rating: e.detail && e.detail.value });
    });

    /* One row per page view, so the Sheet shows traffic as well as ratings. */
    function pageview() { send({ event: 'pageview' }); }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', pageview);
    } else { pageview(); }
})();
