import React,{useCallback,useEffect,useMemo,useRef,useState} from 'react';
import {FavouritesContext} from '../../../src/components/ui/FavouriteButton.jsx';
import {favouriteItem,toggleFavourite} from '../../../src/config/favourites.js';
import {BUILTIN_QUESTIONS} from '../../../src/config/questionAcademy.js';
import {readState,writeState} from './storage.js';
const KEY='favourites-v1';
export default function FavouritesProvider({children}){
 const [entries,setEntries]=useState({}),[ready,setReady]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const current=useRef({}),locked=useRef(false);
 useEffect(()=>{let live=true;(async()=>{const saved=await readState(KEY);let next=saved&&typeof saved==='object'&&!Array.isArray(saved)?saved:{};
 if(saved==null){const old=await readState('questions');for(const q of [...BUILTIN_QUESTIONS,...(old?.questions||[])])if(old?.progress?.[q.id]?.bookmarked){const entry=favouriteItem('question',q);if(entry)next[entry.id]={...entry,savedAt:new Date().toISOString()};}await writeState(KEY,next);}
 if(live){current.current=next;setEntries(next);setReady(true);}})().catch(e=>{if(live)setError('Could not load favourites: '+String(e));});return()=>{live=false;};},[]);
 const toggle=useCallback(async(entry)=>{if(!ready||locked.current||!entry)return false;locked.current=true;setBusy(true);setError('');const previous=current.current,next=toggleFavourite(previous,entry);try{await writeState(KEY,next);current.current=next;setEntries(next);return true;}catch(e){setError('Could not save favourite: '+String(e));return false;}finally{locked.current=false;setBusy(false);}},[ready]);
 const store=useMemo(()=>({entries,ready,busy,toggle,error}),[entries,ready,busy,toggle,error]);
 return <FavouritesContext.Provider value={store}>{error&&<div className="favourites-error" role="alert">{error}</div>}{children}</FavouritesContext.Provider>;
}
