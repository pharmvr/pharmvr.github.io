/**
 * PharmVR — footer share buttons
 * © 2026 Dr. Karthik Thiyagarajan. All rights reserved.
 *
 * Plain share URLs — no third-party widget, no tracking script, nothing that
 * phones home about who is reading the page. On phones that support it, the
 * copy button is upgraded to the native share sheet instead.
 */
(function () {
    'use strict';

    var URL_ = 'https://pharmvr.github.io';
    var TITLE = 'PharmVR — the free interactive pharmacology laboratory';
    var BLURB = 'PharmVR: 31 classical pharmacology experiments simulated in the browser. ' +
                'A free alternative to ExPharm — no login, no cost. ' + URL_;

    var u = encodeURIComponent(URL_);
    var t = encodeURIComponent(TITLE);
    var full = encodeURIComponent(BLURB);

    var LINKS = {
        linkedin: 'https://www.linkedin.com/sharing/share-offsite/?url=' + u,
        whatsapp: 'https://api.whatsapp.com/send?text=' + full,
        telegram: 'https://t.me/share/url?url=' + u + '&text=' + t,
        x:        'https://twitter.com/intent/tweet?url=' + u + '&text=' + t,
        facebook: 'https://www.facebook.com/sharer/sharer.php?u=' + u,
        email:    'mailto:?subject=' + t + '&body=' + full
    };

    function start() {
        var row = document.querySelector('.footer-share');
        if (!row) return;

        Object.keys(LINKS).forEach(function (k) {
            var a = row.querySelector('[data-share="' + k + '"]');
            if (a) a.setAttribute('href', LINKS[k]);
        });

        var copy = row.querySelector('[data-share="copy"]');
        if (!copy) return;

        /* Native share sheet where the device has one — nicer on phones. */
        var canShare = typeof navigator.share === 'function';
        if (canShare) copy.setAttribute('title', 'Share…');

        copy.addEventListener('click', function () {
            if (canShare) {
                navigator.share({ title: TITLE, text: BLURB, url: URL_ }).catch(function () {});
                return;
            }
            var done = function () {
                copy.classList.add('copied');
                var old = copy.getAttribute('title');
                copy.setAttribute('title', 'Link copied');
                setTimeout(function () {
                    copy.classList.remove('copied');
                    copy.setAttribute('title', old);
                }, 1600);
            };
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(URL_).then(done, fallback);
            } else {
                fallback();
            }
            function fallback() {
                var ta = document.createElement('textarea');
                ta.value = URL_;
                ta.style.cssText = 'position:fixed;opacity:0';
                document.body.appendChild(ta);
                ta.select();
                try { document.execCommand('copy'); done(); } catch (e) {}
                document.body.removeChild(ta);
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start);
    } else {
        start();
    }
})();
