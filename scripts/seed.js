/* eslint-disable */
async function main() {
  const base = process.env.BASE_URL || 'http://localhost:3000';
  const username = process.argv[2] || 'wangbin';
  const count = parseInt(process.argv[3] || '100', 10);
  const password = process.argv[4] || 'nav12345!';
  function json(method, path, body, cookie) {
    const headers = { 'content-type': 'application/json' };
    if (cookie) headers['cookie'] = cookie;
    return fetch(base + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  }
  let cookie = '';
  let res = await json('POST', '/api/register', { username, password });
  if (res.status === 409) {
    res = await json('POST', '/api/login', { username, password });
  }
  const setCookie = res.headers.get('set-cookie') || '';
  const tokenMatch = setCookie.match(/token=([^;]+)/);
  if (!tokenMatch) {
    throw new Error('no token cookie');
  }
  cookie = `token=${tokenMatch[1]}`;
  const catRes = await json('POST', '/api/categories', { name: '批量导入' }, cookie);
  if (!catRes.ok) {
    const t = await catRes.text();
    throw new Error(`create category failed: ${catRes.status} ${t}`);
  }
  const catJson = await catRes.json();
  const catId = catJson.id;
  for (let i = 1; i <= count; i++) {
    const title = `站点 ${String(i).padStart(3, '0')}`;
    const url = `https://example.com/${String(i).padStart(3, '0')}`;
    const description = `批量导入样例 #${i}`;
    // ignore errors to continue
    try {
      const lr = await json('POST', '/api/links', { title, url, description, category_id: catId }, cookie);
      if (!lr.ok) {
        const tt = await lr.text();
        console.error('link create failed', lr.status, tt);
      }
    } catch {}
  }
  const out = await json('GET', '/api/categories', undefined, cookie);
  const data = await out.json();
  console.log(JSON.stringify(data, null, 2));
}

main().catch(err => { console.error(err); process.exit(1); });
