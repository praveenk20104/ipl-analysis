import os; os.makedirs('data-pipeline/output',exist_ok=True); os.makedirs('data-pipeline/.work',exist_ok=True)
import pandas as pd, numpy as np, re
RAW='data-pipeline/raw'; OUT='data-pipeline/output'
m=pd.read_csv(f'{RAW}/matches.csv',keep_default_na=False)
b=pd.read_csv(f'{RAW}/balls.csv',keep_default_na=False)

TEAM={'Delhi Daredevils':'Delhi Capitals','Kings XI Punjab':'Punjab Kings',
      'Rising Pune Supergiants':'Rising Pune Supergiant'}
t=lambda x: TEAM.get(x,x)
for c in ['team1','team2','toss_winner','winning_team']: m[c]=m[c].map(t)
b['batting_team']=b['batting_team'].map(t)

SEASON={'2007/08':2008,'2009/10':2010,'2020/21':2020}
m['season']=m['season'].map(lambda s: SEASON.get(s,s)).astype(int)

# ---------- PLAYER NAME COLLISION FIXES (verified against ESPNcricinfo / Wikipedia scorecards) ----------
# Source file uses 'R Sharma' for BOTH Rohit Sharma (=RG Sharma in matches file) and Rahul Sharma (leg-spinner).
b['season']=b['id'].map(m.set_index('id')['season'])
b['ovr']=b['overs']+1
ROHIT,RAHUL='RG Sharma','R Sharma'
def who_team(team,season):
    if team=='Mumbai Indians': return ROHIT
    if team in ('Pune Warriors','Delhi Capitals'): return RAHUL
    if team=='Deccan Chargers': return ROHIT          # 2008-10 default; 2010 overrides below
    raise ValueError(team)
for col,tcol in [('batter','batting_team'),('non_striker','batting_team'),('player_out','batting_team'),
                 ('bowler','bowling_team_tmp'),('fielders_involved','bowling_team_tmp')]:
    pass
mt=m.set_index('id')[['team1','team2']]
b['bowling_team_tmp']=np.where(b.batting_team==b.id.map(mt.team1),b.id.map(mt.team2),b.id.map(mt.team1))
for col,tcol in [('batter','batting_team'),('non_striker','batting_team'),('player_out','batting_team'),
                 ('bowler','bowling_team_tmp'),('fielders_involved','bowling_team_tmp')]:
    mask=b[col]=='R Sharma'
    b.loc[mask,col]=[who_team(t,s) for t,s in zip(b.loc[mask,tcol],b.loc[mask,'season'])]
# 2010 Deccan batting: Rahul batted in 4 innings (0, 14*, 5, 10 = 29 runs; Cricinfo/Wikipedia DC 2010 record)
for mid in (419164,419160,419138):           # Rahul came in after Rohit's dismissal
    idx=b.index[(b.id==mid)&(b.batting_team=='Deccan Chargers')&(b.innings<=2)]
    first_out=[i for i in idx if b.at[i,'player_out']==ROHIT][0]
    for i in [j for j in idx if j>first_out]:
        for col in ('batter','non_striker','player_out'):
            if b.at[i,col]==ROHIT: b.at[i,col]=RAHUL
sel=(b.id==419126)&(b.batting_team=='Deccan Chargers')&(b.overs==18)&(b.ball_number<=5)   # both at crease 18.1-18.5
b.loc[sel&(b.batter==ROHIT),'batter']=RAHUL
b.loc[sel&(b.player_out==ROHIT),'player_out']=RAHUL      # Rahul c&out 18.5 (FOW 8-138), Rohit out 19.4 (9-147)
# 2010 Deccan bowling: overs bowled by Rahul (solved from scorecard figures: 419120 Rahul 4-0-42-2 / Rohit 1-0-7-0,
# 419126 Rahul 3.4-0-30-0 / Rohit 2-0-17-0, 419156 Rahul 3-0-18-1 / Rohit 1-0-8-0, 419160 Rahul 4-0-29-0,
# 419164 Rahul all 3 overs; 419138 split by bowling end; Rahul 2010 total 20.4-167-5)
RAHUL_OVERS={419120:{7,13,15,18},419126:{6,8,10,16},419156:{12,14,16},419160:{10,12,14,17},419164:{8,10,12},419138:{8,10,14}}
for mid,ovs in RAHUL_OVERS.items():
    sel=(b.id==mid)&(b.bowler==ROHIT)&(b.ovr.isin(ovs))
    assert sel.any(); b.loc[sel,'bowler']=RAHUL
# 'Harmeet Singh' = Harmeet Singh Bansal (DC 2009-11, KXIP 2012-13) AND Harmeet Singh Baddhan (RR 2013, left-arm spin)
HB='Harmeet Singh Baddhan'
for col,tcol in [('batter','batting_team'),('non_striker','batting_team'),('player_out','batting_team'),
                 ('bowler','bowling_team_tmp'),('fielders_involved','bowling_team_tmp')]:
    b.loc[(b[col]=='Harmeet Singh')&(b[tcol]=='Rajasthan Royals'),col]=HB
b=b.drop(columns=['season','ovr','bowling_team_tmp'])

VENUE={ # raw -> (canonical, city)
'Arun Jaitley Stadium, Delhi':('Arun Jaitley Stadium','Delhi'),
'Arun Jaitley Stadium, Delhi, Delhi':('Arun Jaitley Stadium','Delhi'),
'BaraBati Stadium':('Barabati Stadium','Cuttack'),
'Brabourne Stadium, Mumbai':('Brabourne Stadium','Mumbai'),
'Brabourne Stadium, Mumbai, Mumbai':('Brabourne Stadium','Mumbai'),
'Buffalo Park':('Buffalo Park','East London'),
'De Beers Diamond Oval':('De Beers Diamond Oval','Kimberley'),
'Dr DY Patil Sports Academy, Mumbai':('Dr DY Patil Sports Academy','Navi Mumbai'),
'Dr DY Patil Sports Academy, Mumbai, Mumbai':('Dr DY Patil Sports Academy','Navi Mumbai'),
'Dr. Y.S. Rajasekhara Reddy ACA-VDCA Cricket Stadium':('ACA-VDCA Cricket Stadium','Visakhapatnam'),
'Dubai International Cricket Stadium':('Dubai International Cricket Stadium','Dubai'),
'Eden Gardens, Kolkata':('Eden Gardens','Kolkata'),
'Eden Gardens, Kolkata, Kolkata':('Eden Gardens','Kolkata'),
'Green Park':('Green Park','Kanpur'),
'Himachal Pradesh Cricket Association Stadium':('HPCA Stadium','Dharamsala'),
'Holkar Cricket Stadium':('Holkar Cricket Stadium','Indore'),
'JSCA International Stadium Complex':('JSCA International Stadium','Ranchi'),
'Jawaharlal Nehru Stadium , Delhi':('Jawaharlal Nehru Stadium','Kochi'),
'Kingsmead':('Kingsmead','Durban'),
'M.Chinnaswamy Stadium':('M. Chinnaswamy Stadium','Bengaluru'),
'M.Chinnaswamy Stadium , Bangalore':('M. Chinnaswamy Stadium','Bengaluru'),
'MA Chidambaram Stadium, Chepauk, Chennai':('MA Chidambaram Stadium','Chennai'),
'MA Chidambaram Stadium, Chepauk, Chennai, Chepauk':('MA Chidambaram Stadium','Chennai'),
'MA Chidambaram Stadium, Chepauk, Chennai, Chepauk, Chennai':('MA Chidambaram Stadium','Chennai'),
'Maharashtra Cricket Association Stadium, Pune':('MCA Stadium','Pune'),
'Maharashtra Cricket Association Stadium, Pune, Pune':('MCA Stadium','Pune'),
'Subrata Roy Sahara Stadium':('MCA Stadium','Pune'),
'Narendra Modi Stadium, Ahmedabad':('Narendra Modi Stadium','Ahmedabad'),
'Sardar Patel Stadium, Motera':('Narendra Modi Stadium','Ahmedabad'),
'New Wanderers Stadium':('Wanderers Stadium','Johannesburg'),
'Newlands':('Newlands','Cape Town'),
'OUTsurance Oval':('OUTsurance Oval','Bloemfontein'),
'Punjab Cricket Association Stadium, Mohali':('PCA Stadium','Mohali'),
'Punjab Cricket Association Stadium, Mohali, Mohali':('PCA Stadium','Mohali'),
'Rajiv Gandhi International Stadium, Uppal':('Rajiv Gandhi Intl. Stadium','Hyderabad'),
'Rajiv Gandhi International Stadium, Uppal, Uppal':('Rajiv Gandhi Intl. Stadium','Hyderabad'),
'Saurashtra Cricket Association Stadium':('SCA Stadium','Rajkot'),
'Sawai Mansingh Stadium':('Sawai Mansingh Stadium','Jaipur'),
'Shaheed Veer Narayan Singh International Stadium':('Shaheed Veer Narayan Singh Stadium','Raipur'),
'Sharjah Cricket Stadium':('Sharjah Cricket Stadium','Sharjah'),
'Sheikh Zayed Stadium':('Zayed Cricket Stadium','Abu Dhabi'),
'Zayed Cricket Stadium, Abu Dhabi':('Zayed Cricket Stadium','Abu Dhabi'),
"St George's Park":("St George's Park",'Gqeberha (Port Elizabeth)'),
'SuperSport Park':('SuperSport Park','Centurion'),
'Vidarbha Cricket Association Stadium, Jamtha':('VCA Stadium','Nagpur'),
'Wankhede Stadium, Mumbai':('Wankhede Stadium','Mumbai'),
'Wankhede Stadium, Mumbai, Mumbai':('Wankhede Stadium','Mumbai'),
}
assert set(m.venue)<=set(VENUE), set(m.venue)-set(VENUE)
m['venue_raw']=m['venue']
m['city']=m['venue'].map(lambda v: VENUE[v][1]); m['venue']=m['venue'].map(lambda v: VENUE[v][0])
COUNTRY={'Dubai':'UAE','Sharjah':'UAE','Abu Dhabi':'UAE','Durban':'South Africa','Johannesburg':'South Africa','Cape Town':'South Africa',
 'Centurion':'South Africa','Gqeberha (Port Elizabeth)':'South Africa','Kimberley':'South Africa','East London':'South Africa','Bloemfontein':'South Africa'}
m['country']=m['city'].map(lambda c: COUNTRY.get(c,'India'))

m['date']=pd.to_datetime(m['match_date'],format='%d-%m-%Y')
m['stage']=np.where(m['match_number'].str.isdigit(),'League','Playoff')
m['result']=np.select([m.won_by=='NoResults',m.superover=='Y'],['No Result','Tie (Super Over)'],'Normal')
for c in ['winning_team','player_of_match','method','margin']: m[c]=m[c].replace('NA','')
m.loc[m.won_by=='NoResults','won_by']=''
m['margin']=pd.to_numeric(m['margin'],errors='coerce')
m['dl_applied']=(m['method']=='D/L')

# Final / champion per season
fin=m[m.match_number=='Final'][['season','winning_team','team1','team2']]
assert fin.season.nunique()==15
m=m.sort_values(['date','id']).reset_index(drop=True)
mclean=m[['id','season','date','match_number','stage','team1','team2','toss_winner','toss_decision','winning_team',
          'won_by','margin','result','dl_applied','player_of_match','venue','city','country','umpire1','umpire2']]
mclean=mclean.rename(columns={'id':'match_id','won_by':'win_type'})
mclean.to_csv(f'{OUT}/matches_clean.csv',index=False)

# Deliveries
b=b.merge(m[['id','season','team1','team2','date','venue']],on='id',how='left')
b['bowling_team']=np.where(b.batting_team==b.team1,b.team2,b.team1)
assert ((b.batting_team==b.team1)|(b.batting_team==b.team2)).all()
b['is_super_over']=b.innings>2
b['is_legal_ball']=~b.extra_type.isin(['wides','noballs'])
b['is_ball_faced']=b.extra_type!='wides'
b['is_four']=(b.batsman_run==4)&(b.non_boundary==0)
b['is_six']=(b.batsman_run==6)&(b.non_boundary==0)
b['is_dot']=(b.total_run==0)&b.is_legal_ball
b['bowler_runs']=b.batsman_run+np.where(b.extra_type.isin(['wides','noballs']),b.extras_run,0)
BOWLER_KINDS={'caught','bowled','lbw','stumped','caught and bowled','hit wicket'}
b['is_bowler_wicket']=b.dismisal_kind.isin(BOWLER_KINDS)
b['phase']=pd.cut(b.overs,[-1,5,14,19],labels=['Powerplay','Middle','Death'])
for c in ['extra_type','player_out','dismisal_kind','fielders_involved']: b[c]=b[c].replace('NA','')
b['over']=b.overs+1
dclean=b[['id','season','innings','is_super_over','batting_team','bowling_team','over','ball_number','phase','batter','non_striker','bowler',
  'batsman_run','extras_run','total_run','extra_type','is_legal_ball','is_four','is_six','is_dot','bowler_runs',
  'iswicket_delivery','player_out','dismisal_kind','is_bowler_wicket','fielders_involved']].rename(
  columns={'id':'match_id','iswicket_delivery':'is_wicket','dismisal_kind':'dismissal_kind','batsman_run':'batter_runs','ball_number':'ball'})
dclean.to_csv(f'{OUT}/deliveries_clean.csv',index=False)
b.to_pickle('data-pipeline/.work/b.pkl'); m.to_pickle('data-pipeline/.work/m.pkl')
print(mclean.shape,dclean.shape); print(m.city.value_counts().head(), m.venue.nunique())
print(fin)
