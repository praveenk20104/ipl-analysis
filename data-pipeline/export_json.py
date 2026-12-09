import pandas as pd, numpy as np, json, os
S=pd.read_pickle('data-pipeline/.work/stats.pkl'); m=pd.read_pickle('data-pipeline/.work/m.pkl'); b=pd.read_pickle('data-pipeline/.work/b.pkl')
OUT='public/data'
def clean(o):
    if isinstance(o,dict): return {k:clean(v) for k,v in o.items()}
    if isinstance(o,(list,tuple)): return [clean(v) for v in o]
    if isinstance(o,(np.integer,)): return int(o)
    if isinstance(o,(np.floating,float)): return None if (pd.isna(o) or np.isinf(o)) else round(float(o),2)
    if isinstance(o,(np.bool_,)): return bool(o)
    return o
def dump(name,obj):
    s=json.dumps(clean(obj),separators=(',',':'),ensure_ascii=False); open(f'{OUT}/{name}.json','w').write(s); print(name,round(len(s)/1024),'KB')
TEAMS={ # short code, primary colour, secondary
'Chennai Super Kings':('CSK','#F9CD05','#0081E9'),'Mumbai Indians':('MI','#0A5DC2','#D1AB3E'),'Royal Challengers Bangalore':('RCB','#EC1C24','#C9A84C'),
'Kolkata Knight Riders':('KKR','#6A3FA0','#F2C744'),'Delhi Capitals':('DC','#2561AE','#EF1B23'),'Punjab Kings':('PBKS','#ED1B24','#DCDDDF'),
'Rajasthan Royals':('RR','#EA1A85','#254AA5'),'Sunrisers Hyderabad':('SRH','#F7A721','#E95E0B'),'Gujarat Titans':('GT','#5C7FA8','#D4B25E'),
'Lucknow Super Giants':('LSG','#2ABFDE','#F28B00'),'Deccan Chargers':('DCH','#A7B4C2','#1F3B73'),'Kochi Tuskers Kerala':('KTK','#F26B21','#7A2E8E'),
'Pune Warriors':('PWI','#3FA9F5','#9B9B9B'),'Gujarat Lions':('GL','#E35B1D','#F2A900'),'Rising Pune Supergiant':('RPS','#D11D9B','#3A2C7A')}
P=S['players']; bat=S['bat'].set_index('player'); bowl=S['bowl'].set_index('player'); fld=S['field'].set_index('player')
bs=S['bat_season']; ws=S['bowl_season']; phb=S['ph_bat']; phw=S['ph_bowl']; db=S['dis_bat']; dw=S['dis_bowl']; bi=S['bi']; bw=S['bw_inn']
d=b[~b.is_super_over]
# league benchmarks for percentiles (qualified: 20+ innings / 300+ balls)
q_bat=S['bat'][(S['bat'].balls>=300)]; q_bowl=S['bowl'][S['bowl'].balls>=300]
def pct(series,val,higher=True):
    if val is None or pd.isna(val): return None
    s=series.dropna(); return round(((s<val).mean() if higher else (s>val).mean())*100)
# vs teams
vs_bat=bi.groupby(['player','bowling_team']).agg(runs=('runs','sum'),balls=('balls','sum'),outs=('out','sum')).reset_index()
vs_bowl=bw.groupby(['player','batting_team']).agg(wk=('wkts','sum'),runs=('runs','sum'),balls=('balls','sum')).reset_index()
players=[]
for _,r in P.iterrows():
    n=r.player; o=dict(n=n,s=r.slug,r=r.role,t=r.current_team,ts=r.teams.split(' | '),fs=r.first_season,ls=r.last_season,app=r.appearances,potm=r.potm_awards)
    if n in bat.index:
        x=bat.loc[n]; o['bat']=dict(inn=x.innings,no=x.not_outs,runs=x.runs,balls=x.balls,avg=x.average,sr=x.strike_rate,hs=x.highest_str,
            f50=x.fifties,h100=x.hundreds,f4=x.fours,s6=x.sixes,duck=x.ducks,dot=x.dot_pct,bnd=x.boundary_pct)
        if x.balls>=300: o['bat']['pct']=dict(runs=pct(q_bat.runs,x.runs),avg=pct(q_bat.average,x.average),sr=pct(q_bat.strike_rate,x.strike_rate),
            bnd=pct(q_bat.boundary_pct,x.boundary_pct),dot=pct(q_bat.dot_pct,x.dot_pct,False),six=pct(q_bat.sixes/q_bat.balls,x.sixes/x.balls))
        sb=bs[bs.player==n]; o['bs']=[[int(y.season),y.innings,y.runs,y.balls,y.average,y.strike_rate,y.highest_str,y.fifties,y.hundreds,y.fours,y.sixes] for y in sb.itertuples()]
        ph=phb[phb.batter==n]; o['bph']={y.phase:[y.runs,y.balls] for y in ph.itertuples()}
        o['dis']={y.how:y.n for y in db[db.player==n].itertuples()}
        v=vs_bat[vs_bat.player==n].sort_values('runs',ascending=False); o['bvs']=[[y.bowling_team,y.runs,y.balls,y.outs] for y in v.itertuples()]
    if n in bowl.index and bowl.loc[n].balls>0:
        x=bowl.loc[n]; o['bowl']=dict(inn=x.innings,balls=x.balls,ov=x.overs,runs=x.runs,wk=x.wickets,eco=x.economy,avg=x.average,sr=x.strike_rate,
            best=x.best,w4=x.four_w,w5=x.five_w,dot=x.dot_pct,mdn=x.maidens)
        if x.balls>=300: o['bowl']['pct']=dict(wk=pct(q_bowl.wickets,x.wickets),eco=pct(q_bowl.economy,x.economy,False),avg=pct(q_bowl.average,x.average,False),
            sr=pct(q_bowl.strike_rate,x.strike_rate,False),dot=pct(q_bowl.dot_pct,x.dot_pct))
        sw=ws[ws.player==n]; o['ws']=[[int(y.season),y.innings,y.balls,y.runs,y.wickets,y.economy,y.average,y.best] for y in sw.itertuples()]
        ph=phw[phw.bowler==n]; o['wph']={y.phase:[y.runs,y.balls,y.wkts] for y in ph.itertuples()}
        o['wk']={y.dismisal_kind:y.n for y in dw[dw.bowler==n].itertuples()}
        v=vs_bowl[vs_bowl.player==n].sort_values('wk',ascending=False); o['wvs']=[[y.batting_team,y.wk,y.runs,y.balls] for y in v.itertuples()]
    if n in fld.index: o['fld']=dict(c=fld.loc[n].catches,st=fld.loc[n].stumpings,ro=fld.loc[n].run_outs)
    players.append(o)
players.sort(key=lambda o:-(o.get('bat',{}).get('runs',0)+20*o.get('bowl',{}).get('wk',0)))
dump('players',players)

# overview
ss=S['season_summary']; ts=S['team_season']; to=S['team_overall']; ti=S['ti']
ap=pd.concat([d[['season','batter','batting_team']].set_axis(['season','player','team'],axis=1),d[['season','bowler','bowling_team']].set_axis(['season','player','team'],axis=1)])
PT_SEASON=ap.groupby(['season','player']).team.agg(lambda x:x.value_counts().index[0]).to_dict()
CUR=P.set_index('player').current_team.to_dict()
SLUG=P.set_index('player').slug.to_dict()
def tm(p,s=None): return PT_SEASON.get((s,p),CUR.get(p)) if s else CUR.get(p)
def leaders(sub_bat,sub_bowl,k=10,s=None):
    return dict(bat=[[y.player,SLUG[y.player],tm(y.player,s),y.runs,y.innings,y.strike_rate,y.average] for y in sub_bat.sort_values(['runs','strike_rate'],ascending=False).head(k).itertuples()],
        bowl=[[y.player,SLUG[y.player],tm(y.player,s),y.wickets,y.innings,y.economy,y.average] for y in sub_bowl.sort_values(['wickets','economy'],ascending=[False,True]).head(k).itertuples()],
        six=[[y.player,SLUG[y.player],tm(y.player,s),y.sixes,y.balls] for y in sub_bat.sort_values(['sixes','balls'],ascending=[False,True]).head(k).itertuples()])
lead={'all':leaders(S['bat'],S['bowl'])}
for s in range(2008,2023): lead[str(s)]=leaders(bs[bs.season==s],ws[ws.season==s],s=s)
mm=m[m.result!='No Result']
def toss(g):
    g=g[g.result!='No Result']; return dict(field=int((g.toss_decision=='Field').sum()),bat=int((g.toss_decision=='Bat').sum()),
        toss_won=int((g.toss_winner==g.winning_team).sum()),n=len(g),runs_wins=int((g.won_by=='Runs').sum()),wkt_wins=int((g.won_by=='Wickets').sum()),so=int((g.won_by=='SuperOver').sum()))
tossd={'all':toss(m)}; [tossd.__setitem__(str(s),toss(m[m.season==s])) for s in range(2008,2023)]
ph_season=d.groupby(['season','phase'],observed=True).agg(r=('total_run','sum'),bl=('is_legal_ball','sum'),w=('is_out','sum') if 'is_out' in d else ('is_bowler_wicket','sum')).reset_index()
phase={str(s):{y.phase:[y.r,y.bl,y.w] for y in g.itertuples()} for s,g in ph_season.groupby('season')}
pa=d.groupby('phase',observed=True).agg(r=('total_run','sum'),bl=('is_legal_ball','sum'),w=('is_bowler_wicket','sum')).reset_index(); phase['all']={y.phase:[y.r,y.bl,y.w] for y in pa.itertuples()}
rec=dict(highest_team=ti.sort_values('runs',ascending=False).head(5)[['batting_team','score','bowling_team','season']].values.tolist(),
  highest_ind=bi.sort_values(['runs','balls'],ascending=[False,True]).head(5).apply(lambda r:[r.player,f"{r.runs}{'' if r.out else '*'}",r.balls,r.bowling_team,r.season],axis=1).tolist(),
  best_bowl=bw.sort_values(['wkts','runs'],ascending=[False,True]).head(5).apply(lambda r:[r.player,f'{r.wkts}/{r.runs}',r.batting_team,r.season],axis=1).tolist())
ss=ss.copy()
for c in ['orange_cap','purple_cap','most_potm']:
    ss[c+'_slug']=ss[c].map(SLUG); ss[c+'_team']=[tm(p,y) for p,y in zip(ss[c],ss.season)]
dump('overview',dict(teams={k:dict(code=v[0],c1=v[1],c2=v[2]) for k,v in TEAMS.items()},seasons=list(range(2008,2023)),
  summary=ss.to_dict('records'),team_season=ts.to_dict('records'),leaders=lead,toss=tossd,phase=phase,records=rec,
  totals=dict(matches=len(m),deliveries=len(b),runs=int(d.total_run.sum()),wickets=int(d.is_bowler_wicket.sum()+(d.dismisal_kind.isin(['run out','obstructing the field','retired out'])).sum()),
    sixes=int(d.is_six.sum()),fours=int(d.is_four.sum()),hundreds=int((bi.runs>=100).sum()),fifties=int(((bi.runs>=50)&(bi.runs<100)).sum()),
    players=len(P),venues=int(m.venue.nunique()),super_overs=int((m.result=='Tie (Super Over)').sum()))))
# teams
tb=bi.groupby(['batting_team','player']).runs.sum().reset_index(); tw=bw.groupby(['bowling_team','player']).wkts.sum().reset_index()
pts=S['points']; h2h=S['h2h']
teams={}
for r in to.itertuples():
    tm=r.team
    teams[tm]=dict(o={k:getattr(r,k) for k in to.columns if k!='team'},
      seasons=[dict(season=y.season,played=y.played,won=y.won,lost=y.lost,nr=y.no_result,pts=y.points,pos=y.position,finish=y.finish) for y in pts[pts.team==tm].itertuples()],
      bat=tb[tb.batting_team==tm].sort_values('runs',ascending=False).head(8)[['player','runs']].values.tolist(),
      bowl=tw[tw.bowling_team==tm].sort_values('wkts',ascending=False).head(8)[['player','wkts']].values.tolist(),
      h2h=[[y.team_b if y.team_a==tm else y.team_a, y.matches, y.a_wins if y.team_a==tm else y.b_wins, y.b_wins if y.team_a==tm else y.a_wins, y.no_result]
           for y in h2h[(h2h.team_a==tm)|(h2h.team_b==tm)].itertuples()])
dump('teams',teams)
dump('points',pts.to_dict('records'))
dump('venues',S['venues'].to_dict('records'))
