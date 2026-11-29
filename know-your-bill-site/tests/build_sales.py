import json,glob,datetime,collections,sys
root=sys.argv[1]
R=[r for f in glob.glob(root+'/data/b_*.json') for r in json.load(open(f))]
def d(s):
  try: return datetime.datetime.strptime(s,'%m/%d/%Y')
  except: return None
out=collections.defaultdict(list); bgs=collections.defaultdict(list)
T={'RESIDENTIAL':'R','COMMERCIAL':'C','VACANT LAND':'V'}
n=0
for r in R:
  dt=d(r[15])
  if not(r[16] and r[16]>1000 and r[17] in ('SALE','SALW') and dt and 2023<=dt.year<=2026): continue
  t=T.get(r[4]);
  if not t: continue
  row=[r[0],r[1],dt.strftime('%Y-%m-%d'),r[16],r[7],t]
  out[r[3] or '_'].append(row); n+=1
  if r[27]: bgs[r[27]].append(r[0])
for k in out: out[k].sort(key=lambda x:x[2],reverse=True)
json.dump({'meta':{'source':'2026 Orleans roll, last recorded transfer per parcel; SALE/SALW instruments over $1,000, 2023-2025','count':n},'sub':out},open(root+'/data/sales.json','w'),separators=(',',':'))
print(n,len(out))
