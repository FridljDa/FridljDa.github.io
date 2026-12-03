"""
The simulated ball factory of two posts, generalised-covariance-measure and
scrap-conditional-independence, written to src/data/toy-factory.json.

    pip install numpy scikit-learn
    python3 scripts/toy-factory/simulate.py

90 orders, 30 per ball type. The ball type Z is given. Scrap Y and the
temperature at M2 come from the same seeded generator the GCM post used
(mulberry32 and Box-Muller, ported bit for bit), so that post's figures and
numbers stay as they are. The other 13 signals are drawn here, each from a
stated mechanism: how strongly the ball type drives it, how it is linked to
scrap given the ball type, and on how many orders it is recorded.

For every signal the script computes what the scrap post shows: the GCM test
given the ball type (type averages as the regressions), the partial
correlation, the test without the 5% most extreme orders, Benjamini-Hochberg
over all 14, and permutation importance from three learners. The JSON holds
the data and these results; the posts' figures read it, and no number in
either post is typed by hand.
"""
import json
import math
from pathlib import Path

import numpy as np
from sklearn.ensemble import HistGradientBoostingRegressor, RandomForestRegressor
from sklearn.inspection import permutation_importance
from sklearn.linear_model import RidgeCV
from sklearn.model_selection import KFold

OUT = Path(__file__).resolve().parents[2] / 'src/data/toy-factory.json'
KINDS = ['football', 'volleyball', 'basketball']
SHIFT = {'football': 1.0, 'volleyball': 0.0, 'basketball': -1.0}
PER_TYPE = 30


def mulberry32(seed):
    """The site's seeded generator, as in GcmFigures.tsx."""
    state = seed & 0xFFFFFFFF

    def imul(a, b):
        return (a * b) & 0xFFFFFFFF

    def rand():
        nonlocal state
        state = (state + 0x6D2B79F5) & 0xFFFFFFFF
        t = imul(state ^ (state >> 15), 1 | state)
        t = ((t + imul(t ^ (t >> 7), 61 | t)) & 0xFFFFFFFF) ^ t
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296

    return rand


def normal(rand):
    return math.sqrt(-2 * math.log(1 - rand())) * math.cos(2 * math.pi * rand())


def standardise(v):
    v = np.asarray(v, float)
    ok = ~np.isnan(v)
    return (v - v[ok].mean()) / v[ok].std()


# The orders of the GCM post: within a type, scrap rises with the temperature
# at M2; between types it falls, by just enough that the two nearly cancel.
rand = mulberry32(17)
kinds, x2, w = [], [], []
for kind in KINDS:
    for _ in range(PER_TYPE):
        ex = 0.75 * normal(rand)
        kinds.append(kind)
        x2.append(0.9 * SHIFT[kind] + ex)
        w.append(0.7 * ex + 0.6 * normal(rand))
kinds = np.array(kinds)
x2, w = np.array(x2), np.array(w)
c = np.array([-SHIFT[k] for k in kinds])
cov = lambda a, b: np.mean((a - a.mean()) * (b - b.mean()))
t = -0.93 * cov(x2, w) / cov(x2, c)
scrap = standardise(t * c + w)
x2 = standardise(x2)
n = len(kinds)
shift = np.array([SHIFT[k] for k in kinds])
type_mean = lambda v: np.array([np.nanmean(v[kinds == k]) for k in kinds])
ey = scrap - type_mean(scrap)  # scrap the ball type doesn't explain

# The other signals. Each: how the ball type moves it, how it moves with the
# scrap residual (per ball type where the link flips), how much noise, and
# how often it is missing. `lever` is False where the signal can't be changed
# to change scrap.
rng = np.random.default_rng(7)
flip = np.array([{'football': 1.0, 'volleyball': 0.0, 'basketball': -1.0}[k] for k in kinds])


def signal(type_effect, link, noise, missing=0.0, link_by_order=None):
    v = type_effect * shift + (link_by_order if link_by_order is not None else link * ey) + noise * rng.standard_normal(n)
    v[rng.random(n) < missing] = np.nan
    return standardise(v)


line_fast = rng.random(n) < 0.5
SIGNALS = [
    # key, label, short label, values, lever
    ('m2', 'Temperature at M2', 'M2 temperature', x2, True),
    ('wait', 'Wait between M2 and M3', 'Wait M2→M3', signal(0.3, 0.45, 0.9), True),
    ('runtime', 'Run time at M3', 'Run time M3', signal(0.6, 0.65, 0.75), True),
    ('batch', 'Batch size', 'Batch size', signal(0.2, -0.2, 1.0), True),
    ('m3', 'Temperature at M3', 'M3 temperature', signal(0.8, 0, 0.55, missing=0.25, link_by_order=1.3 * flip * ey), True),
    ('outside', 'Outside temperature', 'Outside temp.', signal(0.0, 0.0, 1.0), False),
    ('hall', 'Hall temperature', 'Hall temp.', signal(0.1, 0.1, 1.0, missing=0.3), True),
    ('glue', 'Glue temperature at M2', 'Glue temp.', signal(0.2, -0.45, 0.8, missing=0.72), True),
    ('unit', 'Which M2 unit', 'M2 unit', None, True),
    ('rework', 'Rework', 'Rework', signal(0.0, 0.5, 0.9, missing=0.1), False),
    ('hour', 'Start hour', 'Start hour', signal(0.0, -0.25, 1.0), False),
    ('spin', 'Spin speed at M3', 'Spin speed', signal(0.5, 0.0, 1.0), True),
    ('fast', 'Line running fast', 'Line fast', standardise(line_fast.astype(float)), True),
    ('m4speed', 'Speed at M4', 'M4 speed', signal(0.0, 0.0, 1.0, link_by_order=np.where(line_fast, 0.5, -0.5) * ey), True),
]
# Two M2 units, one of which scraps a little more.
unit = (rng.random(n) < 0.5).astype(float)
SIGNALS[8] = ('unit', 'Which M2 unit', 'M2 unit', standardise(unit + 0.25 * np.sign(ey) * (rng.random(n) < 0.35)), True)


def pvalue(t):
    return math.erfc(abs(t) / math.sqrt(2))


def statistic(ex, ey_):
    r = (ex - ex.mean()) * (ey_ - ey_.mean())
    return math.sqrt(len(r)) * r.mean() / r.std()


def gcm(values):
    ok = ~np.isnan(values)
    k, x, y = kinds[ok], values[ok], scrap[ok]
    mx = np.array([x[k == kk].mean() for kk in k])
    my = np.array([y[k == kk].mean() for kk in k])
    ex, eyy = x - mx, y - my
    t = statistic(ex, eyy)
    r = np.abs(ex * eyy)
    keep = np.argsort(r)[: round(0.95 * len(r))]
    return {
        'n': int(ok.sum()),
        't': t,
        'p': pvalue(t),
        'rho': float(np.corrcoef(ex, eyy)[0, 1]),
        'pTrimmed': pvalue(statistic(ex[keep], eyy[keep])),
    }


results = {key: gcm(values) for key, _, _, values, _ in SIGNALS}

# Benjamini-Hochberg at 5% over all 14.
m = len(SIGNALS)
order = sorted(results, key=lambda key: results[key]['p'])
passed = 0
for i, key in enumerate(order, start=1):
    if results[key]['p'] <= i * 0.05 / m:
        passed = i
for i, key in enumerate(order, start=1):
    results[key]['bh'] = i <= passed
bh_cut = passed * 0.05 / m if passed else 0.05 / m

# Permutation importance: three learners on all signals plus the ball type,
# missing values filled with the median, each scored out of fold.
X = np.column_stack([np.where(np.isnan(v), np.nanmedian(v), v) for _, _, _, v, _ in SIGNALS] + [(kinds == kk).astype(float) for kk in KINDS])
LEARNERS = {
    'linear': lambda: RidgeCV(alphas=np.logspace(-2, 3, 20)),
    'forest': lambda: RandomForestRegressor(n_estimators=400, min_samples_leaf=3, random_state=0),
    'boosting': lambda: HistGradientBoostingRegressor(max_depth=3, learning_rate=0.05, max_iter=200, random_state=0),
}
weights = {}
for name, make in LEARNERS.items():
    total = np.zeros(X.shape[1])
    for train, test in KFold(5, shuffle=True, random_state=1).split(X):
        model = make().fit(X[train], scrap[train])
        imp = permutation_importance(model, X[test], scrap[test], n_repeats=30, random_state=0, scoring='neg_mean_squared_error')
        total += np.clip(imp.importances_mean, 0, None)
    share = 100 * total / total.sum()
    signal_share = share[:m]
    ranks = (-signal_share).argsort().argsort() + 1
    weights[name] = {key: (float(signal_share[i]), int(ranks[i])) for i, (key, *_rest) in enumerate(SIGNALS)}

RELIED = 4.0
for key, label, short, values, lever in SIGNALS:
    r = results[key]
    r['weight'] = max(weights[l][key][0] for l in LEARNERS)
    r['rank'] = min(weights[l][key][1] for l in LEARNERS)
    test, models = r['bh'], r['weight'] >= RELIED
    if (test or r['p'] < 0.05 or models) and not lever:
        r['priority'] = 'C'
    elif test and models:
        r['priority'] = 'A'
    elif test or models or r['p'] < 0.05:
        r['priority'] = 'B'
    else:
        r['priority'] = 'none'

# Sanity check: among signals that could be levers, the priority must never
# fall as the evidence rises. A signal with a smaller p-value and more model
# weight than another can't get a lower priority. C is the exception by
# design: strong evidence, but nothing to change.
RANK = {'A': 3, 'B': 2, 'none': 1}
levers = [(key, results[key]) for key, _, _, _, lever in SIGNALS if lever]
for ka, a in levers:
    for kb, b in levers:
        if b['p'] < a['p'] and b['weight'] > a['weight'] and RANK[b['priority']] < RANK[a['priority']]:
            raise SystemExit(f'{kb} ({b["priority"]}) dominates {ka} ({a["priority"]}) on both axes')

out = {
    'kinds': kinds.tolist(),
    'scrap': np.round(scrap, 6).tolist(),
    'signals': [
        {
            'key': key,
            'label': label,
            'short': short,
            'lever': lever,
            'values': [None if math.isnan(v) else round(float(v), 6) for v in values],
            **{k: (round(v, 10) if isinstance(v, float) else v) for k, v in results[key].items()},
        }
        for key, label, short, values, lever in SIGNALS
    ],
    'bhCut': bh_cut,
    'relied': RELIED,
}
OUT.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
for key, label, *_ in SIGNALS:
    r = results[key]
    print(f"{label:26} n={r['n']:3} rho={r['rho']:+.2f} p={r['p']:.2g} bh={r['bh']!s:5} w={r['weight']:5.1f} rank={r['rank']:2} {r['priority']}")
print('BH cut', bh_cut)
