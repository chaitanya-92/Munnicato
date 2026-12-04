export class ApiError extends Error {
 constructor(message:string,public readonly httpStatus:number){super(message);this.name='ApiError';}
}
export type Decoder<T>=(value:unknown)=>T;
export async function readJson<T>(path:string,decode:Decoder<T>,signal?:AbortSignal):Promise<T>{
 if(!path.startsWith('/api/')||path.includes('\\'))throw new Error('Invalid API path');
 const response=await fetch(path,{credentials:'same-origin',cache:'no-store',signal:signal??AbortSignal.timeout(20000)});
 const value:unknown=await response.json();
 if(!response.ok)throw new ApiError('Request unsuccessful',response.status);
 return decode(value);
}

