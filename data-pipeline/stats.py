import pandas as pd, numpy as np, json, re, os
OUT='data-pipeline/output'
b=pd.read_pickle('data-pipeline/.work/b.pkl'); m=pd.read_pickle('data-pipeline/.work/m.pkl')
d=b[~b.is_super_over].copy()           # official career stats exclude super overs
d['is_out']=(d.player_out!='')&(d.dismisal_kind!='retired hurt')
slug=lambda s: re.sub(r'[^a-z0-9]+','-',s.lower()).strip('-')
r2=lambda x: None if pd.isna(x) or np.isinf(x) else round(float(x),2)

# ---------- per-innings batting scores ----------
def bat_innings(df):
    apps=pd.concat([df[['id','season','innings','batter','batting_team','bowling_team']].rename(columns={'batter':'player'}),
                    df[['id','season','innings','non_striker','batting_team','bowling_team']].rename(columns={'non_striker':'player'})]).drop_duplicates(['id','innings','player'])
    g=df.groupby(['id','innings','batter']).agg(runs=('batsman_run','sum'),balls=('is_ball_faced','sum'),
        fours=('is_four','sum'),sixes=('is_six','sum'),dots=('is_dot','sum')).reset_index().rename(columns={'batter':'player'})
    outs=df[df.is_out].groupby(['id','innings','player_out']).agg(how=('dismisal_kind','first')).reset_index().rename(columns={'player_out':'player'})
    x=apps.merge(g,on=['id','innings','player'],how='left').merge(outs,on=['id','innings','player'],how='left')
    x[['runs','balls','fours','sixes','dots']]=x[['runs','balls','fours','sixes','dots']].fillna(0).astype(int)
    x['out']=x.how.notna(); x['how']=x.how.fillna('not out')
    return x
bi=bat_innings(d)

def bat_agg(x):
    g=x.groupby('player').agg(innings=('id','size'),runs=('runs','sum'),balls=('balls','sum'),outs=('out','sum'),
        fours=('fours','sum'),sixes=('sixes','sum'),dots=('dots','sum'),
        fifties=('runs',lambda s:((s>=50)&(s<100)).sum()),hundreds=('runs',lambda s:(s>=100).sum()))
    ducks=x[(x.runs==0)&x.out].groupby('player').size(); g['ducks']=ducks.reindex(g.index).fillna(0).astype(int)
    hs=x.sort_values(['runs','out'],ascending=[False,True]).groupby('player').first()
    g['highest']=hs.runs; g['highest_str']=hs.runs.astype(str)+np.where(hs.out,'','*')
    g['not_outs']=g.innings-g.outs
    g['average']=(g.runs/g.outs.replace(0,np.nan)).round(2)
    g['strike_rate']=(g.runs/g.balls.replace(0,np.nan)*100).round(2)
    g['boundary_pct']=((g.fours*4+g.sixes*6)/g.runs.replace(0,np.nan)*100).round(1)
    g['dot_pct']=(g.dots/g.balls.replace(0,np.nan)*100).round(1)
    return g.reset_index()
bat=bat_agg(bi).sort_values('runs',ascending=False)
bat_season=bi.groupby('season').apply(bat_agg,include_groups=False).reset_index(level=0).sort_values(['season','runs'],ascending=[True,False])

# ---------- bowling ----------
bw_inn=d.groupby(['id','season','innings','bowler','bowling_team','batting_team']).agg(balls=('is_legal_ball','sum'),runs=('bowler_runs','sum'),
        wkts=('is_bowler_wicket','sum'),dots=('is_dot','sum'),fours=('is_four','sum'),sixes=('is_six','sum')).reset_index().rename(columns={'bowler':'player'})
ov=d.groupby(['id','innings','over','bowler']).agg(lb=('is_legal_ball','sum'),r=('bowler_runs','sum'),
        ex=('extra_type',lambda s: s.isin(['wides','noballs']).sum())).reset_index()
mai=ov[(ov.lb==6)&(ov.r==0)].groupby(['id','innings','bowler']).size().rename('maidens').reset_index().rename(columns={'bowler':'player'})
bw_inn=bw_inn.merge(mai,on=['id','innings','player'],how='left'); bw_inn['maidens']=bw_inn.maidens.fillna(0).astype(int)
def bowl_agg(x):
    g=x.groupby('player').agg(innings=('id','size'),balls=('balls','sum'),runs=('runs','sum'),wickets=('wkts','sum'),
        dots=('dots','sum'),maidens=('maidens','sum'),fours_conceded=('fours','sum'),sixes_conceded=('sixes','sum'),
        four_w=('wkts',lambda s:(s==4).sum()),five_w=('wkts',lambda s:(s>=5).sum()))
    best=x.sort_values(['wkts','runs'],ascending=[False,True]).groupby('player').first()
    g['best']=best.wkts.astype(str)+'/'+best.runs.astype(str); g['best_w']=best.wkts; g['best_r']=best.runs
    g['overs']=(g.balls//6).astype(str)+'.'+(g.balls%6).astype(str)
    g['economy']=(g.runs/(g.balls/6).replace(0,np.nan)).round(2)
    g['average']=(g.runs/g.wickets.replace(0,np.nan)).round(2)
    g['strike_rate']=(g.balls/g.wickets.replace(0,np.nan)).round(2)
    g['dot_pct']=(g.dots/g.balls.replace(0,np.nan)*100).round(1)
    return g.reset_index()
bowl=bowl_agg(bw_inn).sort_values(['wickets','average'],ascending=[False,True])
bowl_season=bw_inn.groupby('season').apply(bowl_agg,include_groups=False).reset_index(level=0).sort_values(['season','wickets'],ascending=[True,False])

# ---------- fielding ----------
c=d[d.dismisal_kind=='caught'].groupby('fielders_involved').size()
cb=d[d.dismisal_kind=='caught and bowled'].groupby('bowler').size()
st=d[d.dismisal_kind=='stumped'].groupby('fielders_involved').size()
ro=d[(d.dismisal_kind=='run out')&(d.fielders_involved!='')].groupby('fielders_involved').size()
field=pd.DataFrame({'catches':c.add(cb,fill_value=0),'stumpings':st,'run_outs':ro}).fillna(0).astype(int)
field.index.name='player'; field=field.reset_index(); field=field[~field.player.str.startswith('sub')]

# ---------- phases & dismissal types ----------
ph_bat=d.groupby(['batter','phase'],observed=True).agg(runs=('batsman_run','sum'),balls=('is_ball_faced','sum')).reset_index()
ph_bowl=d.groupby(['bowler','phase'],observed=True).agg(runs=('bowler_runs','sum'),balls=('is_legal_ball','sum'),wkts=('is_bowler_wicket','sum')).reset_index()
dis_bat=bi[bi.out].groupby(['player','how']).size().rename('n').reset_index()
dis_bowl=d[d.is_bowler_wicket].groupby(['bowler','dismisal_kind']).size().rename('n').reset_index()

# ---------- players master ----------
apps=pd.concat([d[['id','season','batter','batting_team']].set_axis(['id','season','player','team'],axis=1),
  d[['id','season','non_striker','batting_team']].set_axis(['id','season','player','team'],axis=1),
  d[['id','season','bowler','bowling_team']].set_axis(['id','season','player','team'],axis=1)]).drop_duplicates()
pteams=apps.sort_values('season').groupby('player').agg(first_season=('season','min'),last_season=('season','max'),
   current_team=('team','last'),teams=('team',lambda s:' | '.join(dict.fromkeys(s))),appearances=('id','nunique'))
players=pteams.reset_index()
players=players.merge(bat[['player','runs','innings']].rename(columns={'innings':'bat_inn'}),on='player',how='left')\
   .merge(bowl[['player','wickets','innings']].rename(columns={'innings':'bowl_inn'}),on='player',how='left')\
   .merge(field,on='player',how='left').fillna({'runs':0,'bat_inn':0,'wickets':0,'bowl_inn':0,'catches':0,'stumpings':0,'run_outs':0})
def role(r):
    if r.stumpings>=3: return 'Wicketkeeper'
    bowls=r.bowl_inn/max(r.appearances,1); rpa=r.runs/max(r.appearances,1)
    if bowls>=0.5 and rpa>=9 and r.appearances>=5: return 'All-rounder'
    if bowls>=0.5: return 'Bowler'
    return 'Batter'
players['role']=players.apply(role,axis=1); players['slug']=players.player.map(slug)
assert players.slug.is_unique
players['image']='players/'+players.slug+'.webp'
potm=m[m.player_of_match!=''].groupby('player_of_match').size()
players['potm_awards']=players.player.map(potm).fillna(0).astype(int)
players=players[['player','slug','role','current_team','teams','first_season','last_season','appearances','potm_awards','image']]

# ---------- team innings & teams ----------
ti=d.groupby(['id','season','innings','batting_team','bowling_team']).agg(runs=('total_run','sum'),wkts=('is_out','sum'),
     balls=('is_legal_ball','sum')).reset_index()
ti=ti.merge(m[['id','venue','date','winning_team','method','result']],on='id')
ti['valid']=(ti.method=='')&(ti.result!='No Result')
ti['is_chase_win']=(ti.innings==2)&(ti.winning_team==ti.batting_team)
ti['score']=ti.runs.astype(str)+'/'+ti.wkts.astype(str)
teams=sorted(set(m.team1)|set(m.team2))
rows=[]
for tm in teams:
    mm=m[(m.team1==tm)|(m.team2==tm)]; nr=(mm.result=='No Result').sum(); w=(mm.winning_team==tm).sum()
    t_in=ti[ti.batting_team==tm]
    hi=t_in.sort_values('runs',ascending=False).iloc[0]; lo=t_in[t_in.valid&~t_in.is_chase_win].sort_values('runs').iloc[0]
    rows.append(dict(team=tm,matches=len(mm),wins=w,losses=len(mm)-w-nr,no_result=nr,
        win_pct=round(w/(len(mm)-nr)*100,2),titles=int(((m.match_number=='Final')&(m.winning_team==tm)).sum()),
        finals=int(((m.match_number=='Final')&((m.team1==tm)|(m.team2==tm))).sum()),
        seasons=mm.season.nunique(),first_season=mm.season.min(),last_season=mm.season.max(),
        toss_wins=int((mm.toss_winner==tm).sum()),
        super_over_wins=int(((mm.result=='Tie (Super Over)')&(mm.winning_team==tm)).sum()),
        highest_total=hi.score,highest_vs=hi.bowling_team,highest_season=hi.season,
        lowest_total=lo.score,lowest_vs=lo.bowling_team,lowest_season=lo.season,
        total_runs=int(t_in.runs.sum()),sixes=int(d[d.batting_team==tm].is_six.sum()),fours=int(d[d.batting_team==tm].is_four.sum())))
team_overall=pd.DataFrame(rows).sort_values('win_pct',ascending=False)

# points table per season (2 pts win, 1 pt no result; league stage only)
pts=[]
for s,g in m[m.stage=='League'].groupby('season'):
    for tm in sorted(set(g.team1)|set(g.team2)):
        mm=g[(g.team1==tm)|(g.team2==tm)]; nr=(mm.result=='No Result').sum(); w=(mm.winning_team==tm).sum()
        pts.append(dict(season=s,team=tm,played=len(mm),won=w,lost=len(mm)-w-nr,no_result=nr,points=2*w+nr))
points=pd.DataFrame(pts)
# final standing: champion/runner-up/playoffs
fin=m[m.match_number=='Final'].set_index('season')
po=m[m.stage=='Playoff']
def finish(r):
    f=fin.loc[r.season]
    if f.winning_team==r.team: return 'Champion'
    if r.team in (f.team1,f.team2): return 'Runner-up'
    p=po[po.season==r.season]
    if r.team in set(p.team1)|set(p.team2): return 'Playoffs'
    return 'League'
points['finish']=points.apply(finish,axis=1)
points=points.sort_values(['season','points','won'],ascending=[True,False,False])
points['position']=points.groupby('season').points.rank(method='min',ascending=False).astype(int)  # NRR not derivable exactly from source

# head to head
h=[]
for i,a in enumerate(teams):
    for bb in teams[i+1:]:
        mm=m[((m.team1==a)&(m.team2==bb))|((m.team1==bb)&(m.team2==a))]
        if len(mm)==0: continue
        h.append(dict(team_a=a,team_b=bb,matches=len(mm),a_wins=int((mm.winning_team==a).sum()),b_wins=int((mm.winning_team==bb).sum()),
                      no_result=int((mm.result=='No Result').sum())))
h2h=pd.DataFrame(h)

# team by season
ts=[]
for s,g in m.groupby('season'):
    for tm in sorted(set(g.team1)|set(g.team2)):
        mm=g[(g.team1==tm)|(g.team2==tm)]
        ts.append(dict(season=s,team=tm,matches=len(mm),wins=int((mm.winning_team==tm).sum()),
            runs=int(ti[(ti.season==s)&(ti.batting_team==tm)].runs.sum()),
            sixes=int(d[(d.season==s)&(d.batting_team==tm)].is_six.sum())))
team_season=pd.DataFrame(ts)

# venues
vr=[]
for v,g in m.groupby('venue'):
    dec=g[(g.result!='No Result')]
    t1=ti[(ti.venue==v)&(ti.innings==1)]
    first_bat=t1.set_index('id').batting_team
    bf=sum(1 for _,r in dec.iterrows() if r.id in first_bat.index and r.winning_team==first_bat[r.id])
    hi=ti[ti.venue==v].sort_values('runs',ascending=False).iloc[0]
    vr.append(dict(venue=v,city=g.city.iloc[0],country=g.country.iloc[0],matches=len(g),
        avg_first_innings=round(t1[t1.valid].runs.mean(),1),bat_first_wins=bf,chase_wins=len(dec)-bf,
        bat_first_win_pct=round(bf/len(dec)*100,1) if len(dec) else None,
        highest_total=hi.score,highest_team=hi.batting_team,highest_season=hi.season,
        toss_field_pct=round((g.toss_decision=='Field').mean()*100,1),
        sixes=int(d[d.venue==v].is_six.sum()),first_season=g.season.min(),last_season=g.season.max()))
venues=pd.DataFrame(vr).sort_values('matches',ascending=False)

# season summary
ss=[]
for s,g in m.groupby('season'):
    f=g[g.match_number=='Final'].iloc[0]; ds=d[d.season==s]
    bs=bat_season[bat_season.season==s].sort_values(['runs','strike_rate'],ascending=False).iloc[0]
    ws=bowl_season[bowl_season.season==s].sort_values(['wickets','economy'],ascending=[False,True]).iloc[0]
    hs=bi[bi.season==s].sort_values(['runs','balls'],ascending=[False,True]).iloc[0]
    bb=bw_inn[bw_inn.season==s].sort_values(['wkts','runs'],ascending=[False,True]).iloc[0]
    mvp=g[g.player_of_match!=''].player_of_match.value_counts()
    ss.append(dict(season=s,matches=len(g),champion=f.winning_team,runner_up=f.team1 if f.winning_team==f.team2 else f.team2,
        final_venue=f.venue,final_margin=f'{int(f.margin)} {f.won_by.lower()}' if f.margin==f.margin else f.won_by,
        orange_cap=bs.player,orange_cap_runs=int(bs.runs),purple_cap=ws.player,purple_cap_wkts=int(ws.wickets),
        most_potm=mvp.index[0],most_potm_n=int(mvp.iloc[0]),
        highest_score=f'{hs.player} {hs.runs}{"" if hs.out else "*"}',best_bowling=f'{bb.player} {bb.wkts}/{bb.runs}',
        total_runs=int(ds.total_run.sum()),fours=int(ds.is_four.sum()),sixes=int(ds.is_six.sum()),
        wickets=int(ds.is_out.sum()),hundreds=int(((bi.season==s)&(bi.runs>=100)).sum()),fifties=int(((bi.season==s)&(bi.runs>=50)&(bi.runs<100)).sum()),
        bat_first_wins=int(sum(1 for _,r in g.iterrows() if r.winning_team!='' and r.winning_team==ti[(ti.id==r.id)&(ti.innings==1)].batting_team.iloc[0])),
        toss_winner_won=int((g.toss_winner==g.winning_team).sum()),
        countries=', '.join(sorted(g.country.unique()))))
season_summary=pd.DataFrame(ss)

# ---------- save CSVs ----------
num=lambda df: df
bat.to_csv(f'{OUT}/batting_career.csv',index=False); bat_season.to_csv(f'{OUT}/batting_by_season.csv',index=False)
bowl.to_csv(f'{OUT}/bowling_career.csv',index=False); bowl_season.to_csv(f'{OUT}/bowling_by_season.csv',index=False)
field.sort_values('catches',ascending=False).to_csv(f'{OUT}/fielding_career.csv',index=False)
bi.rename(columns={'id':'match_id','how':'dismissal'}).to_csv(f'{OUT}/batting_innings.csv',index=False)
bw_inn.rename(columns={'id':'match_id','wkts':'wickets'}).to_csv(f'{OUT}/bowling_innings.csv',index=False)
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from fullnames import FULL
players.insert(1,'full_name',players.player.map(lambda n: FULL.get(n,n)))
players.to_csv(f'{OUT}/players.csv',index=False)
players=players.drop(columns=['full_name'])
team_overall.to_csv(f'{OUT}/teams_overall.csv',index=False); team_season.to_csv(f'{OUT}/teams_by_season.csv',index=False)
points.to_csv(f'{OUT}/points_table.csv',index=False); h2h.to_csv(f'{OUT}/head_to_head.csv',index=False)
venues.to_csv(f'{OUT}/venues.csv',index=False); season_summary.to_csv(f'{OUT}/season_summary.csv',index=False)
ti.drop(columns=['method','winning_team','result','valid','is_chase_win']).rename(columns={'id':'match_id','wkts':'wickets'}).to_csv(f'{OUT}/team_innings.csv',index=False)

pd.to_pickle(dict(bat=bat,bat_season=bat_season,bowl=bowl,bowl_season=bowl_season,field=field,players=players,ph_bat=ph_bat,ph_bowl=ph_bowl,
  dis_bat=dis_bat,dis_bowl=dis_bowl,team_overall=team_overall,team_season=team_season,points=points,h2h=h2h,venues=venues,
  season_summary=season_summary,ti=ti,bi=bi,bw_inn=bw_inn),'data-pipeline/.work/stats.pkl')
print(season_summary[['season','champion','orange_cap','orange_cap_runs','purple_cap','purple_cap_wkts']].to_string())
