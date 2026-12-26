import {env} from 'cloudflare:workers';
import {getAdmin} from '../../../admin-auth';
export async function DELETE(req:Request,{params}:{params:Promise<{key:string}>}){if(!await getAdmin())return new Response('Unauthorized',{status:401});if(req.headers.get('origin')!==new URL(req.url).origin)return new Response('Forbidden',{status:403});const {key}=await params;if(!/^[a-f0-9-]{36}$/i.test(key))return new Response('Invalid media key',{status:400});if(!env.BUCKET)return new Response('Storage unavailable',{status:503});await env.BUCKET.delete(key);return Response.json({ok:true});}
