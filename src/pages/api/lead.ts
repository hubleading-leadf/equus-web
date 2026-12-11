import type { APIRoute } from 'astro';


export const prerender = false;

// Receives the website forms (contact, valuation, tour requests).
// Delivery: if RESEND_API_KEY and LEADS_TO_EMAIL are set as Cloudflare secrets,
// each lead is emailed to the team. Until then, leads are only logged.
export const POST: APIRoute = async ({ request, locals }) => {
  const data = await request.formData();
  if (data.get('company_website')) return new Response('ok'); // spam honeypot

  const fields = Object.fromEntries(
    [...data.entries()].filter(([k]) => k !== 'company_website').map(([k, v]) => [k, String(v).slice(0, 4000)]),
  );
  if (!fields.email || !fields.name) return new Response('Missing fields', { status: 400 });

  // Cloudflare secrets (production) or process env (local).
  let e: Record<string, string | undefined> = {};
  try { e = (await import(/* @vite-ignore */ 'cloudflare:workers')).env as any; } catch { e = (globalThis as any).process?.env ?? {}; }
  const lines = Object.entries(fields).map(([k, v]) => `${k}: ${v}`).join('\n');
  console.log('[lead]', lines);

  if (e.RESEND_API_KEY && e.LEADS_TO_EMAIL) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${e.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: e.LEADS_FROM_EMAIL ?? 'Equus Website <web@equusroyalcollection.com>',
        to: e.LEADS_TO_EMAIL.split(','),
        reply_to: fields.email,
        subject: `New ${fields.form ?? 'website'} request – ${fields.name}`,
        text: lines,
      }),
    });
    if (!res.ok) return new Response('Email failed', { status: 502 });
  }
  return new Response('ok');
};
