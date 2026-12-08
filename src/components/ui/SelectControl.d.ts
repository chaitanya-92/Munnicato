import type {ReactElement,ReactNode} from 'react';
type Value=string|number|boolean;
type Option<T extends Value>={value:T;label:ReactNode;disabled?:boolean;description?:string};
type Base<T extends Value>={label:string;options?:Option<T>[];disabled?:boolean;className?:string;upward?:boolean;placeholder?:string;size?:'small'|'normal'};
export default function SelectControl<T extends Value>(props:Base<T>&({value:T;onChange:(value:T)=>void;multiple?:false}|{value:T[];onChange:(value:T[])=>void;multiple:true})):ReactElement;
