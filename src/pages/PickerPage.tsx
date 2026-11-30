import {useEffect,useRef,useState,type FormEvent} from 'react';
import {Link} from 'react-router-dom';
import MovieCard from '../components/MovieCard';
import {useAuth} from '../contexts/AuthContext';
import {useFavorites} from '../contexts/FavoritesContext';
import type {Movie} from '../types/movie';

type Mode='alone'|'together'|'for-you';
type Recommendation={movie:Movie;reason:string};
const modes:{id:Mode;label:string;description:string}[]=[
  {id:'alone',label:'Watch Alone',description:'Match your mood and interests.'},
  {id:'together',label:'Watch Together',description:'Find common ground for movie night.'},
  {id:'for-you',label:'For You',description:'Discover films inspired by your favourites.'}
];
const genres=['Action','Adventure','Animation','Comedy','Crime','Documentary','Drama','Fantasy','Horror','Mystery','Romance','Sci-Fi','Thriller','War','Western'];

export default function PickerPage(){
  const {user,loading:authLoading}=useAuth();
  const {movies:favorites,loading:favoritesLoading,error:favoritesError,retry:retryFavorites}=useFavorites();
  const [mode,setMode]=useState<Mode>('alone');
  const [preference,setPreference]=useState('');
  const [viewers,setViewers]=useState(['','']);
  const [genre,setGenre]=useState('');
  const [runtime,setRuntime]=useState('');
  const [busy,setBusy]=useState(false);
  const [results,setResults]=useState<Recommendation[]>([]);
  const [notice,setNotice]=useState('');
  const [error,setError]=useState('');
  const [submitted,setSubmitted]=useState(false);
  const active=useRef<AbortController|null>(null);
  const identity=useRef(user?.uid);
  useEffect(()=>()=>active.current?.abort(),[]);
  useEffect(()=>{
    if(identity.current!==user?.uid){
      identity.current=user?.uid;
      if(mode==='for-you'){active.current?.abort();active.current=null;setBusy(false);setResults([]);setNotice('');setError('');setSubmitted(false);}
    }
  },[user?.uid,mode]);
  function changeMode(next:Mode){
    if(next===mode)return;
    active.current?.abort();active.current=null;setMode(next);setBusy(false);setResults([]);setError('');setNotice('');setSubmitted(false);
  }
  function stop(){
    active.current?.abort();active.current=null;setBusy(false);setNotice('Request cancelled. You can try again.');
  }
  const unavailable=mode==='for-you'&&(authLoading||!user||favoritesLoading||!!favoritesError||favorites.length===0);
  async function submit(event:FormEvent){
    event.preventDefault();if(busy||unavailable)return;
    setError('');setNotice('');setResults([]);setSubmitted(false);
    const constraints={...(genre?{genre}:{}),...(runtime?{maxRuntime:Number(runtime)}:{})};
    if(runtime&&(!Number.isInteger(Number(runtime))||Number(runtime)<30||Number(runtime)>300)){setError('Enter a maximum runtime between 30 and 300 minutes.');return;}
    if(mode==='alone'&&!preference.trim()){setError('Describe what you want to watch.');return;}
    if(mode==='together'&&viewers.some(v=>!v.trim())){setError('Enter a preference for every viewer.');return;}
    const body=mode==='alone'?{mode,preference:preference.trim(),...constraints}:mode==='together'?{mode,viewers:viewers.map(v=>v.trim()),...constraints}:{mode,favorites:favorites.slice(0,20).map(m=>({id:m.id,title:m.title,year:String(m.year),genre:m.genre})),preference:preference.trim(),...constraints};
    const controller=new AbortController();active.current?.abort();active.current=controller;setBusy(true);
    try{
      const response=await fetch('/api/recommend',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:controller.signal});
      const data=await response.json();
      if(!response.ok)throw Error(typeof data.error==='string'?data.error:'Recommendations unavailable.');
      if(!Array.isArray(data.results))throw Error('Invalid recommendation response.');
      if(active.current===controller&&!controller.signal.aborted){setResults(data.results);setNotice(typeof data.notice==='string'?data.notice:'');setSubmitted(true);}
    }catch(e){if(active.current===controller&&!controller.signal.aborted)setError(e instanceof Error?e.message:'Could not load recommendations.');}
    finally{if(active.current===controller){active.current=null;setBusy(false);}}
  }
  return <section className="picker">
    <div className="intro hero"><p className="eyebrow">Your personal cinema concierge</p><h1 tabIndex={-1}>What should we watch?</h1><p>Tell Reel Good what you enjoy. Get verified movie suggestions with spoiler-free explanations.</p></div>
    <fieldset className="mode-field"><legend>How are you watching?</legend><div className="mode-grid">{modes.map(m=><label key={m.id} className={'mode-option '+(mode===m.id?'selected':'')}><input type="radio" name="mode" value={m.id} checked={mode===m.id} onChange={()=>changeMode(m.id)}/><span><strong>{m.label}</strong><small>{m.description}</small></span></label>)}</div></fieldset>
    {mode==='for-you'&&<div className="picker-state">
      {authLoading?<p role="status">Checking sign-in…</p>:!user?<><p>Sign in to receive recommendations from your saved favourites.</p><Link className="button button-primary" to="/account?returnTo=%2Fpick-a-movie">Sign in</Link></>:favoritesLoading?<p role="status">Loading your favourites…</p>:favoritesError?<><p role="alert">{favoritesError}</p><button onClick={retryFavorites}>Retry favourites</button></>:!favorites.length?<><p>Save at least one movie to get personalised recommendations.</p><Link to="/movies" className="button">Browse movies</Link></>:<p>Using {Math.min(20,favorites.length)} of your {favorites.length} saved films. Only movie titles, years, genres and IDs are sent for recommendations.</p>}
    </div>}
    {!unavailable&&<form className="picker-form" onSubmit={submit}>
      {mode==='together'?<fieldset><legend>What does each viewer enjoy?</legend>{viewers.map((value,i)=><div className="viewer-row" key={i}><label htmlFor={'viewer-'+i}>Viewer {i+1}</label><textarea id={'viewer-'+i} value={value} maxLength={500} required rows={2} disabled={busy} onChange={e=>setViewers(old=>old.map((v,j)=>j===i?e.target.value:v))} placeholder="Genres, mood, likes or dislikes"/>{i>=2&&<button type="button" disabled={busy} onClick={()=>setViewers(old=>old.filter((_,j)=>i!==j))}>Remove viewer {i+1}</button>}</div>)}{viewers.length<4&&<button type="button" disabled={busy} onClick={()=>setViewers(old=>[...old,''])}>Add viewer</button>}</fieldset>:<div><label htmlFor="preference">{mode==='alone'?'What are you in the mood for?':'Anything else you want to watch? (optional)'}</label><textarea id="preference" value={preference} required={mode==='alone'} maxLength={500} rows={3} disabled={busy} onChange={e=>setPreference(e.target.value)} placeholder="Something thought-provoking with an unexpected ending…"/></div>}
      <div className="constraint-grid"><div><label htmlFor="genre">Genre (optional)</label><select id="genre" value={genre} disabled={busy} onChange={e=>setGenre(e.target.value)}><option value="">Any genre</option>{genres.map(g=><option key={g}>{g}</option>)}</select></div><div><label htmlFor="runtime">Maximum runtime in minutes (optional)</label><input id="runtime" type="number" min={30} max={300} step={1} value={runtime} disabled={busy} onChange={e=>setRuntime(e.target.value)} placeholder="Any duration"/></div></div>
      <div className="picker-actions"><button className="button button-primary" type="submit" disabled={busy}>{busy?'Finding films…':error?'Retry recommendations':'Find movies'}</button>{busy&&<button type="button" onClick={stop}>Cancel</button>}</div>
    </form>}
    {busy&&<p role="status">Generating recommendations and checking movie details…</p>}
    {error&&<p role="alert">{error}</p>}
    {notice&&<p role="status">{notice}</p>}
    {submitted&&<section aria-labelledby="results-heading"><h2 id="results-heading">Your recommendations</h2><p role="status">{results.length} verified {results.length===1?'film':'films'} found.</p>{results.length>0&&<div className="movie-grid recommendation-grid">{results.map((item,i)=><MovieCard key={item.movie.id} movie={item.movie} reason={item.reason} priority={i<2}/>)}</div>}<p className="muted">AI explanations are suggestions, not guarantees of personal taste. <Link to="/movies">Browse more films</Link>.</p></section>}
  </section>;
}
