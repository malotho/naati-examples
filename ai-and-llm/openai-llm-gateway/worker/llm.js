'use strict';
const http = require('http');

const WORKER_ID = process.env.WORKER_ID || 'gpu-worker-1';

const server = http.createServer((req, res) => {
  if (req.url === '/v1/models') {
    res.writeHead(200, {
      'Content-Type': 'application/json',
      'X-Inference-Worker': WORKER_ID,
    });
    res.end(JSON.stringify({
      object: 'list',
      data: [
        { id: 'naati-demo-7b', object: 'model', owned_by: WORKER_ID },
      ],
    }));
    return;
  }

  if (req.url === '/v1/chat/completions' && req.method === 'POST') {
    let raw = '';
    req.on('data', (chunk) => { raw += chunk; });
    req.on('end', () => {
      let body = {};
      try { body = JSON.parse(raw || '{}'); } catch (_) {}
      const tenant = req.headers['x-tenant-id'] || 'anonymous';
      const tier = req.headers['x-model-tier'] || 'default';
      const model = body.model || 'naati-demo-7b';
      const stream = body.stream !== false;
      const id = `chatcmpl-${WORKER_ID}-${Date.now()}`;

      if (!stream) {
        res.writeHead(200, {
          'Content-Type': 'application/json',
          'X-Inference-Worker': WORKER_ID,
        });
        res.end(JSON.stringify({
          id,
          object: 'chat.completion',
          model,
          choices: [{
            index: 0,
            message: {
              role: 'assistant',
              content: `Hello ${tenant} (${tier}) from ${WORKER_ID} behind naati!`,
            },
            finish_reason: 'stop',
          }],
        }));
        return;
      }

      res.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'X-Inference-Worker': WORKER_ID,
      });

      const tokens = ['Hello ', `${tenant} `, `(${tier}) `, 'streaming ', 'tokens ', 'from ', `${WORKER_ID} `, 'via ', 'naati!'];
      let i = 0;
      const timer = setInterval(() => {
        if (i < tokens.length) {
          const payload = {
            id,
            object: 'chat.completion.chunk',
            model,
            choices: [{ index: 0, delta: { content: tokens[i] }, finish_reason: null }],
          };
          res.write(`data: ${JSON.stringify(payload)}\n\n`);
          i += 1;
        } else {
          const finalPayload = {
            id,
            object: 'chat.completion.chunk',
            model,
            choices: [{ index: 0, delta: {}, finish_reason: 'stop' }],
          };
          res.write(`data: ${JSON.stringify(finalPayload)}\n\n`);
          res.write('data: [DONE]\n\n');
          clearInterval(timer);
          res.end();
        }
      }, 30);

      res.on('close', () => clearInterval(timer));
    });
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: { message: 'Not found' } }));
});

server.listen(8000, '0.0.0.0', () => {
  console.log(`Mock LLM worker ${WORKER_ID} listening on :8000`);
});
process.on('SIGTERM', () => process.exit(0));
