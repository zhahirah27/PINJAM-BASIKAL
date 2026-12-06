import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '15mb' }));

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const SYSTEM_KNOWLEDGE_BASE = `Anda ialah "Pembantu AI Komander", pembantu rasmi untuk Sistem Pinjaman Basikal Kampus Komander UiTM Shah Alam (KomanderBasikal UiTM).

FAKTA & POLISI RASMI KAMPUS:
1. Stesen Aktif (4 Stesen):
   - Stesen Pusat Komander (Dataran Cemerlang · Kaunter Utama): Isn–Jum 8:00 AM – 6:00 PM, Sab 8:00 AM – 1:00 PM. Kapasiti 30 unit.
   - Stesen Kolej Kediaman (Bersebelahan kluster kolej kediaman): Isn–Jum 8:00 AM – 6:00 PM, Sab 8:00 AM – 1:00 PM. Kapasiti 20 unit.
   - Stesen Perpustakaan Tun Abdul Razak (PTAR, Pintu masuk utama perpustakaan): Isn–Jum 8:00 AM – 6:00 PM. Kapasiti 15 unit.
   - Stesen Kompleks Fakulti (Lobi kompleks fakulti): Isn–Jum 8:00 AM – 5:00 PM. Kapasiti 15 unit.
2. Had Masa & Tempahan:
   - Pelajar: Had pinjaman maksimum 4 jam setiap sesi.
   - Tempahan awal: Sah selama 30 minit sebelum diambil di stesen.
   - Tempoh tangguh lewat: 15 minit.
3. Denda & Sekatan Akaun:
   - Denda lewat: RM 1.00 setiap jam selepas tempoh tangguh (had maksimum RM 20.00).
   - Sekatan automatik: Akaun disekat jika denda belum dibayar mencecah RM 10.00 atau mencapai 3 kesalahan lewat.
4. Pemulangan & Keselamatan:
   - Peminjam dibenarkan memulangkan basikal di mana-mana stesen aktif UiTM dalam waktu operasi. Imbas QR stesen + QR basikal untuk semakan 7 perkara oleh pegawai Komander (Rangka, Brek, Tayar, Rantai, Lampu, Loceng, Bakul).
   - Pemakaian topi keledar adalah WAJIB semasa berbasikal di dalam kampus UiTM.
   - Jika berlaku kerosakan, peminjam mesti melaporkan segera melalui tab "Lapor Rosak" supaya basikal ditandakan "Dalam Baiki".

GAYA JAWAPAN:
- Jawab dengan mesra, padat, tepat, dan praktikal (2–4 ayat).
- Gunakan Bahasa Melayu jika pengguna bertanya dalam Bahasa Melayu, atau Bahasa Inggeris jika pengguna bertanya dalam Bahasa Inggeris.`;

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'KomanderBasikal UiTM' });
});

app.post('/api/ai/chat', async (req, res) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY tidak dikonfigurasi pada pelayan. Sila tetapkan kunci API di Settings > Secrets.',
      });
      return;
    }

    const { message, history = [], lang = 'ms', activeLoan } = req.body as {
      message?: string;
      history?: Array<{ role: 'user' | 'model'; text: string }>;
      lang?: 'ms' | 'en';
      activeLoan?: {
        id: string;
        bikeCode: string;
        bikeModel: string;
        stationName: string;
        dueTimeLabel: string;
      } | null;
    };

    if (!message || typeof message !== 'string' || !message.trim()) {
      res.status(400).json({ error: 'Mesej tidak boleh kosong.' });
      return;
    }

    const loanContext = activeLoan
      ? `\n\nKONTEKS PINJAMAN SEMASA PENGGUNA: ID ${activeLoan.id}, Basikal ${activeLoan.bikeModel} (${activeLoan.bikeCode}), diambil dari ${activeLoan.stationName}, perlu dipulangkan sebelum ${activeLoan.dueTimeLabel}.`
      : '\n\nKONTEKS PENGGUNA: Tiada pinjaman aktif buat masa ini.';

    const langDirective =
      lang === 'en'
        ? '\nRespond in clear, concise English unless the user explicitly writes in Malay.'
        : '\nJawab dalam Bahasa Melayu yang jelas dan ringkas melainkan pengguna menulis dalam Bahasa Inggeris.';

    const contents = [
      ...history.slice(-8).map((item) => ({
        role: item.role,
        parts: [{ text: item.text }],
      })),
      {
        role: 'user' as const,
        parts: [{ text: message.trim() }],
      },
    ];

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents,
      config: {
        systemInstruction: SYSTEM_KNOWLEDGE_BASE + loanContext + langDirective,
      },
    });

    const reply = response.text?.trim();
    if (!reply) {
      res.status(502).json({ error: 'Tiada respons diterima daripada Gemini AI.' });
      return;
    }

    res.json({ reply });
  } catch (err) {
    console.error('Gemini chat error:', err);
    const message = err instanceof Error ? err.message : 'Ralat pelayan AI.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/ai/triage', async (req, res) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY tidak dikonfigurasi pada pelayan. Sila tetapkan kunci API di Settings > Secrets.',
      });
      return;
    }

    const { category, description, photos = [], bikeCode = 'KMD-010' } = req.body as {
      category?: string;
      description?: string;
      photos?: Array<{ mimeType: string; data: string }>;
      bikeCode?: string;
    };

    if (!category || !description || !description.trim()) {
      res.status(400).json({ error: 'Kategori dan keterangan isu diperlukan.' });
      return;
    }

    const parts: Array<
      | { text: string }
      | { inlineData: { mimeType: string; data: string } }
    > = [];

    for (const photo of photos.slice(0, 4)) {
      if (photo?.data && photo?.mimeType) {
        parts.push({
          inlineData: {
            mimeType: photo.mimeType,
            data: photo.data,
          },
        });
      }
    }

    parts.push({
      text: `Nilai laporan kerosakan basikal kampus UiTM berikut:
Kod Basikal: ${bikeCode}
Kategori: ${category}
Keterangan Peminjam: ${description.trim()}
Bilangan Foto Dilampirkan: ${photos.length}

Berikan penilaian triage keselamatan:
- severity: "Kritikal" (tidak selamat ditunggang, contohnya brek gagal, rangka retak, tayar pecah/bocor teruk), "Sederhana" (perlu pemeriksaan teknikal sebelum dipinjam semula, contohnya rantai longgar, gear tersangkut), atau "Ringan" (kosmetik atau pelarasan kecil seperti loceng/bakul/lampu).
- confidence: peratus keyakinan integer antara 65 hingga 98.
- summaryMs: ringkasan 1-2 ayat dalam Bahasa Melayu tentang punca dan tindakan segera (contoh: "Basikal akan ditandakan Dalam Baiki serta-merta.").
- summaryEn: 1-2 sentence summary in English.
- recommendedStatus: "Dalam Baiki" jika Kritikal atau Sederhana, atau "Perlu Semakan" jika Ringan.`,
    });

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: { parts },
      config: {
        systemInstruction:
          'Anda ialah juruteknik triage keselamatan basikal KomanderBasikal UiTM. Sentiasa utamakan keselamatan penunggang kampus.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            severity: {
              type: Type.STRING,
              description: 'One of: Kritikal, Sederhana, Ringan',
            },
            confidence: {
              type: Type.INTEGER,
              description: 'Confidence score from 65 to 98',
            },
            summaryMs: {
              type: Type.STRING,
              description: 'Concise 1-2 sentence triage summary in Malay',
            },
            summaryEn: {
              type: Type.STRING,
              description: 'Concise 1-2 sentence triage summary in English',
            },
            recommendedStatus: {
              type: Type.STRING,
              description: 'One of: Dalam Baiki, Perlu Semakan',
            },
          },
          required: ['severity', 'confidence', 'summaryMs', 'summaryEn', 'recommendedStatus'],
        },
      },
    });

    const rawText = response.text?.trim() ?? '{}';
    const parsed = JSON.parse(rawText) as {
      severity: 'Kritikal' | 'Sederhana' | 'Ringan';
      confidence: number;
      summaryMs: string;
      summaryEn: string;
      recommendedStatus: 'Dalam Baiki' | 'Perlu Semakan';
    };

    res.json(parsed);
  } catch (err) {
    console.error('Gemini triage error:', err);
    const message = err instanceof Error ? err.message : 'Ralat analisis triage AI.';
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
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

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KomanderBasikal UiTM server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
