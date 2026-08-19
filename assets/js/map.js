
(async()=>{
 const el=document.getElementById('map'); if(!el||typeof L==='undefined')return;
 const props=await fetch('/data/properties.json').then(r=>r.json());
 const map=L.map(el,{scrollWheelZoom:false}).setView([51.53,-.10],12);
 L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',{attribution:'&copy; OpenStreetMap contributors &copy; CARTO'}).addTo(map);
 map.once('click',()=>map.scrollWheelZoom.enable());
 const markers=new Map();let layer=L.layerGroup().addTo(map);
 function pin(p){const icon=L.divIcon({className:'',html:`<button class="map-price" aria-label="${p.displayName}, from £${p.priceFrom}" style="background:#173C2A;color:#fff;border:0;border-radius:999px;padding:7px 10px;font-weight:800">£${p.priceFrom}</button>`});const m=L.marker([p.lat,p.lng],{icon}).bindPopup(`<strong>${p.displayName}</strong><br>${p.area}, ${p.postcodeDistrict}<br>${p.guests} guests · ${p.bedrooms} bed<br><strong>From £${p.priceFrom}</strong><br><a href="/property.html?id=${p.id}">View Property</a>`);L.circle([p.lat,p.lng],{radius:400,color:'#2F7045',fillColor:'#2F7045',fillOpacity:.15,weight:1}).addTo(layer);m.addTo(layer);markers.set(p.id,m)}
 function draw(a){layer.clearLayers();markers.clear();a.forEach(pin);if(a.length)map.fitBounds(L.latLngBounds(a.map(p=>[p.lat,p.lng])),{padding:[40,40],maxZoom:13})}
 draw(props);addEventListener('properties:filtered',e=>draw(e.detail));
 const toggle=document.querySelector('.map-toggle');toggle?.addEventListener('click',()=>{document.querySelector('.map-wrap').classList.toggle('active');toggle.textContent=document.querySelector('.map-wrap').classList.contains('active')?'List':'Map';setTimeout(()=>map.invalidateSize(),80)});
})();
