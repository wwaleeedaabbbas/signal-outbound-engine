"use client";
import { useEffect, useState, type ReactNode } from 'react';
import '../app/stage.css';
import { TOURS, type StageKind, type Tour } from '@/lib/tours';

type Shell = { script(title: string, steps: Tour['steps'], finish: string): Promise<void> };
const shell = () => (window as unknown as { PXT?: Shell }).PXT;

const APP: Record<StageKind, { name: string; desk: string; url: string; accent: string }> = {
  collections: { name: 'Kestrel Services', desk: 'Accounts receivable', url: 'finance.kestrelservices.example/receivables', accent: '#1f6f4a' },
  sales: { name: 'Brightwell Sales', desk: 'Call review', url: 'sales.brightwell.example/calls', accent: '#5a45b8' },
  leads: { name: 'Meridian Growth', desk: 'New inquiries', url: 'leads.meridiangrowth.example/inbox', accent: '#1d5fb8' },
  documents: { name: 'Larch Accounting', desk: 'Document intake', url: 'docs.larchaccounting.example/invoices', accent: '#a3480c' },
  support: { name: 'Fern & Field', desk: 'Customer support', url: 'support.fernandfield.example/chat', accent: '#0b6b73' },
  outbound: { name: 'Halden Outreach', desk: 'Prospect research', url: 'outreach.halden.example/prospects', accent: '#8a2d62' },
};

/** The page around a public sample: header, title, walk-throughs and the app window. Same look as the other Pixel demos. */
export default function DemoStage({ kind, title, intro, children }: { kind: StageKind; title: string; intro: string; children: ReactNode }) {
  const app = APP[kind];
  const [round, setRound] = useState(0);
  const [tour, setTour] = useState<Tour | null>(null);

  useEffect(() => {
    // The player moves its caption into its own bar, so the caption lives outside React's tree.
    if (!document.getElementById('caption')) {
      const caption = document.createElement('div');
      caption.id = 'caption'; caption.className = 'pxd-caption'; caption.hidden = true;
      caption.setAttribute('role', 'status'); caption.setAttribute('aria-live', 'polite');
      document.body.append(caption);
    }
    void import('../lib/stage-shell.js');
  }, []);
  // A walk-through starts on a fresh sample: the round changes first, then the player runs on what is on the page.
  useEffect(() => { if (tour) void shell()?.script(tour.title, tour.steps, tour.finish); }, [tour, round]);

  const stop = () => window.dispatchEvent(new Event('pxt:stop'));
  return <>
    <style>{`:root{--pxa:${app.accent}}`}</style>
    <header className="pxd pxd-brand">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <a href="https://pixelaisolutions.com"><img src="/pixel-p.svg" width="25" height="40" alt="" />Pixel AI Solutions</a>
      <button type="button" className="pxt-link" data-about="">About</button>
      <a className="pxd-back" href="https://pixelaisolutions.com/services#service-demos">All services</a>
    </header>
    <main className="pxd">
      <div className="pxt-intro">
        <div className="pxd-hero"><h1>{title}</h1><p>{intro}</p></div>
        <div className="pxt-tail">
          <button type="button" className="pxt-reset" onClick={() => { stop(); const c = document.getElementById('caption'); if (c) c.hidden = true; setTour(null); setRound(n => n + 1); }}>Reset</button>
          <button type="button" className="pxt-play" popoverTarget="tours" aria-expanded="false"><svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M7 4.5l12 7.5-12 7.5z" /></svg>Watch it work</button>
        </div>
      </div>
      <div id="tours" popover="auto" aria-label="Walk-throughs"><div className="pxd-list" id="scenarios">
        {TOURS[kind].map(t => <button type="button" className="pxd-record" key={t.title} onClick={() => { stop(); setRound(n => n + 1); setTour({ ...t }); }}><strong>{t.title}</strong><span>{t.blurb}</span></button>)}
      </div></div>
      <section className="pxt-app" data-url={app.url} data-static="" aria-label={app.desk} style={{ '--accent': app.accent } as React.CSSProperties}>
        <div className="pxt-bar"><span className="pxt-logo" aria-hidden="true">{app.name[0]}</span><p><strong>{app.name}</strong><span>{app.desk}</span></p><em>Sample workspace</em></div>
        <div key={round}>{children}</div>
      </section>
      <p className="pxt-foot"><span>Sample company and data. What you type may be sent to an AI model, so leave out anything confidential.</span><button type="button" data-about="">How this demo works</button></p>
      <footer className="pxt-build"><p>Build this around your tools and team.</p><a href="https://pixelaisolutions.com/contact#booking">Discuss your workflow</a><a href="mailto:support@pixelaisolutions.com">support@pixelaisolutions.com</a></footer>
      <dialog className="pxt-about" id="about" aria-labelledby="about-title">
        <h2 id="about-title">How this demo works</h2>
        <p>Explore fictional records. Fixed rules make every decision; AI (Claude on AWS Bedrock, with OpenRouter and Google Gemini as fallbacks) reads and drafts for you to check. Actions reset when you reload. No messages, payments or external updates are made.</p>
        <button type="button" data-close="">Got it</button>
      </dialog>
    </main>
  </>;
}
