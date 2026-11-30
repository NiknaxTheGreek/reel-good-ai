import {useEffect,useState} from 'react';
import {Link,useParams,useSearchParams} from 'react-router-dom';
import {getMovie} from '../services/movies';
import type {Movie} from '../types/movie';
import MoviePoster from '../components/MoviePoster';
import FavoriteButton from '../components/FavoriteButton';
export default function MovieDetailsPage(){
  const {movieId}=useParams();const [params]=useSearchParams();const [movie,setMovie]=useState<Movie|null>(null);const [busy,setBusy]=useState(true);const [error,setError]=useState('');const [retry,setRetry]=useState(0);
  useEffect(()=>{const c=new AbortController();setBusy(true);setMovie(null);setError('');if(!movieId||!/^tt\d{7,10}$/.test(movieId)){setBusy(false);return;}void getMovie(movieId,c.signal).then(r=>{if(!c.signal.aborted)setMovie(r.movie);}).catch(e=>{if(!c.signal.aborted)setError(e instanceof Error?e.message:'Could not load details.');}).finally(()=>{if(!c.signal.aborted)setBusy(false);});return()=>c.abort();},[movieId,retry]);
  const back=params.get('q')?'/movies?'+params.toString():'/movies';
  return <section><Link className="back-link" to={back}>← Back to movies</Link>{busy?<h1 role="status">Loading movie…</h1>:error?<><h1>Movie unavailable</h1><p role="alert">{error}</p><button onClick={()=>setRetry(n=>n+1)}>Retry</button></>:!movie?<h1>Movie not found</h1>:<div className="detail-layout"><MoviePoster key={movie.id} movie={movie} priority/><div><h1 tabIndex={-1}>{movie.title}</h1><p className="muted">{[movie.year,movie.genre,movie.runtime].filter(Boolean).join(' · ')}</p>{movie.director&&<p>Directed by {movie.director}</p>}<h2>Plot</h2><p>{movie.plot||'Plot unavailable.'}</p><FavoriteButton movie={movie}/><a className="button button-secondary" href={'https://www.imdb.com/title/'+movie.id+'/'} target="_blank" rel="noreferrer">View on IMDb ↗</a></div></div>}</section>;
}
