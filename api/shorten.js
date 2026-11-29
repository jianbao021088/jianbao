export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: '只支持 POST' });

  const { url } = req.body;
  if (!url) return res.status(400).json({ error: '缺少 url' });

  const code = Math.random().toString(36).substring(2, 8);
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!redisUrl || !redisToken) return res.status(500).json({ error: '未配置数据库' });

  const setResponse = await fetch(`${redisUrl}/set/${code}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${redisToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(url)
  });

  if (!setResponse.ok) return res.status(500).json({ error: '保存失败' });

  const domain = process.env.VERCEL_URL || 'localhost:3000';
  res.status(200).json({ shortUrl: `https://${domain}/${code}` });
    }
