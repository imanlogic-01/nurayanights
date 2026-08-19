
(async()=>{
 const roots=document.querySelectorAll('[data-calculator]');if(!roots.length)return;
 const rates=await fetch('/data/rates.json').then(r=>r.json());
 roots.forEach(root=>{const out=root.querySelector('[data-calc-output]');const run=()=>{const area=root.querySelector('[name=calc_area]')?.value, beds=root.querySelector('[name=calc_beds]')?.value, tier=root.querySelector('[name=service_tier]')?.value;const r=rates.areas?.[area]?.[beds];const t=rates.tiers?.[tier];if(!r||!t||!r.adr||!r.occupancy){out.innerHTML='<strong>Rates need connecting.</strong><br><span class="muted">We will show an estimate here once verified ADR, occupancy and service-tier data are supplied.</span>';return}const gross=r.adr*r.occupancy*30.4;const own=t.ownerShare?gross*t.ownerShare:gross*(1-t.managementFee);out.innerHTML=`<div class="price">£${Math.round(own*.85).toLocaleString()}–£${Math.round(own*1.15).toLocaleString()} / month</div><small>Estimate based on comparable properties. Confirmed on the call.</small>`};root.querySelectorAll('select,input').forEach(x=>x.addEventListener('input',run));run()})
})();
