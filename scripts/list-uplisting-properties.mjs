// Usage:  UPLISTING_API_KEY=xxxx node scripts/list-uplisting-properties.mjs
// Prints each property's Uplisting id and name so you can fill UPLISTING_PROPERTY_IDS.
const key = process.env.UPLISTING_API_KEY;
if (!key) { console.error('Set UPLISTING_API_KEY first.'); process.exit(1); }
const auth = { Authorization: 'Basic ' + Buffer.from(key).toString('base64'), 'Content-Type': 'application/json' };

const me = await fetch('https://connect.uplisting.io/users/me', { headers: auth });
console.log('Key check:', me.status, await me.text());

const r = await fetch('https://connect.uplisting.io/properties', { headers: auth });
const j = await r.json();
console.log(JSON.stringify(j, null, 2).slice(0, 4000));
console.log('\nLook for each property id and name above, then set UPLISTING_PROPERTY_IDS.');
