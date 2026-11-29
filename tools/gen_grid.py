#!/usr/bin/env python3
"""Pre-render the 44 experiment cards into index.html as static HTML.

The grid is normally built by app.js from EXPERIMENTS_DATA, so the experiment
titles, descriptions and concepts existed only inside JavaScript and were not
in the served HTML. Since the per-experiment ?exp=N URLs are not in the
sitemap (they are duplicates that canonicalise to the root), this is where
that text has to be crawlable. app.js re-renders the same markup on load, so
this is purely an SEO/no-JS fallback.

Run: osascript -l JavaScript tools/gen_grid.jxa > exps.json && python3 tools/gen_grid.py exps.json
"""
import json, re, sys, os, html

os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
data = json.load(open(sys.argv[1]))

cards = []
for e in data:
    live = e.get('status') == 'live'
    cards.append(
        '                <div class="exp-card %s"%s>\n'
        '                    <div class="exp-card-header">\n'
        '                        <span class="exp-num">#%d</span>\n'
        '                        <span class="exp-status %s">%s</span>\n'
        '                    </div>\n'
        '                    <h3 class="exp-card-title">%s</h3>\n'
        '                    <p class="exp-card-desc">%s</p>\n'
        '                    <div class="exp-card-tags">\n'
        '                        <span class="exp-tag">\U0001f43e %s</span>\n'
        '                        <span class="exp-tag">⚙️ %s</span>\n'
        '                    </div>\n'
        '                </div>' % (
            'available' if live else 'coming-soon',
            ' onclick="launchExperiment(%d)"' % e['num'] if live else '',
            e['num'],
            'live' if live else 'soon',
            '● Interactive Ready' if live else 'Coming Soon',
            html.escape(e['title']),
            html.escape(e['desc']),
            html.escape(e['animal']),
            html.escape(e['engine']),
        ))

block = ('<div id="exp-grid" class="exp-grid">\n'
         '                <!-- Pre-rendered for crawlers and no-JS; app.js re-renders this on load.\n'
         '                     Regenerate with tools/gen_grid.py, do not hand-edit. -->\n'
         + '\n'.join(cards) + '\n            </div>')

s = open('index.html').read()

# Replace exactly the grid element and nothing else. Anchored on its own
# closing tag at a known indent so the match cannot run past the section.
PLACEHOLDER = re.compile(
    r'<div id="exp-grid" class="exp-grid">\n'
    r'(?:.*?\n)??'
    r'            </div>')
new_html, n = PLACEHOLDER.subn(lambda m: block, s, count=1)
assert n == 1, 'could not locate the exp-grid block'

# Structural guard: the div balance must be identical to before.
def balance(src):
    import html.parser
    class C(html.parser.HTMLParser):
        def __init__(s2): super().__init__(); s2.d = 0; s2.extra = 0
        def handle_starttag(s2, t, a):
            if t == 'div': s2.d += 1
        def handle_endtag(s2, t):
            if t == 'div':
                s2.d -= 1
                if s2.d < 0: s2.extra += 1; s2.d = 0
    c = C(); c.feed(src); return (c.d, c.extra)

before, after = balance(s), balance(new_html)
assert before == after, 'div balance changed: %s -> %s' % (before, after)

open('index.html', 'w').write(new_html)
print('pre-rendered %d experiment cards into index.html' % len(data))
