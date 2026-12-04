#!/usr/bin/env python3
"""Melhoramento A1 181–260 e A2 351–430: prep | build.  uso: python3 z3.py prep|build
Saída dos agentes: out/z3_blockK.json {"A1-181": {words,reading,dialogue,examples,quiz,gram,extras,pron_tip}} -> fontes/correcoes/up_z3_K.json (+ fixes.py)."""
import glob, json, os, re, subprocess, sys
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(H, '..', '..')
W = lambda s: re.findall(r"[a-z’']+", s.lower().replace('’', "'"))
def state():
    subprocess.check_call(['node', H + '/z3_export.js', '/tmp/z3_state.json']); return json.load(open('/tmp/z3_state.json'))
A1_FORBID = [(r"\bwill\b|\bwon't\b|\b(i|you|we|they|he|she|it)'ll\b", 'will'), (r"\b(have|has)\s+(been|gone|never|ever|already|just|yet)\b|\bhaven't\b|\bhasn't\b|\b(i|you|we|they)'ve\b", 'present perfect'),
             (r"\bif\b", 'if'), (r"\bunless\b", 'unless'), (r"\b(might|may)\b", 'might/may'), (r"\bwould\b|\bwouldn't\b", 'would'), (r"\bused to\b", 'used to'), (r"\b(is|are|was|were)\s+(being\s+)?(made|built|written|painted|taken)\b", 'passiva'), (r"\bwhich\b|\bwho\s+(is|was|has)\b", 'oração relativa')]
def forbidden(lv):
    if lv == 'A1': return A1_FORBID
    return [(a, c) for a, n, c in json.load(open(H + '/a2_first.json')) if n > 430]
ALIAS = {'present perfect': ['presente perfeito', 'particípio'], 'past continuous': ['was/were', 'continuous', 'contínuo'], 'oração relativa': ['which', 'who', 'relativ'], 'passiva': ['passive', 'passiva'], 'might/may': ['might', 'may']}
def keys():
    return [('A1', n) for n in range(181, 261)] + [('A2', n) for n in range(1, 81)]
def prep():
    st = state(); os.makedirs(H + '/in', exist_ok=True)
    a1w = {w[0].lower() for x in st['A1'] for w in x['words']}; a2w = {w[0].lower() for x in st['A2'] for w in x['words']}
    pk = []
    for lv, n in keys():
        L = st[lv]; x = L[n - 1]
        gram = ([y['grammar'] for y in st['A1']] if lv == 'A2' else []) + [y['grammar'] for y in L[:n - 1]]
        used = sorted(a1w | (a2w if lv == 'A2' else set()))
        pk.append(dict(key='%s-%d' % (lv, n), n=n + (350 if lv == 'A2' else 0), level=lv, title=x['title'], grammar=x['grammar'], goal=x['goal'], current={k: x.get(k) for k in ('words', 'reading', 'dialogue', 'gram', 'examples', 'quiz', 'extras')},
            pron_sound=x['pron'][0], pron_words=[x['pron'][2][0]], has_story=x['story'], grammar_taught_before=gram[-60:], recycle_from_previous=[w for y in L[max(0, n - 6):n - 1] for w in y['words']],
            not_yet_taught=[c for _, c in forbidden(lv)]))
    json.dump(sorted(a1w | a2w), open(H + '/used_z3.json', 'w'), ensure_ascii=False)
    for k in range(0, len(pk), 10): json.dump(pk[k:k + 10], open(H + '/in/z3_block%d.json' % (k // 10 + 1), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(len(pk), 'lições,', (len(pk) + 9) // 10, 'blocos')
def build():
    st = state(); pk = {p['key']: p for f in glob.glob(H + '/in/z3_block*.json') for p in json.load(open(f))}
    errs = []; patches = {}
    for f in sorted(glob.glob(H + '/out/z3_block*.json'), key=lambda s: int(re.findall(r'block(\d+)', s)[0])):
        for k, d in json.load(open(f)).items():
            p = pk[k]; lv = p['level']; cur = st[lv][int(k.split('-')[1]) - 1]; e = lambda m: errs.append('%s: %s' % (k, m))
            if not 8 <= len(d['words']) <= 10: e('words %d' % len(d['words']))
            ts = [w[0].lower() for w in d['words']]
            for w in p['current']['words']:
                if w[0].lower() not in ts: e('perdeu palavra ' + w[0])
            if len(d['reading']) != 6: e('reading %d' % len(d['reading']))
            if len(d['dialogue']) not in (8, 10): e('dialogue %d' % len(d['dialogue']))
            avg = sum(len(W(x[0])) for x in d['dialogue']) / max(1, len(d['dialogue']))
            lo = 8 if lv == 'A1' else 9
            if avg < lo: e('diálogo curto %.1f' % avg)
            txt = ' '.join(x[0] for x in d['reading'] + d['dialogue']); low = txt.lower().replace('’', "'")
            taught = ' '.join(p['grammar_taught_before'] + [p['grammar'], p['title']]).lower()
            for rx, c in forbidden(lv):
                kws = [t.strip().lower() for t in re.split(r'/|\(', c)[0].split(' / ')] + [t.strip().lower() for t in re.split(r'/', re.split(r'\(', c)[0])]
                kws = [t for t in kws if t] + ALIAS.get(c.split(' (')[0].lower(), [])
                if re.search(rx, low) and not any(t in taught for t in kws): e('estrutura antes da hora: ' + c)
            rec = {w[0].lower() for w in p['recycle_from_previous']}
            nrec = sum(1 for r in rec if re.search(r'\b' + re.escape(r) + r'\b', low))
            if nrec < (2 if k in ('A1-181', 'A1-183', 'A1-184', 'A1-204', 'A1-209', 'A1-257', 'A1-258', 'A2-38', 'A2-43', 'A2-70') else 0 if k == 'A2-1' else 3): e('reciclagem %d' % nrec)
            tgt = [w[0].lower() for w in p['current']['words']]
            if not W(p['pron_words'][0]) or not any(t.startswith(W(p['pron_words'][0])[0]) for t in W(txt)): e('pron_word ausente')
            q = d['quiz']
            if [i['t'] for i in q] != ['c', 'l', 'b', 'b']: e('quiz tipos')
            patches[k] = {x: d[x] for x in ('words', 'reading', 'dialogue', 'examples', 'quiz', 'gram', 'extras', 'pron_tip') if x in d}
            patches[k]['_z3'] = True
            if not patches[k].get('extras'): patches[k].pop('extras', None)
    if errs: print('\n'.join(errs[:120])); print(len(errs), 'problemas')
    if errs and '--force' not in sys.argv: sys.exit(1)
    for i, k in enumerate(range(0, 160, 10)):
        part = {kk: v for kk, v in patches.items() if keys().index((kk.split('-')[0], int(kk.split('-')[1]))) // 10 == i}
        if part: json.dump(part, open(R + '/fontes/correcoes/up_z3_%02d.json' % (i + 1), 'w', encoding='utf-8'), ensure_ascii=False)
    print('patches', len(patches))
if __name__ == '__main__': {'prep': prep, 'build': build}[sys.argv[1]]()
