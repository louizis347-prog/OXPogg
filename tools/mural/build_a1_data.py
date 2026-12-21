#!/usr/bin/env python3
"""Junta os lotes validados (tools/mural/lotes/a1_*.json) ao professor/mural/a1-data.js (as aulas 1–10 originais são preservadas)."""
import json, glob, re, sys
LEVEL = sys.argv[1] if len(sys.argv) > 1 else 'A1'
UPTO = int(sys.argv[2]) if len(sys.argv) > 2 else 10**9
PFX = LEVEL.lower()
cur = []
if LEVEL == 'A1':  # as 10 primeiras aulas foram escritas à mão; preservadas
    src = open('professor/mural/a1-data.js', encoding='utf-8').read()
    cur = json.loads(src[src.index('['):src.rindex(']') + 1])[:10]
new = {}
for f in sorted(glob.glob('tools/mural/lotes/' + PFX + '_*.json')):
    for x in json.load(open(f, encoding='utf-8')):
        if x['n'] <= UPTO: new[x['n']] = x
for n in sorted(new):
    x = new[n]
    assert n == len(cur) + 1, 'lote fora de ordem em %d' % n
    li, ch, g, m, t = x['listen'], x['change'], x['grammar'], x['mission'], x['turn']
    cur.append({
        'listen': [str(li['index']), li['fact'], li['distractor'], li['question']],
        'change': [str(ch['source']), ch['old'], ch['new'], ch['topic']],
        'grammar': [g[k] for k in ['quote','variant','gap','right','wrong','rule','before','after','task','sample','change']],
        'story': x['story'], 'words': x['words'],
        'questions': [[q['q'], q['right'], q['wrong'], q['why']] for q in x['questions']],
        'mission': [m[k] for k in ['mission','hint','model','surprise','adapt','reply','live']],
        'turn': [t['index'], t['offTopic'], t['why']],
        'examples': x['examples']})
# arquivos de 100 em 100 aulas (carregados sob demanda pelo mural.js)
for c in range(1, (len(cur) - 1) // 100 + 2):
    part = cur[(c - 1) * 100:c * 100]
    if not part: break
    name = PFX + '-data.js' if c == 1 else PFX + '-data-%d.js' % c
    body = json.dumps(part, ensure_ascii=False, indent=2)
    if c == 1:
        out = 'window.poggie%s = ' % LEVEL + body + ';\n'
    else:
        out = '(function () { var a = window.poggie%s = window.poggie%s || [], s = %d; %s.forEach(function (x, i) { a[s + i] = x; }); })();\n' % (LEVEL, LEVEL, (c - 1) * 100, body)
    open('professor/mural/' + name, 'w', encoding='utf-8').write(out)
print(LEVEL, len(cur), 'aulas em', PFX + '-data*.js')
