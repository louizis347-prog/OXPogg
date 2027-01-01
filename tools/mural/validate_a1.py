#!/usr/bin/env python3
"""Valida lotes de aulas A1 (Learning with Poggie) no formato nomeado.
Uso: python3 tools/mural/validate_a1.py tools/mural/lotes/a1_11_20.json [...]"""
import json, re, sys
DATA = {}
def lesson(level, n):
    if level not in DATA: DATA[level] = json.load(open('professor/mural/data/%s.json' % level))
    return DATA[level][n - 1]
RANGE = {'A1': (90, 130), 'A2': (120, 180), 'B1': (150, 230), 'B2': (180, 260), 'C1': (210, 300), 'C2': (230, 330)}
PT = re.compile(r'[áàâãéêíóôõúç]', re.I)
def has_pt(t): return bool(PT.search(re.sub(r'caf[eé]s?|résumé', '', t, flags=re.I)))
def norm(t): return t.replace('’', "'").replace('‘', "'").lower()
def words(t): return re.findall(r"[A-Za-z']+", t.replace('’', "'"))
def check(x, level='A1'):
    e = []
    n = x.get('n'); L = lesson(level, n); lines = [p[0] for p in L['dialogue']]
    need = ['n','listen','change','grammar','story','words','questions','mission','turn','examples']
    for k in need:
        if k not in x: e.append('falta o campo ' + k)
    if e: return e
    # listen
    li = x['listen']
    if not (isinstance(li['index'], int) and 0 <= li['index'] < len(lines)): e.append('listen.index inválido')
    if not li['fact'] or not li['distractor'] or li['fact'] == li['distractor']: e.append('listen: fact/distractor')
    # change
    ch = x['change']
    if not (isinstance(ch['source'], int) and 0 <= ch['source'] < len(lines)): e.append('change.source inválido')
    else:
        if ch['old'] not in lines[ch['source']]: e.append('change.old não está na fala %d: %r' % (ch['source'], ch['old']))
        if ch['new'] == ch['old'] or ch['new'] in lines[ch['source']]: e.append('change.new inválido')
    # grammar
    g = x['grammar']
    for k in ['quote','variant','gap','right','wrong','rule','before','after','task','sample','change']:
        if not str(g.get(k, '')).strip(): e.append('grammar.' + k + ' vazio')
    if g.get('quote') and not any(norm(g['quote']) in norm(l) for l in lines): e.append('grammar.quote não é trecho do diálogo')
    if g.get('quote') == g.get('variant'): e.append('grammar.variant igual ao quote')
    if '___' not in g.get('gap', ''): e.append('grammar.gap precisa de ___')
    if g.get('right') == g.get('wrong'): e.append('grammar.right = wrong')
    b, a = g.get('before', '').split(), g.get('after', '').split()
    if b == a: e.append('grammar.before = after')
    if not [w for w in b if w not in a] or not [w for w in a if w not in b]: e.append('grammar.before/after precisam trocar uma palavra (uma sai, outra entra)')
    if has_pt(g.get('sample', '')) or has_pt(g.get('variant', '')) : e.append('grammar.sample/variant devem estar em inglês')
    # story
    w = words(x['story']); c = len(w)
    lo, hi = RANGE[level]
    if not lo <= c <= hi: e.append('story tem %d palavras (%d–%d)' % (c, lo, hi))
    st = norm(x['story']); vocab = [norm(v['en']).rstrip('.…') for v in L['words']]
    hit = [v for v in vocab if v and v in st]
    if len(hit) < 4: e.append('story usa só %d palavras do vocabulário da aula (mín. 4): %s' % (len(hit), hit))
    if has_pt(re.sub(r'\b[A-ZÁÉÍÓÚÂÊÔÃÕÇ][\wáéíóúâêôãõç]*', '', x['story'])): e.append('story deve ser em inglês')
    if not re.search(r'=', x['words']): e.append('words: use "palavra = tradução · ..."')
    # questions
    q = x['questions']
    if len(q) != 3: e.append('devem ser 3 questions')
    for i, it in enumerate(q):
        if not all(str(it.get(k, '')).strip() for k in ['q','right','wrong','why']): e.append('question %d incompleta' % (i + 1))
        elif it['right'] == it['wrong']: e.append('question %d: right = wrong' % (i + 1))
    # mission
    m = x['mission']
    for k in ['mission','hint','model','surprise','adapt','reply','live']:
        if not str(m.get(k, '')).strip(): e.append('mission.' + k + ' vazio')
    for k in ['model','surprise','reply']:
        if has_pt(m.get(k, '')): e.append('mission.%s deve estar em inglês' % k)
    # turn
    t = x['turn']
    if not (isinstance(t['index'], int) and 0 <= t['index'] and t['index'] + 1 < len(lines)): e.append('turn.index inválido')
    elif t['offTopic'] == lines[t['index'] + 1] or has_pt(t['offTopic']): e.append('turn.offTopic inválido (inglês e diferente da boa resposta)')
    if not t.get('why'): e.append('turn.why vazio')
    # examples: toda palavra sem exemplo no A1.json precisa de uma frase
    for wd in L['words']:
        if not wd['ex'] and wd['en'] not in x['examples']: e.append('falta example para ' + wd['en'])
    for k, v in x['examples'].items():
        if len(v) != 2 or not v[0] or not v[1]: e.append('example %r inválido' % k)
        elif has_pt(v[0]): e.append('example %r: primeiro item em inglês' % k)
    return e
bad = 0
for f in sys.argv[1:]:
    arr = json.load(open(f))
    level = f.split('/')[-1].split('_')[0].upper()
    seen = set()
    for x in arr:
        er = check(x, level)
        if x['story'] in seen: er.append('story repetida')
        seen.add(x['story'])
        if er:
            bad += 1; print('Aula', x.get('n'), 'ERROS:'); [print('  -', i) for i in er]
    print(f, len(arr), 'aulas,', 'OK' if not bad else 'com erros')
sys.exit(1 if bad else 0)
