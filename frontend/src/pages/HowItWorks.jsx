import { Link } from 'react-router-dom';
import { Search, ListChecks, MapPinned, ShieldCheck, ArrowRight, Lightbulb } from 'lucide-react';
import { usePageTitle } from '../utils/usePageTitle';
export default function HowItWorks() {
  usePageTitle('How it works');
  const steps=[
    {n:'01',icon:Search,title:'Search the way people speak',body:'Enter a bus-stop name, a local/common name, a junction, a nearby landmark or an approximate spelling. The search checks the route stop names and candidate aliases.'},
    {n:'02',icon:ListChecks,title:'Choose the closest matching stop',body:'Review the matching route-stop suggestions. If a name is ambiguous, compare the stop names and route positions before opening a result.'},
    {n:'03',icon:MapPinned,title:'Review stop details and map',body:'Open the dedicated stop page to see its searchable name candidates, any recorded landmarks, boarding information and an interactive map.'},
    {n:'04',icon:ShieldCheck,title:'Check information carefully',body:'Candidate names and approximate map matches are not the same as verified passenger guidance. Exact boarding points, road sides and local aliases must be confirmed before relying on them.'}
  ];
  return <main className="page-width inner-page">
    <div className="page-heading"><span className="section-eyebrow">GOABUSPOINT GUIDE</span><h1>How it works</h1><p>Find a bus stop using the names and places you already recognise.</p></div>
    <div className="guide-layout"><div className="guide-steps">{steps.map(s=><article className="guide-step" key={s.n}><div className="step-number">{s.n}</div><div className="guide-icon"><s.icon size={22}/></div><div><h2>{s.title}</h2><p>{s.body}</p></div></article>)}</div>
      <aside className="guide-aside"><div className="aside-icon"><Lightbulb size={22}/></div><h2>Why local names matter</h2><p>Passengers may know a stop by a nearby junction, shop, school, village area or the name commonly used in conversation—not by the formal route listing.</p><div className="aside-rule"/><b>Project focus</b><p>GoaBusPoint connects those familiar search terms to a route-stop record, helping passengers identify the stop they mean.</p><Link to="/" className="primary-button">Try the search <ArrowRight size={16}/></Link></aside>
    </div>
    <div className="notice-card"><ShieldCheck size={20}/><p><b>Prototype data note:</b> Candidate aliases and map place matches require local verification. Do not use unverified boarding details as travel instructions.</p></div>
  </main>;
}
