
const LEAD_WEBHOOK_URL = '{{LEAD_WEBHOOK_URL}}';
const qs=(s,c=document)=>c.querySelector(s), qsa=(s,c=document)=>[...c.querySelectorAll(s)];
const getUTM=()=>{const u=new URLSearchParams(location.search);['utm_source','utm_medium','utm_campaign','utm_content','utm_term'].forEach(k=>{if(u.get(k))sessionStorage.setItem(k,u.get(k))});return Object.fromEntries(['utm_source','utm_medium','utm_campaign','utm_content','utm_term'].map(k=>[k,sessionStorage.getItem(k)||'']))};
getUTM();
addEventListener('scroll',()=>qs('.header')?.classList.toggle('scrolled',scrollY>24));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in')}),{threshold:.12});qsa('.fade').forEach(x=>io.observe(x));
qsa('a[href*="bookeddirectly.host"]').forEach(a=>a.addEventListener('click',()=>{try{const u=new URL(a.href);const utm=getUTM();Object.entries(utm).forEach(([k,v])=>{if(v)u.searchParams.set(k,v)});a.href=u.toString();window.dataLayer=window.dataLayer||[];dataLayer.push({event:'booking_handoff',property_id:a.dataset.propertyId||''})}catch(e){}}));
qsa('a[href^="https://wa.me"]').forEach(a=>a.addEventListener('click',()=>{window.dataLayer=window.dataLayer||[];dataLayer.push({event:'whatsapp_click'})}));
qsa('a[href^="tel:"]').forEach(a=>a.addEventListener('click',()=>{window.dataLayer=window.dataLayer||[];dataLayer.push({event:'phone_click'})}));
qsa('form[data-lead-form]').forEach(form=>{
  const started=Date.now(); form.addEventListener('submit',async e=>{
    e.preventDefault(); const data=Object.fromEntries(new FormData(form).entries());
    if(data.website) return;
    if(Date.now()-started<2500){form.querySelector('.form-msg').textContent='Please review the form and try again.';return}
    data.source_page=location.pathname; Object.assign(data,getUTM());
    if(LEAD_WEBHOOK_URL.startsWith('{{')){form.querySelector('.form-msg').textContent='Form endpoint needs connecting. Your details have not been sent.';return}
    try{const r=await fetch(LEAD_WEBHOOK_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});if(!r.ok)throw Error();location.href=data.audience==='landlord'?'/thank-you-landlord.html':'/thank-you-guest.html'}catch(err){form.querySelector('.form-msg').textContent='We could not send this form. Please use WhatsApp or call us.'}
  })
});
qsa('[data-property-search]').forEach(form=>form.addEventListener('submit',e=>{e.preventDefault();const p=new URLSearchParams(new FormData(form));location.href='/properties.html?'+p.toString();}));
document.addEventListener('focusin',()=>{if(matchMedia('(max-width:767px)').matches && ['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName))qs('.mobile-bar')?.style.setProperty('display','none')});
document.addEventListener('focusout',()=>{if(matchMedia('(max-width:767px)').matches)qs('.mobile-bar')?.style.removeProperty('display')});
