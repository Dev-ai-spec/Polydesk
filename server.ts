import { GoogleGenAI, Modality, type LiveServerMessage } from '@google/genai';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth, type DecodedIdToken } from 'firebase-admin/auth';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { WebSocket, WebSocketServer } from 'ws';
import firebaseConfig from './firebase-applet-config.json';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

// Firebase Admin Auth (verifies ID tokens over HTTPS; zero IAM needed)
const adminApp = getApps().length
  ? getApp()
  : initializeApp({ projectId: firebaseConfig.projectId });
const adminAuth = getAuth(adminApp);

// Module-scope Gemini SDK clients
const apiKey = process.env.GEMINI_API_KEY || '';

const ai = new GoogleGenAI({
  apiKey,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const audioAi = new GoogleGenAI({
  apiKey,
  apiVersion: 'v1beta',
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const liveAi = new GoogleGenAI({
  apiKey,
  apiVersion: 'v1beta',
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

interface AuthenticatedRequest extends Request {
  user?: DecodedIdToken;
}

async function requireFirebaseAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Missing authentication token.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Unauthorized: Empty authentication token.' });
    return;
  }
  try {
    req.user = await adminAuth.verifyIdToken(token);
    next();
  } catch (err) {
    console.error('Firebase ID token verification failed:', err);
    res.status(401).json({ error: 'Unauthorized: Invalid or expired session token.' });
  }
}

type EmailTone = 'formal' | 'friendly' | 'concise';

interface ComposeEmailPayload {
  prompt?: string;
  tone?: EmailTone;
  language?: string;
  existingSubject?: string;
  existingBody?: string;
  replyContext?: {
    from?: string;
    subject?: string;
    snippet?: string;
  };
}

const TONE_GUIDANCE: Record<EmailTone, string> = {
  formal:
    'Use a polished, respectful, professional business tone with clear structure and courteous sign-off.',
  friendly:
    'Use a warm, approachable, conversational yet professional tone that builds rapport.',
  concise:
    'Use a direct, crisp, high-clarity tone with minimal filler and short scannable sentences.',
};

const LANGUAGE_NAMES: Record<string, string> = {
  en: 'English',
  es: 'Spanish',
  fr: 'French',
  de: 'German',
  hi: 'Hindi',
  ja: 'Japanese',
};

function buildComposePrompt(payload: ComposeEmailPayload, instructionText: string): string {
  const tone: EmailTone =
    payload.tone === 'formal' || payload.tone === 'friendly' || payload.tone === 'concise'
      ? payload.tone
      : 'formal';
  const langName = LANGUAGE_NAMES[payload.language || 'en'] || payload.language || 'English';

  const parts: string[] = [
    `Target email language: ${langName}.`,
    `Requested tone: ${tone}. ${TONE_GUIDANCE[tone]}`,
    `User instruction:\n${instructionText.trim()}`,
  ];

  if (payload.replyContext?.from || payload.replyContext?.subject || payload.replyContext?.snippet) {
    parts.push(
      `Original email context being replied to:\nFrom: ${payload.replyContext.from || ''}\nSubject: ${payload.replyContext.subject || ''}\nExcerpt: ${(payload.replyContext.snippet || '').slice(0, 1200)}`,
    );
  }

  if (payload.existingSubject?.trim() || payload.existingBody?.trim()) {
    parts.push(
      `Existing composer text (if user asks to refine or expand):\nSubject: ${payload.existingSubject || ''}\nBody: ${(payload.existingBody || '').slice(0, 1500)}`,
    );
  }

  return parts.join('\n\n');
}

async function generateStructuredEmailDraft(
  payload: ComposeEmailPayload,
  instructionText: string,
): Promise<{ subject: string; body: string }> {
  const interaction = await ai.interactions.create({
    model: 'gemini-4-hydrogen',
    system_instruction:
      'You are an expert multilingual executive email writer. Write clear, ready-to-send emails matching the requested language and tone. Return valid JSON with "subject" and "body" strings only. Do not wrap the body in markdown code fences or include placeholder bracket commentary unless genuinely needed.',
    input: buildComposePrompt(payload, instructionText),
    store: false,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          subject: {
            type: 'string',
            description: 'Clean email subject line.',
          },
          body: {
            type: 'string',
            description: 'Complete email message body with greeting and sign-off.',
          },
        },
        required: ['subject', 'body'],
      },
    },
  });

  const rawText = interaction.output_text?.trim() || '{}';
  const parsed = JSON.parse(rawText) as { subject?: string; body?: string };
  return {
    subject: (parsed.subject || '').trim(),
    body: (parsed.body || '').trim(),
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '25mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post(
    '/api/ai/compose-email',
    requireFirebaseAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error:
            'GEMINI_API_KEY is not configured. Add it in AI Studio Settings > Secrets to use AI email composition.',
        });
        return;
      }

      const body = (req.body || {}) as ComposeEmailPayload;
      const prompt = (body.prompt || '').trim();
      if (!prompt) {
        res.status(400).json({ error: 'Please provide instructions for the email draft.' });
        return;
      }

      try {
        const draft = await generateStructuredEmailDraft(body, prompt);
        res.json(draft);
      } catch (err) {
        console.error('AI compose-email error:', err);
        const msg = err instanceof Error ? err.message : 'Failed to generate email draft.';
        res.status(500).json({ error: msg });
      }
    },
  );

  app.post(
    '/api/ai/voice-draft',
    requireFirebaseAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error:
            'GEMINI_API_KEY is not configured. Add it in AI Studio Settings > Secrets to use voice drafting.',
        });
        return;
      }

      const body = (req.body || {}) as ComposeEmailPayload & {
        audioBase64?: string;
        mimeType?: string;
      };
      const audioBase64 = (body.audioBase64 || '').trim();
      const mimeType = (body.mimeType || 'audio/webm').split(';')[0].trim() || 'audio/webm';

      if (!audioBase64) {
        res.status(400).json({ error: 'No recorded audio was received.' });
        return;
      }

      try {
        // Step 1: Transcribe the recorded voice instruction
        const transcribeInteraction = await audioAi.interactions.create({
          model: 'gemini-3.5-transcribe',
          input: [
            {
              type: 'audio',
              data: audioBase64,
              mime_type: mimeType,
            },
            {
              type: 'text',
              text: 'Transcribe this spoken email instruction accurately in the speaker language.',
            },
          ],
          store: false,
        });

        const transcript = (transcribeInteraction.output_text || '').trim();
        if (!transcript) {
          res.status(422).json({
            error: 'Could not detect speech in the recording. Please try speaking closer to the mic.',
          });
          return;
        }

        // Step 2: Compose the structured email draft from the transcript + tone
        const draft = await generateStructuredEmailDraft(body, transcript);
        res.json({
          transcript,
          subject: draft.subject,
          body: draft.body,
        });
      } catch (err) {
        console.error('AI voice-draft error:', err);
        const msg = err instanceof Error ? err.message : 'Failed to process voice draft.';
        res.status(500).json({ error: msg });
      }
    },
  );

  const server = http.createServer(app);

  // Vite dev middleware vs production static assets
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true, watch: null, ws: { server } },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const wss = new WebSocketServer({ noServer: true });

  server.on('upgrade', async (request, socket, head) => {
    try {
      const url = new URL(request.url || '/', `http://${request.headers.host || 'localhost'}`);
      if (url.pathname !== '/ws/transcribe') {
        return;
      }

      const token = url.searchParams.get('token') || '';
      if (!token) {
        socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
        socket.destroy();
        return;
      }

      try {
        await adminAuth.verifyIdToken(token);
      } catch {
        socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
        socket.destroy();
        return;
      }

      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    } catch {
      socket.destroy();
    }
  });

  wss.on('connection', async (clientWs: WebSocket) => {
    if (!process.env.GEMINI_API_KEY) {
      clientWs.send(
        JSON.stringify({
          error:
            'GEMINI_API_KEY is not configured. Add it in AI Studio Settings > Secrets to use live dictation.',
        }),
      );
      clientWs.close();
      return;
    }

    let session: Awaited<ReturnType<typeof liveAi.live.connect>> | null = null;
    let isClosed = false;

    const safeSend = (payload: Record<string, unknown>) => {
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify(payload));
      }
    };

    try {
      session = await liveAi.live.connect({
        model: 'gemini-3.5-transcribe-live',
        config: {
          responseModalities: [Modality.TEXT],
          inputAudioTranscription: {},
        },
        callbacks: {
          onopen: () => {
            safeSend({ ready: true });
          },
          onmessage: (message: LiveServerMessage) => {
            const content = message.serverContent as
              | (LiveServerMessage['serverContent'] & {
                  interimInputTranscription?: { text?: string };
                })
              | undefined;

            if (content?.interimInputTranscription?.text) {
              safeSend({ interimTranscript: content.interimInputTranscription.text });
            }
            if (content?.inputTranscription?.text) {
              safeSend({ transcript: content.inputTranscription.text });
            }
          },
          onerror: (err: unknown) => {
            console.error('Gemini Live transcription error:', err);
            safeSend({ error: 'Live transcription stream encountered an error.' });
          },
          onclose: () => {
            if (!isClosed && clientWs.readyState === WebSocket.OPEN) {
              clientWs.close();
            }
          },
        },
      });
    } catch (err) {
      console.error('Failed to open live transcription session:', err);
      safeSend({
        error: err instanceof Error ? err.message : 'Unable to start live dictation session.',
      });
      clientWs.close();
      return;
    }

    clientWs.on('message', (raw) => {
      if (!session || isClosed) return;
      try {
        const parsed = JSON.parse(raw.toString()) as { audio?: string };
        if (parsed.audio) {
          session.sendRealtimeInput({
            audio: { data: parsed.audio, mimeType: 'audio/pcm;rate=16000' },
          });
        }
      } catch {
        // Ignore malformed non-JSON frames
      }
    });

    clientWs.on('close', () => {
      isClosed = true;
      try {
        session?.close();
      } catch {
        // ignore close errors
      }
    });
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`PolyDesk server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
