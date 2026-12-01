import {createRemoteJWKSet,jwtVerify} from 'jose';
import {getStore} from '@netlify/blobs';
import {createHash} from 'node:crypto';
export const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json','cache-control':'no-store'}});
export const profiles=()=>getStore({name:'profiles',consistency:'strong'});
export async function identity(req){const token=req.headers.get('authorization');if(!token)return null;const domain=process.env.AUTH0_DOMAIN,audience=process.env.AUTH0_AUDIENCE;if(!domain||!audience||!token.startsWith('Bearer '))throw Error('Unauthorized');const issuer=`https://${domain}/`;const {payload}=await jwtVerify(token.slice(7),createRemoteJWKSet(new URL('.well-known/jwks.json',issuer)),{issuer,audience,algorithms:['RS256']});return createHash('sha256').update(payload.sub).digest('hex');}
export const clean=(s,n)=>typeof s==='string'?s.trim().slice(0,n):'';
export function publicProfile(p){return p&&!p.anonymous&&p.name?{name:p.name,bio:p.bio,location:p.location}:null;}
