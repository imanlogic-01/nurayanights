// Vercel serverless function: GET /api/availability?property=<slug>
// Reads the Uplisting calendar with the account API key (kept server-side) and returns only
// what the website needs. Cached at the edge so Uplisting's rate limits are never an issue.
//
// Environment variables (Vercel > Project > Settings > Environment Variables):
//   UPLISTING_API_KEY       the key from Uplisting > Connect > API
//   UPLISTING_PROPERTY_IDS  JSON mapping site slug -> Uplisting numeric property id, e.g.
//     {"finsbury-park-studio":"123","finsbury-park-station-studio":"124","kings-cross-balcony-apartment":"125","whitechapel-3-bedroom-house":"126"}
//   (run scripts/list-uplisting-properties.mjs to see the ids)

const SLUGS = ['finsbury-park-studio', 'finsbury-park-station-studio', 'kings-cross-balcony-apartment', 'whitechapel-3-bedroom-house'];

module.exports = async (req, res) => {
  const slug = String(req.query.property || '');
  if (!SLUGS.includes(slug)) return res.status(400).json({ error: 'unknown_property' });

  const key = process.env.UPLISTING_API_KEY;
  let ids = {};
  try { ids = JSON.parse(process.env.UPLISTING_PROPERTY_IDS || '{}'); } catch (e) { /* handled below */ }
  const id = ids[slug];
  if (!key || !id) return res.status(503).json({ error: 'not_configured' });

  const iso = d => d.toISOString().slice(0, 10);
  const from = new Date(); const to = new Date(); to.setMonth(to.getMonth() + 12); to.setDate(to.getDate() - 1);
  const url = `https://connect.uplisting.io/calendar/${encodeURIComponent(id)}?from=${iso(from)}&to=${iso(to)}`;

  try {
    const r = await fetch(url, {
      headers: { Authorization: 'Basic ' + Buffer.from(key).toString('base64'), 'Content-Type': 'application/json' },
    });
    if (!r.ok) return res.status(502).json({ error: 'upstream_' + r.status });
    const j = await r.json();
    const days = ((j.calendar && j.calendar.days) || []).map(x => ({
      d: x.date,
      a: !!x.available && (x.available_count === undefined || x.available_count > 0),
      r: x.day_rate || null,
      m: x.minimum_length_of_stay || 1,
      ca: !!x.closed_for_arrival,
      cd: !!x.closed_for_departure,
    }));
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=900');
    return res.status(200).json({ days });
  } catch (e) {
    return res.status(502).json({ error: 'fetch_failed' });
  }
};
