import {profiles,json,publicProfile} from './identity.mjs';
export default async function(req){if(req.method!=='GET')return json({},405);const id=new URL(req.url).searchParams.get('id');if(!/^[a-f0-9]{64}$/.test(id||''))return json({},404);const p=publicProfile(await profiles().get(id,{type:'json'}));return p?json(p):json({error:'Profile is private'},404);}
