"use client";
import { useState, type ReactNode } from 'react';
import AiAssist from './AiAssist';
import { analyzeTranscript, routeOutboundReply, extractInvoice, qualifyLead, reminderDraft, supportReply } from '@/lib/public-demo';
export type DemoKind='collections'|'sales'|'leads'|'documents'|'support'|'outbound';
const config:Record<DemoKind,{title:string;intro:string;steps:string[]}>= {
  collections:{title:'Accounts receivable, with a clear next step.',intro:'Explore invoice follow-ups, disputes and payment promises without sending a real reminder.',steps:['Review an invoice','Prepare a reminder','Track the next action']},
  sales:{title:'Turn the call into a reviewed next step.',intro:'Try an editable transcript. See what is supported by the conversation before updating a sample deal.',steps:['Read the transcript','Check the evidence','Approve a sample update']},
  leads:{title:'Give every inquiry a useful next step.',intro:'Change the inquiry, inspect its fit score and see how it would reach the right team.',steps:['Capture the inquiry','Explain the fit','Prepare the follow-up']},
  documents:{title:'From invoice text to reviewed records.',intro:'Extract fields from your example text, fix missing information and approve a sample record.',steps:['Add invoice text','Check extracted fields','Review and approve']},
  support:{title:'Support that answers the actual question.',intro:'Try a grounded policy answer, a verified fictional order lookup, or a human handoff.',steps:['Ask a question','Check the source','Hand over when needed']},
  outbound:{title:'Research first. Review before outreach.',intro:'Explore a fictional prospect, prepare a relevant draft and see how replies change the next step.',steps:['Review a signal','Edit the draft','Check approval and opt-out']}
};
function Box({title,children}:{title:string;children:ReactNode}){return <section className="pxd-panel"><h2>{title}</h2>{children}</section>}
function Note({children,error=false}:{children:ReactNode;error?:boolean}){return children?<p className={error?'pxd-notice pxd-error':'pxd-notice'} role={error?'alert':'status'}>{children}</p>:null}
function Copy({text}:{text:string}){
  const [feedback,setFeedback]=useState({text:'',label:''});
  const label=feedback.text===text?feedback.label:'Copy draft';
  return <button type="button" className="pxd-secondary" onClick={async()=>{
    try{await navigator.clipboard.writeText(text);setFeedback({text,label:'Copied'})}
    catch{setFeedback({text,label:'Select and copy the text above'})}
  }}>{label}</button>
}
function Field({label,children}:{label:string;children:ReactNode}){return <label className="pxd-field"><span>{label}</span>{children}</label>}
function Collections(){
  const seed=[{id:'INV-1042',customer:'Northstar Studio',amount:3200,days:14,disputed:false},{id:'INV-1043',customer:'Harbor Advisory',amount:1800,days:5,disputed:false},{id:'INV-1044',customer:'Cedar Creative',amount:2400,days:21,disputed:true}];
  const [invoices,setInvoices]=useState(seed);const [selected,setSelected]=useState(0);const [tone,setTone]=useState('friendly');const [draft,setDraft]=useState('');const [message,setMessage]=useState('');const [error,setError]=useState('');const [promise,setPromise]=useState('');
  const row=invoices[selected];
  function update(patch:Partial<typeof row>){setInvoices(a=>a.map((v,i)=>i===selected?{...v,...patch}:v));setDraft('');setError('')}
  return <div className="pxd-columns"><Box title="Sample invoice queue"><div className="pxd-list">{invoices.map((v,i)=><button key={v.id} type="button" className={'pxd-record '+(selected===i?'pxd-selected':'')} onClick={()=>{setSelected(i);setDraft('');setMessage('');setError('');setPromise('')}}><strong>{v.customer}</strong><span>{v.id} · USD {v.amount.toFixed(2)}</span><small>{v.amount===0?'Paid':v.disputed?'Dispute open':`${v.days} days overdue`}</small></button>)}</div><button type="button" className="pxd-secondary" onClick={()=>{setInvoices(seed);setDraft('');setMessage('Sample invoices reset.');setError('')}}>Reset sample invoices</button></Box>
  <Box title={row.id+' · '+row.customer}><div className="pxd-summary"><span>Outstanding balance</span><strong>USD {row.amount.toFixed(2)}</strong></div><label className="pxd-check"><input type="checkbox" checked={row.disputed} onChange={e=>{update({disputed:e.target.checked});setMessage(e.target.checked?'Reminder drafting paused while the dispute is open.':'Dispute closed in this sample.')}}/>Dispute is open</label><Field label="Reminder tone"><select value={tone} onChange={e=>setTone(e.target.value)}><option value="friendly">Friendly check-in</option><option value="firm">Firm payment follow-up</option></select></Field><button type="button" onClick={()=>{try{setDraft(reminderDraft(row,tone));setError('');setMessage('Draft prepared for your review. Nothing has been sent.')}catch(e){setError((e as Error).message)}}}>Prepare reminder draft</button>{draft&&<><pre className="pxd-draft">{draft}</pre><Copy text={draft}/></>}<hr/><Field label="Promised payment date"><input type="date" value={promise} onChange={e=>setPromise(e.target.value)}/></Field><div className="pxd-actions"><button className="pxd-secondary" type="button" onClick={()=>{if(!promise){setError('Choose a payment date.');return}setError('');setMessage(`Sample payment promise recorded for ${promise}.`)}}>Record sample promise</button><button className="pxd-secondary" type="button" disabled={row.disputed||row.amount===0} onClick={()=>{update({amount:0});setMessage('Sample invoice marked paid. No payment was collected.')}}>Mark sample paid</button></div><Note error>{error}</Note><Note>{message}</Note></Box></div>
}
const CALL='Buyer: We want to connect our CRM and onboarding.\nRep: I can prepare a proposal.\nBuyer: Maybe Friday, if our client approves. Security review is a blocker.\nRep: I will send the security checklist for review.';
function Sales(){const [text,setText]=useState(CALL);const [result,setResult]=useState<ReturnType<typeof analyzeTranscript>|null>(null);const [owner,setOwner]=useState('');const [date,setDate]=useState('');const [checked,setChecked]=useState(false);const [status,setStatus]=useState('');const [error,setError]=useState('');
 return <div className="pxd-columns"><Box title="Editable sample call"><Field label="Call transcript"><textarea rows={13} maxLength={20000} value={text} onChange={e=>{setText(e.target.value);setResult(null);setChecked(false);setStatus('')}}/></Field><button onClick={()=>{try{setResult(analyzeTranscript(text));setError('');setStatus('');setOwner('');setDate('');setChecked(false)}catch(e){setError((e as Error).message)}}}>Analyze transcript</button><Note error>{error}</Note><p className="pxd-muted">This public example uses transparent rules. Configured deployments can connect transcription and AI providers.</p></Box><Box title="Evidence and review">{!result?<p className="pxd-empty">Analyze the transcript to inspect its summary, evidence and draft next step.</p>:<><h3>Summary</h3><p>{result.summary}</p><h3>Source evidence</h3><blockquote>{result.evidence}</blockquote><p className="pxd-tag">Date: {result.date}</p>{result.conditional&&<Note>The timing is conditional. Confirm a date before assigning it.</Note>}<h3>Risks grounded in the text</h3>{result.risks.length?result.risks.map((r,i)=><p key={i}><strong>{r.name}:</strong> {r.evidence}</p>):<p>No matching risk statements were found.</p>}<Field label="Confirmed owner"><input maxLength={100} value={owner} onChange={e=>setOwner(e.target.value)} placeholder="Confirm with your team"/></Field><Field label="Confirmed next-step date"><input type="date" value={date} onChange={e=>setDate(e.target.value)}/></Field><label className="pxd-check"><input type="checkbox" checked={checked} onChange={e=>setChecked(e.target.checked)}/>I reviewed the evidence and confirmed these details.</label><button disabled={!checked||!owner.trim()||!date||Boolean(status)} onClick={()=>setStatus(`Sample CRM updated: ${owner.trim()} owns the next step on ${date}. No external CRM was changed.`)}>Approve sample CRM update</button><pre className="pxd-draft">{result.followup}</pre><Copy text={result.followup}/><Note>{status}</Note></>}</Box></div>
}
function Leads(){const [form,setForm]=useState({company:'Northstar Studio',email:'sam@example.com',country:'UAE',size:25,need:'Connect CRM inquiries with client onboarding automation'});const [result,setResult]=useState<ReturnType<typeof qualifyLead>|null>(null);const [error,setError]=useState('');const [approved,setApproved]=useState(false);
 return <div className="pxd-columns"><Box title="Sample inquiry"><form onSubmit={e=>{e.preventDefault();try{setResult(qualifyLead(form));setApproved(false);setError('')}catch(e){setError((e as Error).message)}}}><Field label="Company"><input required maxLength={100} value={form.company} onChange={e=>setForm({...form,company:e.target.value})}/></Field><Field label="Contact email"><input required type="email" maxLength={254} value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></Field><div className="pxd-fields"><Field label="Country"><select value={form.country} onChange={e=>setForm({...form,country:e.target.value})}>{['UAE','United States','Saudi Arabia','Qatar','Kuwait','Bahrain','Oman','Unknown'].map(v=><option key={v}>{v}</option>)}</select></Field><Field label="Team size"><input required type="number" min="1" max="1000000" value={form.size} onChange={e=>setForm({...form,size:Number(e.target.value)})}/></Field></div><Field label="What needs to work better?"><textarea required maxLength={2000} rows={4} value={form.need} onChange={e=>setForm({...form,need:e.target.value})}/></Field><button>Qualify sample inquiry</button></form><Note error>{error}</Note></Box><Box title="Qualification and handoff">{!result?<p className="pxd-empty">Change the inquiry and run qualification to see the reasoning and route.</p>:<><div className="pxd-summary"><span>Sample fit score</span><strong>{result.score}/100</strong></div><p className="pxd-tag">Route: {result.territory}</p><ul>{result.reasons.map(s=><li key={s}>{s}</li>)}</ul><pre className="pxd-draft">{result.followup}</pre><Copy text={result.followup}/><button disabled={approved} onClick={()=>setApproved(true)}>Approve sample handoff</button><Note>{approved?'Sample handoff approved. No message was sent and no calendar was booked.':''}</Note></>}</Box></div>
}
const INVOICE='Vendor: Northstar Supplies\nInvoice: INV-2026-1042\nCurrency: USD\nTotal: 1250.00\nDue: 2026-12-01\nDescription: Workspace setup and training';
type Invoice=ReturnType<typeof extractInvoice>;
function Documents(){const [input,setInput]=useState(INVOICE);const [result,setResult]=useState<Invoice|null>(null);const [status,setStatus]=useState('');const [error,setError]=useState('');
 const missing=result?['vendor','invoice','currency','total','due'].filter(k=>!result[k as keyof Omit<Invoice,'missing'>]):[];
 return <div className="pxd-columns"><Box title="Invoice text"><Field label="Paste or edit an invoice"><textarea rows={12} maxLength={20000} value={input} onChange={e=>{setInput(e.target.value);setResult(null);setStatus('')}}/></Field><Field label="Or load a text / JSON file (up to 20 KB)"><input type="file" accept=".txt,.json,text/plain,application/json" onChange={async e=>{const f=e.target.files?.[0];if(!f)return;if(f.size>20000||!(/\.(txt|json)$/i.test(f.name))){setError('Choose a .txt or .json file up to 20 KB.');return}try{setInput(await f.text());setResult(null);setError('');setStatus('')}catch{setError('The file could not be read. Paste the text instead.')}}}/></Field><div className="pxd-actions"><button onClick={()=>{try{setResult(extractInvoice(input));setStatus('');setError('')}catch(e){setError((e as Error).message)}}}>Extract fields</button><button className="pxd-secondary" onClick={()=>{setInput(INVOICE);setResult(null);setStatus('');setError('')}}>Load sample invoice</button></div><p className="pxd-muted">Try labeled invoice text here. PDF/image AI extraction is available when a private provider integration is configured.</p><Note error>{error}</Note></Box><Box title="Review extracted fields">{!result?<p className="pxd-empty">Extract the invoice, then correct any missing fields before approving it.</p>:<><p>Review the values against the source text.</p>{(['vendor','invoice','currency','total','due'] as const).map(key=><Field key={key} label={{vendor:'Vendor',invoice:'Invoice number',currency:'Currency',total:'Total',due:'Due date'}[key]}><input type={key==='due'?'date':key==='total'?'number':'text'} min={key==='total'?'0.01':undefined} step={key==='total'?'0.01':undefined} maxLength={150} value={result[key]} onChange={e=>{setResult({...result,[key]:e.target.value});setStatus('')}}/></Field>)}{missing.length>0&&<Note error>{'Missing fields: '+missing.join(', ')}</Note>}<button disabled={Boolean(missing.length)||!Number.isFinite(Number(result.total))||Number(result.total)<=0||Boolean(status)} onClick={()=>setStatus(`Sample record approved: ${result.invoice}, ${result.currency} ${Number(result.total).toFixed(2)}. No accounting system was changed.`)}>Approve sample record</button><Note>{status}</Note></>}</Box></div>
}
function Support(){const [messages,setMessages]=useState<{role:string;text:string}[]>([]);const [input,setInput]=useState('Where is order 1042?');const [email,setEmail]=useState('');const [handoff,setHandoff]=useState(false);const [error,setError]=useState('');
 function send(value:string){try{const reply=supportReply(value,email);setMessages(a=>[...a,{role:'You',text:value},{role:'Pixel Support',text:reply.answer}].slice(-24));setHandoff(reply.handoff);setInput('');setError('')}catch(e){setError((e as Error).message)}}
 return <div className="pxd-columns"><Box title="Try a support question"><div className="pxd-chat" aria-live="polite">{messages.length===0?<p className="pxd-empty">Ask about sample returns, shipping, order 1042, or a human handoff.</p>:messages.map((m,i)=><div key={i} className={m.role==='You'?'pxd-message pxd-user':'pxd-message'}><strong>{m.role}</strong><p>{m.text}</p></div>)}</div><form onSubmit={e=>{e.preventDefault();send(input)}}><Field label="Your question"><input value={input} maxLength={2000} onChange={e=>setInput(e.target.value)} required/></Field><button>Ask Pixel Support</button></form><Note error>{error}</Note></Box><Box title="Sample knowledge and order access"><p>This fictional store demonstrates the support workflow. Order records and policies are sample data.</p><Field label="Sample customer email for order verification"><input type="email" value={email} maxLength={254} placeholder="jamie.rivera@example.com" onChange={e=>setEmail(e.target.value)}/></Field><button className="pxd-secondary" onClick={()=>setEmail('jamie.rivera@example.com')}>Use sample identity</button><div className="pxd-list">{['What is the return policy?','How long does shipping take?','Where is order 1042?','I need a human'].map(q=><button className="pxd-record" key={q} onClick={()=>send(q)}>{q}</button>)}</div>{handoff&&<Note>Handoff summary prepared from this conversation. It stays in this sample; no real ticket is created.</Note>}<button className="pxd-secondary" onClick={()=>{setMessages([]);setInput('Where is order 1042?');setEmail('');setHandoff(false);setError('')}}>Reset conversation</button></Box></div>
}
const PROSPECTS=[{name:'Northstar Studio',signal:'A fictional agency is hiring two project coordinators.',need:'client onboarding',contact:'sam@example.com'},{name:'Harbor Advisory',signal:'A fictional consultancy is opening a second service team.',need:'CRM handoffs',contact:'alex@example.com'},{name:'Cedar Supply',signal:'A fictional supplier is expanding its invoice operations.',need:'invoice processing',contact:'lee@example.com'}];
function Outbound(){
  const [selected,setSelected]=useState(0);
  const [subject,setSubject]=useState('');
  const [body,setBody]=useState('');
  const [suppressedContacts,setSuppressedContacts]=useState<string[]>([]);
  const [approved,setApproved]=useState(false);
  const [reply,setReply]=useState('');
  const [route,setRoute]=useState('');
  const [error,setError]=useState('');
  const row=PROSPECTS[selected];
  const suppressed=suppressedContacts.includes(row.contact);
  function clearDraft(){setSubject('');setBody('');setApproved(false);setReply('');setRoute('');setError('')}
  function suppressContact(){
    setSuppressedContacts(contacts=>contacts.includes(row.contact)?contacts:[...contacts,row.contact]);
    setApproved(false);
  }
  return <div className="pxd-columns">
    <Box title="Sample prospect research">
      <Field label="Fictional prospect"><select value={selected} onChange={e=>{setSelected(Number(e.target.value));clearDraft()}}>
        {PROSPECTS.map((p,i)=><option key={p.name} value={i}>{p.name}</option>)}
      </select></Field>
      <p className="pxd-tag">Sample signal</p><blockquote>{row.signal}</blockquote>
      <p><strong>Potential workflow:</strong> {row.need}</p>
      <p><strong>Example contact:</strong> {row.contact}</p>
      <p className="pxd-muted">Fictional research for a workflow demonstration. A signal is a reason to investigate, not proof of buying intent.</p>
      <button disabled={suppressed} onClick={()=>{
        setSubject(`A question about ${row.need}`);
        setBody(`Hi ${row.name} team,\n\nIn this fictional example, your team is growing. How are you handling ${row.need} as the workload changes?\n\nPixel AI Solutions builds connected workflows around existing tools. Would a short conversation about that process be useful?`);
        setApproved(false);setReply('');setRoute('');setError('');
      }}>Prepare sample draft</button>
      <AiAssist key={row.name} task="outreach" input={{name:row.name,signal:row.signal,need:row.need}} button="Write draft with AI" disabled={suppressed} ask={{label:'Anything to mention? (optional)',placeholder:'Keep it under 80 words'}} onResult={v=>{setSubject(v.subject);setBody(v.body);setApproved(false);setError('')}}/>
      <p className="pxd-muted">Opt-outs stay attached to each sample contact when you switch prospects. Reset the sample to start again.</p>
      <button type="button" className="pxd-secondary" onClick={()=>{setSuppressedContacts([]);clearDraft()}}>Reset sample outreach</button>
    </Box>
    <Box title="Review and reply handling">
      <Field label="Subject"><input maxLength={200} value={subject} onChange={e=>{setSubject(e.target.value);setApproved(false);setError('')}}/></Field>
      <Field label="Draft email"><textarea rows={7} maxLength={5000} value={body} onChange={e=>{setBody(e.target.value);setApproved(false);setError('')}}/></Field>
      <label className="pxd-check"><input type="checkbox" checked={suppressed} disabled={suppressed} onChange={e=>{if(e.target.checked)suppressContact()}}/>This contact has opted out.</label>
      <button disabled={approved||suppressed||!subject.trim()||!body.trim()} onClick={()=>{
        if(suppressed){setError('Opt-out blocks approval.');return}
        setApproved(true);setError('');
      }}>Approve sample draft</button>
      <Note>{suppressed?'Contact suppressed. Drafting and approval are blocked.':approved?'Draft approved in this sample. No email was sent.':''}</Note>
      {subject.trim()&&body.trim()&&<Copy text={'Subject: '+subject+'\n\n'+body}/>}
      <hr/>
      <Field label="Try a reply"><input maxLength={2000} value={reply} placeholder="Please unsubscribe me" onChange={e=>{setReply(e.target.value);setRoute('');setError('')}}/></Field>
      <button className="pxd-secondary" onClick={()=>{
        const result=routeOutboundReply(reply,suppressed);
        if(result.route==='empty'){setError('Enter a reply to classify.');return}
        setRoute(result.route);
        if(result.suppressed)suppressContact();
        setError('');
      }}>Classify sample reply</button>
      <AiAssist task="replyread" input={{reply}} button="Read the reply with AI" disabled={!reply.trim()} onResult={v=>{if(v.route==='unsubscribe')suppressContact()}}/>
      <Note>{route?({unsubscribe:'Opt-out: suppress the contact and stop follow-up.',interested:'Interest: pause automatic follow-up and route to the team.',objection:'Objection: route to a person for review.',review:'Unclear: human review is needed.'} as Record<string,string>)[route]:''}</Note>
      <Note error>{error}</Note>
    </Box>
  </div>
}
export default function PublicDemo({kind}:{kind:DemoKind}){const c=config[kind];const panels:Record<DemoKind,ReactNode>={collections:<Collections/>,sales:<Sales/>,leads:<Leads/>,documents:<Documents/>,support:<Support/>,outbound:<Outbound/>};return <div className="pxd"><header className="pxd-brand"><a href="https://pixelaisolutions.com"><img src="/pixel-p.svg" width="25" height="40" alt=""/><span>Pixel AI Solutions</span></a><a className="pxd-back" href="https://pixelaisolutions.com/services#service-demos">All services</a></header><div className="pxd-hero"><span className="pxd-badge">Live AI demo · sample data</span><h1>{c.title}</h1><p>{c.intro}</p></div><ol className="pxd-steps">{c.steps.map(s=><li key={s}>{s}</li>)}</ol><p className="pxd-sample-note">Explore fictional records. Fixed rules make every decision; AI (Claude on AWS Bedrock, with OpenRouter and Google Gemini as fallbacks) reads and drafts for you to check. Actions reset when you reload. No messages, payments or external updates are made.</p>{panels[kind]}<footer className="pxd-footer"><p>Build this around your tools and team.</p><a href="https://pixelaisolutions.com/contact#booking">Discuss your workflow</a><a href="mailto:support@pixelaisolutions.com">support@pixelaisolutions.com</a></footer></div>}
