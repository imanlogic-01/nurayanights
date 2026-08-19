
(async()=>{
 const root=document.querySelector('[data-properties-root]'); if(!root)return;
 let props=await fetch('/data/properties.json').then(r=>r.json());
 const params=new URLSearchParams(location.search);
 const grid=document.querySelector('.property-grid'), count=document.querySelector('[data-result-count]');
 const render=arr=>{count.textContent=`${arr.length} ${arr.length===1?'property':'properties'}`;grid.innerHTML=arr.map(p=>`<article class="card property-card" data-id="${p.id}"><img class="property-image" src="${p.images[0]}" alt="${p.displayName}"><div class="card-pad"><div class="eyebrow">${p.area}, ${p.postcodeDistrict}</div><h3>${p.displayName}</h3><div class="meta"><span>${p.guests} guests</span><span>•</span><span>${p.bedrooms} bed</span><span>•</span><span>${p.bathrooms} bath</span></div><p class="price">From £${p.priceFrom} <small>per night</small></p><div class="property-actions"><a class="btn btn-secondary" href="/property.html?id=${p.id}">View Property</a><a class="btn btn-primary" data-property-id="${p.id}" href="${p.bookingUrl}">Check Availability</a></div></div></article>`).join('');document.dispatchEvent(new Event('properties:rendered'))}
 function apply(){let a=[...props];const area=document.querySelector('[name=area]')?.value||params.get('area')||'';const guests=+document.querySelector('[name=guests]')?.value||+params.get('guests')||0;const beds=document.querySelector('[name=bedrooms]')?.value||'';if(area)a=a.filter(p=>p.area===area);if(guests)a=a.filter(p=>p.guests>=guests);if(beds)a=a.filter(p=>p.bedrooms>=(beds==='4+'?4:+beds));render(a);window.filteredProperties=a;window.dispatchEvent(new CustomEvent('properties:filtered',{detail:a}))}
 document.querySelectorAll('.filters select,.filters input').forEach(el=>el.addEventListener('change',apply));
 const areaSel=document.querySelector('[name=area]');if(areaSel){[...new Set(props.map(p=>p.area))].forEach(a=>areaSel.insertAdjacentHTML('beforeend',`<option>${a}</option>`));if(params.get('area'))areaSel.value=params.get('area')}
 if(params.get('guests')&&document.querySelector('[name=guests]'))document.querySelector('[name=guests]').value=params.get('guests');
 apply();
})();
