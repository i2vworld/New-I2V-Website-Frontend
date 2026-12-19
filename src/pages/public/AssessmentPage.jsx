import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { FormErrorSummary } from '../../components/ui';
import { emailError, phoneError } from '../../lib/validation';
import { useReferenceMetadata } from '../../lib/useReferenceMetadata';

const CONTACT_FIELDS = [
  ['name', 'Name'],
  ['company', 'Company'],
  ['email', 'Email'],
  ['phone', 'Contact No.'],
];
const CONTACT_LABELS = Object.fromEntries(CONTACT_FIELDS);
const CONTACT_IDS = Object.fromEntries(
  CONTACT_FIELDS.map(([key]) => [key, `assessment-${key}`]),
);

const QUESTIONS = [
  ...['Field team’s ability to explain product benefits to farmers','Quality of interaction between sales team and retailers','Leadership involvement in field and market activities','Knowledge of crop issues across the team','Capability to conduct effective farmer meetings and demos','Adoption of digital tools by field staff','Supervisor ability to coach field officers','Collaboration between marketing, sales and field staff','Consistency of performance across territories','Investment in training and capability building'].map((label,i)=>({id:`p${i+1}`,category:'people',label})),
  ...['Effectiveness of seasonal planning','Clarity of territory and coverage planning','Consistency of daily and weekly reporting','Standardisation of demo plot process','Retailer and distributor profiling process','Complaint handling process','Usage of CRM or field app','Documentation and traceability','Review rhythm with clear actions','Post-season review and learning capture'].map((label,i)=>({id:`pr${i+1}`,category:'process',label})),
  ...['Product efficacy versus competitors','Clarity of product positioning','Farmer satisfaction with performance','Farmer repeat usage','Brand visibility at retailer outlets','Differentiation versus me-too products','Quality of support material','Packaging and labelling quality','Success of new product introductions','Overall market reputation'].map((label,i)=>({id:`pd${i+1}`,category:'product',label}))
];
const STEPS=['people','process','product'];

export default function AssessmentWizard(){
  useReferenceMetadata();
  const [answers,setAnswers]=useState(()=>Object.fromEntries(QUESTIONS.map(q=>[q.id,5])));
  const [step,setStep]=useState(0);
  const [showContact,setShowContact]=useState(false);
  const [submitted,setSubmitted]=useState(false);
  const [contact,setContact]=useState({name:'',company:'',email:'',phone:'',message:''});
  const [fieldErrors,setFieldErrors]=useState({});
  const [saving,setSaving]=useState(false);
  const current=STEPS[step];
  const currentQuestions=QUESTIONS.filter(q=>q.category===current);
  const scores=useMemo(()=>{
    const avg=cat=>{const a=QUESTIONS.filter(q=>q.category===cat).map(q=>answers[q.id]);return a.reduce((x,y)=>x+y,0)/a.length};
    return {people:avg('people'),process:avg('process'),product:avg('product')};
  },[answers]);
  const recommendation=useMemo(()=>{
    const entries=Object.entries(scores); const [weak,weakScore]=entries.sort((a,b)=>a[1]-b[1])[0];
    if(scores.people>=7&&scores.process>=7&&scores.product>=7) return ['Balanced & Strong Foundation','Your organisation shows a healthy balance across People, Process and Product. Focus on scaling proven practices, deepening digital intelligence and replicating execution discipline across territories.'];
    if(scores.people<=4&&scores.process<=4&&scores.product<=4) return ['Urgent Transformation Required','Foundational gaps exist across all three pillars. Prioritise field capability, operating discipline and product-market positioning through a structured transformation roadmap.'];
    const copy={people:'Strengthen field-team capability, leadership coaching, role clarity, training, digital adoption and performance rhythms.',process:'Standardise planning, SOPs, activity governance, CRM usage, reporting and review discipline.',product:'Sharpen differentiation, product positioning, demo quality, retailer education and structured farmer feedback.'};
    return [`Priority Area: ${weak[0].toUpperCase()+weak.slice(1)}`,`${copy[weak]} Current score: ${weakScore.toFixed(1)}/10.`];
  },[scores]);
  const marker=useMemo(()=>{const top={x:50,y:8},left={x:8,y:84},right={x:92,y:84};const t=scores.people+scores.process+scores.product;return {x:(scores.people*top.x+scores.process*left.x+scores.product*right.x)/t,y:(scores.people*top.y+scores.process*left.y+scores.product*right.y)/t}},[scores]);

  const handleContactChange=(event)=>{
    const {name,value}=event.target;
    setContact((current)=>({...current,[name]:value}));
    setFieldErrors((current)=>current[name]
      ? {...current,[name]:undefined}
      : current);
  };
  const validate=()=>{
    const next={};
    if(!contact.name.trim()) next.name='Please enter your name.';
    if(!contact.company.trim()) next.company='Please enter your company.';
    const email=emailError(
      contact.email,
      'Please enter your email address.',
      'Please enter a valid email address.',
    );
    if(email) next.email=email;
    const phone=phoneError(contact.phone,{
      requiredMessage:'Please enter your contact number.',
      invalidMessage:'Please enter a valid 10 digit contact number.',
      minDigits:10,
      maxDigits:10,
    });
    if(phone) next.phone=phone;
    return next;
  };
  const submit=()=>{
    const next=validate();
    setFieldErrors(next);
    const firstInvalid=CONTACT_FIELDS
      .map(([key])=>key)
      .find((key)=>next[key]);
    if(firstInvalid){
      document.getElementById(CONTACT_IDS[firstInvalid])?.focus();
      return;
    }
    setSaving(true);
    setSaving(false);
    setSubmitted(true);
    setShowContact(false);
  };
  const errorItems=CONTACT_FIELDS
    .filter(([key])=>fieldErrors[key])
    .map(([key])=> ({
      fieldId: CONTACT_IDS[key],
      label: CONTACT_LABELS[key],
      message: fieldErrors[key],
    }));

  return <main className="ph-site ph-assessment-page">
    <div className="ph-assessment-top"><Link to="/"><ArrowLeft size={16}/> Back to I2V</Link><span>I2V TRANSFORMATION ASSESSMENT</span></div>
    {!submitted&&<>
      <header className="ph-assessment-header"><div className="ph-section-tag">AGRI BUSINESS MATURITY</div><h1>People. Process. Product.</h1><p>Rate each dimension from 1–10. Every question carries equal weight.</p></header>
      <div className="ph-assessment-steps">{STEPS.map((s,i)=><div className={i===step?'ph-active':i<step?'ph-done':''} key={s}><b>0{i+1}</b><span>{s}</span></div>)}</div>
      {!showContact?<section className="ph-assessment-card"><h2>{current.toUpperCase()}</h2>{currentQuestions.map(q=><label className="ph-assessment-question" key={q.id}><span>{q.label}</span><div><input type="range" min="1" max="10" value={answers[q.id]} onChange={e=>setAnswers(a=>({...a,[q.id]:Number(e.target.value)}))}/><b>{answers[q.id]}</b></div></label>)}<div className="ph-assessment-nav"><button disabled={step===0} onClick={()=>setStep(s=>s-1)}>Back</button><button className="ph-primary" onClick={()=>step<2?setStep(s=>s+1):setShowContact(true)}>{step<2?'Next':'Finish Assessment'}</button></div></section>:
      <section className="ph-contact-card">
        <div className="ph-section-tag">YOUR DETAILS</div>
        <h2>Unlock your personalised result</h2>
        <FormErrorSummary items={errorItems} />
        <div className="ph-contact-grid">
          {CONTACT_FIELDS.map(([key,label])=>{
            const inputType=key==='email'?'email':key==='phone'?'tel':'text';
            return <label key={key} htmlFor={CONTACT_IDS[key]}>
              {label} <b aria-hidden="true">*</b>
              <input
                id={CONTACT_IDS[key]}
                name={key}
                type={inputType}
                value={contact[key]}
                onChange={handleContactChange}
                required
                aria-invalid={Boolean(fieldErrors[key])}
                aria-describedby={fieldErrors[key]?`${CONTACT_IDS[key]}-error`:undefined}
              />
              {fieldErrors[key]?<p className="ph-form-error" id={`${CONTACT_IDS[key]}-error`}>{fieldErrors[key]}</p>:null}
            </label>;
          })}
        </div>
        <label htmlFor="assessment-message">Message
          <textarea id="assessment-message" name="message" value={contact.message} onChange={handleContactChange}/>
        </label>
        <button className="ph-btn ph-red" onClick={submit} disabled={saving}>{saving?'Saving...':'Submit & View Results'}</button>
      </section>}
    </>}
    {submitted&&<section className="ph-assessment-results"><div className="ph-result-scores"><div><span>PEOPLE</span><strong>{scores.people.toFixed(1)}</strong></div><div><span>PROCESS</span><strong>{scores.process.toFixed(1)}</strong></div><div><span>PRODUCT</span><strong>{scores.product.toFixed(1)}</strong></div></div><div className="ph-result-grid"><div className="ph-result-triangle"><svg viewBox="0 0 100 92"><polygon points="50,8 8,84 92,84"/><text x="50" y="5" textAnchor="middle">PEOPLE</text><text x="2" y="90">PROCESS</text><text x="98" y="90" textAnchor="end">PRODUCT</text><g transform={`translate(${marker.x},${marker.y})`}><circle r="5"/><circle r="2"/></g></svg></div><div className="ph-result-rec"><div className="ph-section-tag ph-light">YOUR PRIORITY</div><h2>{recommendation[0]}</h2><p>{recommendation[1]}</p><Link className="ph-btn ph-red" to="/">Return to I2V <ArrowLeft size={16}/></Link></div></div></section>}
  </main>
}
