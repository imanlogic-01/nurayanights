document.addEventListener('DOMContentLoaded',()=>{
  const btn=document.querySelector('.menu-btn'), menu=document.querySelector('.mobile-menu');
  if(btn&&menu) btn.addEventListener('click',()=>{const open=menu.classList.toggle('open');btn.setAttribute('aria-expanded',String(open));});
  document.querySelectorAll('.faq-q').forEach(q=>q.addEventListener('click',()=>q.closest('.faq-item').classList.toggle('open')));
  if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('on')}),{threshold:.12});document.querySelectorAll('.reveal').forEach(el=>io.observe(el));}else{document.querySelectorAll('.reveal').forEach(el=>el.classList.add('on'));}
});

const toggleMapBtn=document.querySelector('[data-map-toggle]');
const mapLayout=document.querySelector('.map-layout');
if(toggleMapBtn&&mapLayout){toggleMapBtn.addEventListener('click',()=>{const showing=mapLayout.classList.toggle('show-map');toggleMapBtn.textContent=showing?'Show stays':'Show map';setTimeout(()=>window.nurayaMap&&window.nurayaMap.invalidateSize(),120);});}


/* redesign: transparent-to-solid header, booking bar, property guest selector */
(function(){
  const hd=document.querySelector('.site-header');
  if(hd&&document.body.classList.contains('home')){
    const on=()=>hd.classList.toggle('scrolled',window.scrollY>60);on();
    window.addEventListener('scroll',on,{passive:true});
  }
  document.querySelectorAll('form[data-book]').forEach(f=>{
    const stay=f.querySelector('[name=stay]'),g=f.querySelector('[name=guests]');
    const clamp=()=>{const max=+(stay.selectedOptions[0].dataset.max||8);[...g.options].forEach(o=>{o.disabled=+o.value>max});if(+g.value>max)g.value=String(max)};
    stay.addEventListener('change',clamp);clamp();
    f.addEventListener('submit',e=>{
      e.preventDefault();
      const base=stay.value,url=base.includes('/property/')?base+'?guests='+g.value:base;
      window.open(url,'_blank','noopener');
    });
  });
  document.querySelectorAll('.js-guests').forEach(s=>{
    const a=document.querySelector('.js-book');
    s.addEventListener('change',()=>{a.href=a.dataset.base+'?guests='+s.value});
  });
})();

/* lightbox for the property photo gallery */
(function(){
  const tiles=[...document.querySelectorAll('.gtile')]; if(!tiles.length||!window.HTMLDialogElement) return;
  const d=document.createElement('dialog'); d.className='lb'; d.setAttribute('aria-label','Photo viewer');
  d.innerHTML='<div class="lb-in"><img alt="" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"></div><button type="button" class="lb-x" aria-label="Close">×</button><button type="button" class="lb-p" aria-label="Previous photo">‹</button><button type="button" class="lb-n" aria-label="Next photo">›</button><div class="lb-c" aria-live="polite"></div>';
  document.body.appendChild(d); const img=d.querySelector('img'), c=d.querySelector('.lb-c'); let i=0;
  const show=n=>{i=(n+tiles.length)%tiles.length; const t=tiles[i].querySelector('img'); img.src=t.src; img.alt=t.alt; c.textContent=(i+1)+' / '+tiles.length+(tiles[i].dataset.desc?'. '+tiles[i].dataset.desc:'');};
  tiles.forEach((t,n)=>t.addEventListener('click',()=>{show(n); d.showModal();}));
  d.querySelector('.lb-x').onclick=()=>d.close(); d.querySelector('.lb-p').onclick=()=>show(i-1); d.querySelector('.lb-n').onclick=()=>show(i+1);
  d.addEventListener('click',e=>{if(e.target===d||e.target.classList.contains('lb-in'))d.close();});
  d.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(i-1); if(e.key==='ArrowRight')show(i+1);});
})();

(function(){
  const slow=matchMedia('(prefers-reduced-motion: reduce)').matches||(navigator.connection&&navigator.connection.saveData);
  document.querySelectorAll('.media-hero').forEach(h=>{
    const v=h.querySelector('video'),b=h.querySelector('.vid-toggle'); if(!v||!b)return;
    const set=p=>{b.setAttribute('aria-pressed',p?'true':'false');b.textContent=p?'Play background video':'Pause background video';};
    if(slow){set(true);} else {v.play().catch(()=>set(true));}
    b.addEventListener('click',()=>{if(v.paused){v.play();set(false);}else{v.pause();set(true);}});
  });
})();
