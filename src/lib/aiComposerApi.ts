import { auth } from './firebase.ts';
import type { LocaleCode } from '../types/workspace.ts';

export type EmailTone = 'formal' | 'friendly' | 'concise';

export interface ReplyContextInput {
  from?: string;
  subject?: string;
  snippet?: string;
}

export interface ComposeEmailRequest {
  prompt: string;
  tone: EmailTone;
  language: LocaleCode;
  existingSubject?: string;
  existingBody?: string;
  replyContext?: ReplyContextInput;
}

export interface ComposeEmailResponse {
  subject: string;
  body: string;
}

export interface VoiceDraftResponse extends ComposeEmailResponse {
  transcript: string;
}

async function getFirebaseIdToken(): Promise<string> {
  await auth.authStateReady();
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in with Google to use AI writing tools.');
  }
  return user.getIdToken();
}

export async function composeEmailWithAi(
  payload: ComposeEmailRequest,
): Promise<ComposeEmailResponse> {
  const token = await getFirebaseIdToken();
  const res = await fetch('/api/ai/compose-email', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const data = (await res.json().catch(() => ({}))) as Partial<ComposeEmailResponse> & {
    error?: string;
  };
  if (!res.ok) {
    throw new Error(data.error || `Failed to compose email (${res.status}).`);
  }
  return {
    subject: data.subject ?? '',
    body: data.body ?? '',
  };
}

export async function generateVoiceEmailDraft(params: {
  audioBlob: Blob;
  tone: EmailTone;
  language: LocaleCode;
  existingSubject?: string;
  existingBody?: string;
  replyContext?: ReplyContextInput;
}): Promise<VoiceDraftResponse> {
  const token = await getFirebaseIdToken();
  const buffer = await params.audioBlob.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const audioBase64 = btoa(binary);

  const res = await fetch('/api/ai/voice-draft', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      audioBase64,
      mimeType: params.audioBlob.type || 'audio/webm',
      tone: params.tone,
      language: params.language,
      existingSubject: params.existingSubject,
      existingBody: params.existingBody,
      replyContext: params.replyContext,
    }),
  });

  const data = (await res.json().catch(() => ({}))) as Partial<VoiceDraftResponse> & {
    error?: string;
  };
  if (!res.ok) {
    throw new Error(data.error || `Failed to process voice draft (${res.status}).`);
  }
  return {
    transcript: data.transcript ?? '',
    subject: data.subject ?? '',
    body: data.body ?? '',
  };
}

function float32ToPcm16Base64(float32: Float32Array): string {
  const pcm16 = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i++) {
    const clamped = Math.max(-1, Math.min(1, float32[i]));
    pcm16[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
  }
  const bytes = new Uint8Array(pcm16.buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export interface LiveDictationController {
  stop: () => void;
}

export async function startLiveDictation(callbacks: {
  onReady: () => void;
  onInterim: (text: string) => void;
  onTranscript: (text: string) => void;
  onError: (message: string) => void;
  onClose: () => void;
}): Promise<LiveDictationController> {
  const token = await getFirebaseIdToken();
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      channelCount: 1,
      sampleRate: 16000,
      echoCancellation: true,
      noiseSuppression: true,
    },
  });

  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const ws = new WebSocket(
    `${protocol}//${window.location.host}/ws/transcribe?token=${encodeURIComponent(token)}`,
  );

  const audioCtx = new AudioContext({ sampleRate: 16000 });
  const source = audioCtx.createMediaStreamSource(stream);
  const processor = audioCtx.createScriptProcessor(4096, 1, 1);

  let stopped = false;

  const stop = () => {
    if (stopped) return;
    stopped = true;
    try {
      processor.disconnect();
      source.disconnect();
    } catch {
      // ignore disconnect errors
    }
    stream.getTracks().forEach((track) => track.stop());
    void audioCtx.close().catch(() => undefined);
    if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
      ws.close();
    }
    callbacks.onClose();
  };

  processor.onaudioprocess = (event) => {
    if (stopped || ws.readyState !== WebSocket.OPEN) return;
    const channelData = event.inputBuffer.getChannelData(0);
    const audioBase64 = float32ToPcm16Base64(channelData);
    ws.send(JSON.stringify({ audio: audioBase64 }));
  };

  ws.onmessage = (event) => {
    if (stopped) return;
    try {
      const data = JSON.parse(event.data as string) as {
        ready?: boolean;
        interimTranscript?: string;
        transcript?: string;
        error?: string;
      };
      if (data.ready) {
        callbacks.onReady();
      }
      if (data.interimTranscript) {
        callbacks.onInterim(data.interimTranscript);
      }
      if (data.transcript) {
        callbacks.onTranscript(data.transcript);
      }
      if (data.error) {
        callbacks.onError(data.error);
        stop();
      }
    } catch {
      // ignore non-JSON messages
    }
  };

  ws.onerror = () => {
    if (!stopped) {
      callbacks.onError('Live dictation connection interrupted.');
      stop();
    }
  };

  ws.onclose = () => {
    if (!stopped) {
      stop();
    }
  };

  source.connect(processor);
  processor.connect(audioCtx.destination);

  return { stop };
}
