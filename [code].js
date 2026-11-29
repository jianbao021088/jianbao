export default async function handler(req, res) {
  const { code } = req.query;
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!redisUrl || !redisToken) return res.status(500).send('未配置');

  const getResponse = await fetch(`${redisUrl}/get/${code}`, {
    headers: { Authorization: `Bearer ${redisToken}` }
  });

  const data = await getResponse.json();
  const originalUrl = data.result;

  if (!originalUrl) return res.status(404).send('短链接不存在或已过期');
  res.redirect(302, originalUrl);
}
