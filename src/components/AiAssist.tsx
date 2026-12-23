"use client";
import { useEffect, useState } from 'react';
import type { Section } from '@/lib/demo-ai';

export type AiReply = { ok: boolean; reason?: string; provider?: string; model?: string; sections?: Section[]; values?: Record<string, string> };

export const modelName = (r: { provider?: string; model?: string }) =>
  r.model === 'mock' ? 'Test mode'
    : r.provider === 'Claude' ? `${/sonnet-4-6/.test(r.model ?? '') ? 'Claude Sonnet 4.6' : /opus-5-6/.test(r.model ?? '') ? 'Claude Opus 5.6' : 'Claude'} · AWS Bedrock`
      : r.provider === 'OpenRouter' ? `OpenRouter · ${r.model}` : 'Google Gemini';

export async function askAi(task: string, input: Record<string, unknown>): Promise<AiReply> {
  try {
    const res = await fetch('api/demo-ai', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ task, input }) });
    return await res.json() as AiReply;
  } catch { return { ok: false, reason: 'unavailable' }; }
}

const WHY: Record<string, string> = {
  no_key: 'AI is not switched on for this copy. The built-in rules still work.',
  rate_limited: 'Too many requests. Try again in a minute.',
  incomplete: 'Add the missing text first.',
};

export default function AiAssist({ task, input, button, ask, disabled = false, onResult }: {
  task: string; input: Record<string, unknown>; button: string;
  ask?: { label: string; placeholder: string }; disabled?: boolean;
  onResult?: (values: Record<string, string>) => void;
}) {
  const [live, setLive] = useState<boolean | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [secs, setSecs] = useState(0);
  const [done, setDone] = useState<{ key: string; reply: AiReply; secs: number } | null>(null);
  const full = ask ? { ...input, note } : input;
  const key = JSON.stringify(full);

  useEffect(() => {
    let on = true;
    fetch('api/demo-ai').then(r => r.json()).then(j => { if (on) setLive(Object.values(j.providers ?? {}).some(Boolean)); }).catch(() => { if (on) setLive(false); });
    return () => { on = false; };
  }, []);
  useEffect(() => {
    if (!busy) return;
    const start = performance.now();
    const t = setInterval(() => setSecs((performance.now() - start) / 1000), 100);
    return () => clearInterval(t);
  }, [busy]);

  async function run() {
    const start = performance.now();
    setBusy(true); setSecs(0); setDone(null);
    const reply = await askAi(task, full);
    setBusy(false);
    setDone({ key, reply, secs: (performance.now() - start) / 1000 });
    if (reply.ok && reply.values) onResult?.(reply.values);
  }

  const shown = done && done.key === key ? done : null;
  return <div className="pxd-ai">
    <div className="pxd-ai-head"><span>AI assistant</span><em className={live ? 'on' : ''}>{live === null ? 'Checking…' : live ? 'Online' : 'Not switched on'}</em></div>
    {ask && <label className="pxd-field"><span>{ask.label}</span><textarea rows={2} maxLength={600} value={note} placeholder={ask.placeholder} onChange={ev => setNote(ev.target.value)} /></label>}
    <button type="button" className="pxd-ai-run" disabled={busy || disabled || live === false} onClick={run}>{busy ? `Working… ${secs.toFixed(1)}s` : button}</button>
    {busy && <div className="pxd-skeleton" aria-hidden="true"><i /><i /><i /></div>}
    {shown && !shown.reply.ok && <p className="pxd-notice pxd-error" role="alert">{WHY[shown.reply.reason ?? ''] ?? 'The AI did not give a usable answer. The built-in rules still work.'}</p>}
    {shown?.reply.ok && <div className="pxd-ai-result" role="status">
      {shown.reply.sections?.map(s => <div key={s.h}>
        <h3>{s.h}</h3>
        {s.text && <p>{s.text}</p>}
        {s.items && <ul>{s.items.map((x, i) => <li key={i}>{x}</li>)}</ul>}
        {s.draft && <pre className="pxd-draft">{s.draft}</pre>}
      </div>)}
      <small>{modelName(shown.reply)} · {shown.secs.toFixed(1)}s · check before using</small>
    </div>}
    <p className="pxd-muted">The text shown here is sent to the AI provider. Please use sample information only.</p>
  </div>;
}
