"""Independent offline audit of the generated pages, assets, captions and local navigation."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote,parse_qs
from collections import Counter
import re,json,base64,hashlib
from xml.etree import ElementTree
from datetime import date
origin='https://gandhicolourlab.com'
folder=Path(__file__).resolve().parents[1]/'pages-dist'
work=json.loads((folder.parent/'tools/work.json').read_text(encoding='utf8'))
ids={p['id'] for p in work}
pages={}
errors=[]
headers=(folder/'_headers').read_text()
def digest(data):
    return 'sha384-'+base64.b64encode(hashlib.sha384(data).digest()).decode()
def public(name):
    return origin+'/'+('' if name=='index.html' else name.removesuffix('.html'))

def check(ok,description):
    if not ok:
        errors.append(description)
class Page(HTMLParser):
    def __init__(self,path):
        super().__init__(convert_charrefs=True)
        self.targets=[]
        self.links=[]
        self.headings=[]
        self.text=[]
        self.aria=[]
        self.name=path.name
        self.count=Counter()
        self.noindex=False
        source=path.read_text(encoding='utf8')
        self.feed(source)
        check('undefined' not in source and 'NaN' not in source and '&#x20;' not in source, self.name+' invalid source')
        check(not self.noindex and 'content="index,follow,max-image-preview:large"' in source, self.name+' crawlability')
        check('<link rel="canonical" href="'+public(self.name)+'">' in source,self.name+' canonical')
        check('<meta property="og:url" content="'+public(self.name)+'">' in source,self.name+' share link')
        check('href="/favicon-96.png"' in source,self.name+' favicon')
        check(not re.search(r'<style\b| style="| on\w+="',source,re.I),self.name+' inline code')
        if self.name in ('index.html','studio.html'):
            check('data-digest="'+digest((folder/'media/reel.mp4').read_bytes())+'"' in source,self.name+' film hash')
            check("connect-src 'self'" in source and "media-src 'self' blob:" in source,self.name+' local playback policy')
        else:
            check("connect-src 'none'" in source,self.name+' unexpected connections')
        if self.name=='index.html':
            data=re.search(r'<script type="application/ld\+json">(.+?)</script>',source).group(1)
            check(digest(data.encode()) in headers,self.name+' structured data hash')
            graph=json.loads(data)['@graph']
            check(graph[1]['email']=='gclphaltan@gmail.com' and graph[0]['url']==origin+'/',self.name+' business listing')

        check(all(self.count[x]==1 for x in ['title','h1','main','header','footer']),self.name+' page structure')
        check(len(self.targets)==len(set(self.targets)),self.name+' duplicate IDs')
        check(not set(self.aria)-set(self.targets),self.name+' ARIA associations')
        visible=' '.join(self.text)
        check(f'© {date.today().year} Gandhi Colour Lab' in visible,self.name+' missing copyright')
        check(not re.search(r'\bUPS\b|Lovable|placeholder content|Lorem ipsum',visible,re.I),self.name+' unwanted content')
    def handle_data(self,data):
        self.text.append(data)
    def handle_starttag(self,tag,attrs):
        a=dict(attrs);self.count[tag]+=1
        if 'id' in a:self.targets.append(a['id'])
        for key in ['aria-controls','aria-labelledby','aria-describedby','for']:
            self.aria.extend(a.get(key,'').split())
        for key in ['src','href','poster','srcset']:
            if key in a:self.links.append((tag,key,a[key]))
        if tag=='img':check('alt' in a,self.name+' missing alt')
        if tag=='meta' and a.get('name')=='robots':self.noindex='noindex' in a.get('content','')
        if a.get('target')=='_blank':check('noopener' in a.get('rel',''),self.name+' external link isolation')
        if tag=='script' and a.get('type')=='application/ld+json':
            check(self.name=='index.html',self.name+' unexpected structured data')
        elif tag=='script' or a.get('rel')=='stylesheet':
            url=urlsplit(a.get('href') or a.get('src',''))
            filename=folder/url.path.lstrip('/')
            hash_value=digest(filename.read_bytes())
            check(a.get('integrity')==hash_value,self.name+' integrity '+filename.name)
            if tag=='script':check("'"+hash_value+"'" in headers and hash_value in (folder/self.name).read_text(encoding='utf8'), self.name+' script policy '+filename.name)
files=[f for f in folder.glob('*.html') if f.name!='404.html']
for f in files:pages[f.name]=Page(f)
check(len(pages)==6+len(ids),'expected six main pages plus all projects')
error_page=(folder/'404.html').read_text(encoding='utf8')
check('content="noindex"' in error_page and 'href="/work"' in error_page,'404 page')
reel_sources=headers.split('connect-src ')[1].split(';')[0].split()
check(set(reel_sources)=={'https://'+host+'/media/reel.mp4' for host in ['gandhicolourlab.com','www.gandhicolourlab.com','gandhi-colour-lab.pages.dev']},'film request restriction')
locations=[elem.text for elem in ElementTree.parse(folder/'sitemap.xml').iter() if elem.tag.endswith('}loc')]
expected_urls={public(name) for name in pages}|{origin+'/gandhi-colour-lab-brochure.pdf'}
check(len(locations)==len(expected_urls) and set(locations)==expected_urls,'sitemap URLs')
check((folder/'robots.txt').read_text().strip()=='User-agent: *\nAllow: /\n\nSitemap: '+origin+'/sitemap.xml','crawler access')
check(max(map(len,headers.splitlines()))<2000 and 'unsafe-inline' not in headers and 'unsafe-eval' not in headers,'header policy')
check({name[5:-5] for name in pages if name.startswith('work-')}==ids,'project pages')
n=0
for name,page in pages.items():
    for tag,key,link in page.links:
        n+=1
        url=urlsplit(link)
        if tag=='link' and link==public(name):continue
        if url.scheme:
            check(tag=='a' and url.scheme in ['https','tel','mailto'],name+' unexpected external resource '+link)
            if url.scheme=='https':check(url.hostname in ['www.google.com','wa.me'],name+' unplanned link')
            if url.scheme=='mailto':check(link=='mailto:gclphaltan@gmail.com',name+' wrong email')
            if url.scheme=='tel':check(link=='tel:+918686467575',name+' wrong telephone')
            continue
        check(not url.netloc,name+' unexpected host '+link)
        target=(unquote(url.path).lstrip('/') or 'index.html') if url.path else name
        if not Path(target).suffix:target+='.html'
        p=folder / target
        check(p.is_file() and p.stat().st_size>0 and p.resolve().is_relative_to(folder.resolve()),name+' missing '+link)
        if url.fragment:
            check(target in pages and url.fragment in pages[target].targets,name+' missing section '+link)
        if url.query:
            query=parse_qs(url.query)
            if 'project' in query:check(query['project'][0] in ids,name+' bad reference '+link)
            if 'service' in query:check(('service-'+query['service'][0] in pages['services.html'].targets) or query['service'][0]=='industry',name+' bad service '+link)
for name,page in pages.items():
    expected=3 if name in ('studio.html','contact.html') else 2
    check(page.text.count('gclphaltan@gmail.com')==expected,name+' visible email')
    check(sum(key=='href' and link=='mailto:gclphaltan@gmail.com' for tag,key,link in page.links)==expected,name+' contact destinations')
for proof in ('cyan','magenta','yellow','black','kingfisher','spectrum','bloom','helix'):
    check((folder/'art'/(proof+'.webp')).stat().st_size>0,'missing proof '+proof)
for p in work:
    check(('a','href','/contact?project='+p['id']) in pages['work-'+p['id']+'.html'].links, p['id']+' has no contact brief')
for css in folder.glob('*.css'):
    s=css.read_text(encoding='utf8')
    check(s.count('{')==s.count('}'),css.name+' unbalanced braces')
    for local in re.findall(r'url\(["\']?([^\)"\']+)',s):
        check((folder/local).is_file(),css.name+' missing '+local)
for asset in folder.rglob('*'):
    if not asset.is_file():continue
    check(asset.stat().st_size<25*1024*1024 and asset.stat().st_size>0,'asset size '+asset.name)
    check(asset.name=='_headers' or asset.suffix.lower() in {'.xml','.jpg','.png','.webp','.txt','.woff2','.html','.js','.css','.pdf','.ico','.mp4','.svg'},'not expected '+asset.name)
print(len(pages),'pages,',len(ids),'case studies,',n,'link and asset references,', len(errors),'errors.')
print('Dist size %.2f MiB' % (sum(f.stat().st_size for f in folder.rglob('*') if f.is_file())/1048576))
if errors: print(*errors,sep='\n')
raise SystemExit(bool(errors))
