import pandas as pd, numpy as np, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fullnames import FULL
W='data-pipeline/.work'; OUT='public/data'; os.makedirs(OUT,exist_ok=True)
S=pd.read_pickle(f'{W}/stats.pkl'); m=pd.read_pickle(f'{W}/m.pkl'); b=pd.read_pickle(f'{W}/b.pkl')
d=b[~b.is_super_over].copy(); d['is_out']=(d.player_out!='')&(d.dismisal_kind!='retired hurt')
def clean(o):
    if isinstance(o,dict): return {k:clean(v) for k,v in o.items()}
    if isinstance(o,(list,tuple)): return [clean(v) for v in o]
    if isinstance(o,np.integer): return int(o)
    if isinstance(o,(np.floating,float)): return None if (pd.isna(o) or np.isinf(o)) else round(float(o),2)
    if isinstance(o,np.bool_): return bool(o)
    return o
def dump(n,o):
    s=json.dumps(clean(o),separators=(',',':'),ensure_ascii=False); open(f'{OUT}/{n}.json','w').write(s); print(n,round(len(s)/1024),'KB')
TEAMS=[ # name, code, c1 (primary), c2 (secondary), active
('Chennai Super Kings','CSK','#F9CD05','#1B4F9C',1),('Mumbai Indians','MI','#045093','#D1AB3E',1),('Royal Challengers Bangalore','RCB','#D11D26','#1C1C1C',1),
('Kolkata Knight Riders','KKR','#3A225D','#D4AF37',1),('Sunrisers Hyderabad','SRH','#F26522','#1C1C1C',1),('Rajasthan Royals','RR','#EA1A85','#254AA5',1),
('Delhi Capitals','DC','#17449B','#EF1B23',1),('Punjab Kings','PBKS','#DD1F2D','#A7A9AC',1),('Gujarat Titans','GT','#1C2C5B','#B8975A',1),
('Lucknow Super Giants','LSG','#0057B8','#F28B00',1),('Deccan Chargers','DCH','#2E5C9A','#C0C7D0',0),('Rising Pune Supergiant','RPS','#6F2C91','#D11D9B',0),
('Gujarat Lions','GL','#E04F16','#F7B500',0),('Pune Warriors','PWI','#2F9BE3','#1C2E4A',0),('Kochi Tuskers Kerala','KTK','#F26B21','#5B2C83',0)]
tix={t[0]:i for i,t in enumerate(TEAMS)}
P=S['players'].copy(); P['full']=P.player.map(lambda n: FULL.get(n,n))
P=P.sort_values('appearances',ascending=False).reset_index(drop=True); pix={n:i for i,n in enumerate(P.player)}
venues=S['venues'].reset_index(drop=True); vix={v:i for i,v in enumerate(venues.venue)}
# ---- per player x season x team (exact building blocks for any filter) ----
bi=S['bi'].copy(); bw=S['bw_inn'].copy()
bi['team']=bi.batting_team; bw['team']=bw.bowling_team
ba=bi.groupby(['player','season','team']).agg(inn=('id','size'),runs=('runs','sum'),balls=('balls','sum'),outs=('out','sum'),f4=('fours','sum'),s6=('sixes','sum'),
   dots=('dots','sum'),f50=('runs',lambda s:((s>=50)&(s<100)).sum()),h100=('runs',lambda s:(s>=100).sum()),duck=('runs',lambda s:0))
ducks=bi[(bi.runs==0)&bi.out].groupby(['player','season','team']).size(); ba['duck']=ducks.reindex(ba.index).fillna(0).astype(int)
hs=bi.sort_values(['runs','out'],ascending=[False,True]).groupby(['player','season','team']).first(); ba['hs']=hs.runs; ba['hsno']=(~hs.out).astype(int)
wa=bw.groupby(['player','season','team']).agg(binn=('id','size'),bb=('balls','sum'),br=('runs','sum'),wk=('wkts','sum'),bdots=('dots','sum'),mdn=('maidens','sum'),
   w4=('wkts',lambda s:(s==4).sum()),w5=('wkts',lambda s:(s>=5).sum()))
best=bw.sort_values(['wkts','runs'],ascending=[False,True]).groupby(['player','season','team']).first(); wa['bw']=best.wkts; wa['bwr']=best.runs
f=d.copy()
cat=pd.concat([f[f.dismisal_kind=='caught'][['season','bowling_team','fielders_involved']].set_axis(['season','team','player'],axis=1),
               f[f.dismisal_kind=='caught and bowled'][['season','bowling_team','bowler']].set_axis(['season','team','player'],axis=1)]).groupby(['player','season','team']).size().rename('ct')
stp=f[f.dismisal_kind=='stumped'].groupby(['fielders_involved','season','bowling_team']).size().rename('st'); stp.index.names=['player','season','team']
x=ba.join(wa,how='outer').join(cat,how='outer').join(stp,how='outer').fillna(0).reset_index()
x=x[x.player.isin(pix)]
COLS=['inn','runs','balls','outs','f4','s6','dots','f50','h100','duck','hs','hsno','binn','bb','br','wk','bdots','mdn','w4','w5','bw','bwr','ct','st']
rows=[[pix[r.player],int(r.season),tix[r.team]]+[int(getattr(r,c)) for c in COLS] for r in x.itertuples()]
# ---- matches (compact, non-super-over innings) ----
ti=S['ti']; fs=d.groupby(['id','innings']).agg(f4=('is_four','sum'),s6=('is_six','sum')).reset_index()
ti=ti.merge(fs,on=['id','innings'])
M=[]
for r in m.sort_values('date').itertuples():
    inns=[]
    for k in (1,2):
        q=ti[(ti.id==r.id)&(ti.innings==k)]
        inns.append([tix[q.batting_team.iloc[0]],int(q.runs.iloc[0]),int(q.wkts.iloc[0]),int(q.balls.iloc[0]),int(q.f4.iloc[0]),int(q.s6.iloc[0])] if len(q) else None)
    M.append([int(r.id),int(r.season),r.date.strftime('%Y-%m-%d'),r.match_number,tix[r.team1],tix[r.team2],tix[r.toss_winner],r.toss_decision,
              tix[r.winning_team] if r.winning_team else -1,r.won_by,None if pd.isna(r.margin) else int(r.margin),int(r.dl_applied),r.result,
              pix.get(r.player_of_match,-1) if r.player_of_match else -1,vix[r.venue],inns[0],inns[1]])
ph=d.groupby(['season','phase'],observed=True).agg(r=('total_run','sum'),bl=('is_legal_ball','sum'),w=('is_out','sum')).reset_index()
phase={int(s):{y.phase:[y.r,y.bl,y.w] for y in g.itertuples()} for s,g in ph.groupby('season')}
php=d.groupby(['season','batting_team','phase'],observed=True).agg(r=('total_run','sum'),bl=('is_legal_ball','sum'),w=('is_out','sum')).reset_index()
phase_team=[[int(y.season),tix[y.batting_team],['Powerplay','Middle','Death'].index(y.phase),y.r,y.bl,y.w] for y in php.itertuples()]
meta=dict(teams=[dict(name=t[0],code=t[1],c1=t[2],c2=t[3],active=t[4]) for t in TEAMS],
  players=[[r.slug,r.player,r.full,r.role,tix[r.current_team],[tix[t] for t in r.teams.split(' | ')],int(r.first_season),int(r.last_season),int(r.potm_awards)] for r in P.itertuples()],
  venues=[[v.venue,v.city,v.country] for v in venues.itertuples()], cols=COLS, seasons=list(range(2008,2023)),
  summary=S['season_summary'][['season','champion','runner_up','final_venue','final_margin']].assign(champion=lambda z:z.champion.map(tix),runner_up=lambda z:z.runner_up.map(tix)).to_dict('records'))
dump('meta',meta); dump('stats',rows); dump('matches',M); dump('phase',dict(season=phase,team=phase_team))
pd.to_pickle(dict(rows=rows,COLS=COLS,M=M),f'{W}/v2.pkl')
