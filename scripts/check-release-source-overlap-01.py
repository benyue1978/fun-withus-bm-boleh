"""Bounded exploratory overlap scan. Network responses are processed in memory."""
import concurrent.futures, hashlib, html, json, re, subprocess, unicodedata
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'artifacts/RELEASE-EXPRESSION-CHECK-01'
PACK = ROOT / 'artifacts/AGENT-EDIT-01/candidate/pack.json'
REGISTER = ROOT / 'artifacts/RELEASE-RIGHTS-EVIDENCE-01/source-register.json'
PROBE = ROOT / 'artifacts/RELEASE-LICENSE-PROBE-01/results.json'
def digest(b):
    return hashlib.sha256(b).hexdigest()
def tokens(s):
    return re.findall(r"[^\W_]+", unicodedata.normalize('NFKC', s).casefold())
class Visible(HTMLParser):
    def __init__(self):
        super().__init__(); self.parts=[]; self.hidden=0; self.pdf=[]
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if tag in ('script','style'): self.hidden+=1
        if tag=='a' and '.pdf' in a.get('href','').lower(): self.pdf.append(a['href'])
    def handle_endtag(self, tag):
        if tag in ('script','style') and self.hidden: self.hidden-=1
    def handle_data(self, data):
        if not self.hidden: self.parts.append(data)
def fetch(url):
    p=subprocess.run(['curl','-L','-sS','--max-time','18','--max-filesize','12000000','-A','Mozilla/5.0', '-w','\n%{http_code} %{url_effective}',url],capture_output=True,timeout=22)
    body, _, meta=p.stdout.rpartition(b'\n')
    return body, meta.decode(errors='replace'), p.returncode
def process(url):
    original=url
    if 'github.com/matbahasa/TALPCo/blob/' in url:
        url=url.replace('github.com/','raw.githubusercontent.com/').replace('/blob/','/')
    info={'url':original}
    try:
        b,meta,code=fetch(url)
        info.update(response=meta, curlExit=code, sha256=digest(b), bytes=len(b))
        if code or not meta.startswith('200 '): return info, []
        if b.startswith(b'%PDF'):
            t=subprocess.run(['pdftotext','-layout','-','-'],input=b,capture_output=True,timeout=15)
            text=t.stdout.decode(errors='replace') if t.returncode==0 else ''
        elif b.lstrip().startswith((b'<!',b'<html',b'<HTML')) or b'<html' in b[:1000].lower():
            parser=Visible(); parser.feed(b.decode(errors='replace')); text=' '.join(parser.parts)
        else: text=b.decode(errors='replace')
        info['textSha256']=digest(text.encode())
        return info, tokens(text)
    except Exception as e:
        info['error']=str(e)[:200]; return info, []
def main():
    p=json.loads(PACK.read_bytes()); reg=json.loads(REGISTER.read_bytes())
    sources={x['id']:x['canonicalUrl'] for x in p['sources']}
    subjects={}
    for t in p['targets']:
        subjects[t['id']]=[('form',x) for x in t['forms']]+[('gloss',x['text']) for x in t['glosses']]
    for t in p['linguisticRecords']: subjects[t['id']]=[(t['kind'],t['text'])]
    prompts={}
    for r in p['reviewPrompts']: prompts.setdefault(r['targetId'],[]).extend([('transferContext',r['transferContext']),('answerModel',r['answerModel'])])
    for puzzle in p['puzzleInstances']:
        for s in puzzle['steps']: prompts.setdefault(s['targetId'],[]).append(('prompt',s['prompt']))
    stories={s['editionId'][:3]:s for s in p['sparks']}
    links={}
    for e in p['evidenceLinks']:
        url=sources[e['sourceId']]
        if 'wikidata.org' in url: continue
        sid=e['subjectId']; entries=subjects.get(sid,[])
        target=sid if sid in prompts else re.sub(r'-ling-\d+$','',sid)
        entries=entries+prompts.get(target,[])
        edition=target[:3]
        if edition in stories:
            s=stories[edition]; entries=entries+[('storyTitle',s['title']),('storyBody',s['body'])]
        for kind,value in entries:
            if isinstance(value,str): links.setdefault(url,set()).add((sid,kind,value))
    results=[]
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
        for url,(info,ts) in zip(sorted(links),pool.map(process,sorted(links))):
            entries=links[url]; matches=[]
            # Index source token positions by four-token windows; short forms are weak evidence.
            windows={tuple(ts[i:i+4]) for i in range(max(0,len(ts)-3))}
            singles=set(ts)
            for sid,kind,value in sorted(entries):
                vt=tokens(value)
                if not vt: continue
                hits=[i for i in range(max(0,len(vt)-3)) if tuple(vt[i:i+4]) in windows]
                if len(vt)<4 and all(x in singles for x in vt): hits=[0]
                if hits:
                    matches.append({'subjectId':sid,'kind':kind,'textSha256':digest(value.encode()),'tokens':len(vt),'matchingWindowOffsets':hits})
            info.update(linkedTexts=len(entries),sourceTokens=len(ts),matches=matches)
            results.append(info)
    OUT.mkdir(parents=True,exist_ok=True)
    report={'inputs':{str(x.relative_to(ROOT)):digest(x.read_bytes()) for x in [PACK,REGISTER,PROBE]},'method':'Source URL linked via evidenceLinks; target forms/glosses, linguistic text, target prompts and edition stories. Four-token exact normalized windows; under four tokens uses unordered presence and is weak. HTML visible text or direct PDF; no recursive crawling. No source text retained.','sources':results}
    (OUT/'results.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
if __name__=='__main__': main()
