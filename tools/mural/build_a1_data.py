#!/usr/bin/env python3
"""Junta os lotes validados (tools/mural/lotes/a1_*.json) ao professor/mural/a1-data.js (as aulas 1–10 originais são preservadas)."""
import json, glob, re
src = open('professor/mural/a1-data.js', encoding='utf-8').read()
cur = json.loads(src[src.index('['):src.rindex(']') + 1])[:10]
new = {}
for f in sorted(glob.glob('tools/mural/lotes/a1_*.json')):
    for x in json.load(open(f, encoding='utf-8')): new[x['n']] = x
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
open('professor/mural/a1-data.js', 'w', encoding='utf-8').write('window.poggieA1 = ' + json.dumps(cur, ensure_ascii=False, indent=2) + ';\n')
print(len(cur), 'aulas em a1-data.js')
