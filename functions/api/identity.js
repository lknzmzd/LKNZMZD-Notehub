import {identity} from '../../server/auth.js';
const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export async function onRequest({request,env}){if(request.method!=='GET')return reply({error:'Method not allowed'},405);if(env.NOTEHUB_CLOUD!=='enabled'||!env.NOTES_DB)return reply({error:'Cloud disabled'},503);const owner=await identity(request,env);if(!owner)return reply({error:'Unauthorized'},401);return reply({owner})}
