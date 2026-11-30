import { lazy, Suspense, useEffect, useRef, type ReactNode } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { FavoritesProvider } from './contexts/FavoritesContext';
import CatalogPage from './pages/CatalogPage';
const AccountPage = lazy(() => import('./pages/AccountPage'));
const FavoritesPage = lazy(() => import('./pages/FavoritesPage'));
const MovieDetailsPage = lazy(() => import('./pages/MovieDetailsPage'));
function Protected({children}:{children:ReactNode}) {
  const {user,loading}=useAuth();
  const location=useLocation();
  if(loading) return <p role="status">Checking sign-in…</p>;
  return user ? children : <Navigate replace to={'/account?returnTo='+encodeURIComponent(location.pathname+location.search)}/>;
}
function Picker() {
  return <section className="intro"><p className="eyebrow">Your cinema concierge</p><h1 tabIndex={-1}>AI Movie Picker</h1><p>Watch Alone, Watch Together and For You are being developed. In the meantime, find a film in the catalogue.</p><Link className="button button-primary" to="/movies">Explore movies</Link></section>;
}
function Shell(){
  const {pathname}=useLocation(); const {user}=useAuth(); const first=useRef(true); const main=useRef<HTMLElement>(null);
  useEffect(()=>{document.title='Reel Good | '+(pathname==='/account'?'Account':pathname==='/favorites'?'Favourites':pathname==='/pick-a-movie'?'AI Movie Picker':'Movies');if(!first.current) main.current?.focus();first.current=false;},[pathname]);
  return <><a className="skip-link" href="#main-content">Skip to main content</a><header className="site-header"><Link className="brand" to="/" aria-label="Reel Good home"><span className="brand-mark" aria-hidden="true">▶</span>Reel Good</Link><nav aria-label="Main navigation" className="site-navigation"><NavLink to="/movies" className={({isActive})=>isActive||pathname==='/'?'active':undefined} aria-current={pathname==='/'?'page':undefined}>Movies</NavLink><NavLink to="/pick-a-movie">AI Picker</NavLink><NavLink to="/favorites">Favourites</NavLink><NavLink to="/account">{user?'Account':'Sign in'}</NavLink></nav></header><main id="main-content" ref={main} tabIndex={-1}><Suspense fallback={<p role="status">Loading page…</p>}><Routes><Route path="/" element={<CatalogPage/>}/><Route path="/movies" element={<CatalogPage/>}/><Route path="/movies/:movieId" element={<MovieDetailsPage/>}/><Route path="/pick-a-movie" element={<Picker/>}/><Route path="/favorites" element={<Protected><FavoritesPage/></Protected>}/><Route path="/account" element={<AccountPage/>}/><Route path="*" element={<section><h1>Page not found</h1><Link to="/movies">Browse movies</Link></section>}/></Routes></Suspense></main><footer>Reel Good · Find your next favourite film</footer></>;
}
export default function App(){return <AuthProvider><FavoritesProvider><Shell/></FavoritesProvider></AuthProvider>;}
