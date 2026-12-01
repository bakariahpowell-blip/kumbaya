import {identity,profiles,publicProfile} from './identity.mjs';
import { getStore } from '@netlify/blobs';
import { randomUUID } from 'node:crypto';
const cats=['Encouragement','Advice & guidance','Practical help','Someone to listen','Prayer'];
const response=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json','cache-control':'no-store'}});
export default async function(req){try{
 const store=getStore({name:'community',consistency:'strong'});
 if(req.method==='GET'){const rows=[];for await(const page of store.list({paginate:true})){for(const b of page.blobs)rows.push(await store.get(b.key,{type:'json'}));}const visible=[];for(const r of rows.filter(Boolean)){if(r.type==='report'||r.type==='prayer')continue;const {owner,author,...safe}=r;if(owner&&author){const p=publicProfile(await profiles().get(owner,{type:'json'}));if(p)safe.author={id:owner,name:p.name};}visible.push(safe);}return response(visible);}
 if(req.method!=='POST')return response({error:'Method not allowed'},405);
 if((await req.clone().text()).length>12000)return response({error:'Too large'},413);
 let owner;try{owner=await identity(req)}catch{return response({error:'Session expired. Sign in again.'},401)} const d=await req.json();const clean=(s,n)=>typeof s==='string'?s.trim().slice(0,n):'';
 const text=clean(d.text,1000),place=clean(d.place,60),target=clean(d.target,80);
 if(d.type==='request'||d.type==='reply'||d.type==='uplifting'){
 if(!text||/https?:\/\/|www\.|[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:\d[\s().+-]*){8,}/i.test(text+' '+place))return response({error:'Please remove links and personal contact details.'},400);
 }
 let row={id:randomUUID(),created:Date.now(),type:d.type};
 if(d.type==='request'){const selected=Array.isArray(d.cats)?d.cats.filter(c=>cats.includes(c)):[];if(!selected.length)return response({error:'Select a category'},400);Object.assign(row,{text,place:place||'Somewhere in the world',cats:selected});}
 else if(d.type==='uplifting'){Object.assign(row,{text,place:place||'Somewhere in the world',cats:['Prayer'],kind:'uplifting'});}
 else if(d.type==='reply'||d.type==='prayer'||d.type==='report'){if(!/^[a-zA-Z0-9-]{1,80}$/.test(target))return response({error:'Invalid target'},400);Object.assign(row,{target,...(d.type==='reply'?{text}:{})});}
 else return response({error:'Invalid action'},400);
 if(owner){row.owner=owner;const p=publicProfile(await profiles().get(owner,{type:'json'}));if(p&&d.anonymous!==true)row.author=true;}await store.setJSON(row.id,row);const {owner:privateOwner,author,...safe}=row;if(author){const p=publicProfile(await profiles().get(owner,{type:'json'}));if(p)safe.author={id:owner,name:p.name};}return response(safe,201);
 }catch(e){return response({error:'Community storage unavailable. Please try again.'},503);}};
