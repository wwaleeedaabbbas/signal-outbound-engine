// Walk-throughs for the public samples. Each step is a real click or real typing on the page.
export type StageKind = 'collections' | 'sales' | 'leads' | 'documents' | 'support' | 'outbound';
type Input = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
export type Step = { say: string; into?: () => Input | null | undefined; text?: string; click?: RegExp; until?: () => boolean; show?: () => Element | null };
export type Tour = { title: string; blurb: string; steps: Step[]; finish: string };

const field = (label: string) => () => [...document.querySelectorAll('[data-url] .pxd-field')].find(f => f.firstElementChild?.textContent?.startsWith(label))?.querySelector<Input>('input,textarea,select');
const panel = (n: number) => () => document.querySelectorAll('[data-url] .pxd-panel')[n] ?? null;
const found = (css: string) => () => document.querySelector(`[data-url] ${css}`);
const idle = () => !document.querySelector('[data-url] .pxd-skeleton');
const inDays = (n: number) => { const d = new Date(Date.now() + n * 864e5); return d.toLocaleDateString('en-CA'); };

export const TOURS: Record<StageKind, Tour[]> = {
  collections: [
    { title: 'Follow up an overdue invoice', blurb: 'Tone, draft, then a promised date.', finish: 'Now try another customer, or open and close a dispute.', steps: [
      { say: 'Northstar Studio is 14 days overdue. Open the invoice.', click: /^Northstar/, show: panel(1) },
      { say: 'Choose how the reminder should sound.', into: field('Reminder tone'), text: 'firm' },
      { say: 'The draft uses only what the invoice says. Nothing is sent.', click: /^Prepare reminder draft/, show: found('.pxd-draft') },
      { say: 'They promise a date, so you enter it.', into: field('Promised payment date'), text: inDays(10) },
      { say: 'The promise is recorded against the invoice.', click: /^Record sample promise/ },
    ] },
    { title: 'A disputed invoice', blurb: 'Reminders stop until it is resolved.', finish: 'Now try recording a promise, or marking an invoice as paid.', steps: [
      { say: 'Cedar Creative disputes this invoice.', click: /^Cedar/, show: panel(1) },
      { say: 'Drafting a reminder is refused while the dispute is open.', click: /^Prepare reminder draft/ },
      { say: 'The dispute is settled, so you close it.', click: /^Dispute is open/ },
      { say: 'Now the reminder can be prepared.', click: /^Prepare reminder draft/, show: found('.pxd-draft') },
    ] },
    { title: 'Answer a customer with AI', blurb: 'Paste their reply, get a draft to check.', finish: 'Now paste a reply of your own and draft again.', steps: [
      { say: 'Harbor Advisory has written back about their invoice.', click: /^Harbor/, show: panel(1) },
      { say: 'You paste what they said.', into: field('Customer replied'), text: 'We never received a PO number. Can we pay on the 15th?' },
      { say: 'AI reads the reply and drafts an answer for you to check.', click: /^Draft with AI/, until: idle, show: found('.pxd-ai-result') },
    ] },
  ],
  sales: [
    { title: 'From call to next step', blurb: 'Evidence first, then a sample CRM update.', finish: 'Now edit the transcript and analyze it again.', steps: [
      { say: 'The transcript is analyzed with fixed rules.', click: /^Analyze transcript/, show: panel(1) },
      { say: 'The buyer said "maybe Friday", so a person confirms the owner.', into: field('Confirmed owner'), text: 'Dana Reyes' },
      { say: 'And the date.', into: field('Confirmed next-step date'), text: inDays(4) },
      { say: 'Nothing moves until someone has checked the evidence.', click: /^I reviewed the evidence/ },
      { say: 'Approved. The sample CRM shows who does what, and when.', click: /^Approve sample CRM update/ },
    ] },
    { title: 'Review the call with AI', blurb: 'Risks and follow-up, tied to the words said.', finish: 'Now paste a call of your own, with names removed.', steps: [
      { say: 'AI reads the whole call and reports what it can support.', click: /^Review the call with AI/, until: idle, show: found('.pxd-ai-result') },
    ] },
  ],
  leads: [
    { title: 'Qualify an inquiry', blurb: 'A score with reasons, then a handoff.', finish: 'Now change the country or team size and see the score move.', steps: [
      { say: 'An inquiry comes in. The need is written in the sender’s own words.', into: field('What needs to work better'), text: 'Our CRM inquiries sit for days before anyone starts onboarding. We want that automated.' },
      { say: 'The score comes with its reasons, and a route to the right team.', click: /^Qualify sample inquiry/, show: panel(1) },
      { say: 'A person approves the handoff. No message is sent.', click: /^Approve sample handoff/ },
    ] },
    { title: 'Prepare the follow-up with AI', blurb: 'Written from what they asked for.', finish: 'Now describe a different need and prepare it again.', steps: [
      { say: 'This team needs something specific.', into: field('What needs to work better'), text: 'Three people copy web inquiries into a spreadsheet every morning. Half never get a reply.' },
      { say: 'AI prepares the follow-up from the inquiry itself.', click: /^Prepare follow-up with AI/, until: idle, show: found('.pxd-ai-result') },
    ] },
  ],
  documents: [
    { title: 'Invoice text to a checked record', blurb: 'Extract, review, approve.', finish: 'Now paste an invoice of your own, with names removed.', steps: [
      { say: 'The invoice text is read and split into fields.', click: /^Extract fields/, show: panel(1) },
      { say: 'Everything is there, so you approve the record.', click: /^Approve sample record/ },
    ] },
    { title: 'A missing due date', blurb: 'Approval waits until the gap is filled.', finish: 'Now break another field and see what the check says.', steps: [
      { say: 'This invoice has no due date.', into: field('Paste or edit an invoice'), text: 'Vendor: Harbor Print Co\nInvoice: HP-7731\nCurrency: USD\nTotal: 486.50\nDescription: Brochure reprint' },
      { say: 'The gap is flagged, and approval stays locked.', click: /^Extract fields/, show: panel(1) },
      { say: 'You fill it in from the supplier’s terms.', into: field('Due date'), text: inDays(30) },
      { say: 'Now the record can be approved.', click: /^Approve sample record/ },
    ] },
    { title: 'Messy wording, read with AI', blurb: 'No labels, still the right fields.', finish: 'Now paste any layout and let AI read it.', steps: [
      { say: 'A supplier sends an invoice as a plain sentence.', into: field('Paste or edit an invoice'), text: 'Hello, please settle HP-7731 from Harbor Print Co, four hundred and eighty-six dollars fifty (USD 486.50), by 14 January 2027. Thank you!' },
      { say: 'AI finds the fields, and you check them before anything is saved.', click: /^Read with AI/, until: idle, show: panel(1) },
    ] },
  ],
  support: [
    { title: 'Where is my order?', blurb: 'Identity first, then the order.', finish: 'Now ask about returns or shipping in your own words.', steps: [
      { say: 'A customer asks about an order.', into: field('Your question'), text: 'Where is order 1042?' },
      { say: 'Order details stay private until the email is verified.', click: /^Ask Pixel Support/ },
      { say: 'The customer is identified.', click: /^Use sample identity/ },
      { say: 'Same question again. Now it answers.', click: /^Where is order 1042/, show: panel(0) },
    ] },
    { title: 'Policy question, then a person', blurb: 'Grounded answer and a clean handoff.', finish: 'Now ask something the policies do not cover.', steps: [
      { say: 'A policy question. AI answers from the store’s own policy only.', click: /^What is the return policy/, until: idle, show: panel(0) },
      { say: 'The customer wants a human. The bot does not argue.', click: /^I need a human/, show: panel(0) },
      { say: 'Your team gets a summary, so nobody has to repeat themselves.', show: found('.pxd-panel .pxd-draft') },
    ] },
  ],
  outbound: [
    { title: 'Research, draft, approve', blurb: 'A person reads every message first.', finish: 'Now pick another prospect, or edit the draft yourself.', steps: [
      { say: 'Pick a prospect with a reason to get in touch.', into: field('Fictional prospect'), text: '1' },
      { say: 'The draft starts from that reason.', click: /^Prepare sample draft/, show: panel(1) },
      { say: 'You read it, then approve it. Nothing is sent.', click: /^Approve sample draft/ },
    ] },
    { title: 'They ask to stop', blurb: 'An opt-out blocks everything after it.', finish: 'Now try a reply that shows interest.', steps: [
      { say: 'A draft is ready for Northstar Studio.', click: /^Prepare sample draft/, show: panel(1) },
      { say: 'They reply.', into: field('Try a reply'), text: 'Please unsubscribe me' },
      { say: 'It is read as an opt-out. The contact is suppressed and approval locks.', click: /^Classify sample reply/ },
    ] },
    { title: 'Write the draft with AI', blurb: 'Short, relevant, yours to edit.', finish: 'Now give it a different instruction.', steps: [
      { say: 'You tell it what matters.', into: field('Anything to mention'), text: 'Keep it under 60 words and ask one question' },
      { say: 'AI writes the draft from the research on the page.', click: /^Write draft with AI/, until: idle, show: panel(1) },
    ] },
  ],
};
