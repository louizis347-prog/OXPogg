import json,glob
imp={}
for f in sorted(glob.glob('out/c2_improve*.json')): imp.update(json.load(open(f)))
n=0
for f in sorted(glob.glob('out/c2_block*.json')):
    d=json.load(open(f)); ch=False
    for k in list(d):
        if k in imp: d[k]=imp[k]; ch=True; n+=1
    if ch: json.dump(d,open(f,'w'),ensure_ascii=False,indent=1)
print('aplicadas',n,'de',len(imp))
