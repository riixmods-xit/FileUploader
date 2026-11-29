// ============================================================
// FILE: api/keys.js  →  https://ai.riixgetapis.vercel.app/api/keys
// CRUD API key. Format: riix_sk_ + 48 char base62.
// Storage: Vercel KV (atau Upstash Redis / Supabase)
// ============================================================
import { kv } from '@vercel/kv';

const PREFIX = 'riix_sk_';
const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

function genKey(){
  const a = new Uint8Array(48);
  crypto.getRandomValues(a);
  let out = PREFIX;
  for(let i=0;i<48;i++) out += CHARS[a[i] % 62];
  return out;
}

export default async function handler(req, res){
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
  if(req.method === 'OPTIONS') return res.status(200).end();

  if(req.method === 'POST'){
    const { label, model, limit } = req.body || {};
    const id = 'k_' + Date.now() + '_' + Math.random().toString(36).slice(2,8);
    const entry = {
      id, key: genKey(),
      label: label || 'unnamed',
      model: model || '*',
      limit: parseInt(limit) || 1000,
      requests: 0, tokens: 0,
      active: true,
      created: new Date().toISOString()
    };
    await kv.set('key:' + entry.key, entry);
    await kv.sadd('keys:all', entry.key);
    return res.status(200).json(entry);
  }

  if(req.method === 'GET'){
    const all = await kv.smembers('keys:all');
    const keys = [];
    for(const k of all){
      const e = await kv.get('key:' + k);
      if(e) keys.push(e);
    }
    keys.sort((a,b)=> new Date(b.created) - new Date(a.created));
    return res.status(200).json({ keys });
  }

  if(req.method === 'PATCH'){
    const id = req.query.id;
    const all = await kv.smembers('keys:all');
    for(const k of all){
      const e = await kv.get('key:' + k);
      if(e && e.id === id){
        e.active = !e.active;
        await kv.set('key:' + k, e);
        return res.status(200).json(e);
      }
    }
    return res.status(404).json({ error: 'not found' });
  }

  if(req.method === 'DELETE'){
    const id = req.query.id;
    const all = await kv.smembers('keys:all');
    for(const k of all){
      const e = await kv.get('key:' + k);
      if(e && e.id === id){
        await kv.del('key:' + k);
        await kv.srem('keys:all', k);
        return res.status(200).json({ deleted: id });
      }
    }
    return res.status(404).json({ error: 'not found' });
  }

  return res.status(405).json({ error: 'method not allowed' });
}
