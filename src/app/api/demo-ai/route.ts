import { providers, runTask } from '@/lib/demo-ai';

export const runtime = 'nodejs';
export const maxDuration = 60;
export const dynamic = 'force-dynamic';

const hits = new Map<string, number[]>();
function allow(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter(t => now - t < 60_000);
  if (recent.length >= 12) return false;
  recent.push(now);
  if (hits.size > 2000) hits.clear();
  hits.set(ip, recent);
  return true;
}
const send = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });

export async function GET() {
  return send({ ok: true, providers: providers() });
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  let sameOrigin = false;
  try { sameOrigin = !origin || new URL(origin).host === host; } catch { sameOrigin = false; }
  if (!sameOrigin) return send({ ok: false, reason: 'forbidden' }, 403);
  const p = providers();
  if (!p.bedrock && !p.openrouter && !p.gemini) return send({ ok: false, reason: 'no_key' }, 503);
  if (!allow((request.headers.get('x-forwarded-for') ?? 'local').split(',')[0].trim())) return send({ ok: false, reason: 'rate_limited' }, 429);
  const text = await request.text();
  if (text.length > 60_000) return send({ ok: false, reason: 'too_large' }, 413);
  let body: { task?: unknown; input?: unknown };
  try { body = JSON.parse(text); } catch { return send({ ok: false, reason: 'bad_request' }, 400); }
  const result = await runTask(String(body?.task ?? ''), (body?.input ?? {}) as Record<string, unknown>);
  return send(result, result.ok ? 200 : result.reason === 'unavailable' ? 502 : 400);
}
