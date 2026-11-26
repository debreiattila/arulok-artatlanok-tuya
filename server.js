import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { TuyaContext } from '@tuya/tuya-connector-nodejs';

const required = ['TUYA_ACCESS_ID', 'TUYA_ACCESS_SECRET', 'TUYA_IR_DEVICE_ID', 'TUYA_IR_REMOTE_ID', 'APP_API_KEY'];
const missing = required.filter((name) => !process.env[name]);
if (missing.length) {
  console.error(`Hiányzó környezeti változók: ${missing.join(', ')}`);
  process.exit(1);
}

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '10kb' }));
app.use(cors({ origin: true, methods: ['GET', 'POST'], allowedHeaders: ['Content-Type', 'X-App-Key'] }));
app.use(rateLimit({ windowMs: 60_000, limit: 60, standardHeaders: 'draft-7', legacyHeaders: false }));

const tuya = new TuyaContext({
  baseUrl: process.env.TUYA_BASE_URL || 'https://openapi.tuyaeu.com',
  accessKey: process.env.TUYA_ACCESS_ID,
  secretKey: process.env.TUYA_ACCESS_SECRET
});

function requireAppKey(req, res, next) {
  const supplied = req.get('X-App-Key') || '';
  const expected = process.env.APP_API_KEY || '';
  const a = Buffer.from(supplied);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !a.length || !a.equals(b)) {
    return res.status(401).json({ ok: false, error: 'Érvénytelen alkalmazáskulcs.' });
  }
  next();
}

app.get('/health', (_req, res) => res.json({ ok: true, service: 'arulok-artatlanok-tuya' }));

app.get('/api/ir/actions', requireAppKey, (_req, res) => {
  const actions = Object.keys(process.env)
    .filter((name) => name.startsWith('IR_CODE_') && process.env[name])
    .map((name) => name.slice('IR_CODE_'.length).toLowerCase());
  res.json({ ok: true, actions });
});

app.post('/api/ir/send', requireAppKey, async (req, res) => {
  try {
    const action = String(req.body?.action || '').trim().toUpperCase();
    if (!/^[A-Z0-9_]{1,32}$/.test(action)) {
      return res.status(400).json({ ok: false, error: 'Hibás műveletnév.' });
    }
    const code = process.env[`IR_CODE_${action}`];
    if (!code) return res.status(404).json({ ok: false, error: `Nincs beállítva ilyen IR-művelet: ${action}` });

    const path = `/v2.0/infrareds/${encodeURIComponent(process.env.TUYA_IR_DEVICE_ID)}/remotes/${encodeURIComponent(process.env.TUYA_IR_REMOTE_ID)}/learning-codes`;
    const result = await tuya.request({ method: 'POST', path, body: { code } });
    if (result?.success === false || result?.result === false) {
      console.error('Tuya API elutasította a parancsot:', result?.code, result?.msg);
      return res.status(502).json({ ok: false, error: 'A Tuya nem fogadta el a parancsot.', code: result?.code });
    }
    return res.json({ ok: true, action, result: result?.result ?? true });
  } catch (error) {
    console.error('IR küldési hiba:', error?.message || error);
    return res.status(502).json({ ok: false, error: 'Nem sikerült elküldeni az infravörös parancsot.' });
  }
});

const port = Number(process.env.PORT || 3000);
app.listen(port, '0.0.0.0', () => console.log(`Tuya háttérszerver elindult a ${port} porton.`));
