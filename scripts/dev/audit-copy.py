# Post-rewrite copy audit: word counts vs targets, banned-phrase scan, repeated sentences.
import re,html,urllib.request,sys,collections
BASE=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4321'
TARGETS={'/property-management-seo':(1500,1800),'/boardreach/property-management-lead-generation':(1200,1400),'/boardreach/hoa-website-design':(1200,1400),'/boardreach/hoa-social-media-marketing':(1100,1300),
 '/boardreach/email-marketing':(900,1000),'/boardreach/print-production':(800,900),'/boardreach/hoa-management-branding':(900,1000),'/boardretain/newsletter-production':(1000,1150),'/boardretain/annual-report-production':(850,950),
 '/boardretain/reputation-management':(900,1000),'/boardmatch/sales-messaging':(800,900),'/boardmatch/proposal-optimization':(850,950),'/boardmatch/rfp-response-system':(800,900),'/boardretain/thought-leadership':(800,900),'/boardmatch/groundwork':(750,850),'/boardretain/board-education':(750,850),
 '/resources/courses':(550,700),'/careers':(500,600),'/about/testimonials':(400,500),'/growth-modeled':(330,400),'/get-started':(420,500),'/services':(280,340)}
BANNED=['unlock','elevate','seamless','robust','leverage','delve','empower','holistic','synergy','navigate','tailored','streamline','harness','journey','supercharge','game-changer','cutting-edge',"in today's",'in today’s','landscape','drive results','not just','whether you’re','whether you\'re','conclusion']
def text(url):
    h=urllib.request.urlopen(url,timeout=60).read().decode('utf-8','ignore')
    m=re.search(r'<main[^>]*>(.*?)</main>',h,re.S); t=re.sub(r'<script.*?</script>|<style.*?</style>','',m.group(1) if m else h,flags=re.S)
    t=re.sub(r'<[^>]+>','\n',t); return html.unescape(t), ('Astro' in h and 'error' in h.lower() and 'ErrorOverlay' in h)
out=[]
for p,(lo,hi) in TARGETS.items():
    t,err=text(BASE+p); words=len(re.findall(r"[A-Za-z0-9'’]+",t))
    flags=[]
    if err: flags.append('RENDER ERROR')
    low=t.lower()
    hits=sorted({b for b in BANNED if re.search(r'\b'+re.escape(b)+r'\b',low)})
    if hits: flags.append('banned: '+', '.join(hits))
    sents=[s.strip().lower() for s in re.split(r'(?<=[.!?])\s+',re.sub(r'\s+',' ',t)) if len(s.split())>=6]
    dup=[s for s,c in collections.Counter(sents).items() if c>1]
    if dup: flags.append(f'{len(dup)} repeated sentence(s): "{dup[0][:60]}…"')
    status='OK' if lo<=words<=hi else ('LOW' if words<lo else 'HIGH')
    out.append((status,words,f'{lo}–{hi}',p,'; '.join(flags)))
for s,w,tg,p,f in out: print(f"  {s:4} {w:5}  target {tg:10}  {p}  {f}")
