/* Uhu: felles kode for plattformen og alle spillene.
   Gir: Uhu.CAT, Uhu.owlSVG(look), profil, familie, lagring, gaver.
   Med tom config.js kjører alt i demomodus (lagres bare på denne enheten). */
(function(){
'use strict';
/* ====== UGLEKATALOG ======
   how: slik får ugla en ting som ikke kan velges fra starten. Ugleverkstedet viser teksten når man
   trykker på den låste tingen. Regel: bragder vinnes, gull kjøper. Ingen ting er begge deler. */
const KJOP='Den kjøper du for gull i Tyvebutikken i Ugletyven.';
const MASKE='#2C2C2A';   // tyvemaska i ugleverkstedet. Ugletyven har flere farger
const CAT={
 plumage:{label:'Fjærdrakt',start:['brown'],items:{brown:{n:'Brun',b:'#BA7517',w:'#854F0B',y:'#FAC775'},snow:{n:'Snøugle',b:'#F1EFE8',w:'#D3D1C7',y:'#FFFFFF',how:KJOP},grey:{n:'Grå',b:'#888780',w:'#5F5E5A',y:'#D3D1C7'},rust:{n:'Rustrød',b:'#D85A30',w:'#993C1D',y:'#F5C4B3'},night:{n:'Nattblå',b:'#3C3489',w:'#26215C',y:'#AFA9EC'},raven:{n:'Natteravn',b:'#444441',w:'#2C2C2A',y:'#888780',how:KJOP},gold:{n:'Gullugle',b:'#EF9F27',w:'#BA7517',y:'#FAEEDA',how:KJOP},
  mars:{n:'Marsgrønn',b:'#5FBF4A',w:'#3A8A33',y:'#D6F5B0',how:'Den vinner du i Uglebarnas stabletårn. Bygg tårnet helt opp til Mars!'}}},
 eyes:{label:'Øyne',start:['round','sleepy'],items:{round:{n:'Store'},sleepy:{n:'Søvnige'},stars:{n:'Stjerneøyne'},glasses:{n:'Briller',how:'De vinner du i Memory med ugler. Finn alle parene på et brett med 24 kort!'},wink:{n:'Blunk'},mask:{n:'Tyvemaske',how:'Den vinner du i Ugletyven. Kom hjem til eika på natt 1!'},
  selvsikker:{n:'Selvsikre',how:'De vinner du i Ugleflukt. Fly 200 steg gjennom skogen!'}}},
 beak:{label:'Nebb',start:['small','hook'],items:{small:{n:'Lite'},hook:{n:'Krokete'},smile:{n:'Smil'},gold:{n:'Gullnebb',how:'Det vinner du i Ugletyven. Ta alle ni stjernene!'}}},
 hat:{label:'Hatt',start:['none','cap','beanie'],items:{none:{n:'Ingen'},cap:{n:'Caps'},beanie:{n:'Lue'},top:{n:'Flosshatt',how:KJOP},crown:{n:'Krone',how:KJOP},witch:{n:'Trollhatt',how:'Den vinner du i Ugletyven. Kom hjem til eika på natt 3!'},santa:{n:'Nisselue',how:KJOP},
  marsorer:{n:'Marsører',how:'De vinner du i Uglebarnas stabletårn. Bygg tårnet helt opp til Mars!'}}},
 shirt:{label:'T-skjorte',start:['none','red','blue'],items:{none:{n:'Ingen'},red:{n:'Rød',c:'#E24B4A'},blue:{n:'Blå',c:'#378ADD'},stripes:{n:'Striper',c:'#FAEEDA',how:'Den vinner du i Ugletyven. Kom hjem til eika på natt 2!'},star:{n:'Stjerne',c:'#534AB7'},moon:{n:'Måne',c:'#0C447C'},
  stabletarn:{n:'Stabletårn',c:'#5CC8F2',how:'Den vinner du i Uglebarnas stabletårn. Bygg tårnet helt opp til månen!'},
  stabletarngull:{n:'Gulltårn',c:'#5CC8F2',how:'Den vinner du i Uglebarnas stabletårn. Bygg tårnet 250 etasjer høyt!'}}},
 /* Titler er en vandrepokal: tingen følger den som står øverst på stigen i et spill (tittel: spillets id), og eies aldri.
    Den ligger derfor ikke i owned. Mister ugla tittelen, tas tingen av, og hatten under kommer fram igjen. */
 tittel:{label:'Tittel',start:['none'],items:{none:{n:'Ingen'},major:{n:'Majorlue',tittel:'blokkert',how:'Den har du så lenge du er Klossmajor. Kom deg øverst på stigen i Blokkert!'},hjerne:{n:'Hjernelue',tittel:'memory',how:'Den har du så lenge du er Uhukommelsen. Finn flest par i Mer og mer i Memory!'}}}
};
const ORDER=['plumage','eyes','beak','hat','shirt','tittel'];
const DEFAULT_LOOK={plumage:'brown',eyes:'round',beak:'small',hat:'none',shirt:'none',tittel:'none'};
const startOwned=()=>Object.fromEntries(ORDER.map(k=>[k,[...CAT[k].start]]));

/* ====== UGLETEGNER ====== */
let uid=0;
/* opt.mask: en farge. Da får ugla tyvemaske i den fargen, uansett hvilke øyne den har. Ugletyven bruker det. */
function owlSVG(look,opt){look=cleanLook(look);const M=opt&&opt.mask?String(opt.mask):(look.eyes==='mask'?MASKE:null);const P=CAT.plumage.items[look.plumage],id='o'+(++uid);const o=[];
 o.push('<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><clipPath id="'+id+'"><ellipse cx="60" cy="74" rx="33" ry="38"/></clipPath></defs>');
 o.push('<path d="M34 34l-4-20 16 12zM86 34l4-20-16 12z" fill="'+P.b+'"/>');
 o.push('<ellipse data-vinge="v" cx="27" cy="80" rx="11" ry="24" fill="'+P.w+'" transform="rotate(14 27 80)"/><ellipse data-vinge="h" cx="93" cy="80" rx="11" ry="24" fill="'+P.w+'" transform="rotate(-14 93 80)"/>');
 o.push('<ellipse cx="60" cy="74" rx="33" ry="38" fill="'+P.b+'"/><ellipse cx="60" cy="88" rx="20" ry="21" fill="'+P.y+'"/>');
 o.push('<path d="M52 112l-4 5M56 112v6M64 112v6M68 112l4 5" stroke="#EF9F27" stroke-width="3" stroke-linecap="round"/>');
 /* T-skjorta: skuldre helt opp under ansiktet, rund hals under nebbet, korte ermer øverst på vingene
    og en kant nederst, så magen stikker ut under. */
 if(look.shirt!=='none'){const S=CAT.shirt.items[look.shirt],D=shade(S.c,.78),st=look.shirt==='stripes';
  const sleeve='<g data-vinge="e" clip-path="url(#'+id+'w)"><path d="M0 40H50V85.2L0 72.8z" fill="'+S.c+'"/>'+(st?'<path d="M0 63.6l50 12.5" stroke="#E24B4A" stroke-width="4"/>':'')+'<path d="M0 71l50 12.5" stroke="'+D+'" stroke-width="3.5"/></g>';
  o.push('<defs><clipPath id="'+id+'w"><ellipse cx="27" cy="80" rx="11" ry="24" transform="rotate(14 27 80)"/></clipPath><clipPath id="'+id+'s"><path d="M20 58H46V70Q60 96 74 70V58H100V98Q60 107 20 98z"/></clipPath></defs>');
  o.push(sleeve+'<g transform="translate(120 0) scale(-1 1)">'+sleeve+'</g>');
  o.push('<g clip-path="url(#'+id+')"><g clip-path="url(#'+id+'s)"><rect x="20" y="56" width="80" height="54" fill="'+S.c+'"/>');
  if(st)o.push('<path d="M20 76h80M20 86h80M20 96h80" stroke="#E24B4A" stroke-width="4"/>');
  if(look.shirt==='star')o.push('<path d="M60.0 85.2L61.9 90.3L67.4 90.6L63.1 94.0L64.6 99.3L60.0 96.3L55.4 99.3L56.9 94.0L52.6 90.6L58.1 90.3z" fill="#FAC775"/>');
  /* Stabletårnet på brystet: tre brikker i farger, eller i gull på gulltårn-skjorta. */
  if(look.shirt==='stabletarn'||look.shirt==='stabletarngull'){const f=look.shirt==='stabletarn'?['#FF6652','#FFC83D','#F78FC4']:['#EF9F27','#FFC83D','#EF9F27'];
   o.push('<g stroke="#27215F" stroke-width=".9"><rect x="52.5" y="93.6" width="15" height="4.4" rx="1.4" fill="'+f[0]+'"/><rect x="54.6" y="89.2" width="13.4" height="4.4" rx="1.4" fill="'+f[1]+'"/><rect x="51.6" y="84.8" width="12.6" height="4.4" rx="1.4" fill="'+f[2]+'"/></g>')}
  if(look.shirt==='moon')o.push('<circle cx="60" cy="93" r="6.6" fill="#FAEEDA"/><circle cx="63.4" cy="90.6" r="5.8" fill="'+S.c+'"/>');
  o.push('<path d="M20 96Q60 105 100 96" fill="none" stroke="'+D+'" stroke-width="4"/></g>');
  o.push('<path d="M46 70Q60 96 74 70" fill="none" stroke="'+D+'" stroke-width="4" stroke-linecap="round"/></g>');
  /* Ansiktet ligger oppå skjorta. Uten denne ville skjortefargen skinne gjennom de lyse feltene rundt øynene. */
  o.push('<circle cx="45" cy="56" r="15" fill="'+P.b+'"/><circle cx="75" cy="56" r="15" fill="'+P.b+'"/>')}
 o.push('<circle cx="45" cy="56" r="15" fill="'+P.y+'" opacity=".55"/><circle cx="75" cy="56" r="15" fill="'+P.y+'" opacity=".55"/>');
 /* Tyvemaska: et bånd over ansiktet, klippet etter hodet, med en knute på siden. Øynene ligger oppå. */
 if(M&&/^#[0-9a-fA-F]{6}$/.test(M))o.push('<path d="M87 50l14-7-2 9 6 6-16-1z" fill="'+shade(M,.8)+'"/><g clip-path="url(#'+id+')"><path d="M20 46Q60 37 100 46V66Q60 73 20 66z" fill="'+M+'"/></g>');
 const E=look.eyes,eye=(x)=>{if(E==='sleepy')return '<circle cx="'+x+'" cy="56" r="11" fill="#FAEEDA"/><circle cx="'+x+'" cy="59" r="5" fill="#2C2C2A"/><path d="M'+(x-11)+' 55a11 11 0 0 1 22 0z" fill="'+(M||P.b)+'"/><path d="M'+(x-11)+' 55h22" stroke="#2C2C2A" stroke-width="1.5"/>';
  /* Selvsikre øyne: lysende gule øyne med halvt senkede øyelokk, og et blink ved siden av. Ugla kommer unna med alt. */
  if(E==='selvsikker'){const ut=x<60?-1:1,yu=52,yi=55,dxu=10.2,dxi=10.9,a=x+ut*dxu,b=x-ut*dxi;
   return '<circle cx="'+x+'" cy="56" r="11" fill="#FFC83D"/><circle cx="'+x+'" cy="56" r="11" fill="none" stroke="#EF9F27" stroke-width="2"/><circle cx="'+(x-ut*1.5)+'" cy="58.5" r="4.6" fill="#2C2C2A"/><circle cx="'+(x-ut*.2)+'" cy="57" r="1.5" fill="#fff"/>'+
    '<path d="M'+a+' '+yu+'L'+b+' '+yi+'A11 11 0 0 '+(ut<0?0:1)+' '+a+' '+yu+'z" fill="'+(M||P.b)+'"/><path d="M'+a+' '+yu+'L'+b+' '+yi+'" stroke="#2C2C2A" stroke-width="2.2" stroke-linecap="round"/>'+
    (ut>0?'<path d="M95 34l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z" fill="#FFFFFF" stroke="#EF9F27" stroke-width="1"/>':'')}
  if(E==='stars')return '<circle cx="'+x+'" cy="56" r="11" fill="#FAEEDA"/><path d="M'+x+' 49l2 5 5 .5-4 3.5 1 5-4-2.6-4 2.6 1-5-4-3.5 5-.5z" fill="#EF9F27"/>';
  if(E==='wink'&&x>60)return '<path d="M'+(x-9)+' 57q9 7 18 0" stroke="'+(M?'#FAEEDA':'#2C2C2A')+'" stroke-width="3" fill="none" stroke-linecap="round"/>';
  return '<circle cx="'+x+'" cy="56" r="11" fill="#FAEEDA"/><circle cx="'+(x+1.5)+'" cy="56" r="5.5" fill="#2C2C2A"/><circle cx="'+(x+3.5)+'" cy="53.5" r="1.8" fill="#fff"/>'};
 o.push(eye(45)+eye(75));
 if(E==='glasses')o.push('<circle cx="45" cy="56" r="13" fill="none" stroke="#2C2C2A" stroke-width="3"/><circle cx="75" cy="56" r="13" fill="none" stroke="#2C2C2A" stroke-width="3"/><path d="M58 55h4" stroke="#2C2C2A" stroke-width="3"/>');
 const B=look.beak;if(B==='hook')o.push('<path d="M54 64h12q0 9-6 13q-2-5-6-13z" fill="#EF9F27"/><path d="M60 77q3-2 3-5" stroke="#BA7517" stroke-width="1.5" fill="none"/>');
 else if(B==='smile')o.push('<path d="M54 64h12l-6 8z" fill="#EF9F27"/><path d="M50 76q10 7 20 0" stroke="#2C2C2A" stroke-width="2" fill="none" stroke-linecap="round"/>');
 else if(B==='gold')o.push('<path d="M53 63h14l-7 11z" fill="#FAC775" stroke="#EF9F27" stroke-width="1.5"/><circle cx="57" cy="66" r="1.3" fill="#fff"/>');
 else o.push('<path d="M55 64h10l-5 8z" fill="#EF9F27"/>');
 const H=look.tittel!=='none'?look.tittel:look.hat;
 if(H==='hjerne')o.push('<path d="M35 35Q32 20 42 15Q46 6 56 9Q63 4 70 9Q80 7 82 16Q90 22 85 35z" fill="#F4C0D1" stroke="#26215C" stroke-width="2.5" stroke-linejoin="round"/><path d="M60 10v24M44 20q5 3 2 8M52 15q-4 5 1 9M70 15q5 3 1 8M77 22q-5 3-1 8" stroke="#D4537E" stroke-width="2.2" fill="none" stroke-linecap="round"/>');
 else if(H==='major')o.push('<path d="M33 31Q35 9 60 8Q85 9 87 31z" fill="#3C3489"/><path d="M36 27h48v8H36z" fill="#E24B4A"/><path d="M36 35h48" stroke="#FAC775" stroke-width="2.5"/><path d="M39 36h42q-5 7-21 7t-21-7z" fill="#26215C"/><path d="M60 13l2.2 4.6 5 .6-3.7 3.4 1 5-4.5-2.5-4.5 2.5 1-5-3.7-3.4 5-.6z" fill="#FAC775" stroke="#EF9F27" stroke-width="1"/>');
 else if(H==='cap')o.push('<path d="M38 33q22-20 44 0z" fill="#E24B4A"/><path d="M78 31q16 0 20 6l-22 0z" fill="#A32D2D"/><circle cx="60" cy="20" r="2.5" fill="#FAEEDA"/>');
 else if(H==='beanie')o.push('<path d="M37 36q23-30 46 0z" fill="#1D9E75"/><rect x="36" y="31" width="48" height="8" rx="4" fill="#9FE1CB"/><circle cx="60" cy="10" r="6" fill="#9FE1CB"/>');
 else if(H==='top')o.push('<rect x="36" y="30" width="48" height="5" rx="2" fill="#0b0b0b"/><rect x="45" y="6" width="30" height="26" fill="#0b0b0b"/><rect x="45" y="24" width="30" height="5" fill="#E24B4A"/>');
 else if(H==='crown')o.push('<path d="M42 34V16l9 9 9-13 9 13 9-9v18z" fill="#FAC775" stroke="#EF9F27" stroke-width="1.5"/><circle cx="60" cy="27" r="2.5" fill="#E24B4A"/>');
 else if(H==='santa')o.push('<path d="M38 34Q44 2 78 6Q92 9 97 24L84 26Q76 16 80 34z" fill="#E24B4A"/><rect x="34" y="29" width="52" height="9" rx="4.5" fill="#FAEEDA"/><circle cx="94" cy="26" r="6" fill="#FAEEDA"/>');
 /* Marsører: en bøyle med to lange, spisse ører som står ut til sidene. Sammen med marsgrønn fjærdrakt blir ugla en marsboer. */
 else if(H==='marsorer'){const ore='<path d="M43 29Q21 25 2 13Q7 39 33 50z" fill="#5FBF4A" stroke="#3A8A33" stroke-width="2" stroke-linejoin="round"/><path d="M35 33Q22 30 9 21Q14 35 30 43z" fill="#D6F5B0"/>';
  o.push(ore+'<g transform="translate(120 0) scale(-1 1)">'+ore+'</g><path d="M38 33Q60 16 82 33" fill="none" stroke="#3A8A33" stroke-width="5" stroke-linecap="round"/>')}
 else if(H==='witch')o.push('<path d="M32 34h56l-4-5H36z" fill="#26215C"/><path d="M42 30q10-6 16-28q6 12 22 28z" fill="#3C3489"/><path d="M44 27h34" stroke="#FAC775" stroke-width="3"/>');
 o.push('</svg>');return o.join('')}
/* Vingene til en ugle som er satt inn på siden med owlSVG. Gir en funksjon som løfter dem:
   0 er inntil kroppen, 90 er rett ut. Til ugler som flyr eller flakser. Ermene følger med. */
function owlWings(root){const v=root.querySelector('[data-vinge="v"]'),h=root.querySelector('[data-vinge="h"]'),e=root.querySelectorAll('[data-vinge="e"]');
 return function(deg){deg=Math.round((+deg||0)*10)/10;
  if(v)v.setAttribute('transform','rotate('+deg+' 32 60) rotate(14 27 80)');
  if(h)h.setAttribute('transform','rotate('+(-deg)+' 88 60) rotate(-14 93 80)');
  e.forEach(n=>n.setAttribute('transform','rotate('+deg+' 32 60)'))}}
/* En mørkere utgave av en farge, til kanter på klær. */
function shade(hex,f){const n=parseInt(hex.slice(1),16);return '#'+[n>>16,n>>8&255,n&255].map(v=>Math.round(v*f).toString(16).padStart(2,'0')).join('')}
/* Titler som følger en rekord og ikke en stige: spill og feltet i pub. Den med høyest rekord i familien har tittelen.
   Er det likt, deler de tittelen. Se «Stige og titler» i docs/ARKITEKTUR.md. */
const REKORDTITLER={memory:'best'};
/* Svaret fra uhu_titler, med rekordtitlene lagt til. En tittel er en ugle-id, eller en liste med id-er når flere deler den. */
async function alleTitler(f,profiler){const t=await rpc('uhu_titler',{p_code:f})||{};const l=profiler||await rpc('uhu_list_profiles',{p_code:f})||[];
 Object.keys(REKORDTITLER).forEach(g=>{const felt=REKORDTITLER[g];let maks=0,hvem=[];
  l.forEach(p=>{const v=+(p.pub&&p.pub[g]&&p.pub[g][felt])||0;if(v>maks){maks=v;hvem=[p.id]}else if(v===maks&&v>0)hvem.push(p.id)});
  if(hvem.length)t[g]=hvem.length===1?hvem[0]:hvem});return t}
function harTittel(t,spill,id){const v=t&&t[spill];return Array.isArray(v)?v.includes(id):v===id}
/* Ting som følger en tittel: hvilke har ugla på seg, og ta av dem den ikke lenger har rett til. t er svaret fra uhu_titler. */
function medTittel(look){return ORDER.filter(k=>CAT[k].items[look[k]]&&CAT[k].items[look[k]].tittel)}
function taAvTitler(look,id,t){let endret=false;medTittel(look).forEach(k=>{if(!harTittel(t,CAT[k].items[look[k]].tittel,id)){look[k]=CAT[k].start[0];endret=true}});return endret}
function cleanLook(l){const r={};ORDER.forEach(k=>{const v=l&&l[k];r[k]=typeof v==='string'&&CAT[k].items[v]?v:DEFAULT_LOOK[k]});return r}


const cfg=window.UHU_CONFIG||{};
const cloud=!!(cfg.url&&cfg.anonKey);
const LSK={sess:'uhu-session',me:'uhu-me',demo:'uhu-demo-db'};
const ls={get(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};

/* ---------- demomodus: samme funksjoner som i databasen, lagret lokalt ---------- */
function demoDB(){return ls.get(LSK.demo)||{fam:{},prof:{},gifts:[]}}
function uuid(){return (crypto.randomUUID?crypto.randomUUID():'p'+Date.now().toString(36)+Math.random().toString(36).slice(2))}
function err(code){const e=new Error(code);e.code=code;return e}
const demo={
 uhu_create_family(){const d=demoDB();let c;do{const r=Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>b.toString(16).padStart(2,'0')).join('').toUpperCase();c=r.slice(0,4)+'-'+r.slice(4,8)+'-'+r.slice(8,12)}while(d.fam[c]);d.fam[c]=1;ls.set(LSK.demo,d);return c},
 uhu_family_exists(a){return !!demoDB().fam[String(a.p_code).toUpperCase()]},
 uhu_list_profiles(a){const d=demoDB(),f=String(a.p_code).toUpperCase();return Object.entries(d.prof).filter(([,p])=>p.family===f).map(([id,p])=>({id,nick:p.nick,look:p.data.look||null,has_pin:!!p.pin,pub:p.data.pub||{}})).sort((x,y)=>x.nick.localeCompare(y.nick,'no'))},
 _check(d,a,id){const p=d.prof[id];if(!p||p.family!==String(a.p_code).toUpperCase())throw err('ukjent-profil');if(p.pin&&p.pin!==a.p_pin)throw err('feil-pin');return p},
 uhu_create_profile(a){const d=demoDB(),f=String(a.p_code).toUpperCase();if(!d.fam[f])throw err('ukjent-familie');if(Object.values(d.prof).filter(p=>p.family===f).length>=12)throw err('for-mange');const id=uuid();d.prof[id]={family:f,nick:String(a.p_nick).slice(0,16),pin:a.p_pin||null,data:a.p_data||{},updated:Date.now()};ls.set(LSK.demo,d);return id},
 uhu_get_profile(a){const d=demoDB(),p=demo._check(d,a,a.p_id);return{id:a.p_id,nick:p.nick,data:p.data,updated:p.updated}},
 uhu_sync_profile(a){const d=demoDB(),p=demo._check(d,a,a.p_id);if(p.updated!==a.p_base)return{ok:false,nick:p.nick,data:p.data,updated:p.updated};p.nick=String(a.p_nick).slice(0,16);p.data=a.p_data;p.updated=Math.max(Date.now(),p.updated+1);ls.set(LSK.demo,d);return{ok:true,updated:p.updated}},
 uhu_send_gift(a){const d=demoDB();demo._check(d,a,a.p_from);const t=d.prof[a.p_to];if(!t||t.family!==String(a.p_code).toUpperCase())throw err('ukjent-mottaker');d.gifts.push({to:a.p_to,game:a.p_game,amount:a.p_amount,claimed:false});ls.set(LSK.demo,d)},
 uhu_claim_gifts(a){const d=demoDB();demo._check(d,a,a.p_id);let s=0;d.gifts.forEach(g=>{if(g.to===a.p_id&&g.game===a.p_game&&!g.claimed){g.claimed=true;s+=g.amount}});ls.set(LSK.demo,d);return s},
 uhu_delete_profile(a){const d=demoDB();demo._check(d,a,a.p_id);delete d.prof[a.p_id];ls.set(LSK.demo,d)},
 /* Stigen (toppliste i kamp). Samme regler som i supabase/004-stige.sql: taperen melder, vinneren tar plassen til en som står over, og en utfordring med frist gjøres opp etter 7 dager. */
 _st(d,a){d.stige=d.stige||{};d.utf=d.utf||{};const k=String(a.p_code).toUpperCase()+'|'+String(a.p_game).slice(0,40);const l=d.stige[k]=(d.stige[k]||[]).filter(x=>d.prof[x.id]);const u=d.utf[k],dag=Math.floor(Date.now()/864e5);
  if(u){if(!l[0]||!l[1]||l[0].id!==u.til||l[1].id!==u.fra)delete d.utf[k];else if(dag-u.dag>=7){l.unshift(l.splice(1,1)[0]);delete d.utf[k]}}
  return{k,l,dag}},
 _stJson(d,s){const u=d.utf[s.k];return{liste:s.l.map(x=>({id:x.id,seire:x.seire,tap:x.tap})),utfordring:u?{fra:u.fra,til:u.til,igjen:Math.max(0,7-(s.dag-u.dag))}:null}},
 uhu_stige(a){const d=demoDB(),s=demo._st(d,a);ls.set(LSK.demo,d);return demo._stJson(d,s)},
 uhu_meld_tap(a){const d=demoDB();demo._check(d,a,a.p_id);const v=d.prof[a.p_vinner];if(a.p_vinner===a.p_id||!v||v.family!==String(a.p_code).toUpperCase())throw err('ukjent-mottaker');
  let s=demo._st(d,a);const l=s.l;[a.p_vinner,a.p_id].forEach(id=>{if(!l.find(x=>x.id===id))l.push({id,seire:0,tap:0})});
  const iv=l.findIndex(x=>x.id===a.p_vinner),it=l.findIndex(x=>x.id===a.p_id);l[iv].seire++;l[it].tap++;if(iv>it)l.splice(it,0,l.splice(iv,1)[0]);
  const u=d.utf[s.k];if(u&&((u.fra===a.p_id&&u.til===a.p_vinner)||(u.fra===a.p_vinner&&u.til===a.p_id)))delete d.utf[s.k];
  s=demo._st(d,a);ls.set(LSK.demo,d);return demo._stJson(d,s)},
 uhu_utfordre(a){const d=demoDB();demo._check(d,a,a.p_id);const s=demo._st(d,a);if(!s.l[1]||s.l[1].id!==a.p_id)throw err('ikke-nummer-to');if(!d.utf[s.k])d.utf[s.k]={fra:a.p_id,til:s.l[0].id,dag:s.dag};ls.set(LSK.demo,d);return demo._stJson(d,s)},
 uhu_trekk_utfordring(a){const d=demoDB();demo._check(d,a,a.p_id);const s=demo._st(d,a);if(d.utf[s.k]&&d.utf[s.k].fra===a.p_id)delete d.utf[s.k];ls.set(LSK.demo,d);return demo._stJson(d,s)},
 uhu_titler(a){const d=demoDB(),f=String(a.p_code).toUpperCase()+'|',r={};Object.keys(d.stige||{}).forEach(k=>{if(k.indexOf(f)!==0)return;const g=k.slice(f.length),s=demo._st(d,{p_code:a.p_code,p_game:g});if(s.l[0])r[g]=s.l[0].id});ls.set(LSK.demo,d);return r}
};

async function rpc(fn,args){
 if(!cloud){await new Promise(r=>setTimeout(r,30));return demo[fn](args||{})}
 const r=await fetch(cfg.url.replace(/\/$/,'')+'/rest/v1/rpc/'+fn,{method:'POST',headers:Object.assign({'apikey':cfg.anonKey,'Content-Type':'application/json'},/^eyJ/.test(cfg.anonKey)?{'Authorization':'Bearer '+cfg.anonKey}:{}),body:JSON.stringify(args||{}),keepalive:true});
 const txt=await r.text();let j=null;try{j=txt?JSON.parse(txt):null}catch(e){}
 if(!r.ok){const m=(j&&(j.message||j.hint))||('http-'+r.status);const known=['feil-pin','ukjent-profil','ukjent-familie','for-mange','pin-format','ukjent-mottaker','for-stor','ikke-nummer-to'].find(k=>String(m).includes(k));throw err(known||'nett')}
 return j}

/* ---------- økt og egen profil ---------- */
const sess=()=>ls.get(LSK.sess)||{};
function setSess(s){ls.set(LSK.sess,s)}

/* ---------- fletting: samme ugle på flere enheter ----------
   En ugle kan være i bruk på to enheter samtidig. Hver enhet sender hele ugla når den lagrer,
   så uten fletting ville den som lagret sist, skrive over alt den andre hadde gjort.
   flett(mitt, deres, felles) sammenligner med det begge sist var enige om (felles):
   - Har bare den ene endret noe, vinner den endringen.
   - Har begge endret det samme: høyeste tall vinner, sant vinner over usant, lister med navn
     slås sammen, og for tekst vinner mitt. Rekorder, gull og ting ugla eier går derfor aldri ned.
   Uten felles (ukjent utgangspunkt) brukes bare reglene for «begge har endret». */
const kopi=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
const erObj=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
function lik(a,b){if(a===b)return true;if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
 if(Array.isArray(a))return a.length===b.length&&a.every((v,i)=>lik(v,b[i]));
 const ka=Object.keys(a).filter(k=>a[k]!==undefined),kb=Object.keys(b).filter(k=>b[k]!==undefined);return ka.length===kb.length&&ka.every(k=>lik(a[k],b[k]))}
function flett(m,t,b){
 if(lik(m,t))return kopi(m);
 if(b!==undefined){if(lik(m,b))return kopi(t);if(lik(t,b))return kopi(m)}
 if(m===undefined)return kopi(t);if(t===undefined)return kopi(m);
 if(erObj(m)&&erObj(t)){const ut={};new Set([...Object.keys(t),...Object.keys(m)]).forEach(k=>{const v=flett(m[k],t[k],erObj(b)?b[k]:undefined);if(v!==undefined)ut[k]=v});return ut}
 if(Array.isArray(m)&&Array.isArray(t)){const navn=a=>a.every(v=>typeof v==='string');
  if(navn(m)&&navn(t))return[...new Set([...t,...m])];
  if(m.length===t.length)return m.map((v,i)=>{const r=flett(v,t[i],Array.isArray(b)?b[i]:undefined);return r===undefined?null:r});
  return kopi(m)}
 if(typeof m==='number'&&typeof t==='number')return Math.max(m,t);
 if(typeof m==='boolean'&&typeof t==='boolean')return m||t;
 return kopi(m)}

let me=ls.get(LSK.me);
if(me&&me.id!==sess().pid)me=null;
/* base: ugla slik databasen hadde den sist denne enheten snakket med den. */
if(me&&!me.base&&!me.dirty)me.base={nick:me.nick,data:kopi(me.data)};
/* Det hvert spill på denne siden sist fikk utlevert eller lagret. Se game og saveGame. */
const sett={},settPub={};
const listeners=[];
function emit(){listeners.forEach(f=>{try{f(me)}catch(e){}})}
function freshData(look){return{look:cleanLook(look),owned:startOwned(),games:{},pub:{}}}
function normData(d){d=d&&typeof d==='object'?d:{};const owned={};ORDER.forEach(k=>{const a=Array.isArray(d.owned&&d.owned[k])?d.owned[k].filter(v=>CAT[k].items[v]):[];owned[k]=[...new Set([...CAT[k].start,...a])]});const look=cleanLook(d.look);ORDER.forEach(k=>{if(!owned[k].includes(look[k])&&!CAT[k].items[look[k]].tittel)look[k]=CAT[k].start[0]});
 return{look,owned,games:d.games&&typeof d.games==='object'?d.games:{},pub:d.pub&&typeof d.pub==='object'?d.pub:{}}}

let pushTimer=null,pushing=Promise.resolve();
function cacheMe(dirty){if(!me)return;if(dirty)me.dirty=true;ls.set(LSK.me,me)}
/* Sendes senest 0,7 sekunder etter første endring, også når det kommer nye endringer hele tiden. */
function schedulePush(){if(!pushTimer)pushTimer=setTimeout(push,700)}
function push(){clearTimeout(pushTimer);pushTimer=null;if(!me||!me.dirty)return pushing;
 /* Ugla og økten hentes nå, så sendingen går selv om man bytter ugle rett etterpå. */
 const u=me,s=sess();
 pushing=pushing.then(()=>send(u,s)).then(()=>{Uhu.online=true},e=>{Uhu.online=false;Uhu.lastError=e.code});return pushing}
/* Databasen tar bare imot ugla hvis ingen andre har lagret siden denne enheten sist hentet den.
   Har noen det, svarer den med sin utgave. Da flettes de to, og enheten prøver igjen. */
async function send(u,s){
 for(let i=0;i<4&&u.dirty;i++){
  const snap=kopi({nick:u.nick,data:u.data});
  const r=await rpc('uhu_sync_profile',{p_code:s.family,p_id:u.id,p_pin:s.pin||null,p_nick:snap.nick,p_data:snap.data,p_base:+u.updated||0});
  if(r&&r.ok){u.base=snap;u.updated=+r.updated||0;u.dirty=!(lik(u.data,snap.data)&&u.nick===snap.nick);if(me===u)cacheMe(false);return}
  if(!r||!r.data)throw err('nett');
  taInn(u,r);if(me===u){cacheMe(false);emit()}}}
/* Tar inn ugla slik databasen har den. Det denne enheten har endret og ikke fått sendt, beholdes. */
function taInn(u,r){const deres=normData(kopi(r.data)),dnick=String(r.nick||'').slice(0,16),b=u.base;
 u.data=normData(flett(u.data,deres,b?b.data:undefined));
 if(!b||u.nick===b.nick)u.nick=dnick;
 u.base={nick:dnick,data:kopi(deres)};u.updated=+r.updated||0;
 u.dirty=!(lik(u.data,deres)&&u.nick===dnick)}
window.addEventListener('pagehide',()=>{if(me&&me.dirty)push()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&me&&me.dirty)push()});
window.addEventListener('online',()=>{if(me&&me.dirty)push()});
/* En side som hentes fram igjen med tilbake-knappen, husker ugla slik den var da siden ble forlatt.
   Den lastes på nytt, så den ikke viser eller lagrer gamle tall. */
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});

const Uhu={
 CAT,ORDER,DEFAULT_LOOK,owlSVG,owlWings,cleanLook,startOwned,flett,
 cloud,online:null,lastError:null,
 hubUrl:null,
 family(){return sess().family||null},
 /* Stigen: toppliste i kamp, per spill. Den øverste har tittelen. Se «Stige og titler» i docs/ARKITEKTUR.md.
    stige(spill) gir { liste:[{id,seire,tap}] øverst først, utfordring:{fra,til,igjen}|null }. De tre neste gir det samme tilbake.
    meldTap: ugla på denne enheten tapte mot vinner. utfordre: nummer to utfordrer den øverste, med 7 dagers frist. */
 stige(spill){return rpc('uhu_stige',{p_code:sess().family,p_game:spill})},
 meldTap(spill,vinner){const s=sess();return rpc('uhu_meld_tap',{p_code:s.family,p_id:s.pid,p_pin:s.pin||null,p_game:spill,p_vinner:vinner})},
 utfordre(spill){const s=sess();return rpc('uhu_utfordre',{p_code:s.family,p_id:s.pid,p_pin:s.pin||null,p_game:spill})},
 trekkUtfordring(spill){const s=sess();return rpc('uhu_trekk_utfordring',{p_code:s.family,p_id:s.pid,p_pin:s.pin||null,p_game:spill})},
 titler(){return alleTitler(sess().family)},
 harTittel,
 /* Har ugla på denne enheten på seg en ting som følger en tittel, sjekkes det at tittelen fortsatt er dens. Kalles når ugla hentes, og når et spill vet at stigen er endret. */
 async sjekkTitler(){if(!me||!medTittel(me.data.look).length)return;let t;try{t=await alleTitler(sess().family)}catch(e){return}if(me&&taAvTitler(me.data.look,me.id,t||{}))Uhu.save()},
 async createFamily(){const c=await rpc('uhu_create_family');setSess({family:c});return c},
 async joinFamily(code){code=String(code||'').toUpperCase().replace(/[^0-9A-F]/g,'');if(code.length!==12)return false;const c=code.slice(0,4)+'-'+code.slice(4,8)+'-'+code.slice(8);const ok=await rpc('uhu_family_exists',{p_code:c});if(ok)setSess({family:c});return ok},
 leaveFamily(){ls.del(LSK.sess);ls.del(LSK.me);me=null;emit()},
 async listProfiles(){const f=Uhu.family();if(!f)return[];const l=await rpc('uhu_list_profiles',{p_code:f});
  const ut=(l||[]).map(p=>({id:p.id,nick:String(p.nick||'').slice(0,16),look:cleanLook(p.look),has_pin:!!p.has_pin,pub:p.pub&&typeof p.pub==='object'?p.pub:{}}));
  /* Har noen på seg en ting som følger en tittel, sjekkes det at tittelen fortsatt er deres. */
  if(ut.some(p=>medTittel(p.look).length)){let t={};try{t=await alleTitler(f,ut)}catch(e){}ut.forEach(p=>taAvTitler(p.look,p.id,t))}
  return ut},
 async createProfile(nick,pin,look){const f=Uhu.family();const data=freshData(look);const id=await rpc('uhu_create_profile',{p_code:f,p_nick:nick,p_pin:pin||null,p_data:data});setSess({family:f,pid:id,pin:pin||null});me={id,nick,data,updated:0,dirty:false,base:{nick,data:kopi(data)}};cacheMe(false);emit();return me},
 async login(id,pin){const f=Uhu.family();const r=await rpc('uhu_get_profile',{p_code:f,p_id:id,p_pin:pin||null});setSess({family:f,pid:id,pin:pin||null});me={id,nick:r.nick,data:normData(r.data),updated:+r.updated||0,dirty:false};me.base={nick:me.nick,data:kopi(me.data)};cacheMe(false);emit();return me},
 logout(){const f=Uhu.family();if(me&&me.dirty)push();setSess({family:f});ls.del(LSK.me);me=null;emit()},
 me(){return me},
 /* Hent nyeste versjon fra databasen. Det denne enheten har endret og ikke fått sendt, flettes inn og sendes. */
 async refresh(){const s=sess();if(!s.pid)return null;try{const r=await rpc('uhu_get_profile',{p_code:s.family,p_id:s.pid,p_pin:s.pin||null});Uhu.online=true;
   if(me&&me.id===s.pid){
    /* Et svar som er eldre enn det enheten allerede har, kom fram for sent og brukes ikke. */
    if((+r.updated||0)>=(+me.updated||0)||!me.base){taInn(me,r);cacheMe(false);emit()}
    if(me.dirty)await push();Uhu.sjekkTitler();return me}
   me={id:s.pid,nick:r.nick,data:normData(r.data),updated:+r.updated||0,dirty:false};me.base={nick:me.nick,data:kopi(me.data)};cacheMe(false);emit();Uhu.sjekkTitler();return me}
  catch(e){Uhu.online=false;if(e.code==='feil-pin'||e.code==='ukjent-profil'){Uhu.logout();return null}if(me)me.data=normData(me.data);return me}},
 save(changes){if(!me)return;if(changes){if('nick'in changes)me.nick=String(changes.nick).slice(0,16);if(changes.look)me.data.look=cleanLook(changes.look)}me.data=normData(me.data);cacheMe(true);schedulePush();emit()},
 /* Spillets lagrede data, som en kopi spillet kan jobbe i. Gir null hvis ugla ikke har spilt og std mangler.
    std:    standardverdier for felt som mangler.
    arbeid: kopien spillet jobber i nå. Det spillet har endret der og ikke lagret, blir med videre. */
 game(id,std,arbeid){if(!me)return null;const t=me.data.games[id];settPub[id]=kopi(me.data.pub[id]);
  if(t===undefined&&!std){sett[id]=undefined;return null}
  const full=Object.assign(kopi(std)||{},kopi(t)||{});
  const ut=arbeid&&sett[id]?flett(arbeid,full,sett[id]):full;
  sett[id]=kopi(full);return ut},
 /* Lagrer det spillet har endret siden det sist hentet eller lagret. Har en annen enhet lagret noe
    annet i mellomtiden (for eksempel en høyere rekord), blir det stående. */
 saveGame(id,data,pub){if(!me)return;
  me.data.games[id]=flett(kopi(data),me.data.games[id],sett[id]);sett[id]=kopi(data);
  if(pub){me.data.pub[id]=flett(kopi(pub),me.data.pub[id],settPub[id]);settPub[id]=kopi(pub)}
  cacheMe(true);schedulePush()},
 flush(){return push()},
 async sendGift(to,game,amount){const s=sess();await rpc('uhu_send_gift',{p_code:s.family,p_from:s.pid,p_pin:s.pin||null,p_to:to,p_game:game,p_amount:amount})},
 async claimGifts(game){const s=sess();if(!s.pid)return 0;try{return +(await rpc('uhu_claim_gifts',{p_code:s.family,p_id:s.pid,p_pin:s.pin||null,p_game:game}))||0}catch(e){return 0}},
 async deleteMe(){const s=sess();await rpc('uhu_delete_profile',{p_code:s.family,p_id:s.pid,p_pin:s.pin||null});setSess({family:s.family});ls.del(LSK.me);me=null;emit()},
 onChange(f){listeners.push(f)},
 errText(e){const c=e&&e.code;return c==='feil-pin'?'Feil PIN. Prøv igjen.':c==='for-mange'?'Familien har allerede 12 ugler.':c==='ukjent-familie'?'Fant ikke den familiekoden.':c==='pin-format'?'PIN må være fire tall.':c==='nett'?'Får ikke kontakt med Uhu. Sjekk nettet og prøv igjen.':'Noe gikk galt. Prøv igjen.'}
};
window.Uhu=Uhu;
})();
