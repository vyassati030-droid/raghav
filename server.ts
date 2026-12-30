import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Audio TTS requires v1beta API version with @google/genai SDK.
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const ALLOWED_VOICES = new Set(['Charon', 'Kore', 'Fenrir', 'Zephyr', 'Puck']);
const VOICE_STYLES: Record<string, string> = {
  Charon: 'Deep, calm, serene elderly Indian spiritual narrator reciting Hindi devotionally with warmth and measured pauses',
  Kore: 'Warm, gentle, soothing devotional Hindi voice with peaceful temple serenity and clear pronunciation',
  Fenrir: 'Resonant, steady, reverent traditional Hindi temple paath voice reciting sacred verses clearly',
  Zephyr: 'Soft, melodic, compassionate Hindi devotional voice speaking gently like evening bhajan recitation',
  Puck: 'Clear, uplifting, heartfelt Hindi devotional storyteller voice with respectful cadence',
};

// Bounded in-memory cache so repeated chants/verses play instantaneously
const MAX_CACHE_ENTRIES = 60;
const ttsCache = new Map<string, string>();

function setCache(key: string, value: string) {
  if (ttsCache.has(key)) {
    ttsCache.delete(key);
  } else if (ttsCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = ttsCache.keys().next().value;
    if (oldestKey) ttsCache.delete(oldestKey);
  }
  ttsCache.set(key, value);
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, hasKey: Boolean(process.env.GEMINI_API_KEY) });
});

app.post('/api/tts', async (req: Request, res: Response) => {
  try {
    const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const requestedVoice = typeof req.body?.voice === 'string' ? req.body.voice : 'Charon';
    const voice = ALLOWED_VOICES.has(requestedVoice) ? requestedVoice : 'Charon';
    const mode = req.body?.mode === 'bhajan' ? 'bhajan' : req.body?.mode === 'chalisa' ? 'chalisa' : 'teaching';

    if (!rawText) {
      res.status(400).json({ error: 'कृपया पढ़ने के लिए पाठ प्रदान करें।' });
      return;
    }

    if (rawText.length > 1800) {
      res.status(400).json({ error: 'पाठ बहुत लंबा है, कृपया एक समय में छोटा अंश सुनें।' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({ error: 'वॉइस सेवा अभी उपलब्ध नहीं है। आप नीचे दिए बटन से ब्राउज़र स्वर में सुन सकते हैं।' });
      return;
    }

    const cacheKey = `${voice}:${mode}:${rawText}`;
    const cached = ttsCache.get(cacheKey);
    if (cached) {
      res.json({ audioBase64: cached, mimeType: 'audio/wav', cached: true });
      return;
    }

    const styleSuffix =
      mode === 'chalisa'
        ? ' Recite in steady rhythmic devotional Hanuman Chalisa paath cadence.'
        : mode === 'bhajan'
          ? ' Recite softly with gentle melodic bhajan devotion and calm pauses.'
          : ' Speak calmly, warmly, and simply like heartfelt spiritual wisdom.';

    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.8-flash-lite-tts',
      input: [
        {
          type: 'text',
          text: rawText,
          annotations: [
            {
              type: 'speech_metadata',
              style: (VOICE_STYLES[voice] || VOICE_STYLES.Charon) + styleSuffix,
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language: 'hi-IN',
            voice,
          },
        ],
      },
      store: false,
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      res.status(502).json({ error: 'ऑडियो तैयार नहीं हो सका। कृपया फिर से प्रयास करें।' });
      return;
    }

    setCache(cacheKey, audio.data);
    res.json({
      audioBase64: audio.data,
      mimeType: audio.mime_type || 'audio/wav',
      cached: false,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('TTS error:', message);
    const status = message.includes('429') || message.includes('RESOURCE_EXHAUSTED') ? 429 : 502;
    res.status(status).json({
      error:
        status === 429
          ? 'अभी बहुत अधिक अनुरोध आ रहे हैं। कुछ क्षण बाद प्रयास करें या ब्राउज़र स्वर में सुनें।'
          : 'स्वर तैयार करने में कठिनाई आई। आप ब्राउज़र स्वर का उपयोग कर सकते हैं।',
    });
  }
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (req: Request, res: Response) => {
        if (req.path.startsWith('/api/')) {
          res.status(404).json({ error: 'Not found' });
          return;
        }
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Kainchi Dham server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
