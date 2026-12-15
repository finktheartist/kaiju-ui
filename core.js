// Kaiju UI core: the paper, ink and red of the set, its two typefaces, the art lookup and the brush lettering.
// tools/build.mjs stamps this file into every control, so each control file works alone.
// On its own (skills/kaiju-ui/core.js) it gives a page window.Kaiju, for making new controls in the same look.
const INK='#181713',PAPER='#f5f1e7',RED='#dc301d'
// >>> fonts (filled in by tools/build.mjs: Anton and Archivo Black, both SIL Open Font License)
const FONTS={}
// <<< fonts
// A shadow root cannot register a typeface, so the two faces are declared once on the page.
function fonts(){
 if(document.getElementById('kaiju-fonts'))return
 const style=document.createElement('style')
 style.id='kaiju-fonts'
 style.textContent='@font-face{font-family:KaijuTall;src:url('+FONTS.anton+') format("woff2");font-display:swap}@font-face{font-family:KaijuWide;src:url('+FONTS.archivo+') format("woff2");font-display:swap}'
 ;(document.head||document.documentElement).append(style)
}
fonts()
// Art is stamped into the file as data URIs and looked up by file name. A control asks for
// 'art/volume/poses.webp' or '../art/locations.webp'; both resolve against its own table.
const ART_TABLE=typeof ART==='undefined'?{}:ART
const CSS_TABLE=typeof CSS==='undefined'?{}:CSS
function key(path){
 let p=String(path).replace(/^(\.\.?\/)+/,'').replace(/^(art|kit|lib)\//,'')
 while(!(p in ART_TABLE)&&p.includes('/'))p=p.slice(p.indexOf('/')+1)
 return p
}
function asset(path){
 const p=String(path)
 if(p.endsWith('/'))return p.replace(/^(\.\.?\/)+/,'').replace(/^(art|kit|lib)\//,'')
 const k=key(p)
 if(k in ART_TABLE)return ART_TABLE[k]
 asset.missing.add(p)
 return ''
}
asset.missing=new Set()
asset.has=path=>key(path) in ART_TABLE
const assetURL=rel=>({href:asset(rel),toString(){return asset(rel)}})
// A control's stylesheet, with every url() pointed at the stamped art.
const sheet=name=>CSS_TABLE[name].replace(/url\(([^)]+)\)/g,(_,p)=>'url('+(asset.has(p)?asset(p):'data:,')+')')
let KaijuInk
// ---- brush lettering
// Cut lettering for these miniatures. English letters share a cap height,
// but the counters, silhouettes, and set widths are drawn one at a time.
(()=>{
const letters={Y:[76,'M0 2L28 1 39 36 50 0 78 2 51 60 50 99 23 101 24 60Z'],
 W:[99,'M0 2L26 1 30 63 42 10 61 10 70 64 75 1 99 0 86 98 60 100 50 62 41 98 14 100Z'],
 F:[63,'M1 2L64 0 60 23 27 24 27 42 54 40 54 63 27 65 26 99 0 101Z'],
 V:[77,'M-2 2L28 0 39 68 50 1 77 0 55 97 21 101Z'],
 I:[33,'M3 1L32 -1 29 98 0 101Z'],
 N:[74,'M2 1L27 0 49 49 48 3 73 1 71 98 46 99 25 54 25 100 0 101Z'],
 A:[73,'M-1 101L15 3 55 0 76 98 48 100 45 83 27 84 25 101ZM30 64L43 63 35 23Z'],
 B:[70,'M2 2L45 0 64 9 69 35 58 47 70 55 68 83 56 97 1 101ZM26 20L26 40 41 38 43 25 39 20ZM26 58L26 80 41 78 44 62 39 57Z'],
 C:[68,'M67 1L64 31 40 36 41 22 28 24 25 75 39 77 41 62 68 58 65 91 48 100 13 98 0 83 3 18 18 2Z'],
 D:[71,'M1 2L47 0 67 13 71 75 55 97 0 101ZM27 22L26 79 43 75 44 28 39 22Z'],
 E:[62,'M2 2L62 0 59 22 27 24 27 41 55 38 52 59 26 60 26 79 63 74 60 98 0 101Z'],
 G:[71,'M69 1L67 32 42 35 42 22 29 22 26 78 43 78 45 61 34 62 35 45 70 41 65 90 46 100 13 98 0 83 3 17 18 2Z'],
 H:[71,'M1 2L29 0 27 40 44 38 46 2 71 0 69 99 43 100 44 61 26 63 26 100 1 99Z'],
 K:[76,'M2 2L29 0 27 40 48 3 78 -2 48 47 76 97 44 101 28 60 26 97 0 100Z'],
 L:[60,'M1 2L30 0 26 76 61 71 57 98 0 100Z'],
 M:[87,'M2 1L33 3 44 42 56 1 85 0 89 98 65 100 62 46 50 90 35 92 23 49 23 99 0 101Z'],
 O:[73,'M14 3L54 0 71 13 73 80 57 98 16 101 0 87 1 19ZM28 22L26 74 30 80 44 78 46 27 42 21Z'],
 P:[68,'M1 2L50 0 67 13 68 48 55 65 26 69 25 99 0 101ZM27 22L27 47 42 44 43 25 39 21Z'],
 R:[72,'M2 2L51 0 67 12 67 46 52 59 74 97 45 101 29 65 26 66 26 98 0 100ZM27 21L26 44 42 41 43 24 39 21Z'],
 S:[67,'M66 1L64 29 40 33 40 21 27 22 26 36 57 47 66 58 63 85 48 99 1 101 2 71 26 67 26 80 40 78 39 65 8 53 1 43 3 15 17 2Z'],
 T:[69,'M0 2L71 0 68 25 48 25 46 97 18 101 20 25 0 28Z'],
 U:[72,'M0 1L29 0 26 74 31 79 44 78 46 3 72 -1 70 81 55 98 16 101 1 87Z']
}
let serial=0
function set(el,hero=false){
 const text=[...el.childNodes].find(n=>n.nodeType===3&&n.textContent.trim())
 if(!text)return
 const word=text.textContent.trim().toUpperCase()
 if([...word].some(c=>c!==' '&&!letters[c]))return
 const id='cut'+(++serial)
 let x=hero?31:20,paths='',nicks=''
 const lean=[-4,-1,1,3,-4,1,-2,5]
 const scale=[1.08,.96,1.04,1.01,1.11,.95,1,1.05]
 for(const [i,c] of [...word].entries()){
   if(c===' '){x+=26;continue}
   const [w,d]=letters[c]
   const z=hero?scale[i]:1
   const tilt=hero?lean[i]:(i%2?2:-1)
   const y=(hero?35-2.25*i:10)+(1-z)*59+(i%2)*2
   paths+='<path transform="translate('+x+' '+y+') skewX('+(hero?-11:-8)+') rotate('+tilt+' '+(w*.5)+' 50) scale(1 '+z+')" d="'+d+'" />'
   x+=w+(hero?2.8:7.5)
 }
 if(hero){
   let seed=650
   const next=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
   for(let j=0;j<380;j++){
     const u=next()*x|0,v=next()*142|0,k=next()
     nicks+='M'+u+' '+v+'l'+(k>.947?7:1.2)+' -1 -1 2Z'
   }
 }
 const svg='<svg class="print'+(hero?' hero':'')+'" aria-hidden="true" viewBox="0 0 '+(x+(hero?8:0))+' '+(hero?157:120)+'" xmlns="http://www.w3.org/2000/svg"><defs><g id="'+id+'" fill-rule="evenodd">'+paths+'</g></defs>'+
   (hero?'<g stroke="#171610" fill="#171610" stroke-width="6.7" stroke-linejoin="round"><use href="#'+id+'" x="-8" y="11"/><use href="#'+id+'" x="-5" y="6"/><use href="#'+id+'"/></g><use href="#'+id+'" fill="#e3311c"/><clipPath id="wear'+id+'">'+paths+'</clipPath><g clip-path="url(#wear'+id+')"><path d="'+nicks+'" fill="#f5f1e7" opacity=".68"/><path d="M0 135L166 105 29 138ZM596 9L522 32 602 14ZM170 11L142 77 164 11ZM433 133L482 72 426 134Z" fill="#171610"/></g>':'<use href="#'+id+'" fill="currentColor"/>')+'</svg>'
 const label=document.createElement('i')
 label.className='plain';label.textContent=text.textContent
 text.replaceWith(label)
 el.insertAdjacentHTML('beforeend',svg)
}
// ド, バ, リ, シ and ャ come from the original one-sheet drawings. The new kana
// use the same 100-unit square. A small ッ occupies less space at the end.
const kana={
 シ:'M12 5L49 15 43 36 4 24ZM5 33L39 43 34 63 0 53ZM12 76L48 60 82 20 98 40 64 79 26 99Z',
 ャ:'M17 8L41 3 47 24 87 13 99 28 80 69 59 60 68 43 53 46 66 91 43 98 29 53 7 60 1 38 23 31Z',
 ド:'M15 2H43V32L91 50 80 75 42 58 44 98 16 96ZM55 6L69 3 76 25 63 28ZM74 3L88 0 96 21 81 24Z',
 リ:'M8 9H34L35 59 9 61ZM59 2L88 4 85 61 70 82 34 99 17 80 51 63 59 49Z',
 バ:'M16 22L42 26 36 65 18 96 0 80 11 55ZM48 29L71 23 99 81 75 94ZM61 5L75 3 81 22 69 25ZM80 3L93 1 99 20 86 22Z',
 カ:'M34 1L60 2 58 20 96 17 90 84 78 97 50 96 44 74 65 75 70 42 54 43 42 74 17 99 0 80 21 61 28 45 3 46 5 23 32 22Z',
 タ:'M30 2L57 4 54 14 96 10 94 34 79 67 58 88 23 100 9 79 44 67 29 55 42 39 61 51 68 34 40 35 17 60 0 44 19 25Z',
 ン:'M7 4L46 23 32 45 0 23ZM9 73L47 57 79 15 98 35 66 78 18 99Z',
 チ:'M73 0L91 20 63 27 63 38 97 35 97 57 61 60 53 81 26 100 7 82 29 71 35 61 1 63 1 41 37 39 37 31 12 33 6 12 39 9Z',
 ッ:'M3 23L23 15 35 48 15 57ZM32 14L53 7 64 40 44 48ZM70 8L96 14 82 63 57 87 26 98 11 76 42 66 61 48Z',
 ガ:'M33 5L55 3 54 24 94 21 86 86 76 98 49 95 43 75 64 76 69 45 51 46 41 76 15 98 0 81 21 60 27 46 3 49 3 27 31 26ZM59 2L71 1 77 18 64 20ZM78 1H91L97 17 84 19Z',
 ゴ:'M3 22L94 19 89 96 63 98 63 92 2 95 3 72 66 69 68 43 3 46ZM57 1H71L76 16 62 18ZM77 0H91L98 16 84 17Z',
 ー:'M1 36L98 34 95 62 3 65Z'
}
const glyphs=Object.fromEntries(Object.entries(kana).map(([k,v])=>[k,new Path2D(v)]))
const clamp=x=>Math.max(0,Math.min(1,x))
const ease=x=>clamp(x)**2*(3-2*clamp(x))
function burst(g,text,x,y,em,angle,age,ink){
 if(age<0||age>1.18)return
 const k=1-ease((age-.9)/.27)
 g.save();g.translate(x,y-5*(1-k)-age*3);g.rotate(angle);g.transform(1,0,-.11,1,0,0)
 g.globalAlpha=k
 const chars=[]
 let u=0
 for(const [i,ch] of [...text].entries()){
  const delay=age-i*.036
  const s=(ch==='ッ'?.61:ch==='ャ'?.67:i===0?1:i===1?.9:.83)
  if(delay>=0){
   const bounce=.32+.68*ease(delay/.065)+.17*Math.exp(-(((delay-.078)/.052)**2))
   chars.push({p:glyphs[ch],x:u+em*s*.5,y:(1-s)*em+em*s*.5-1.45*i,s:s*em/100*bounce,rot:[-.12,.056,-.025,.12][i]})
  }
  u+=em*s*1.035
 }
 // A continuous cream keyline and a dark offset keep the letters readable
 // where smoke and power lines pass underneath them.
 for(const [color,weight,dx,dy] of [['#fff5d9',26,-4,6],['#16150f',15,-4,7],['#16150f',10,0,0],[ink,0,0,0]]){
  g.fillStyle=color;g.strokeStyle=color;g.lineJoin='round'
  for(const c of chars){
   g.save();g.translate(c.x,c.y);g.rotate(c.rot);g.scale(c.s,c.s);g.translate(dx-50,dy-50)
   if(weight){g.lineWidth=weight;g.stroke(c.p)}
   g.fill(c.p);g.restore()
  }
 }
 g.restore()
}
function stamp(parent){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const c=document.createElement('canvas')
 c.className='shutter';c.width=264;c.height=126
 c.setAttribute('aria-hidden','true')
 const g=c.getContext('2d')
 g.scale(3,3)
 parent.after(c)
 const start=performance.now()
 const draw=now=>{
   const t=(now-start)/1000
   if(t>=1.19||!c.isConnected){c.remove();return}
   g.clearRect(0,0,88,42)
   burst(g,'カシャッ',9,14,20,-.11,t,'#fa3920')
   requestAnimationFrame(draw)
 }
 requestAnimationFrame(draw)
}
KaijuInk={set,burst,stamp}
})()
// For pages that load the core by itself.
window.Kaiju??={ink:INK,paper:PAPER,red:RED,letter:KaijuInk.set,burst:KaijuInk.burst,stamp:KaijuInk.stamp}
// Mute interaction effects across independently loaded controls. Play buttons
// for the Scrubber's track and the Volume sample stay under the listener's control.
if(!('effectsMuted' in window.Kaiju)){
 let muted=false
 Object.defineProperty(window.Kaiju,'effectsMuted',{
   get(){return muted},
   set(value){muted=!!value;if(muted)window.dispatchEvent(new Event('kaiju-effects-muted'))}
 })
}
