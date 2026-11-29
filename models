// ============================================================
// FILE: api/v1/models.js
// →  https://ai.riixgetapis.vercel.app/v1/models
// Return daftar model dalam format OpenAI
// ============================================================
export default async function handler(req, res){
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
  if(req.method === 'OPTIONS') return res.status(200).end();

  return res.status(200).json({
    object: 'list',
    data: [
      { id:'qwen2.5-0.5b', object:'model', owned_by:'riix', created: 1700000000 },
      { id:'qwen2.5-1.5b', object:'model', owned_by:'riix', created: 1700000000 },
      { id:'llama-3.2-1b', object:'model', owned_by:'riix', created: 1700000000 },
      { id:'llama-3.2-3b', object:'model', owned_by:'riix', created: 1700000000 }
    ]
  });
}
