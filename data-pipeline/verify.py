import pandas as pd
S=pd.read_pickle('data-pipeline/.work/stats.pkl'); OUT='data-pipeline/output'
bat,bowl,ss,bi,bw,ti,to=S['bat'].set_index('player'),S['bowl'].set_index('player'),S['season_summary'].set_index('season'),S['bi'],S['bw_inn'],S['ti'],S['team_overall'].set_index('team')
checks=[]
def chk(name,got,exp,src='Official IPL / ESPNcricinfo records'): checks.append(dict(check=name,expected=str(exp),computed=str(got),status='PASS' if str(got)==str(exp) else 'FAIL',reference=src))
CH={2008:'Rajasthan Royals',2009:'Deccan Chargers',2010:'Chennai Super Kings',2011:'Chennai Super Kings',2012:'Kolkata Knight Riders',2013:'Mumbai Indians',2014:'Kolkata Knight Riders',2015:'Mumbai Indians',2016:'Sunrisers Hyderabad',2017:'Mumbai Indians',2018:'Chennai Super Kings',2019:'Mumbai Indians',2020:'Mumbai Indians',2021:'Chennai Super Kings',2022:'Gujarat Titans'}
OC={2008:('SE Marsh',616),2009:('ML Hayden',572),2010:('SR Tendulkar',618),2011:('CH Gayle',608),2012:('CH Gayle',733),2013:('MEK Hussey',733),2014:('RV Uthappa',660),2015:('DA Warner',562),2016:('V Kohli',973),2017:('DA Warner',641),2018:('KS Williamson',735),2019:('DA Warner',692),2020:('KL Rahul',670),2021:('RD Gaikwad',635),2022:('JC Buttler',863)}
PC={2008:('Sohail Tanvir',22),2009:('RP Singh',23),2010:('PP Ojha',21),2011:('SL Malinga',28),2012:('M Morkel',25),2013:('DJ Bravo',32),2014:('MM Sharma',23),2015:('DJ Bravo',26),2016:('B Kumar',23),2017:('B Kumar',26),2018:('AJ Tye',24),2019:('Imran Tahir',26),2020:('K Rabada',30),2021:('HV Patel',32),2022:('YS Chahal',27)}
for s in CH:
    chk(f'{s} Champion',ss.loc[s,'champion'],CH[s])
    chk(f'{s} Orange Cap',f"{ss.loc[s,'orange_cap']} {ss.loc[s,'orange_cap_runs']}",f'{OC[s][0]} {OC[s][1]}')
    chk(f'{s} Purple Cap',f"{ss.loc[s,'purple_cap']} {ss.loc[s,'purple_cap_wkts']}",f'{PC[s][0]} {PC[s][1]}')
for p,r in {'V Kohli':6624,'S Dhawan':6244,'DA Warner':5881,'RG Sharma':5879,'SK Raina':5528,'AB de Villiers':5162,'MS Dhoni':4978,'CH Gayle':4965}.items():
    chk(f'{p} career runs (to 2022)',int(bat.loc[p,'runs']),r)
for p,w in {'DJ Bravo':183,'SL Malinga':170,'YS Chahal':166,'A Mishra':166,'R Sharma':40,'RG Sharma':15}.items():
    chk(f'{p} career wickets (to 2022)',int(bowl.loc[p,'wickets']),w)
chk('V Kohli hundreds',int(bat.loc['V Kohli','hundreds']),5); chk('CH Gayle hundreds',int(bat.loc['CH Gayle','hundreds']),6)
chk('CH Gayle sixes',int(bat.loc['CH Gayle','sixes']),357); chk('CH Gayle highest score',bat.loc['CH Gayle','highest_str'],'175*')
chk('RG Sharma highest score',bat.loc['RG Sharma','highest_str'],'109*'); chk('BB McCullum highest score',bat.loc['BB McCullum','highest_str'],'158*')
b=bw.sort_values(['wkts','runs'],ascending=[False,True]).iloc[0]; chk('Best bowling in an innings',f'{b.player} {b.wkts}/{b.runs}','AS Joseph 6/12')
h=ti.sort_values('runs',ascending=False).iloc[0]; chk('Highest team total',f'{h.batting_team} {h.score} {h.season}','Royal Challengers Bangalore 263/5 2013')
chk('Lowest team total',to.loc['Royal Challengers Bangalore','lowest_total'],'49/10')
chk('Rahul Sharma 2010 (DC) bowling',(lambda r:f"{r.balls}b {r.runs}r {r.wickets}w")(S['bowl_season'].query("player=='R Sharma' and season==2010").iloc[0]),'124b 167r 5w','Wikipedia: List of Deccan Chargers cricketers')
chk('Rahul Sharma 2010 (DC) batting runs',int(S['bat_season'].query("player=='R Sharma' and season==2010").runs.iloc[0]),29,'Wikipedia: List of Deccan Chargers cricketers')
chk('Total matches in dataset',int(S['season_summary'].matches.sum()),950,'Source file row count')
chk('CSK matches',int(to.loc['Chennai Super Kings','matches']),208); chk('MI titles',int(to.loc['Mumbai Indians','titles']),5); chk('CSK titles',int(to.loc['Chennai Super Kings','titles']),4)
r=pd.DataFrame(checks); r.to_csv(f'{OUT}/verification_report.csv',index=False)
print(r.status.value_counts().to_dict()); print(r[r.status=='FAIL'].to_string())
