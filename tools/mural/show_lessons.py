#!/usr/bin/env python3
"""Mostra o diálogo e os exemplos das palavras de um intervalo de aulas, para revisão.
uso: python3 tools/mural/show_lessons.py C1 101 150"""
import json, sys
L, a, b = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
d = json.load(open(f'professor/mural/data/{L}.json', encoding='utf-8'))
for x in d:
    if not (a <= x['n'] <= b): continue
    print(f"=== {L} {x['n']} | {x['title']} | gramática: {x['grammar']}")
    print("palavras:", ', '.join(w['en'] for w in x['words']))
    for i, (en, pt) in enumerate(x['dialogue']):
        print(f"  d{i}: {en}\n      {pt}")
    for i, w in enumerate(x['words']):
        if w.get('ex'):
            print(f"  w{i} [{w['en']} = {w['pt']}]: {w['ex'][0]}\n      {w['ex'][1]}")
