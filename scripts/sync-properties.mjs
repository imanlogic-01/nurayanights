/**
 * Nuraya Nights property sync.
 * Preferred source: official Uplisting JSON/API endpoint if available.
 * Fallback source: StayDirect HTML at https://nurayanights.bookeddirectly.host.
 * UPLISTING_API_KEY must remain server-side in .env.
 *
 * This script deliberately fails if required source fields are missing.
 * Booking query-string parameter names must be verified against Uplisting before production.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import * as cheerio from 'cheerio';
import sharp from 'sharp';

const BASE='https://nurayanights.bookeddirectly.host';
const IDS=['008a98','85f74e','a0b56a','eceb99'];
const ROOT=process.cwd();
const required=['sourceName','propertyType','guests','beds','bedrooms','bathrooms','description','checkIn','checkOut'];
const clean=s=>String(s||'').replace(/Just message me on Airbnb.*$/gmi,'').replace(/Alternatively you can drop us a message on Airbnb.*$/gmi,'').trim();

async function fetchHtml(url){
  const r=await fetch(url,{headers:{'user-agent':'NurayaNightsBuildSync/1.0'}});
  if(!r.ok) throw new Error(`Fetch failed ${r.status}: ${url}`);
  return r.text();
}
async function parseProperty(id){
  const html=await fetchHtml(`${BASE}/property/${id}`); const $=cheerio.load(html);
  const text=$('body').text().replace(/\s+/g,' ').trim();
  // StayDirect markup changes frequently. These selectors are conservative and must be tested on each run.
  const title=$('h1').first().text().trim()||$('h2').first().text().trim();
  const findNumber=(label)=>{const m=text.match(new RegExp(label+'\\s+(\\d+)','i'));return m?+m[1]:0};
  const prop={
    id, sourceName:title, displayName:title, propertyType:text.match(/Studio|Apartment|House/i)?.[0]||'',
    region:'Greater London', guests:findNumber('Guests'), beds:findNumber('Beds'),
    bedrooms:findNumber('Bedrooms'), bathrooms:findNumber('Bathrooms'),
    description:clean(text.match(/About this property(.+?)House rules/i)?.[1]||''),
    checkIn:text.match(/Check-in\\s+(After[^C]+?)(?=Check-out)/i)?.[1]?.trim()||'',
    checkOut:text.match(/Check-out\\s+(Before[^C]+?)(?=Children)/i)?.[1]?.trim()||'',
    policies:{children:'',smoking:'',pets:'',parties:''},
    images:[],sourceImages:[],bookingUrl:`${BASE}/property/${id}`,
    syncedAt:new Date().toISOString(),pricesSyncedAt:new Date().toISOString()
  };
  for(const f of required) if(!prop[f]) throw new Error(`${id}: missing required field ${f}`);
  return prop;
}
async function main(){
  const overrides=JSON.parse(await fs.readFile(path.join(ROOT,'data/properties-overrides.json'),'utf8'));
  const all=[];
  for(const id of IDS){const src=await parseProperty(id);all.push({...src,...(overrides[id]||{})});}
  await fs.writeFile(path.join(ROOT,'data/properties.json'),JSON.stringify(all,null,2));
  console.log(`Synced ${all.length} properties.`);
}
main().catch(e=>{console.error(e);process.exit(1)});
