import { Link, NavLink } from 'react-router-dom';
import { BusFront, ArrowUpRight } from 'lucide-react';
export default function Header() {
  return <header className="site-header">
    <div className="header-inner">
      <Link to="/" className="brand" aria-label="GoaBusPoint home">
        <span className="brand-icon"><BusFront size={23}/></span>
        <span className="brand-copy">GoaBusPoint<small>LOCAL BUS STOP FINDER</small></span>
      </Link>
      <nav className="main-nav">
        <NavLink to="/how-it-works" className={({isActive})=>isActive?'active':''}>How it works</NavLink>
        <NavLink to="/route-stops" className={({isActive})=>isActive?'active':''}>Route stops</NavLink>
        <Link to="/" className="nav-cta">Find a stop <ArrowUpRight size={16}/></Link>
      </nav>
    </div>
  </header>;
}
