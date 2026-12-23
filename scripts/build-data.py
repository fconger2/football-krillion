#!/usr/bin/env python3
"""Builds lib/data/generated.json from open nflverse data (CC-BY 4.0).

  python3 scripts/build-data.py --cache .data-cache [--through 2025]

Python standard library only. Missing files are downloaded into the cache.
Every prompt covers a CLOSED window (e.g. "2004-2025"), so a valid answer never
silently becomes wrong while a season is being played. Bump --through each spring.
"""
import argparse, collections as C, csv, json, math, os, re, unicodedata, urllib.request

ap = argparse.ArgumentParser()
ap.add_argument('--cache', default='.data-cache')
ap.add_argument('--through', type=int, default=2025, help='last COMPLETED season')
ap.add_argument('--out', default='lib/data/generated.json')
A = ap.parse_args()
END = A.through
REL = 'https://github.com/nflverse/nflverse-data/releases/download'

def load(url):
    p = os.path.join(A.cache, url.rsplit('/', 1)[1])
    if not os.path.exists(p):
        os.makedirs(A.cache, exist_ok=True)
        urllib.request.urlretrieve(url, p)
    with open(p, encoding='utf8', newline='') as f:
        return list(csv.DictReader(f))

draft = load(f'{REL}/draft_picks/draft_picks.csv')
games = [g for g in load(f'{REL}/schedules/games.csv') if g['home_score'] and int(g['season']) <= END]
stats = [r for y in range(1999, END + 1) for r in load(f'{REL}/stats_player/stats_player_reg_{y}.csv')]

def n(row, key):
    v = row.get(key) or 0
    return 0.0 if v == 'NA' else float(v)

# ---------- names ----------
RENAME = {'Mike Vick': 'Michael Vick', 'Robert Griffin': 'Robert Griffin III', 'Phillip Walker': 'P.J. Walker',
          'Mitch Trubisky': 'Mitchell Trubisky', 'Adam Jones': 'Pacman Jones', 'Deebo Samuel Sr.': 'Deebo Samuel',
          'Michael Penix': 'Michael Penix Jr.', 'Kellen Winslow': 'Kellen Winslow II', 'Michael Green': 'Mike Green',
          'Josh Cribbs': 'Joshua Cribbs', 'Ben Watson': 'Benjamin Watson'}
fix = lambda s: RENAME.get(s, s)
def key(s):
    s = unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]', '', re.sub(r'\b(jr|sr|ii|iii|iv)\b\.?', '', s))
TEAM = {'OAK': 'LV', 'SD': 'LAC', 'STL': 'LA'}
fr = lambda t: TEAM.get(t, t)

# ---------- fame: a career-record score, used only to rank answers inside one prompt ----------
career = C.defaultdict(C.Counter); lastyr = {}; nameof = {}
for r in stats:
    p = r['player_id']; c = career[p]; nameof[p] = fix(r['player_display_name'])
    lastyr[p] = int(r['season'])
    c['v'] += (n(r,'passing_yards')/450 + n(r,'passing_tds')*.12 + n(r,'rushing_yards')/110 + n(r,'rushing_tds')*.25 +
               n(r,'receiving_yards')/120 + n(r,'receiving_tds')*.35 + n(r,'def_sacks')*.8 + n(r,'def_interceptions')*1.1 +
               n(r,'fg_made')*.09 + n(r,'def_tackles_solo')*.03)
dr = {}
for d in draft:
    for k in (d['gsis_id'], key(d['pfr_player_name'])):
        if k and k != 'NA': dr.setdefault(k, d)
byname = C.defaultdict(list)
for p, nm in nameof.items(): byname[key(nm)].append(p)

def fame(name, pid=None, season=None):
    if pid is None:
        c = byname.get(key(name), [])
        pid = max(c, key=lambda p: career[p]['v']) if c else None
    d = dr.get(pid) or dr.get(key(name))
    v = career[pid]['v'] if pid else 0
    if d: v = max(v, n(d,'w_av')*.8) + n(d,'probowls')*5 + n(d,'allpro')*7 + (30 if d['hof'] == 'TRUE' else 0) + (6 if d['round'] == '1' else 0)
    last = lastyr.get(pid) or (int(d['to']) if d and d['to'] not in ('', 'NA') else season or 1995)
    return v * (1.35 if last >= END - 1 else 1.15 if last >= END - 6 else 1.0 if last >= END - 15 else .8)

SHARES = (.15, .20, .25, .22, .18)   # tier 1..5 share of each list
# Career totals under-rate short, famous careers. CAP is the rarest tier a household name may land in.
CAP = {**dict.fromkeys("""Tom Brady|Peyton Manning|Patrick Mahomes|Aaron Rodgers|Drew Brees|Lamar Jackson|Josh Allen|Joe Burrow|Eli Manning|John Elway|Troy Aikman
Bo Jackson|Michael Vick|Cam Newton|Randy Moss|Tyreek Hill|Calvin Johnson|Justin Jefferson|Ja'Marr Chase|Rob Gronkowski|Travis Kelce|Derrick Henry|Saquon Barkley
Adrian Peterson|Christian McCaffrey|Marshawn Lynch|J.J. Watt|T.J. Watt|Aaron Donald|Myles Garrett|Nick Bosa|Justin Tucker|Adam Vinatieri|Harrison Butker|Brandon Aubrey
Caleb Williams|Trevor Lawrence|Travis Hunter|Richard Sherman|Trevon Diggs|Ed Reed|Brock Purdy|Tim Tebow|Johnny Manziel|Terrell Owens|Jalen Hurts|Antonio Brown|Mike Tomlin""".replace('\n','|').split('|'), 1),
 **dict.fromkeys("""Kurt Warner|Dak Prescott|Justin Herbert|Baker Mayfield|Tony Romo|Tua Tagovailoa|Andrew Luck|Jayden Daniels|C.J. Stroud|Bryce Young|Cam Ward|Drake Maye|Bo Nix
Fernando Mendoza|JaMarcus Russell|J.J. McCarthy|Michael Penix Jr.|Jaxson Dart|Colin Kaepernick|Robert Griffin III|CeeDee Lamb|Puka Nacua|Jaxon Smith-Njigba|Amon-Ra St. Brown|Cooper Kupp|Marvin Harrison Jr.
Malik Nabers|Dez Bryant|Bijan Robinson|Ashton Jeanty|James Cook|Brock Bowers|Trey McBride|Antonio Gates|DaRon Bland|James Harrison|Sebastian Janikowski|Jason Peters|B.J. Raji
Odell Beckham Jr.|Julian Edelman|Taysom Hill|Mike Macdonald|Jim Harbaugh|Dan Campbell|Shedeur Sanders|Josh Jacobs|Tom Coughlin|Jeremiyah Love""".replace('\n','|').split('|'), 2),
 **dict.fromkeys("""Kyle Pitts|Jordan Love|Anthony Richardson|Trey Lance|Dwayne Haskins|Josh Rosen|Brady Quinn|Matt Leinart|Victor Cruz|Josh Gordon|Shawne Merriman|Shaquil Barrett|Aldon Smith
Omarion Hampton|Charles Rogers|Kevin White|Tyler Warren|Colston Loveland|O.J. Howard|Carnell Tate|Arian Foster|Alejandro Villanueva|Donald Penn|Dontari Poe|Roberto Aguayo|Ki-Jana Carter|Vince Young|Ty Simpson|Todd Bowles|Lovie Smith|Tetairoa McMillan""".replace('\n','|').split('|'), 3)}
# Per-prompt corrections, where fame depends on the context ("started for the Bears").
EXACT = {'pass-40td': {'Lamar Jackson':1,'Andrew Luck':5,'Baker Mayfield':4,'Russell Wilson':4,'Joe Burrow':2,'Matthew Stafford':3},
 'qb-rush-600': {'Daunte Culpepper':5,'Daniel Jones':4,'Donovan McNabb':4,'Jayden Daniels':2,'Tim Tebow':3,'Colin Kaepernick':3},
 'qb-cle': {'Shedeur Sanders':1,'Johnny Manziel':1,'Robert Griffin III':2,'Brady Quinn':2,'Dillon Gabriel':3},
 'qb-was': {'Robert Griffin III':1,'Jayden Daniels':1,'Dwayne Haskins':3,'Mark Sanchez':5}, 'qb-den': {'Bo Nix':1,'Tim Tebow':1},
 'qb-mia': {'Tua Tagovailoa':1,'Quinn Ewers':3}, 'qb-dal': {'Trey Lance':4,'Matt Cassel':4,'Vinny Testaverde':3,'Andy Dalton':2},
 'qb-nyj': {'Brett Favre':1,'Mark Sanchez':1,'Zach Wilson':2,'Justin Fields':2}, 'qb-chi': {'Kyle Orton':2,'Nick Foles':2,'Rex Grossman':1},
 'ol-rec-td': {'Randall McDaniel':4,'Jumbo Elliott':3,'Cooper Carlisle':4,'Jonathan Ogden':2,'Dan Skipper':3},
 'nonqb-pass-td': {'Emmitt Smith':3,'Larry Fitzgerald':2,'Kevin Byard':4,'Keenan Allen':2,'Shane Lechler':4,'Trey Burton':3,'Mohamed Sanu':2,'Antwaan Randle El':2,'Jarvis Landry':2,'Johnny Hekker':3,'Devin Singletary':4,'Fred Jackson':4,'DJ Moore':3},
 'fg-35': {'Matt Stover':4,'Nick Folk':2,'Neil Rackers':4}, 'def-off-td': {'Champ Bailey':3,'Travis Hunter':1,'B.J. Raji':2,'Mike Vrabel':1,'Brian Dawkins':3},
 'mr-irrelevant': {'Mike Green':4,'Chad Kelly':2,'Jim Finn':4,'Kobee Minor':3,'Red Murdock':3}}
# The single 100-point answer defaults to the lowest career score; name a better one here.
KRILLION = {'te-first-round': 'Anthony Becht', 'rb-first-round': 'David Wilson', 'wr-top-ten': 'David Terrell', 'college-first-round-qb': 'Tulane',
            'qb-den': 'Brett Rypien', 'coach-playoff-win': 'Mike Mularkey'}
prompts = []
def tiers(items, pid):
    """items: [(name, score, note)] -> tiered answers, most famous first."""
    items = sorted(items, key=lambda x: (-x[1], x[0])); N = len(items); out = []; cum = 0; edges = []
    for s in SHARES: cum += s; edges.append(cum)
    for i, (nm, _, note) in enumerate(items):
        q = (i + .5) / N
        t = next((j + 1 for j, e in enumerate(edges) if q <= e), 5)
        if not re.match(r'qb-(cle|chi|nyj|dal|den|mia|was)$', pid): t = min(t, CAP.get(nm, 5))
        t = EXACT.get(pid, {}).get(nm, t)
        out.append({'name': nm, 'tier': t, **({'note': note} if note else {})})
    # Rarest last. Exactly one answer keeps tier 5; the other rare ones top out tier 4.
    out.sort(key=lambda a: a['tier'])
    if pid in KRILLION: out.append(out.pop(next(i for i, a in enumerate(out) if a['name'] == KRILLION[pid])))
    for a in out: a['tier'] = min(a['tier'], 4)
    out[-1]['tier'] = 5
    return out
def add(id, cat, kind, text, items, hint=None):
    seen = {}
    for it in items:                                  # merge duplicate names, keep the more famous
        if it[0] not in seen or it[1] > seen[it[0]][1]: seen[it[0]] = it
    prompts.append({'id': id, 'category': cat, 'answerKind': kind, 'text': text, **({'hint': hint} if hint else {}),
                    'answers': tiers(seen.values(), id)})

def years(ys):
    ys = sorted(set(ys)); return ', '.join(map(str, ys)) if len(ys) <= 4 else f'{len(ys)} seasons, {ys[0]}–{ys[-1]}'

# ---------- season-stat prompts ----------
def season(id, text, start, cond, drop=(), force=None, per=0, hint='Regular season only.', cat='Season stats'):
    hit = C.defaultdict(list)
    for r in stats:
        if int(r['season']) >= start and cond(r):
            nm = (force or {}).get((r['player_display_name'], r['recent_team']), fix(r['player_display_name']))
            if nm not in drop: hit[(nm, r['player_id'])].append(int(r['season']))
    add(id, cat, 'player', text, [(nm, fame(nm, p) + per*len(y), years(y)) for (nm, p), y in hit.items()], hint)
S1 = {('Steve Smith', 'CAR'): 'Steve Smith Sr.'}
season('pass-4500', f'Quarterbacks who threw for 4,500+ yards in a season (1999–{END})', 1999, lambda r: n(r,'passing_yards') >= 4500, per=6)
season('pass-40td', f'Quarterbacks who threw 40+ touchdown passes in a season (1999–{END})', 1999, lambda r: n(r,'passing_tds') >= 40, per=6)
# Mike Anderson 2000: source credits 1,500; the official total is 1,487.
season('rush-1500', f'Players who rushed for 1,500+ yards in a season (1999–{END})', 1999, lambda r: n(r,'rushing_yards') >= 1500, drop=('Mike Anderson',), per=4)
season('rec-1500', f'Players with 1,500+ receiving yards in a season (1999–{END})', 1999, lambda r: n(r,'receiving_yards') >= 1500, force=S1, per=4)
season('rec-15td', f'Players who caught 15+ touchdowns in a season (1999–{END})', 1999, lambda r: n(r,'receiving_tds') >= 15, per=4)
# Defensive credits before 2004 are incomplete in the source, so these windows start there.
season('sacks-16', f'Players with 16 or more sacks in a season (2004–{END})', 2004, lambda r: n(r,'def_sacks') >= 16, per=4)
season('int-8', f'Players with 8 or more interceptions in a season (2004–{END})', 2004, lambda r: n(r,'def_interceptions') >= 8, per=4)
season('fg-35', f'Kickers who made 35+ field goals in a season (1999–{END})', 1999, lambda r: n(r,'fg_made') >= 35, per=2)
season('te-1000', f'Tight ends with a 1,000-yard receiving season (1999–{END})', 1999, lambda r: r['position'] == 'TE' and n(r,'receiving_yards') >= 1000, per=4)
season('qb-rush-600', f'Quarterbacks who rushed for 600+ yards in a season (1999–{END})', 1999, lambda r: r['position'] == 'QB' and n(r,'rushing_yards') >= 600, per=4)
season('rb-rec-700', f'Running backs with 700+ receiving yards in a season (1999–{END})', 1999, lambda r: r['position'] in ('RB','FB') and n(r,'receiving_yards') >= 700, per=2)
W = 'Wrong guy, right play'
# Logan Thomas and Terrelle Pryor were quarterbacks when they threw theirs.
season('nonqb-pass-td', f'Non-quarterbacks who threw a touchdown pass (2001–{END})', 2001, lambda r: n(r,'passing_tds') >= 1 and r['position'] != 'QB',
       drop=('Logan Thomas','Terrelle Pryor'), force={('Adrian Peterson','CHI'): 'Adrian Peterson (Bears)'}, cat=W, hint='Receivers, backs, kickers, punters… regular season only.')
# Dwayne Carswell caught nearly all of his as a tight end.
season('ol-rec-td', f'Offensive linemen who caught a touchdown pass (2000–{END})', 2000, lambda r: n(r,'receiving_tds') >= 1 and r['position_group'] == 'OL',
       drop=('Dwayne Carswell',), cat=W, hint='Big-man touchdowns. Regular season only.')
# Bellore was a fullback and Jordan Thomas a tight end when they scored.
season('def-off-td', f'Defensive players who scored a rushing or receiving touchdown (2000–{END})', 2000,
       lambda r: n(r,'receiving_tds') + n(r,'rushing_tds') >= 1 and r['position_group'] in ('DL','LB','DB'),
       drop=('Nick Bellore','Jordan Thomas'), cat=W, hint='Scored on offense or a fake — not a return. Regular season only.')

# ---------- draft prompts ----------
D = lambda f: [d for d in draft if f(d)]
yr = lambda d: int(d['season'])
LAST = max(map(yr, draft))
CLUB = {'GNB':'GB','NWE':'NE','NOR':'NO','SFO':'SF','TAM':'TB','KAN':'KC','LVR':'LV','LAR':'LA','SDG':'SD','RAI':'LA Raiders','RAM':'LA Rams','PHO':'PHX'}
cl = lambda d: CLUB.get(d['team'], d['team'])
def picks(id, text, sel, note=lambda d: f"{d['season']} · {cl(d)}", hint=None, w=lambda d: 0):
    add(id, 'Draft', 'player', text, [(fix(d['pfr_player_name']), fame(fix(d['pfr_player_name']), d['gsis_id'] if d['gsis_id'] in career else None, yr(d)) + w(d), note(d)) for d in sel], hint)
R1 = lambda pos, a: D(lambda d: d['round'] == '1' and d['position'] == pos and yr(d) >= a)
picks('first-overall', f'Players drafted first overall (1980–{LAST})', D(lambda d: d['pick'] == '1'))
lastpick = {}
for d in draft:
    if yr(d) not in lastpick or int(d['pick']) > int(lastpick[yr(d)]['pick']): lastpick[yr(d)] = d
picks('mr-irrelevant', f'“Mr. Irrelevant” — the final pick of the NFL Draft (1999–{LAST})', [d for y, d in lastpick.items() if y >= 1999])
picks('qb-first-round', f'Quarterbacks drafted in the first round (2000–{LAST})', R1('QB', 2000))
picks('te-first-round', f'Tight ends drafted in the first round (2000–{LAST})', R1('TE', 2000))
picks('rb-first-round', f'Running backs drafted in the first round (2008–{LAST})', R1('RB', 2008))
picks('wr-top-ten', f'Wide receivers drafted in the top 10 (2000–{LAST})', D(lambda d: d['position'] == 'WR' and int(d['pick']) <= 10 and yr(d) >= 2000))
picks('kicker-early', f'Kickers and punters drafted in the first three rounds (1990–{LAST})', D(lambda d: d['position'] in ('K','P') and int(d['round']) <= 3 and yr(d) >= 1990),
      note=lambda d: f"{d['season']} · {cl(d)} · Rd {d['round']}")
COL = {'Miami (FL)':'Miami','Washington St.':'Washington State','Ohio St.':'Ohio State','Penn St.':'Penn State','Fresno St.':'Fresno State',
       'Mississippi':'Ole Miss','North Carolina St.':'NC State','Florida St.':'Florida State','California':'Cal','San Diego St.':'San Diego State',
       'North Dakota St.':'North Dakota State','Oklahoma St.':'Oklahoma State','Michigan St.':'Michigan State','Kansas St.':'Kansas State','Boston Col.':'Boston College',
       'Miami (OH)':'Miami (OH)','Utah St.':'Utah State','Central Florida':'UCF'}
BLUE = {'Alabama':60,'Ohio State':55,'USC':58,'Oklahoma':50,'LSU':46,'Georgia':44,'Michigan':40,'Texas':42,'Penn State':30,'Florida':30,'Florida State':32,'Clemson':38,'Miami':36,'Auburn':34,'Tennessee':32,'Notre Dame':42,'Oregon':30,'Washington':18,'Stanford':24,'Nebraska':24,'Texas A&M':26,'Indiana':24,'UCLA':16}
def colleges(id, text, sel, hint):
    c = C.defaultdict(list)
    for d in sel: c[COL.get(d['college'], d['college'])].append(d)
    add(id, 'College', 'college', text, [(k, BLUE.get(k, 0) + 9*len(v) + max(yr(d) for d in v)/200, ', '.join(f"{fix(d['pfr_player_name'])} ’{d['season'][2:]}" for d in v[-4:])) for k, v in c.items()], hint)
colleges('college-first-overall', f'Colleges that produced a first overall pick (1980–{LAST})', D(lambda d: d['pick'] == '1'), 'The school he was drafted from.')
colleges('college-first-round-qb', f'Colleges that produced a first-round quarterback (2000–{LAST})', R1('QB', 2000), 'The school he was drafted from.')

# ---------- starting quarterbacks & coaches ----------
starts = C.defaultdict(C.Counter); coach = C.defaultdict(C.Counter); post = C.Counter(); cwin = C.Counter()
for g in games:
    for s in ('home', 'away'):
        o = 'away' if s == 'home' else 'home'; t = fr(g[s+'_team'])
        starts[t][fix(g[s+'_qb_name'])] += 1; coach[t][g[s+'_coach']] += 1
        if g['game_type'] != 'REG' and int(g['season']) >= 2010:
            post[fix(g[s+'_qb_name'])] += 1
            if int(g[s+'_score']) > int(g[o+'_score']): cwin[g[s+'_coach']] += 1
pl = lambda k, w='start': f"{k} {w}{'' if k == 1 else 's'}"
for t, nm in (('CLE','Cleveland Browns'),('CHI','Chicago Bears'),('NYJ','New York Jets'),('DAL','Dallas Cowboys'),('DEN','Denver Broncos'),('MIA','Miami Dolphins'),('WAS','Washington')):
    add(f'qb-{t.lower()}', 'Starting QBs', 'player', f'Quarterbacks who started a game for {"the " if t != "WAS" else ""}{nm} (1999–{END})',
        [(q, math.log2(1+k)*16 + min(fame(q), 160)*.35, pl(k)) for q, k in starts[t].items()], 'Playoff starts count too.')
jm = C.defaultdict(dict)
for t, c in starts.items():
    for q, k in c.items(): jm[q][t] = k
add('qb-journeymen', 'Starting QBs', 'player', f'Quarterbacks who started games for 4+ different franchises (1999–{END})',
    [(q, fame(q) + 8*len(t), ', '.join(sorted(t))) for q, t in jm.items() if len(t) >= 4], 'Moves count as the same franchise.')
add('qb-playoff', 'Starting QBs', 'player', f'Quarterbacks who started a playoff game (2010–{END} seasons)', [(q, fame(q)*.6 + 7*k, pl(k)) for q, k in post.items()])
add('coach-playoff-win', 'Coaches', 'coach', f'Head coaches who won a playoff game (2010–{END} seasons)', [(c, 10*k, pl(k, 'win')) for c, k in cwin.items()])
for t, nm in (('LV','Raiders'), ('CLE','Browns')):
    extra = {'Jon Gruden':40,'Pete Carroll':45,'Bill Belichick':50,'Hue Jackson':25,'Antonio Pierce':25,'Kevin Stefanski':30}
    add(f'coach-{t.lower()}', 'Coaches', 'coach', f'Head coaches of the {nm} (1999–{END})', [(c, k*.5 + extra.get(c, 0), pl(k, 'game')) for c, k in coach[t].items()], 'Interim coaches count.')

json.dump({'source': 'nflverse (CC-BY 4.0)', 'through': END, 'prompts': prompts}, open(A.out, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
sb = [g for g in games if g['game_type'] == 'SB']
json.dump([{'season': int(g['season']), 'home': g['home_team'], 'away': g['away_team'], 'homeScore': int(g['home_score']), 'awayScore': int(g['away_score']),
  'homeQb': fix(g['home_qb_name']), 'awayQb': fix(g['away_qb_name']), 'homeCoach': g['home_coach'], 'awayCoach': g['away_coach'], 'stadium': g['stadium']} for g in sb],
  open('tests/super-bowls.fixture.json', 'w'), indent=1)
print(f'{len(prompts)} prompts, {sum(len(p["answers"]) for p in prompts)} answers -> {A.out}')
