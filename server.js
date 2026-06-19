const express = require('express');
const fs = require('fs');
const path = require('path');
const { isPrivateIp } = require('./utils');

const app = express();
const PORT = process.env.PORT || 49240;
const CONFIG_PATH = process.env.CONFIG_PATH || '/data/config.json';

app.use(express.json());

// --- Config helpers ---
function readConfig() {
  try {
    return JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
  } catch {
    return { instances: [] };
  }
}

function writeConfig(cfg) {
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(cfg, null, 2));
}

// --- API ---
app.get('/api/config', (_req, res) => {
  res.json(readConfig());
});

app.post('/api/config', (req, res) => {
  const { instances } = req.body;
  if (!Array.isArray(instances)) return res.status(400).json({ error: 'instances must be array' });
  // Validate each instance URL is private
  for (const inst of instances) {
    if (!inst.name || !inst.url) return res.status(400).json({ error: 'each instance needs name and url' });
    try {
      if (!isPrivateIp(new URL(inst.url).hostname)) {
        return res.status(400).json({ error: `url must target a private/reserved IP: ${inst.url}` });
      }
    } catch {
      return res.status(400).json({ error: `invalid url: ${inst.url}` });
    }
  }
  writeConfig({ instances });
  res.json({ ok: true });
});

app.get('/api/metrics', async (req, res) => {
  const { url } = req.query;
  if (!url) return res.status(400).send('missing url param');
  // SSRF guard: only allow private/reserved IPs
  let hostname;
  try {
    hostname = new URL(url).hostname;
  } catch {
    return res.status(400).send('invalid url');
  }
  if (!isPrivateIp(hostname)) {
    return res.status(403).send('only private/reserved IPs are allowed');
  }
  try {
    const resp = await fetch(url, { signal: AbortSignal.timeout(5000) });
    const text = await resp.text();
    res.set('Content-Type', 'text/plain').send(text);
  } catch (e) {
    res.status(502).send(`fetch error: ${e.message}`);
  }
});

// --- Static ---
app.use(express.static(path.join(__dirname, 'public')));

app.listen(PORT, '0.0.0.0', () => {
  console.log(`mosdns-dashboard listening on :${PORT}`);
});
