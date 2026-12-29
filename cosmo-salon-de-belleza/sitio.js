{
const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
const WA='56974448947',ABRE=570,CIERRA=1140;
/* idioma */
let ing=false;const alCambiar=[];
const tx=(es,en)=>ing?en:es;
const ATR=[['aria-label','enLabel','data-en-label'],['content','enContent','data-en-content'],['alt','enAlt','data-en-alt']];
const idioma=(en,guardar)=>{
  ing=en;document.documentElement.lang=en?'en':'es';
  $$('[data-en]').forEach(e=>{e._es??=e.innerHTML;e.innerHTML=en?e.dataset.en:e._es});
  ATR.forEach(([a,k,sel])=>$$('['+sel+']').forEach(e=>{e['_'+a]??=e.getAttribute(a);e.setAttribute(a,en?e.dataset[k]:e['_'+a])}));
  $$('[data-idioma]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.idioma==='en')===en)));
  if(guardar)try{localStorage.setItem('idioma',en?'en':'es')}catch(_){}
  alCambiar.forEach(f=>f());
};
$$('[data-idioma]').forEach(b=>b.addEventListener('click',()=>idioma(b.dataset.idioma==='en',true)));
/* menú */
const cab=$('.cab'),hamb=$('.hamb');
const menu=v=>{cab.classList.toggle('abierta',v);hamb.setAttribute('aria-expanded',String(v))};
hamb.addEventListener('click',()=>menu(!cab.classList.contains('abierta')));
$('.velo').addEventListener('click',()=>menu(false));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&cab.classList.contains('abierta')){menu(false);hamb.focus()}});
const pc=matchMedia('(min-width:960px)');pc.addEventListener('change',()=>menu(false));
/* portada */
const img=$('.fondo img');
if(img){const l=()=>img.classList.add('lista');if(img.complete&&img.naturalWidth)l();else img.addEventListener('load',l)}
let pend=false;
const alBajar=()=>{pend=false;const y=scrollY;cab.classList.toggle('fija',y>70);
  if(img&&!quieto&&pc.matches&&y<innerHeight)img.style.transform='translateY('+(-y*.1)+'px)'};
addEventListener('scroll',()=>{if(!pend){pend=true;requestAnimationFrame(alBajar)}},{passive:true});alBajar();
/* aparición y contadores */
const contar=e=>{if(quieto)return;const fin=+e.dataset.cuenta,t0=performance.now();
  const p=t=>{const k=Math.max(0,Math.min(1,(t-t0)/1800));e.textContent=Math.round(fin*(1-(1-k)**3));if(k<1)requestAnimationFrame(p)};requestAnimationFrame(p)};
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);e.target.classList.add('ya');if(e.target.dataset.cuenta)contar(e.target)}}),{threshold:.12});
$$('.rev,[data-cuenta]').forEach(e=>io.observe(e));
/* horario en Santiago */
const enStgo=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/Santiago',weekday:'short',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));
  return{dia:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday),min:+p.hour*60+ +p.minute,fecha:p.year+'-'+p.month+'-'+p.day}};
const estado=()=>{const a=enStgo(),si=a.dia>=2&&a.min>=ABRE&&a.min<CIERRA;
  $$('.estado').forEach(e=>{e.hidden=false;e.classList.toggle('si',si);e.textContent=si?tx('Abierto ahora','Open now'):tx('Cerrado','Closed')});
  $$('.hor [data-dia]').forEach(e=>e.classList.toggle('hoy',+e.dataset.dia===a.dia))};
alCambiar.push(estado);setInterval(estado,60000);
/* asistente */
const CAT={manos:['Manos y uñas','Hands and nails'],cabello:['Cabello','Hair'],mirada:['Cejas y pestañas','Brows and lashes']};
const SER={manicure:['manos','Manicure','Manicure'],permanentes:['manos','Uñas permanentes','Gel nails'],color:['cabello','Coloración y mechas','Color and highlights'],masaje:['cabello','Masaje capilar','Scalp massage'],cejas:['mirada','Cejas','Brows'],lifting:['mirada','Lifting de pestañas','Lash lift']};
const PRE={manos:['esmalte','Esmalte puesto','Polish on now'],cabello:['largo','Largo del cabello','Hair length'],mirada:['primera','Primera vez con cejas o pestañas','First time for brows or lashes']};
const dlg=$('.asis'),frm=$('form',dlg),cu=$('.a-cuerpo',dlg),err=$('.err',dlg),fe=$('#fecha'),ho=$('#hora'),nom=$('#nombre'),com=$('#comentario'),env=$('.enviar',dlg),sig=$('.sig',dlg),atr=$('.atr',dlg);
const cats=new Set(),sers=new Set();let paso=1,ultErr=null;
const dos=n=>String(n).padStart(2,'0');
const hoyL=()=>{const d=new Date();return d.getFullYear()+'-'+dos(d.getMonth()+1)+'-'+dos(d.getDate())};
const fechaT=en=>{if(!fe.value)return'';const[y,m,d]=fe.value.split('-').map(Number);return new Intl.DateTimeFormat(en?'en-US':'es-CL',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date(y,m-1,d))};
const lista=en=>Object.keys(SER).filter(k=>sers.has(k)).map(k=>SER[k][en?2:1]);
const resp=en=>Object.keys(CAT).filter(c=>cats.has(c)).map(c=>{const r=$('input[name='+PRE[c][0]+']:checked',dlg);return r&&[PRE[c][en?2:1],en?r.dataset.vEn:r.value]}).filter(Boolean);
const filas=en=>[[en?'Services':'Servicios',lista(en).join(', ')],[en?'Date':'Fecha',fechaT(en)],[en?'Time':'Hora',ho.value],...resp(en)];
const pinta=()=>{
  $$('[data-cat]',dlg).forEach(b=>b.setAttribute('aria-pressed',String(cats.has(b.dataset.cat))));
  $$('[data-ser]',dlg).forEach(b=>b.setAttribute('aria-pressed',String(sers.has(b.dataset.ser))));
  $$('[data-grupo]',dlg).forEach(g=>g.hidden=!cats.has(g.dataset.grupo));
  $$('[data-paso]',dlg).forEach(p=>p.hidden=+p.dataset.paso!==paso);
  $('.pas',dlg).textContent=tx('Paso '+paso+' de 4','Step '+paso+' of 4');$('.barra i',dlg).style.width=paso*25+'%';
  $('.barra',dlg).setAttribute('aria-valuenow',paso);
  atr.hidden=paso===1;sig.hidden=paso===4;env.hidden=paso!==4;
  err.textContent=ultErr?tx(...ultErr):'';
  if(paso===4){
    $('.res',dlg).replaceChildren(...filas(ing).map(([a,b])=>{const d=document.createElement('div'),t=document.createElement('dt'),v=document.createElement('dd');t.textContent=a;v.textContent=b;d.append(t,v);return d}));
    const n=nom.value.trim(),c=com.value.trim();
    const m=['Hola, quiero agendar una cita en Cosmo Salón de Belleza 3.0.','','Nombre: '+n,...filas(false).map(f=>f.join(': '))];if(c)m.push('Comentario: '+c);
    env.href='https://wa.me/'+WA+'?text='+encodeURIComponent(m.join('\n'));
  }
};
const ir=n=>{paso=n;ultErr=null;pinta();cu.scrollTop=0;$('[data-paso="'+n+'"] h2',dlg).focus()};
const falla=(es,en,el)=>{ultErr=[es,en];pinta();if(el){el.setAttribute('aria-invalid','true');el.focus()}return false};
const horas=()=>{const a=enStgo(),h=fe.value===a.fecha;$$('option',ho).forEach(o=>{if(!o.value)return;const[x,y]=o.value.split(':').map(Number);o.disabled=h&&x*60+y<=a.min;if(o.disabled&&o.selected)ho.value=''})};
const vale=()=>{
  [fe,ho,nom].forEach(e=>e.removeAttribute('aria-invalid'));
  if(paso===1&&!cats.size)return falla('Elige al menos una categoría.','Choose at least one category.');
  if(paso===2&&!sers.size)return falla('Elige al menos un servicio.','Choose at least one service.');
  if(paso===3){
    if(!fe.value)return falla('Elige una fecha para tu cita.','Choose a date for your appointment.',fe);
    if(fe.value<hoyL())return falla('Esa fecha ya pasó. Elige desde hoy en adelante.','That date has passed. Choose today or later.',fe);
    const[y,m,d]=fe.value.split('-').map(Number);
    if(new Date(y,m-1,d).getDay()<2)return falla('Domingo y lunes no abrimos. Elige de martes a sábado.','We are closed on Sunday and Monday. Choose Tuesday to Saturday.',fe);
    horas();if($$('option',ho).every(o=>!o.value||o.disabled))return falla('Hoy ya no quedan horarios. Elige otro día.','No times left today. Choose another day.',fe);
    if(!ho.value)return falla('Elige una hora.','Choose a time.',ho);
  }
  if(paso===4&&nom.value.trim().length<2)return falla('Escribe tu nombre.','Enter your name.',nom);
  ultErr=null;return true};
const abrir=l=>{
  menu(false);
  if(l.length){sers.clear();cats.clear();l.forEach(k=>{sers.add(k);cats.add(SER[k][0])})}
  fe.min=hoyL();if(!dlg.open)dlg.showModal();document.documentElement.style.overflow='hidden';ir(l.length?2:1)};
$$('[data-cita]').forEach(b=>b.addEventListener('click',()=>abrir(b.dataset.cita?[b.dataset.cita]:[])));
dlg.addEventListener('close',()=>{document.documentElement.style.overflow=''});$('.x',dlg).addEventListener('click',()=>dlg.close());
$$('[data-cat]',dlg).forEach(b=>b.addEventListener('click',()=>{const c=b.dataset.cat;if(cats.delete(c))Object.keys(SER).forEach(k=>{if(SER[k][0]===c)sers.delete(k)});else cats.add(c);ultErr=null;pinta()}));
$$('[data-ser]',dlg).forEach(b=>b.addEventListener('click',()=>{const s=b.dataset.ser;if(!sers.delete(s))sers.add(s);ultErr=null;pinta()}));
fe.addEventListener('change',horas);
[fe,ho].forEach(e=>e.addEventListener('change',()=>{ultErr=null;e.removeAttribute('aria-invalid');pinta()}));
[nom,com].forEach(e=>e.addEventListener('input',()=>{ultErr=null;e.removeAttribute('aria-invalid');pinta()}));
sig.addEventListener('click',()=>{if(vale())ir(paso+1)});atr.addEventListener('click',()=>ir(paso-1));
frm.addEventListener('submit',e=>{e.preventDefault();if(paso<4){if(vale())ir(paso+1)}else env.click()});
env.addEventListener('click',e=>{if(!vale())e.preventDefault();else pinta()});
alCambiar.push(pinta);
/* selección en inicio */
const eli=$('.elige');
if(eli){const sel=new Set(),bt=$('#agendar-e'),ct=$('#cuenta-e');
  const p=()=>{const n=sel.size;ct.textContent=n?tx(n+(n>1?' servicios elegidos':' servicio elegido'),n+(n>1?' services selected':' service selected')):tx('Marca uno o varios servicios','Select one or more services')};
  $$('.op',eli).forEach(b=>b.addEventListener('click',()=>{const s=b.dataset.elige;if(!sel.delete(s))sel.add(s);b.setAttribute('aria-pressed',String(sel.has(s)));p()}));
  bt.addEventListener('click',()=>abrir([...sel]));alCambiar.push(p)}
/* galería */
const vis=$('.visor');
if(vis){const it=$$('.gal button'),fo=$('.foto span',vis),nu=$('.v-n',vis);let k=0,x0=null;
  const p=()=>{fo.textContent=it[k].textContent.trim();nu.textContent=(k+1)+' / '+it.length},mv=d=>{k=(k+d+it.length)%it.length;p()};
  it.forEach((b,i)=>b.addEventListener('click',()=>{k=i;p();vis.showModal()}));
  $('.cierra',vis).addEventListener('click',()=>vis.close());$('.ant',vis).addEventListener('click',()=>mv(-1));$('.des',vis).addEventListener('click',()=>mv(1));
  vis.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')mv(-1);if(e.key==='ArrowRight')mv(1)});
  $('.foto',vis).addEventListener('pointerdown',e=>x0=e.clientX);addEventListener('pointerup',e=>{if(x0!==null&&Math.abs(e.clientX-x0)>45)mv(e.clientX<x0?1:-1);x0=null});
  alCambiar.push(()=>{if(vis.open)p()})}
/* idioma inicial */
let g=null;try{g=localStorage.getItem('idioma')}catch(_){}
idioma(g?g==='en':!/^es/i.test(navigator.language||'es'),false);
}
