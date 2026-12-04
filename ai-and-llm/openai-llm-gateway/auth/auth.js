'use strict';
const http = require('http');

const KEYS = {
  'Bearer sk-demo-alice': { tenant: 'alice', tier: 'pro' },
  'Bearer sk-demo-bob': { tenant: 'bob', tier: 'starter' },
};

const server = http.createServer((req, res) => {
  const auth = req.headers.authorization || '';
  const record = KEYS[auth];
  if (!record) {
    res.writeHead(401, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: { type: 'invalid_api_key', message: 'Invalid or missing Bearer token' } }));
    return;
  }
  res.writeHead(200, {
    'X-Tenant-Id': record.tenant,
    'X-Model-Tier': record.tier,
  });
  res.end();
});

server.listen(4000, '0.0.0.0', () => {
  console.log('LLM auth service listening on :4000');
});
process.on('SIGTERM', () => process.exit(0));
