"""python denetim.py <base> <W>x<H> <cikti.json> [hepsi|ornek]  — her sayfayi olcutlere gore dener."""
import asyncio, io, json, re, sys
from playwright.async_api import async_playwright
B, WH, OUT = sys.argv[1:4]; KAPSAM = sys.argv[4] if len(sys.argv) > 4 else 'hepsi'
W, H = map(int, WH.split('x'))
P = re.findall(r'<loc>https://3d.bgstudio.com.tr([^<]*)</loc>', io.open('sitemap.xml', encoding='utf-8').read())
if KAPSAM == 'ornek':
    u = [p for p in P if re.match('/urunler/.', p)]
    P = [p for p in P if p not in u] + u[::9]
JS = r'''()=>{
const out=[],W=innerWidth,tel=W<=760;
const ad=e=>{if(!e||e===document.body)return'body';const c=String(e.className&&e.className.baseVal===undefined?e.className:'').trim().split(/\s+/).filter(Boolean).slice(0,2).join('.');return e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(c?'.'+c:'')};
const kisa=s=>String(s||'').replace(/\s+/g,' ').trim().slice(0,60);
const put=(k,e,m)=>out.push([k,ad(e),m]);
const R=e=>e.getBoundingClientRect();
const gor=e=>{const r=R(e);if(r.width<1||r.height<1)return false;for(let p=e;p&&p.nodeType===1;p=p.parentElement){const s=getComputedStyle(p);if(s.visibility==='hidden'||s.display==='none'||+s.opacity<.05)return false}return true};
const atla=e=>e.closest('[aria-hidden="true"],svg,script,style,noscript,[class*=marquee],[class*=carousel],.home-hero-v3191,[class*=assistant],[class*=consent],.floating-actions,.home-client-card-v3199r1,.sr-only,.visually-hidden,.ltf-studio,.skip-link');
// 1 yatay tasma
const D=document.documentElement;if(D.scrollWidth>W+1)put('YATAY-TASMA',D,D.scrollWidth-W+'px');
// 2 ic dikey kaydirma
document.querySelectorAll('body *').forEach(e=>{const s=getComputedStyle(e);if(!/auto|scroll/.test(s.overflowY)||/^(TEXTAREA|SELECT)$/.test(e.tagName))return;const d=e.scrollHeight-e.clientHeight;if(d>1&&e.clientHeight>20&&!tel)put('IC-KAYDIRMA',e,d+'px')});
// yazi yapraklari
const Y=[];const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
while(n=tw.nextNode()){if(!n.data.trim())continue;const e=n.parentElement;if(!e||atla(e)||!gor(e))continue;const kd=e.closest('details:not([open])');if(kd&&!e.closest('summary'))continue;const g=document.createRange();g.selectNodeContents(n);let klip=1e9;for(let p=e,k=0;p&&k<5;p=p.parentElement,k++){if(getComputedStyle(p).webkitLineClamp!=='none')klip=R(p).bottom}const rs=[...g.getClientRects()].filter(r=>r.width>1&&r.top<klip-4);if(!rs.length)continue;Y.push({e,t:n.data,rs,r:g.getBoundingClientRect()})}
// 3 ekran disina tasan / kutusundan tasan / kesilen yazi
const yk=new Set();
Y.forEach(y=>{const e=y.e;if(e.closest('header,.announcement,legend'))return;
 let kay=false;for(let p=e;p&&p!==document.body;p=p.parentElement){const s=getComputedStyle(p);if(/auto|scroll/.test(s.overflowX)){kay=true;break}}
 if(!kay&&(y.r.right>W+1||y.r.left<-1))put('EKRAN-DISI',e,kisa(y.t));
 for(let p=e,k=0;p&&k<4&&p!==document.body;p=p.parentElement,k++){const s=getComputedStyle(p);const kutu=s.borderTopWidth!=='0px'||(s.backgroundColor!=='rgba(0, 0, 0, 0)')||/hidden|clip/.test(s.overflow);if(!kutu)continue;const b=R(p);if(kay)break;
  if(y.r.right>b.right+1.5||y.r.left<b.left-1.5)put('KUTUDAN-TASAN',e,kisa(y.t)+' -> '+ad(p));
  if(/hidden|clip/.test(s.overflowY)&&s.webkitLineClamp==='none'&&y.r.bottom>b.bottom+3&&!yk.has(p)){yk.add(p);put('KESIK-YAZI',p,kisa(y.t))}break}
 const s=getComputedStyle(e);if(s.textOverflow==='ellipsis'&&e.scrollWidth>e.clientWidth+1)put('UC-NOKTA',e,kisa(y.t))});
// 4 ust uste binen yazi
const vis=Y.filter(y=>{let p=y.e,f=false;for(;p&&p!==document.body;p=p.parentElement){if(/fixed|sticky/.test(getComputedStyle(p).position)){f=true;break}}return !f});
const L=vis.flatMap(y=>y.rs.map(r=>({y,r}))).sort((a,b)=>a.r.top-b.r.top);let c4=0;
for(let i=0;i<L.length&&c4<8;i++)for(let j=i+1;j<L.length&&L[j].r.top<L[i].r.bottom;j++){const a=L[i],b=L[j];if(a.y===b.y||a.y.e===b.y.e||a.y.e.contains(b.y.e)||b.y.e.contains(a.y.e))continue;const x=Math.min(a.r.right,b.r.right)-Math.max(a.r.left,b.r.left),h=Math.min(a.r.bottom,b.r.bottom)-Math.max(a.r.top,b.r.top);if(x>3&&h>Math.min(a.r.height,b.r.height)*.45){put('UST-USTE',a.y.e,kisa(a.y.t)+' × '+kisa(b.y.t));c4++}}
// 5 okunurluk: punto, kontrast
const lum=c=>{const f=c.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});return .2126*f[0]+.7152*f[1]+.0722*f[2]};
const rgb=s=>{const m=s.match(/[\d.]+/g);return m?m.map(Number):[0,0,0,0]};
const ss=new Set();
Y.forEach(y=>{const s=getComputedStyle(y.e),fs=parseFloat(s.fontSize);const k=ad(y.e)+fs+s.color;if(ss.has(k))return;ss.add(k);
 if(fs<12)put('KUCUK-PUNTO',y.e,fs.toFixed(1)+'px '+kisa(y.t));
 let bg=null;for(let p=y.e;p;p=p.parentElement){const q=getComputedStyle(p);if(q.backgroundImage!=='none')return;const c=rgb(q.backgroundColor);if((c[3]===undefined?1:c[3])>.95){bg=c;break}if((c[3]||0)>0)return;if(q.position==='absolute'&&p.parentElement&&p.parentElement.querySelector('img,video,canvas'))return}
 if(!bg)bg=[255,255,255];const f=rgb(s.color);const al=f[3]===undefined?1:f[3];let op=1;for(let p=y.e;p;p=p.parentElement)op*=+getComputedStyle(p).opacity;const a=al*op;const fc=[0,1,2].map(i=>f[i]*a+bg[i]*(1-a));const l1=lum(fc),l2=lum(bg),o=(Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05);const buyuk=fs>=24||(fs>=18.6&&+s.fontWeight>=700);
 if(o<(buyuk?3:4.5)-.05&&!y.e.closest('[disabled],[aria-disabled=true],.is-disabled'))put('SOLUK-YAZI',y.e,o.toFixed(1)+' '+kisa(y.t))});
// 6 satir uzunlugu
document.querySelectorAll('main p').forEach(p=>{if(!gor(p)||atla(p))return;const t=p.textContent.trim();const g=document.createRange();g.selectNodeContents(p);const n=new Set([...g.getClientRects()].map(r=>Math.round(r.top/6))).size;if(n>1&&t.length/n>98)put('UZUN-SATIR',p,Math.round(t.length/n)+' harf '+kisa(t))});
// 7 baslik son satirinda tek kisa kelime
document.querySelectorAll('main h1,main h2,main h3').forEach(h=>{if(!gor(h)||atla(h))return;const g=document.createRange(),L={};const w=document.createTreeWalker(h,NodeFilter.SHOW_TEXT);let q;while(q=w.nextNode()){const re=/\S+/g;let m;while(m=re.exec(q.data)){g.setStart(q,m.index);g.setEnd(q,m.index+m[0].length);const y=Math.round(R(g).top/8);(L[y]=L[y]||[]).push(m[0])}}const k=Object.keys(L).map(Number).sort((a,b)=>a-b);if(k.length>1){const s=L[k[k.length-1]];if(s.length===1&&s[0].length<=4&&s[0]!=='&')put('YETIM-KELIME',h,kisa(h.textContent)+' | '+s[0])}});
// 8 dugme: iki satira dusen
document.querySelectorAll('a.primary-cta,a.secondary-cta,a.ghost-cta,a.text-cta,button').forEach(b=>{if(!gor(b)||atla(b)||b.closest('header'))return;if(b.querySelector('small,strong,p,h3,img,b,i,span'))return;const g=document.createRange();g.selectNodeContents(b);const n=new Set([...g.getClientRects()].filter(r=>r.width>2).map(r=>Math.round((r.top+r.height/2)/9))).size;if(n>1&&b.textContent.trim().length<60)put('DUGME-2-SATIR',b,kisa(b.textContent))});
// 9 dokunma alani
if(tel)document.querySelectorAll('main a,main button,main input:not([type=hidden]),main select,main summary,footer a,footer button').forEach(e=>{if(!gor(e)||atla(e))return;if(e.tagName==='A'&&getComputedStyle(e).display==='inline')return;if(/checkbox|radio|file/.test(e.type||''))return;const r=R(e);if(r.height<40&&!e.closest('p,li p')){put('KUCUK-DOKUNMA',e,Math.round(r.width)+'×'+Math.round(r.height)+' '+kisa(e.textContent||e.name))}});
// 10 kart satirlari
document.querySelectorAll('main *').forEach(g=>{const s=getComputedStyle(g);if(!/grid|flex/.test(s.display)||g.children.length<2||atla(g)||!gor(g))return;const K=[...g.children].filter(c=>/^(ARTICLE|A|LI|DIV)$/.test(c.tagName)&&gor(c));if(K.length<2||new Set(K.map(c=>c.tagName+String(c.className).split(' ')[0])).size>1)return;const sat={};K.forEach(c=>{const y=Math.round(R(c).top/4);(sat[y]=sat[y]||[]).push(c)});
 Object.values(sat).forEach(S=>{if(S.length<2)return;const w=S.map(c=>R(c).width);if(Math.max(...w)/Math.min(...w)>1.35)return;const h=S.map(c=>R(c).height);if(getComputedStyle(S[0]).borderTopWidth!=='0px'&&Math.max(...h)-Math.min(...h)>2)put('KART-BOY',g,h.map(Math.round).join('/'));
  for(const sec of ['h2,h3,h4','strong','svg,.bg-card-icon','.text-cta,.primary-cta,.case-project-link,.project-index-link']){const q=S.map(c=>c.querySelector(sec)).filter(Boolean);if(q.length!==S.length||q.some(x=>!gor(x)))continue;const alt=sec[0]==='.';const v=q.map(x=>R(x)[alt?'bottom':'top']);const f=Math.max(...v)-Math.min(...v);if(f>3&&f<120)put(alt?'KART-DUGME-HIZA':'KART-HIZA',g,sec.split(',')[0]+' '+Math.round(f)+'px '+kisa(q[0].textContent))}})});
// 11 sol kenar: bolum basliklari ayni cizgide mi
if(document.querySelector('main .shell')){const sol={};document.querySelectorAll('main .shell').forEach(s=>{const r=R(s);sol[Math.round(r.left)]=(sol[Math.round(r.left)]||0)+1});const ana=+Object.entries(sol).sort((a,b)=>b[1]-a[1])[0][0];
 document.querySelectorAll('main h1,main h2').forEach(h=>{if(!gor(h)||atla(h))return;const r=R(h);let kutu=false;for(let p=h.parentElement;p&&p.tagName!=='MAIN';p=p.parentElement){const s=getComputedStyle(p);if((s.borderTopWidth!=='0px'&&s.borderLeftWidth!=='0px')||(s.borderRadius!=='0px'&&s.backgroundColor!=='rgba(0, 0, 0, 0)')){kutu=true;break}}if(kutu)return;const f=r.left-ana;if(Math.abs(f)>2&&Math.abs(f)<60)put('SOL-KENAR',h,Math.round(f)+'px '+kisa(h.textContent))})}
// 12 basligin yaninda duran aciklama
document.querySelectorAll('main h1,main h2').forEach(h=>{if(!gor(h)||atla(h))return;const a=R(h);let p=h.parentElement;for(let k=0;k<2&&p&&p.tagName!=='MAIN';k++,p=p.parentElement){for(const c of p.children){if(c.contains(h)||c.tagName!=='P'||/eyebrow/.test(c.className)||!gor(c))continue;const b=R(c);if(b.left>a.left+60&&b.top<a.bottom)put('YANDA-YAZI',c,kisa(h.textContent))}}});
// 13 tekrar
const T={};document.querySelectorAll('main p,main h2,main h3,main li').forEach(e=>{if(!gor(e)||atla(e)||e.children.length>3)return;const t=kisa(e.textContent).toLocaleLowerCase('tr');const u=e.textContent.trim().length;if(u<(/^H/.test(e.tagName)?8:28))return;(T[e.tagName[0]+t+u]=T[e.tagName[0]+t+u]||[]).push(e)});Object.values(T).forEach(a=>{if(a.length>1)put('TEKRAR',a[0],a.length+'× '+kisa(a[0].textContent))});
document.querySelectorAll('main section').forEach(s=>{const m={};s.querySelectorAll('.primary-cta,.secondary-cta,.ghost-cta').forEach(a=>{if(!gor(a)||a.closest('article'))return;const k=kisa(a.textContent);(m[k]=m[k]||[]).push(a)});for(const k in m)if(m[k].length>1)put('AYNI-DUGME',m[k][0],m[k].length+'× '+k)});
// 14 metin bozuklugu
Y.forEach(y=>{const t=y.t;if(/undefined|\bNaN\b|\bnull\b|\[object|[Ll]orem|\uFFFD|&amp;|&#/.test(t))put('BOZUK-METIN',y.e,kisa(t));if(/\S\s[,.;:!?](\s|$)/.test(t))put('NOKTALAMA',y.e,kisa(t));if(/[a-zçğıöşü][.!?][A-ZÇĞİÖŞÜ][a-zçğıöşü]/.test(t)&&!/www|\.com|@/.test(t))put('BOSLUKSUZ',y.e,kisa(t));if(/(?:^|\s)(\p{L}{3,}) \1(?=\s|$|[.,])/iu.test(t))put('CIFT-KELIME',y.e,kisa(t))});
// 15 gorseller
document.querySelectorAll('main img').forEach(i=>{if(atla(i)||i.closest('details:not([open]),[hidden],dialog'))return;const q=R(i),s0=getComputedStyle(i);if((q.height<8||q.width<8)&&i.offsetParent&&s0.display!=='none')put('KAYIP-GORSEL',i,i.src.slice(-50));if(!gor(i))return;if(i.complete&&!i.naturalWidth)put('KIRIK-GORSEL',i,i.src.slice(-50));const s=getComputedStyle(i),r=R(i);if(i.naturalWidth&&s.objectFit==='fill'&&Math.abs(r.width/r.height/(i.naturalWidth/i.naturalHeight)-1)>.04)put('GORSEL-ORAN',i,i.src.slice(-50));if(!i.hasAttribute('alt'))put('ALT-YOK',i,i.src.slice(-50))});
// 16 bolum araligi
const uc=(e,k)=>{let v=k?-1e9:1e9;e.querySelectorAll('*').forEach(c=>{if(atla(c)&&!/svg/i.test(c.tagName))return;if(c.children.length&&!/^(IMG|SVG|BUTTON|A|ARTICLE)$/i.test(c.tagName))return;if(!gor(c))return;const r=R(c);v=k?Math.max(v,r.bottom):Math.min(v,r.top)});return v};
const S=[...document.querySelectorAll('main>section')].filter(gor);for(let i=1;i<S.length;i++){const a=uc(S[i-1],1),b=uc(S[i],0);if(Math.abs(a)>1e8||Math.abs(b)>1e8)continue;const d=b-a,ayni=getComputedStyle(S[i-1]).backgroundColor===getComputedStyle(S[i]).backgroundColor;if(ayni&&d>(tel?150:200))put('BUYUK-BOSLUK',S[i],Math.round(d)+'px');if(d<(tel?24:30)&&d>-200)put('YAPISIK-BOLUM',S[i],Math.round(d)+'px')}
return out}'''
MENU = r'''()=>{const o=[];document.querySelectorAll('.nav-submenu').forEach(e=>{const r=e.getBoundingClientRect();if(getComputedStyle(e).visibility==='hidden')return;const d=e.scrollHeight-e.clientHeight;if(d>1)o.push(['MENU-KAYDIRMA','#'+e.id,d+'px']);if(r.right>innerWidth||r.left<0||r.bottom>innerHeight)o.push(['MENU-TASMA','#'+e.id,'']);e.querySelectorAll('a').forEach(a=>{if(e.classList.contains('nav-submenu-rich')&&(!a.querySelector('small')||!a.querySelector('.nav-rich-arrow')))o.push(['MENU-EKSIK','#'+e.id,a.textContent])})});return o}'''
F = {}; hata = []
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome')
        c = await b.new_context(viewport={'width': W, 'height': H}, reduced_motion='reduce', has_touch=W <= 820, is_mobile=W <= 820)
        s = asyncio.Semaphore(5); say = [0]
        async def one(u):
            async with s:
                g = await c.new_page(); er = []
                g.on('pageerror', lambda e: er.append(str(e)[:120]))
                g.on('response', lambda r: er.append(f'{r.status} {r.url[-60:]}') if r.status >= 400 and '127.0.0.1' in r.url else None)
                try:
                    await g.goto(B + u, wait_until='load', timeout=25000)
                    await g.add_style_tag(content='*{content-visibility:visible!important;animation:none!important;transition:none!important}[class*=consent]{display:none!important}.home-motion,.reveal{opacity:1!important;transform:none!important}')
                    await g.evaluate("document.querySelectorAll('main img').forEach(i=>i.loading='eager')")
                    await g.evaluate("document.fonts.ready.then(()=>1)"); await g.wait_for_timeout(250)
                    r = await g.evaluate(JS)
                    if W > 1040:
                        for i in range(await g.locator('.nav-group-toggle').count()):
                            await g.locator('.nav-group-toggle').nth(i).click(); await g.wait_for_timeout(80); m = await g.evaluate(MENU); r += m; r += [['MENU-ACILMADI', str(i), '']] if await g.locator('.nav-group.is-open').count() == 0 else []; await g.keyboard.press('Escape')
                        await g.mouse.move(2, H - 2)
                    if await g.locator('main details').count():
                        await g.evaluate("document.querySelectorAll('main details').forEach(d=>{d.removeAttribute('name');d.open=true})"); await g.wait_for_timeout(60)
                        var = {tuple(x) for x in r}
                        r += [[x[0] + '*', x[1], x[2]] for x in await g.evaluate(JS) if tuple(x) not in var and x[0] in ('YATAY-TASMA', 'IC-KAYDIRMA', 'EKRAN-DISI', 'KUTUDAN-TASAN', 'KESIK-YAZI', 'UST-USTE', 'SOLUK-YAZI', 'KUCUK-PUNTO', 'TEKRAR')]
                    for k, e, m in r + [['KOD-HATASI', '', x] for x in er]: F.setdefault(k, {}).setdefault((e, m), []).append(u)
                    say[0] += 1
                except Exception as e: hata.append(f'{u} {str(e)[:140]}')
                await g.close()
        await asyncio.gather(*[one(u) for u in P]); await b.close()
        print(f'{W}x{H} sayfa {say[0]}/{len(P)}', 'HATA' if hata else '', hata[:3])
asyncio.run(main())
json.dump({k: [[e, m, u] for (e, m), u in v.items()] for k, v in F.items()}, io.open(OUT, 'w', encoding='utf-8'), ensure_ascii=False)
