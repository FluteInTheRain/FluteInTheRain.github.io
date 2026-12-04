import json,glob,sys
for slug in sys.argv[1:]:
  for lang in ('en','vi'):
    n=k=0; per={}
    for f in sorted(glob.glob(f'src/data/quiz/{slug}/set-*.json')):
      d=json.load(open(f))
      for q in d['questions']:
        if q['type']!='single' and len(q['answer'])!=1: continue
        L={o['id']:len(o['text'][lang]) for o in q['options']}
        n+=1
        if L[q['answer'][0]]==max(L.values()) and list(L.values()).count(max(L.values()))==1: k+=1; per.setdefault(d['id'],[]).append(q['id'])
    print(slug,lang,f'key strictly longest {k}/{n}',per)
