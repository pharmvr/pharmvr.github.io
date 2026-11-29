#!/usr/bin/env python3
"""Find experiment getters/setters that collide with properties the framework
assigns to `this`. OrganBath.resetRig() does `this.level = 1`; an experiment
that declares a getter-only `level` makes that assignment throw in strict mode,
which blanks the lab mount. This catches that class of bug statically."""
import re, glob, sys, os

os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

FRAMEWORK = ['js/lab/core.js', 'js/lab/engine.js', 'js/lab/organbath.js',
             'js/lab/heartrig.js', 'js/lab/kymograph.js', 'js/lab/rodent.js',
             'js/lab/guineapig.js', 'js/lab/pharm.js']

# every property the framework writes to `this`
written = {}
for f in FRAMEWORK:
    src = open(f).read()
    for m in re.finditer(r'this\.([A-Za-z_$][\w$]*)\s*(?:=[^=]|\+\+|--|[-+*/]=)', src):
        written.setdefault(m.group(1), set()).add(os.path.basename(f))

bad = 0
for f in sorted(glob.glob('js/lab/exp/*.js')):
    src = open(f).read()
    getters = {m.group(1): m.start() for m in re.finditer(r'\bget\s+([A-Za-z_$][\w$]*)\s*\(\s*\)', src)}
    setters = set(m.group(1) for m in re.finditer(r'\bset\s+([A-Za-z_$][\w$]*)\s*\(', src))
    for name, pos in sorted(getters.items()):
        if name in written and name not in setters:
            line = src.count('\n', 0, pos) + 1
            print('COLLISION %s:%d  get %s()  <-- framework assigns this.%s in %s'
                  % (f, line, name, name, ', '.join(sorted(written[name]))))
            bad += 1
print('%d colliding getter(s)' % bad if bad else 'no getter/property collisions')
sys.exit(1 if bad else 0)
