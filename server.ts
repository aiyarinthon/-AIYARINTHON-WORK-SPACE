import 'dotenv/config';
import crypto from 'crypto';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  CATEGORIES,
  SAMPLE_DOCUMENTS,
  SAMPLE_QUICK_ACCESS_SYSTEMS,
  SAMPLE_WORKFLOWS,
} from './src/data/mockWorkspaceData.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '64kb' }));

// ---------------- Admin Auth & Session Helpers (Server-Side Only) ----------------
const SESSION_SIGNING_KEY =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? Buffer.from(process.env.SESSION_SECRET, 'utf8')
    : crypto.randomBytes(32);

interface ClaimedAdminHash {
  salt: string;
  hashHex: string;
}

let claimedAdminHash: ClaimedAdminHash | null = null;

const loginAttempts = new Map<string, number[]>();
const LOGIN_WINDOW_MS = 5 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 8;

function getClientIp(req: express.Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim();
  }
  return req.ip || 'unknown';
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (loginAttempts.get(ip) ?? []).filter((ts) => now - ts < LOGIN_WINDOW_MS);
  loginAttempts.set(ip, recent);
  return recent.length >= MAX_LOGIN_ATTEMPTS;
}

function recordFailedAttempt(ip: string): void {
  const now = Date.now();
  const recent = (loginAttempts.get(ip) ?? []).filter((ts) => now - ts < LOGIN_WINDOW_MS);
  recent.push(now);
  loginAttempts.set(ip, recent);
}

function clearAttempts(ip: string): void {
  loginAttempts.delete(ip);
}

function timingSafeCompareStrings(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const digestB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function verifyClaimedPassword(password: string, stored: ClaimedAdminHash): boolean {
  const derived = crypto.scryptSync(password, stored.salt, 64);
  const expected = Buffer.from(stored.hashHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function signAdminToken(): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + 2 * 60 * 60 * 1000; // 2 hours
  const payload = Buffer.from(
    JSON.stringify({
      sub: 'tm15078',
      role: 'admin',
      exp: expiresAt,
      jti: crypto.randomBytes(8).toString('hex'),
    }),
    'utf8'
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(payload)
    .digest('base64url');
  return { token: `${payload}.${sig}`, expiresAt };
}

function verifyAdminToken(authHeader: string | undefined): { sub: string; role: string } | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;

  const payload = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      sub?: string;
      role?: string;
      exp?: number;
    };
    if (!parsed.exp || Date.now() > parsed.exp || parsed.role !== 'admin' || !parsed.sub) {
      return null;
    }
    return { sub: parsed.sub, role: parsed.role };
  } catch {
    return null;
  }
}

app.get('/api/admin/status', (_req, res) => {
  const envPasscode = (process.env.ADMIN_PASSCODE ?? '').trim();
  const configured = envPasscode.length > 0 || claimedAdminHash !== null;
  res.json({
    needsSetup: !configured,
    configured,
  });
});

app.post('/api/admin/setup', (req, res) => {
  const envPasscode = (process.env.ADMIN_PASSCODE ?? '').trim();
  if (envPasscode.length > 0 || claimedAdminHash !== null) {
    res.status(409).json({ error: 'รหัสผ่านผู้ดูแลระบบถูกตั้งค่าไว้แล้ว กรุณาเข้าสู่ระบบด้วยรหัสผ่าน' });
    return;
  }

  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (password.length < 4 || password.length > 128) {
    res.status(400).json({ error: 'กรุณากำหนดรหัสผ่านความยาว 4–128 ตัวอักษร' });
    return;
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const hashHex = crypto.scryptSync(password, salt, 64).toString('hex');
  claimedAdminHash = { salt, hashHex };

  const { token, expiresAt } = signAdminToken();
  res.json({
    token,
    expiresAt,
    admin: { id: 'tm15078', name: 'AIYARINTHON (ตังเม)' },
  });
});

app.post('/api/admin/login', (req, res) => {
  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    res.status(429).json({ error: 'ลองเข้าสู่ระบบผิดหลายครั้งเกินไป กรุณารอสักครู่แล้วลองใหม่ค่ะ' });
    return;
  }

  const envPasscode = (process.env.ADMIN_PASSCODE ?? '').trim();
  if (envPasscode.length === 0 && claimedAdminHash === null) {
    res.status(400).json({ error: 'ยังไม่ได้ตั้งค่ารหัสผ่านผู้ดูแลระบบ กรุณาตั้งค่ารหัสผ่านครั้งแรกก่อนค่ะ' });
    return;
  }

  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!password || password.length > 128) {
    res.status(400).json({ error: 'กรุณากรอกรหัสผ่านให้ถูกต้อง' });
    return;
  }

  const isValid =
    envPasscode.length > 0
      ? timingSafeCompareStrings(password, envPasscode)
      : claimedAdminHash !== null && verifyClaimedPassword(password, claimedAdminHash);

  if (!isValid) {
    recordFailedAttempt(ip);
    res.status(401).json({ error: 'รหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง' });
    return;
  }

  clearAttempts(ip);
  const { token, expiresAt } = signAdminToken();
  res.json({
    token,
    expiresAt,
    admin: { id: 'tm15078', name: 'AIYARINTHON (ตังเม)' },
  });
});

app.get('/api/admin/dashboard', (req, res) => {
  const session = verifyAdminToken(req.headers.authorization);
  if (!session) {
    res.status(401).json({ error: 'ไม่มีสิทธิ์เข้าถึง กรุณาเข้าสู่ระบบผู้ดูแลก่อนค่ะ' });
    return;
  }

  res.json({
    admin: { id: session.sub, name: 'AIYARINTHON (ตังเม)' },
    stats: {
      categories: CATEGORIES.length,
      workflows: SAMPLE_WORKFLOWS.length,
      documents: SAMPLE_DOCUMENTS.length,
      systems: SAMPLE_QUICK_ACCESS_SYSTEMS.length,
    },
    mode: 'Phase 1 Demo Workspace',
  });
});

const KNOWLEDGE_CONTEXT = JSON.stringify({
  owner: 'AIYARINTHON (ตังเม) นักวิชาการสาธารณสุข',
  categories: CATEGORIES.map((c) => ({
    id: c.id,
    titleTh: c.titleTh,
    titleEn: c.titleEn,
    shortDesc: c.shortDesc,
    topics: c.topics,
  })),
  workflows: SAMPLE_WORKFLOWS.map((w) => ({
    id: w.id,
    title: w.title,
    categoryId: w.categoryId,
    objective: w.objective,
    scope: w.scope,
    duration: w.duration,
    troubleshooting: w.troubleshooting,
    requiredDocuments: w.requiredDocuments,
    steps: w.steps.map((s) => `${s.order}. ${s.title}: ${s.summary}`),
  })),
  documents: SAMPLE_DOCUMENTS.filter((d) => d.isPublicSafe).map((d) => ({
    id: d.id,
    title: d.title,
    kind: d.kind,
    categoryId: d.categoryId,
    description: d.description,
    fileFormat: d.fileFormat,
  })),
  systems: SAMPLE_QUICK_ACCESS_SYSTEMS.map((s) => ({
    id: s.id,
    name: s.name,
    categoryId: s.categoryId,
    description: s.description,
  })),
});

app.post('/api/ai-assistant', async (req, res) => {
  try {
    const rawQuery = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    if (!rawQuery) {
      res.status(400).json({ error: 'กรุณาพิมพ์คำถามหรือคำค้นหาก่อนค่ะ' });
      return;
    }
    if (rawQuery.length > 500) {
      res.status(400).json({ error: 'ข้อความค้นหายาวเกินไป (สูงสุด 500 ตัวอักษร)' });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(503).json({
        error: 'ยังไม่ได้ตั้งค่า GEMINI_API_KEY ใน Settings > Secrets จึงยังไม่สามารถเรียกผู้ช่วย AI ได้ในขณะนี้ค่ะ',
      });
      return;
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `คำถามหรือคำค้นหาจากผู้ใช้: "${rawQuery}"\n\nฐานข้อมูลองค์ความรู้ตัวอย่างในระบบ:\n${KNOWLEDGE_CONTEXT}`,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        systemInstruction:
          'คุณคือ "ผู้ช่วยตังเม (AIYARINTHON Assistant)" ประจำระบบ AIYARINTHON WORK SPACE สำหรับงานสาธารณสุข ' +
          'หน้าที่ของคุณคือช่วยผู้ร่วมงานค้นหาขั้นตอนการทำงาน คู่มือ เอกสาร หรือแนวทางแก้ปัญหาเฉพาะหน้า แม้ผู้ใช้จะพิมพ์คำไม่ครบ พิมพ์ผิด หรือถามเป็นภาษาพูด ' +
          'ตอบเป็นภาษาไทยที่สุภาพ น่ารัก กระชับ และเป็นมืออาชีพ โดยอ้างอิงเฉพาะข้อมูลที่มีอยู่ในฐานข้อมูลองค์ความรู้ตัวอย่างที่แนบมา ' +
          'ห้ามสร้าง URL ปลอม หรือแต่งข้อมูลผู้ป่วยส่วนบุคคล หากเรื่องใดอยู่นอกเหนือข้อมูลตัวอย่าง ให้แนะนำหมวดหมู่หรือขั้นตอนใกล้เคียงที่มีอยู่และบอกอย่างตรงไปตรงมา',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answer: {
              type: Type.STRING,
              description: 'คำแนะนำหรือคำตอบสั้นกระชับสำหรับแก้ปัญหาหรือชี้เป้างาน/เอกสารที่เกี่ยวข้อง (2-4 ประโยค)',
            },
            actionSteps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'ขั้นตอนแนะนำสั้นๆ 1-4 ข้อ เพื่อนำไปปฏิบัติต่อหรือแก้ปัญหา',
            },
            recommendedWorkflowIds: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'รหัส workflow.id ที่เกี่ยวข้องจากฐานข้อมูล',
            },
            recommendedDocumentIds: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'รหัส document.id ที่เกี่ยวข้องจากฐานข้อมูล',
            },
            recommendedSystemIds: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'รหัส system.id ที่เกี่ยวข้องจากฐานข้อมูล',
            },
            recommendedCategoryIds: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'รหัส category.id ที่เกี่ยวข้องจากฐานข้อมูล',
            },
          },
          required: [
            'answer',
            'actionSteps',
            'recommendedWorkflowIds',
            'recommendedDocumentIds',
            'recommendedSystemIds',
            'recommendedCategoryIds',
          ],
        },
      },
    });

    const jsonText = (response.text ?? '{}').trim();
    const parsed = JSON.parse(jsonText);
    res.json(parsed);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการเชื่อมต่อผู้ช่วย AI';
    res.status(502).json({ error: message });
  }
});

app.all('/api/*', (_req, res) => {
  res.status(404).json({ error: 'ไม่พบปลายทาง API ที่ร้องขอ' });
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
