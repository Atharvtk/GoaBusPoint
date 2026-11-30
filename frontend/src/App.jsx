import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { BusFront } from 'lucide-react';
import Header from './components/Header';
import Home from './pages/Home';
import HowItWorks from './pages/HowItWorks';
import RouteStops from './pages/RouteStops';
import StopDetails from './pages/StopDetails';
function ScrollToTop(){const {pathname}=useLocation();useEffect(()=>{window.scrollTo(0,0);},[pathname]);return null;}
function NotFound(){return <main className="page-width inner-page not-found"><h1>Page not found</h1><p>The page you requested doesn't exist.</p><Link to="/">Return home</Link></main>;}
export default function App(){return <><ScrollToTop/><Header/><Routes><Route path="/" element={<Home/>}/><Route path="/how-it-works" element={<HowItWorks/>}/><Route path="/route-stops" element={<RouteStops/>}/><Route path="/stops/:id" element={<StopDetails/>}/><Route path="*" element={<NotFound/>}/></Routes><footer className="site-footer"><div className="page-width footer-inner"><Link to="/" className="footer-brand"><BusFront size={18}/> GoaBusPoint</Link><span>Local names make bus stops easier to find.</span><span>Mapusa ↔ Casarvarnem · Student project prototype</span></div></footer></>;}
