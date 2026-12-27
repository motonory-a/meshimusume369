"""python3 tools/static282.py from root. Preserve original illustrations and copy."""
from pathlib import Path as P
from html import escape as e
from hashlib import sha256
from PIL import Image
from bs4 import BeautifulSoup
from xml.etree import ElementTree as ET
import json
def load(k):
    return json.loads(P('data/'+k+'.js').read_text().split('=',1)[1].strip().rstrip(';'))
data=load('meshi')
desc=load('dish')
assert [r['n'] for r in data]==list(range(1,370))
root=P('index.html').read_text()
ga=root.split('<head>')[1].split('<meta')[0]
foot=root[root.index('<footer'):root.index('</footer>')+9].replace('href="#/about"','href="../index.html#/about"')
foot=foot.replace('href="local/index.html"','href="index.html"')
assert 'mailto:info@ryuride.co.jp' in foot
out=P('local')
out.mkdir(exist_ok=True)
home='https://motonory-a.github.io/meshimusume369/'
pref='北海道 青森県 岩手県 宮城県 秋田県 山形県 福島県 茨城県 栃木県 群馬県 埼玉県 千葉県 東京都 神奈川県 新潟県 富山県 石川県 福井県 山梨県 長野県 岐阜県 静岡県 愛知県 三重県 滋賀県 京都府 大阪府 兵庫県 奈良県 和歌山県 鳥取県 島根県 岡山県 広島県 山口県 徳島県 香川県 愛媛県 高知県 福岡県 佐賀県 長崎県 熊本県 大分県 宮崎県 鹿児島県 沖縄県 全国(特定の県に属さない)'.split()
assert set(pref)=={r['pref'] for r in data}
css="""*{box-sizing:border-box}
body{margin:0;background:#fffaf2;color:#36251b;font:1rem/1.85 "Yu Mincho","Hiragino Mincho ProN",serif;overflow-wrap:anywhere}
header,main,footer{max-width:1080px;margin:auto;padding:0 5%}
header,footer,nav{display:flex;gap:.6rem 1rem;align-items:center;flex-wrap:wrap;justify-content:space-between}
header{min-height:5rem;border-bottom:1px solid #dcd5ce}
header a:first-child{font-size:1.35rem;letter-spacing:.14em}
a{color:#833e23;text-underline-offset:.3em;text-decoration-thickness:1px;display:inline-flex;align-items:center;min-height:44px}
a:focus-visible{outline:3px solid #914726;outline-offset:4px}
h1,h2,b{font-weight:500;line-height:1.35;margin:.25em 0}
h1{font-size:clamp(1.8rem,5vw,3rem);letter-spacing:.07em}
h2{font-size:1.7rem;margin-top:2em}
small,.id,dt,footer{font: .9rem/1.7 system-ui,sans-serif;color:#62576a}
.id{letter-spacing:.13em;margin:0}
.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1.7rem 1.25rem}
.card{display:block;text-decoration:none}
.card:hover b{text-decoration:underline}
img{display:block;max-width:100%;width:100%;height:auto;background:#efece9}
.card b{display:block;font-size:1.28rem}
.card img{margin-bottom:.6rem}
.hero{padding:2.6rem 0 1rem}
.story{display:grid;grid-template-columns:1fr 1.15fr;gap:6%;align-items:center;padding:3.25rem 0}
blockquote{margin:1.5rem 0;color:#574069;font-size:1.22rem}
dl{display:grid;grid-template-columns:5rem auto;border-top:1px solid #dcd5ce;padding-top:1rem}
dd{margin:0}
nav,footer{margin-top:2rem;border-top:1px solid #dcd5ce;padding-block:1rem}
@media(max-width:720px){.grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem}.story{display:block;padding:1.6rem 0}.story img{margin:0 auto 1.45rem;max-width:24rem}header{gap:.3rem}header a:first-child{font-size:1.13rem}}
"""

(out/'book.css').write_text(css+'footer{display:block}footer a{max-width:100%;display:inline}.places{display:grid;grid-template-columns:repeat(auto-fit,minmax(8rem,1fr));gap:1rem}.places a{border-bottom:1px solid #c4ae9d}.food{margin-top:1rem}\n')
pages={}
def page(fn,title,summary,body):
    assert title not in pages.values()
    pages[fn]=title
    url=home+'local/'+fn
    (out/fn).write_text(f"""<!doctype html>
<html lang="ja"><head>{ga}<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)}｜めし娘</title>
<meta name="description" content="{e(summary)}">
<link rel="canonical" href="{url}">
<link rel="stylesheet" href="book.css"></head>
<body><header><a href="../index.html">めし娘</a><a href="index.html">全国のご当地めし</a></header>
<main>{body}</main>{foot}</body></html>
""")
def group(p):
    return f'area{pref.index(p)+1:02}.html'
def photo(n,kind,label):
    path=f'../img/{kind}/{n}.webp'
    with Image.open(out/path) as im:
        w,h=im.size
        im.verify()
    return f'<img src="{path}" alt="{e(label)}" width="{w}" height="{h}" loading="{"lazy" if kind=="dish" else "eager"}">'
page('index.html','全国のご当地めし','全国47都道府県のご当地女子369人が、地元のご当地めしを紹介するサイトです。','<div class="hero"><p class="id">めし娘</p><h1>全国のご当地めし</h1></div><div class="places">'+''.join(f'<a href="{group(p)}">{e(p)}</a>' for p in pref)+'</div>')
for p in pref:
    cards=''
    for r in data:
        if r['pref']!=p:continue
        n=r['n']
        cards+=f'<a class="card" id="p{n}" href="{n:03}.html">{photo(n,"dish",r["dish"])}<b>{e(r["dish"])}</b>{e(r["name"])}</a>'
    page(group(p),p+'のご当地めし','、'.join(r['dish'] for r in data if r['pref']==p)[:130],f'<div class="hero"><h1>{e(p)}</h1></div><div class="grid">{cards}</div>')
audit=P('ai-reports/codex/282')
audit.mkdir(parents=True,exist_ok=True)
for j in range(0,369,30):
    batch=[]
    for r in data[j:j+30]:
        n=r['n']
        dish,name,p=(r[k] for k in ['dish','name','pref'])
        loc=p+(' '+r['city'] if r['city']!='-' else '')
        fn=f'{n:03}.html'
        page(fn,f'{dish}・{name}（{loc}）{n:03}',r['about'],f"""<article class="story"><div>{photo(n,'ig',name)}</div>
<div><p class="id">No.{n:03}　{e(loc)}</p><h1>{e(dish)}</h1><p>{e(name)}</p>
<p>{e(desc[str(n)])}</p><div class="food">{photo(n,'dish',dish)}</div></div></article>
<nav><a href="{group(p)}#p{n}">← {e(p)}</a><a href="../index.html#/girl/{n}">{e(name)}のプロフィール</a></nav>""")
        batch.append([n]+[sha256(f.read_bytes()).hexdigest() for f in [out/fn,P(f'img/ig/{n}.webp'),P(f'img/dish/{n}.webp')]])
    f=audit/f'batch-{j+1:03}.json'
    f.write_text(json.dumps(batch,indent=1)+'\n')
    assert json.loads(f.read_text())==batch
urls=[home]+[home+'local/'+f for f in pages]
assert len(urls)==len(set(urls))==419
sm=P('sitemap.xml')
sm.write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'<url><loc>{u}</loc></url>\n' for u in urls)+'</urlset>\n')
assert [e.text for e in ET.parse(sm).findall('.//{*}loc')]==urls
for fn in pages:
    s=BeautifulSoup((out/fn).read_text(),'html.parser')
    assert s.h1 and s.title and s.select_one('a[href="mailto:info@ryuride.co.jp"]')
    for a in s.select('a,img,link[rel=stylesheet]'):
        path=(a.get('src') or a['href']).split('#')[0]
        if not path.startswith('mailto:'):assert (out/path).is_file(),path
    if fn[0].isdigit():
        n=int(fn[:3])
        assert desc[str(n)] in s.text and s.h1.text==data[n-1]['dish']
        assert [im['src'] for im in s.select('img')]==[f'../img/{k}/{n}.webp' for k in ('ig','dish')]
print(len(pages),len(urls),max((out/f).stat().st_size for f in pages))
