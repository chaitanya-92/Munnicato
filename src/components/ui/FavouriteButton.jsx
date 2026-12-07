import React,{createContext,useContext} from 'react';
import {Star} from 'lucide-react';
import {favouriteItem} from '../../config/favourites.js';
import '../../styles/favourites.css';
export const FavouritesContext=createContext(null);
export const useFavourites=()=>useContext(FavouritesContext);
export default function FavouriteButton({kind,item,title,compact=false}){const store=useFavourites();if(!store)return null;const entry=favouriteItem(kind,item,title);if(!entry)return null;const saved=Boolean(store.entries[entry.id]);return <button type="button" className={'btn btn-outline btn-sm muni-favourite'+(compact?' muni-favourite-icon':'')} aria-pressed={saved} aria-label={(saved?'Remove from favourites: ':'Add to favourites: ')+entry.title} title={saved?'Remove from favourites':'Add to favourites'} disabled={!store.ready||store.busy} onClick={()=>store.toggle(entry)}><Star size={16} fill={saved?'currentColor':'none'}/>{!compact&&<span>{saved?'Favourited':'Favourite'}</span>}</button>;}
export function FavouriteHeading({kind,item,title,as:Tag='h2'}){const store=useFavourites();const name=title||item.title||item.text||item.word;if(!store)return <Tag>{name}</Tag>;return <div className="muni-favourite-heading"><Tag>{name}</Tag><FavouriteButton kind={kind} item={item} title={title}/></div>;}
