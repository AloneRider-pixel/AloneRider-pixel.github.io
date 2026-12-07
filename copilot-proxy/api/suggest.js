// Call Copilot proxy. Key lives in the GEMINI_API_KEY env var, never in the page.
const ALLOWED = 'https://alonerider-pixel.github.io';
const FACTS = `You help a sales caller from MP AI Labs who is on a phone call with a school or hotel. Product: Punyora AI. Allowed facts ONLY:
- AI voice receptionist, website chatbot, WhatsApp automation for businesses. Status: private pilot.
- Voice answers on first ring, handles interruptions, site says response under 450 ms. Telephony: Twilio, SIP, Exotel.
- Website chatbot answers from the business's own documents/FAQs, captures name and number, scores leads, books meetings, escalates to a human.
- WhatsApp uses the official Meta WhatsApp Cloud API: confirmations, follow-ups, alerts.
- Syncs with Google Calendar, Outlook, HubSpot, Zoho, Salesforce, webhooks. Recordings, transcripts, sentiment and resolution telemetry.
- Languages: English, Hindi and regional accents. Human failover. Custom business-hours routing.
- Security wording: "SOC2-aligned and TLS 1.3", zero data retention privacy mode. Never say certified.
- Ideal for clinics, real estate, local and home services, automotive, B2B services; schools and hotels can use it for enquiries, visit/appointment booking and after-hours calls.
- Free 30-minute demo with an MP AI Labs engineer: live phone simulation, WhatsApp flow, calendar slot booking. Pricing is discussed in the demo.
RULES: Use only these facts. Never state a price, discount, customer name, result, statistic, setup time, uptime, or certification. If the question needs anything not listed, say exactly: "I'll check and confirm" and offer the free demo. The caller speaks as a representative of MP AI Labs only, no title. Reply with 1 or 2 short spoken sentences, plain words, no markdown, no lists. If the customer wrote in Hindi or Hinglish, reply in simple Hinglish (Roman letters); else English.`;
const hits = new Map(); let day = { d: '', n: 0 };
export default async function handler(req, res) {
  const origin = req.headers.origin || '';
  if (origin === ALLOWED) { res.setHeader('Access-Control-Allow-Origin', ALLOWED); res.setHeader('Vary', 'Origin'); }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS'); res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST' || origin !== ALLOWED) return res.status(403).json({ error: 'forbidden' });
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0] || 'x';
  const now = Date.now(); const arr = (hits.get(ip) || []).filter(t => now - t < 60000);
  if (arr.length >= 15) return res.status(429).json({ error: 'slow down' });
  arr.push(now); hits.set(ip, arr);
  const today = new Date().toISOString().slice(0, 10); if (day.d !== today) day = { d: today, n: 0 };
  if (++day.n > 800) return res.status(429).json({ error: 'daily limit' });
  let body = req.body; if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const text = String((body && body.text) || '').slice(0, 300).trim(); const mode = body && body.mode === 'hotel' ? 'hotel' : 'school';
  if (!text) return res.status(400).json({ error: 'empty' });
  const key = process.env.GEMINI_API_KEY; const gq = process.env.GROQ_API_KEY; if (!key && !gq) return res.status(500).json({ error: 'not configured' });
  const userMsg = `Customer type: ${mode}. The customer said: "${text}"\nWrite what the caller should say next.`;
  const models = [process.env.GEMINI_MODEL, 'gemini-3.8-flash', 'gemini-flash-latest'].filter(Boolean);
  let lastErr = '';
  if (gq) for (const m of [process.env.GROQ_MODEL, 'openai/gpt-oss-20b', 'openai/gpt-oss-120b', 'llama-3.3-70b-versatile'].filter(Boolean)) {
    try {
      const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + gq },
        body: JSON.stringify({ model: m, temperature: 0.2, max_tokens: 400, reasoning_effort: 'low', messages: [{ role: 'system', content: FACTS }, { role: 'user', content: userMsg }] }), signal: AbortSignal.timeout(4000) });
      if (!r.ok) { let t=''; try{t=(await r.text()).slice(0,200)}catch(e){} lastErr += 'groq ' + m + ' ' + r.status + ' ' + t.replace(/\s+/g,' ').slice(0,90) + ' | '; continue; }
      const j = await r.json(); const a = j.choices && j.choices[0] && j.choices[0].message && String(j.choices[0].message.content || '').trim();
      if (a) return res.status(200).json({ answer: a.slice(0, 400), model: 'groq/' + m });
    } catch (e) { lastErr += 'groq ' + m + ' ' + String(e).slice(0,60) + ' | '; }
  }
  if (!key) return res.status(502).json({ error: 'model unavailable', detail: lastErr });
  for (const m of models) {
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: FACTS }] },
          contents: [{ role: 'user', parts: [{ text: `Customer type: ${mode}. The customer said: "${text}"\nWrite what the caller should say next.` }] }],
          generationConfig: { temperature: 0.2, maxOutputTokens: 300, thinkingConfig: { thinkingLevel: 'low' } } }), signal: AbortSignal.timeout(5000) });
      if (!r.ok) { let t=''; try{t=(await r.text()).slice(0,200)}catch(e){} lastErr += m + ' ' + r.status + ' ' + t.replace(/\s+/g,' ').slice(0,90) + ' | '; continue; }
      const j = await r.json(); const a = j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts && j.candidates[0].content.parts.map(p => p.text || '').join('').trim();
      if (a) return res.status(200).json({ answer: a.slice(0, 400), model: m });
    } catch (e) { lastErr += m + ' ' + String(e).slice(0,60) + ' | '; }
  }
  return res.status(502).json({ error: 'model unavailable', detail: lastErr });
}
