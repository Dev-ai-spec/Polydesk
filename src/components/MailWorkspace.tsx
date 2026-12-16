import {
  Archive,
  Inbox,
  Mail,
  MailOpen,
  Mic,
  MicOff,
  Paperclip,
  PenSquare,
  Radio,
  RefreshCw,
  Reply,
  Search,
  Send,
  Sparkles,
  Square,
  Star,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { getTranslations } from '../i18n/translations.ts';
import {
  composeEmailWithAi,
  generateVoiceEmailDraft,
  startLiveDictation,
  type EmailTone,
  type LiveDictationController,
  type ReplyContextInput,
} from '../lib/aiComposerApi.ts';
import { findGlossaryMatches } from '../lib/docParsers.ts';
import {
  fetchGmailMessageDetail,
  fetchGmailMessages,
  GmailAuthError,
  modifyGmailMessageLabels,
  sendGmailMessage,
  trashGmailMessage,
} from '../lib/gmailApi.ts';
import type {
  EmailTemplate,
  GmailFolder,
  GmailMessageDetail,
  GmailMessageSummary,
  GlossaryTerm,
  LocaleCode,
} from '../types/workspace.ts';
import { ConfirmModal } from './ConfirmModal.tsx';
import { HighlightedText } from './HighlightedText.tsx';

export interface ComposeDraft {
  to: string;
  cc: string;
  subject: string;
  body: string;
  threadId?: string;
  inReplyTo?: string;
  replyContext?: ReplyContextInput;
}

interface MailWorkspaceProps {
  locale: LocaleCode;
  accessToken: string | null;
  glossaryTerms: GlossaryTerm[];
  templates: EmailTemplate[];
  externalDraft: ComposeDraft | null;
  onClearExternalDraft: () => void;
  onAuthExpired: () => void;
  onReauthClick: () => void;
}

function formatShortDate(ts: number, locale: LocaleCode): string {
  try {
    return new Intl.DateTimeFormat(locale, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ts));
  } catch {
    return new Date(ts).toLocaleDateString();
  }
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatTimer(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function extractSenderName(fromHeader: string): string {
  const match = fromHeader.match(/^"?([^"<]+)"?\s*<[^>]+>/);
  if (match && match[1].trim()) return match[1].trim();
  return fromHeader.replace(/[<>]/g, '').trim();
}

interface SwipeableEmailRowProps {
  msg: GmailMessageSummary;
  isSelected: boolean;
  locale: LocaleCode;
  canArchive: boolean;
  starLabel: string;
  archiveLabel: string;
  trashLabel: string;
  onSelect: () => void;
  onToggleStar: () => void;
  onSwipeLeftAction: () => void;
}

function SwipeableEmailRow({
  msg,
  isSelected,
  locale,
  canArchive,
  starLabel,
  archiveLabel,
  trashLabel,
  onSelect,
  onToggleStar,
  onSwipeLeftAction,
}: SwipeableEmailRowProps) {
  const [offsetX, setOffsetX] = useState(0);
  const [isSwiping, setIsSwiping] = useState(false);
  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    axis: 'none' | 'x' | 'y';
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    axis: 'none',
  });

  const reset = () => {
    dragRef.current.active = false;
    dragRef.current.axis = 'none';
    setIsSwiping(false);
    setOffsetX(0);
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse') return;
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      axis: 'none',
    };
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const s = dragRef.current;
    if (!s.active || s.pointerId !== e.pointerId) return;
    const dx = e.clientX - s.startX;
    const dy = e.clientY - s.startY;
    if (s.axis === 'none') {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (Math.abs(dx) > Math.abs(dy) * 1.25) {
        s.axis = 'x';
        setIsSwiping(true);
      } else {
        s.axis = 'y';
        return;
      }
    }
    if (s.axis === 'x') {
      setOffsetX(Math.max(-96, Math.min(96, dx * 0.72)));
    }
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const s = dragRef.current;
    if (!s.active || s.pointerId !== e.pointerId) return;
    const finalDx = e.clientX - s.startX;
    const wasX = s.axis === 'x';
    reset();
    if (!wasX) return;
    if (finalDx >= 68) {
      onToggleStar();
    } else if (finalDx <= -68) {
      onSwipeLeftAction();
    }
  };

  return (
    <li className="relative overflow-hidden" data-swipe-ignore="true">
      {/* Left/Right swipe action reveals */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 flex items-center justify-between px-5 text-xs font-medium pointer-events-none transition-opacity ${
          Math.abs(offsetX) > 6 ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div
          className={`flex items-center gap-1.5 text-amber-600 dark:text-amber-400 transition-transform ${
            offsetX > 48 ? 'scale-105' : 'scale-95'
          }`}
        >
          <Star className="w-4 h-4 fill-current" />
          <span>{starLabel}</span>
        </div>
        <div
          className={`flex items-center gap-1.5 ${
            canArchive
              ? 'text-zinc-700 dark:text-zinc-200'
              : 'text-red-600 dark:text-red-400'
          } transition-transform ${offsetX < -48 ? 'scale-105' : 'scale-95'}`}
        >
          <span>{canArchive ? archiveLabel : trashLabel}</span>
          {canArchive ? <Archive className="w-4 h-4" /> : <Trash2 className="w-4 h-4" />}
        </div>
      </div>

      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={reset}
        onClick={onSelect}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect();
          }
        }}
        style={{
          transform: offsetX !== 0 ? `translateX(${offsetX}px)` : undefined,
          transition: isSwiping ? 'none' : 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className={`relative w-full text-left px-5 py-3.5 cursor-pointer transition-colors touch-pan-y active:scale-[0.995] ${
          isSelected
            ? 'bg-white dark:bg-[#191C22] surface-25d'
            : 'bg-zinc-50 dark:bg-[#0D0E11] hover:bg-zinc-100/80 dark:hover:bg-[#14161B]'
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-1">
          <span
            className={`text-xs truncate ${
              msg.isUnread
                ? 'font-semibold text-zinc-950 dark:text-white'
                : 'font-medium text-zinc-700 dark:text-zinc-300'
            }`}
          >
            {extractSenderName(msg.from)}
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[11px] font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
              {formatShortDate(msg.timestampMs, locale)}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleStar();
              }}
              aria-label={starLabel}
              className={`p-0.5 rounded transition-transform active:scale-90 ${
                msg.isStarred
                  ? 'text-amber-500'
                  : 'text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200'
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${msg.isStarred ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>
        <p
          className={`text-sm truncate mb-0.5 ${
            msg.isUnread
              ? 'font-semibold text-zinc-900 dark:text-zinc-100'
              : 'font-medium text-zinc-800 dark:text-zinc-200'
          }`}
        >
          {msg.subject}
        </p>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-1">{msg.snippet}</p>
      </div>
    </li>
  );
}

export function MailWorkspace({
  locale,
  accessToken,
  glossaryTerms,
  templates,
  externalDraft,
  onClearExternalDraft,
  onAuthExpired,
  onReauthClick,
}: MailWorkspaceProps) {
  const t = getTranslations(locale);

  const [folder, setFolder] = useState<GmailFolder>('INBOX');
  const [searchInput, setSearchInput] = useState('');
  const [activeQuery, setActiveQuery] = useState('');
  const [messages, setMessages] = useState<GmailMessageSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<GmailMessageDetail | null>(null);
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [isMutating, setIsMutating] = useState(false);

  // Speech synthesis (read-aloud)
  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Composer state
  const [isComposing, setIsComposing] = useState(false);
  const [draft, setDraft] = useState<ComposeDraft>({
    to: '',
    cc: '',
    subject: '',
    body: '',
  });
  const [selectedTemplateId, setSelectedTemplateId] = useState('');

  // AI & Voice Composer state
  const [tone, setTone] = useState<EmailTone>('formal');
  const [aiPrompt, setAiPrompt] = useState('');
  const [isAiDrafting, setIsAiDrafting] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [lastVoiceTranscript, setLastVoiceTranscript] = useState<string | null>(null);

  // Live Dictation state (WebSocket -> gemini-3.5-transcribe-live)
  const [liveDictationState, setLiveDictationState] = useState<'idle' | 'connecting' | 'listening'>(
    'idle',
  );
  const [interimTranscript, setInterimTranscript] = useState('');
  const liveDictationRef = useRef<LiveDictationController | null>(null);

  // Voice-to-Email Draft state (MediaRecorder -> gemini-3.5-transcribe + gemini-4-hydrogen)
  const [voiceDraftState, setVoiceDraftState] = useState<'idle' | 'recording' | 'processing'>('idle');
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaChunksRef = useRef<Blob[]>([]);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const timerIntervalRef = useRef<number | null>(null);

  // Confirmation dialogs
  const [confirmSendOpen, setConfirmSendOpen] = useState(false);
  const [confirmTrashTarget, setConfirmTrashTarget] = useState<{
    id: string;
    subject: string;
    from: string;
  } | null>(null);

  const cleanupAudioSessions = useCallback(() => {
    if (liveDictationRef.current) {
      liveDictationRef.current.stop();
      liveDictationRef.current = null;
    }
    setLiveDictationState('idle');
    setInterimTranscript('');

    if (timerIntervalRef.current !== null) {
      window.clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore stop error
      }
    }
    mediaRecorderRef.current = null;
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    setVoiceDraftState('idle');
    setRecordingSeconds(0);
  }, []);

  useEffect(() => {
    if (externalDraft) {
      setDraft(externalDraft);
      setAiError(null);
      setLastVoiceTranscript(null);
      setIsComposing(true);
      onClearExternalDraft();
    }
  }, [externalDraft, onClearExternalDraft]);

  useEffect(() => {
    return () => {
      cleanupAudioSessions();
      if (canSpeak) {
        window.speechSynthesis.cancel();
      }
    };
  }, [canSpeak, cleanupAudioSessions]);

  const closeComposer = () => {
    cleanupAudioSessions();
    setIsComposing(false);
    setAiError(null);
  };

  const loadMessages = useCallback(async () => {
    if (!accessToken) return;
    setIsLoadingList(true);
    setListError(null);
    try {
      const items = await fetchGmailMessages(accessToken, folder, activeQuery, 20);
      setMessages(items);
      if (items.length > 0) {
        setSelectedId((prev) => (prev && items.some((m) => m.id === prev) ? prev : items[0].id));
      } else {
        setSelectedId(null);
        setDetail(null);
      }
    } catch (err) {
      if (err instanceof GmailAuthError) {
        onAuthExpired();
      } else {
        setListError(err instanceof Error ? err.message : t.errorGeneric);
      }
    } finally {
      setIsLoadingList(false);
    }
  }, [accessToken, folder, activeQuery, onAuthExpired, t.errorGeneric]);

  useEffect(() => {
    void loadMessages();
  }, [loadMessages]);

  useEffect(() => {
    if (!accessToken || !selectedId) {
      setDetail(null);
      return;
    }
    let cancelled = false;
    const loadDetail = async () => {
      setIsLoadingDetail(true);
      setDetailError(null);
      if (canSpeak) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
      }
      try {
        const msg = await fetchGmailMessageDetail(accessToken, selectedId);
        if (!cancelled) {
          setDetail(msg);
        }
      } catch (err) {
        if (cancelled) return;
        if (err instanceof GmailAuthError) {
          onAuthExpired();
        } else {
          setDetailError(err instanceof Error ? err.message : t.errorGeneric);
        }
      } finally {
        if (!cancelled) {
          setIsLoadingDetail(false);
        }
      }
    };
    void loadDetail();
    return () => {
      cancelled = true;
    };
  }, [accessToken, selectedId, onAuthExpired, t.errorGeneric, canSpeak]);

  const glossaryMatches = useMemo(() => {
    if (!detail) return [];
    return findGlossaryMatches(`${detail.subject}\n${detail.plainBody}`, glossaryTerms);
  }, [detail, glossaryTerms]);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    setActiveQuery(searchInput);
  };

  const handleToggleStar = async (msg: GmailMessageSummary) => {
    if (!accessToken) return;
    try {
      setIsMutating(true);
      await modifyGmailMessageLabels(
        accessToken,
        msg.id,
        msg.isStarred ? [] : ['STARRED'],
        msg.isStarred ? ['STARRED'] : [],
      );
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, isStarred: !msg.isStarred } : m)),
      );
      if (detail?.id === msg.id) {
        setDetail((prev) => (prev ? { ...prev, isStarred: !prev.isStarred } : prev));
      }
    } catch (err) {
      if (err instanceof GmailAuthError) onAuthExpired();
      else setActionNotice(err instanceof Error ? err.message : t.errorGeneric);
    } finally {
      setIsMutating(false);
    }
  };

  const handleToggleRead = async (msg: GmailMessageDetail) => {
    if (!accessToken) return;
    try {
      setIsMutating(true);
      await modifyGmailMessageLabels(
        accessToken,
        msg.id,
        msg.isUnread ? [] : ['UNREAD'],
        msg.isUnread ? ['UNREAD'] : [],
      );
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, isUnread: !msg.isUnread } : m)),
      );
      setDetail((prev) => (prev ? { ...prev, isUnread: !prev.isUnread } : prev));
    } catch (err) {
      if (err instanceof GmailAuthError) onAuthExpired();
      else setActionNotice(err instanceof Error ? err.message : t.errorGeneric);
    } finally {
      setIsMutating(false);
    }
  };

  const handleArchive = async (msg: { id: string }) => {
    if (!accessToken) return;
    try {
      setIsMutating(true);
      await modifyGmailMessageLabels(accessToken, msg.id, [], ['INBOX']);
      setMessages((prev) => prev.filter((m) => m.id !== msg.id));
      if (selectedId === msg.id) {
        setSelectedId(null);
        setDetail(null);
      }
    } catch (err) {
      if (err instanceof GmailAuthError) onAuthExpired();
      else setActionNotice(err instanceof Error ? err.message : t.errorGeneric);
    } finally {
      setIsMutating(false);
    }
  };

  const handleConfirmTrash = async () => {
    if (!accessToken || !confirmTrashTarget) return;
    try {
      setIsMutating(true);
      await trashGmailMessage(accessToken, confirmTrashTarget.id);
      setMessages((prev) => prev.filter((m) => m.id !== confirmTrashTarget.id));
      if (selectedId === confirmTrashTarget.id) {
        setSelectedId(null);
        setDetail(null);
      }
      setConfirmTrashTarget(null);
    } catch (err) {
      if (err instanceof GmailAuthError) onAuthExpired();
      else setActionNotice(err instanceof Error ? err.message : t.errorGeneric);
    } finally {
      setIsMutating(false);
    }
  };

  const handleReply = (msg: GmailMessageDetail) => {
    const emailMatch = msg.from.match(/<([^>]+)>/);
    const replyTo = emailMatch ? emailMatch[1] : msg.from;
    const subj = msg.subject.toLowerCase().startsWith('re:') ? msg.subject : `Re: ${msg.subject}`;
    setDraft({
      to: replyTo,
      cc: '',
      subject: subj,
      body: `\n\n--- ${msg.from} ---\n${msg.plainBody.slice(0, 600)}`,
      threadId: msg.threadId,
      inReplyTo: msg.messageIdHeader,
      replyContext: {
        from: msg.from,
        subject: msg.subject,
        snippet: msg.plainBody.slice(0, 900),
      },
    });
    setAiError(null);
    setLastVoiceTranscript(null);
    setIsComposing(true);
  };

  const handleApplyTemplate = (templateId: string) => {
    setSelectedTemplateId(templateId);
    const tpl = templates.find((item) => item.id === templateId);
    if (!tpl) return;
    setDraft((prev) => ({
      ...prev,
      subject: prev.subject.trim() ? prev.subject : tpl.subject,
      body: prev.body.trim() ? `${tpl.body}\n\n${prev.body}` : tpl.body,
    }));
  };

  const handleAiCompose = async () => {
    if (!aiPrompt.trim()) return;
    setIsAiDrafting(true);
    setAiError(null);
    try {
      const result = await composeEmailWithAi({
        prompt: aiPrompt,
        tone,
        language: locale,
        existingSubject: draft.subject,
        existingBody: draft.body,
        replyContext: draft.replyContext,
      });
      setDraft((prev) => ({
        ...prev,
        subject: prev.threadId && prev.subject.trim() ? prev.subject : result.subject || prev.subject,
        body: result.body || prev.body,
      }));
    } catch (err) {
      setAiError(err instanceof Error ? err.message : t.errorGeneric);
    } finally {
      setIsAiDrafting(false);
    }
  };

  const handleToggleLiveDictation = async () => {
    if (liveDictationState !== 'idle') {
      if (liveDictationRef.current) {
        liveDictationRef.current.stop();
        liveDictationRef.current = null;
      }
      setLiveDictationState('idle');
      setInterimTranscript('');
      return;
    }

    if (voiceDraftState !== 'idle') return;

    setAiError(null);
    setLiveDictationState('connecting');
    try {
      const controller = await startLiveDictation({
        onReady: () => {
          setLiveDictationState('listening');
        },
        onInterim: (text) => {
          setInterimTranscript(text);
        },
        onTranscript: (text) => {
          const clean = text.trim();
          if (!clean) return;
          setInterimTranscript('');
          setDraft((prev) => {
            const sep =
              prev.body.length === 0 || prev.body.endsWith('\n') || prev.body.endsWith(' ')
                ? ''
                : ' ';
            return { ...prev, body: `${prev.body}${sep}${clean}` };
          });
        },
        onError: (msg) => {
          setAiError(msg);
          setLiveDictationState('idle');
          setInterimTranscript('');
        },
        onClose: () => {
          liveDictationRef.current = null;
          setLiveDictationState('idle');
          setInterimTranscript('');
        },
      });
      liveDictationRef.current = controller;
    } catch (err) {
      setLiveDictationState('idle');
      setAiError(
        err instanceof Error && err.name === 'NotAllowedError'
          ? t.micPermissionError
          : err instanceof Error
            ? err.message
            : t.micPermissionError,
      );
    }
  };

  const handleToggleVoiceDraft = async () => {
    if (voiceDraftState === 'recording') {
      if (timerIntervalRef.current !== null) {
        window.clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
      setVoiceDraftState('processing');
      mediaRecorderRef.current?.stop();
      return;
    }

    if (voiceDraftState === 'processing' || liveDictationState !== 'idle') return;

    setAiError(null);
    setLastVoiceTranscript(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const mimeType = MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : MediaRecorder.isTypeSupported('audio/mp4')
          ? 'audio/mp4'
          : '';
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      mediaChunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          mediaChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        const blobType = recorder.mimeType || 'audio/webm';
        const audioBlob = new Blob(mediaChunksRef.current, { type: blobType });
        mediaChunksRef.current = [];
        stream.getTracks().forEach((track) => track.stop());
        mediaStreamRef.current = null;

        try {
          const result = await generateVoiceEmailDraft({
            audioBlob,
            tone,
            language: locale,
            existingSubject: draft.subject,
            existingBody: draft.body,
            replyContext: draft.replyContext,
          });
          setLastVoiceTranscript(result.transcript);
          setDraft((prev) => ({
            ...prev,
            subject:
              prev.threadId && prev.subject.trim()
                ? prev.subject
                : result.subject || prev.subject,
            body: result.body || prev.body,
          }));
        } catch (err) {
          setAiError(err instanceof Error ? err.message : t.errorGeneric);
        } finally {
          setVoiceDraftState('idle');
          setRecordingSeconds(0);
        }
      };

      mediaRecorderRef.current = recorder;
      setRecordingSeconds(0);
      setVoiceDraftState('recording');
      recorder.start(250);

      timerIntervalRef.current = window.setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      setVoiceDraftState('idle');
      setAiError(
        err instanceof Error && err.name === 'NotAllowedError'
          ? t.micPermissionError
          : err instanceof Error
            ? err.message
            : t.micPermissionError,
      );
    }
  };

  const handleConfirmSend = async () => {
    if (!accessToken) return;
    try {
      setIsMutating(true);
      await sendGmailMessage(accessToken, draft);
      setConfirmSendOpen(false);
      closeComposer();
      setDraft({ to: '', cc: '', subject: '', body: '' });
      setSelectedTemplateId('');
      setActionNotice('Message sent via Gmail.');
      if (folder === 'SENT') {
        void loadMessages();
      }
    } catch (err) {
      if (err instanceof GmailAuthError) {
        setConfirmSendOpen(false);
        onAuthExpired();
      } else {
        setActionNotice(err instanceof Error ? err.message : t.errorGeneric);
        setConfirmSendOpen(false);
      }
    } finally {
      setIsMutating(false);
    }
  };

  const handleToggleSpeech = () => {
    if (!canSpeak || !detail) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(`${detail.subject}. ${detail.plainBody}`);
    utterance.lang = locale;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const folderButtons: Array<{ id: GmailFolder; label: string; icon: typeof Inbox }> = [
    { id: 'INBOX', label: t.folderInbox, icon: Inbox },
    { id: 'STARRED', label: t.folderStarred, icon: Star },
    { id: 'SENT', label: t.folderSent, icon: Send },
    { id: 'DRAFT', label: t.folderDrafts, icon: MailOpen },
  ];

  const toneOptions: Array<{ id: EmailTone; label: string }> = [
    { id: 'formal', label: t.toneFormal },
    { id: 'friendly', label: t.toneFriendly },
    { id: 'concise', label: t.toneConcise },
  ];

  return (
    <div className="h-full flex flex-col bg-[#F8F9FA] dark:bg-[#0A0B0D]">
      {/* Re-auth banner when Gmail access token expires */}
      {!accessToken && (
        <div className="px-6 py-3 bg-amber-50 dark:bg-amber-950/35 border-b border-amber-200 dark:border-amber-900/60 flex flex-wrap items-center justify-between gap-4">
          <div className="text-sm text-amber-900 dark:text-amber-200">
            <span className="font-semibold">{t.reauthBannerTitle}:</span>{' '}
            <span>{t.reauthBannerDesc}</span>
          </div>
          <button
            type="button"
            onClick={onReauthClick}
            className="px-3.5 py-1.5 text-xs font-medium rounded-lg bg-amber-600 hover:bg-amber-700 text-white transition-colors whitespace-nowrap shrink-0"
          >
            {t.reconnectGoogle}
          </button>
        </div>
      )}

      {actionNotice && (
        <div className="px-6 py-2.5 bg-zinc-100 dark:bg-[#14161B] border-b border-zinc-200 dark:border-[#242730] flex items-center justify-between gap-4 text-xs text-zinc-700 dark:text-zinc-200">
          <span>{actionNotice}</span>
          <button
            type="button"
            onClick={() => setActionNotice(null)}
            className="text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Mail Toolbar */}
      <div className="px-6 py-3 border-b border-zinc-200 dark:border-[#23262E] flex flex-wrap items-center justify-between gap-4 bg-white dark:bg-[#111317]">
        <div className="flex items-center gap-1 p-1 bg-zinc-100 dark:bg-[#0B0C0F] rounded-lg border border-zinc-200 dark:border-[#242730] surface-25d-well">
          {folderButtons.map((btn) => {
            const Icon = btn.icon;
            const active = folder === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => setFolder(btn.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white dark:bg-[#22252E] text-zinc-950 dark:text-white surface-25d-btn'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{btn.label}</span>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 flex-1 max-w-md min-w-[220px]">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t.searchEmailsPlaceholder}
              className="w-full h-9 pl-8 pr-3 text-xs rounded-lg border border-zinc-200 dark:border-[#282B34] bg-zinc-50 dark:bg-[#0B0C0F] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus-visible:outline-2 focus-visible:outline-blue-500 surface-25d-well"
            />
          </div>
          <button
            type="submit"
            className="h-9 px-3 text-xs font-medium rounded-lg border border-zinc-200 dark:border-[#2B2F39] bg-white dark:bg-[#191C22] text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-[#22262E] transition-colors whitespace-nowrap shrink-0 surface-25d-btn"
          >
            {t.searchButton}
          </button>
          {activeQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchInput('');
                setActiveQuery('');
              }}
              className="h-9 px-2.5 text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white whitespace-nowrap shrink-0"
            >
              {t.clearSearch}
            </button>
          )}
        </form>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void loadMessages()}
            disabled={!accessToken || isLoadingList}
            className="h-9 px-3 inline-flex items-center gap-1.5 text-xs font-medium rounded-lg border border-zinc-200 dark:border-[#2B2F39] bg-white dark:bg-[#191C22] text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-[#22262E] transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 surface-25d-btn"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoadingList ? 'animate-spin' : ''}`} />
            <span>{t.refreshInbox}</span>
          </button>

          <button
            type="button"
            disabled={!accessToken}
            onClick={() => {
              setDraft({ to: '', cc: '', subject: '', body: '' });
              setSelectedTemplateId('');
              setAiError(null);
              setLastVoiceTranscript(null);
              setIsComposing(true);
            }}
            className="h-9 px-4 inline-flex items-center gap-1.5 text-xs font-semibold rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 surface-25d-btn"
          >
            <PenSquare className="w-3.5 h-3.5" />
            <span>{t.composeEmail}</span>
          </button>
        </div>
      </div>

      {/* Master-Detail Split Pane */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12">
        {/* Left Message List */}
        <div className="lg:col-span-5 xl:col-span-4 border-b lg:border-b-0 lg:border-r border-zinc-200 dark:border-[#23262E] overflow-y-auto bg-zinc-50/70 dark:bg-[#0D0E11]">
          {isLoadingList ? (
            <div className="divide-y divide-zinc-200 dark:divide-[#1F222A]">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="px-5 py-4 space-y-2 animate-pulse">
                  <div className="flex justify-between gap-4">
                    <div className="h-3.5 w-32 bg-zinc-200 dark:bg-[#1F222A] rounded" />
                    <div className="h-3 w-16 bg-zinc-200 dark:bg-[#1F222A] rounded" />
                  </div>
                  <div className="h-3.5 w-48 bg-zinc-200 dark:bg-[#1F222A] rounded" />
                  <div className="h-3 w-full bg-zinc-100 dark:bg-[#17191E] rounded" />
                </div>
              ))}
            </div>
          ) : listError ? (
            <div className="p-6 text-sm text-red-600 dark:text-red-400 space-y-3">
              <p>{listError}</p>
              <button
                type="button"
                onClick={() => void loadMessages()}
                className="px-3.5 py-1.5 text-xs font-medium rounded-lg border border-red-200 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-950/40"
              >
                {t.retryButton}
              </button>
            </div>
          ) : messages.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <Mail className="w-7 h-7 text-zinc-400 mx-auto mb-2" />
              <h3 className="text-sm font-semibold font-display text-zinc-900 dark:text-zinc-100">
                {t.noEmailsTitle}
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-xs mx-auto">
                {t.noEmailsBody}
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-zinc-200 dark:divide-[#1E2028]">
              {messages.map((msg) => (
                <SwipeableEmailRow
                  key={msg.id}
                  msg={msg}
                  isSelected={msg.id === selectedId}
                  locale={locale}
                  canArchive={folder === 'INBOX'}
                  starLabel={msg.isStarred ? t.unstarAction : t.starAction}
                  archiveLabel={t.archiveAction}
                  trashLabel={t.trashAction}
                  onSelect={() => setSelectedId(msg.id)}
                  onToggleStar={() => void handleToggleStar(msg)}
                  onSwipeLeftAction={() => {
                    if (folder === 'INBOX') {
                      void handleArchive(msg);
                    } else {
                      setConfirmTrashTarget(msg);
                    }
                  }}
                />
              ))}
            </ul>
          )}
        </div>

        {/* Right Reading Pane */}
        <div className="lg:col-span-7 xl:col-span-8 overflow-y-auto bg-white dark:bg-[#121418]">
          {isLoadingDetail ? (
            <div className="p-8 space-y-4 animate-pulse">
              <div className="h-6 w-2/3 bg-zinc-200 dark:bg-[#1E2128] rounded" />
              <div className="h-4 w-1/3 bg-zinc-100 dark:bg-[#17191E] rounded" />
              <div className="h-px bg-zinc-200 dark:bg-[#23262E] my-6" />
              <div className="space-y-2.5">
                <div className="h-3.5 w-full bg-zinc-100 dark:bg-[#17191E] rounded" />
                <div className="h-3.5 w-11/12 bg-zinc-100 dark:bg-[#17191E] rounded" />
                <div className="h-3.5 w-4/5 bg-zinc-100 dark:bg-[#17191E] rounded" />
              </div>
            </div>
          ) : detailError ? (
            <div className="p-8 text-sm text-red-600 dark:text-red-400">{detailError}</div>
          ) : !detail ? (
            <div className="h-full min-h-[320px] flex flex-col items-center justify-center p-8 text-center">
              <MailOpen className="w-8 h-8 text-zinc-300 dark:text-zinc-700 mb-3" />
              <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-sm">
                {t.selectEmailPrompt}
              </p>
            </div>
          ) : (
            <div key={detail.id} className="p-6 lg:p-8 max-w-4xl animate-panel-reveal">
              {/* Action bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-zinc-200 dark:border-[#23262E]">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleReply(detail)}
                    className="h-8 px-3.5 inline-flex items-center gap-1.5 text-xs font-semibold rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 transition-colors whitespace-nowrap surface-25d-btn"
                  >
                    <Reply className="w-3.5 h-3.5" />
                    <span>{t.replyAction}</span>
                  </button>
                  <button
                    type="button"
                    disabled={isMutating}
                    onClick={() => void handleToggleRead(detail)}
                    className="h-8 px-3 inline-flex items-center gap-1.5 text-xs font-medium rounded-lg border border-zinc-200 dark:border-[#2B2F39] bg-white dark:bg-[#191C22] text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-[#22262E] transition-colors whitespace-nowrap surface-25d-btn"
                  >
                    <MailOpen className="w-3.5 h-3.5" />
                    <span>{detail.isUnread ? t.markReadAction : t.markUnreadAction}</span>
                  </button>
                  {folder === 'INBOX' && (
                    <button
                      type="button"
                      disabled={isMutating}
                      onClick={() => void handleArchive(detail)}
                      className="h-8 px-3 inline-flex items-center gap-1.5 text-xs font-medium rounded-lg border border-zinc-200 dark:border-[#2B2F39] bg-white dark:bg-[#191C22] text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-[#22262E] transition-colors whitespace-nowrap surface-25d-btn"
                    >
                      <Archive className="w-3.5 h-3.5" />
                      <span>{t.archiveAction}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={isMutating}
                    onClick={() => setConfirmTrashTarget(detail)}
                    className="h-8 px-3 inline-flex items-center gap-1.5 text-xs font-medium rounded-lg border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors whitespace-nowrap"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t.trashAction}</span>
                  </button>
                </div>

                {canSpeak && (
                  <button
                    type="button"
                    onClick={handleToggleSpeech}
                    className="h-8 px-3 inline-flex items-center gap-1.5 text-xs font-medium rounded-lg border border-zinc-200 dark:border-[#2B2F39] bg-white dark:bg-[#191C22] text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-[#22262E] transition-colors whitespace-nowrap surface-25d-btn"
                  >
                    {isSpeaking ? (
                      <>
                        <VolumeX className="w-3.5 h-3.5" />
                        <span>{t.stopReading}</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>{t.readAloud}</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* Subject & Headers */}
              <h2 className="text-xl font-bold font-display text-zinc-950 dark:text-white mb-3">
                {detail.subject}
              </h2>

              <div className="text-xs text-zinc-500 dark:text-zinc-400 space-y-1 mb-6 pb-5 border-b border-zinc-200 dark:border-[#23262E]">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="font-medium text-zinc-800 dark:text-zinc-200">
                    {detail.from}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {formatShortDate(detail.timestampMs, locale)}
                  </span>
                </div>
                {detail.to && (
                  <div>
                    <span>{t.toLabel}: </span>
                    <span className="text-zinc-700 dark:text-zinc-300">{detail.to}</span>
                  </div>
                )}
                {detail.cc && (
                  <div>
                    <span>{t.ccLabel}: </span>
                    <span className="text-zinc-700 dark:text-zinc-300">{detail.cc}</span>
                  </div>
                )}
              </div>

              {/* Attachments */}
              {detail.attachments.length > 0 && (
                <div className="mb-6 pb-5 border-b border-zinc-200 dark:border-[#23262E]">
                  <p className="text-xs font-semibold font-display text-zinc-700 dark:text-zinc-300 mb-2">
                    {t.attachmentsLabel} ({detail.attachments.length})
                  </p>
                  <div className="flex flex-wrap gap-4 text-xs text-zinc-600 dark:text-zinc-300">
                    {detail.attachments.map((att) => (
                      <div key={att.attachmentId} className="inline-flex items-center gap-1.5">
                        <Paperclip className="w-3.5 h-3.5 text-zinc-400" />
                        <span className="font-medium">{att.filename}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums text-zinc-500">
                          {formatBytes(att.size)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Message Body with Glossary Highlighting */}
              <div className="text-sm text-zinc-800 dark:text-zinc-200 mb-8">
                <HighlightedText
                  text={detail.plainBody}
                  terms={glossaryTerms}
                  searchQuery={activeQuery}
                />
              </div>

              {/* Matched Glossary Terms */}
              <div className="pt-5 border-t border-zinc-200 dark:border-[#23262E]">
                <h3 className="text-xs font-semibold font-display text-zinc-700 dark:text-zinc-300 mb-3">
                  {t.glossaryMatchesLabel}
                </h3>
                {glossaryMatches.length === 0 ? (
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {t.noGlossaryMatches}
                  </p>
                ) : (
                  <div className="divide-y divide-zinc-200 dark:divide-[#23262E] border border-zinc-200 dark:border-[#262933] rounded-lg bg-zinc-50/50 dark:bg-[#15171C]">
                    {glossaryMatches.map((m) => (
                      <div
                        key={m.term.id}
                        className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-zinc-900 dark:text-zinc-100">
                            {m.term.sourceTerm}
                          </span>
                          <span aria-hidden="true">→</span>
                          <span className="font-medium text-blue-600 dark:text-blue-400">
                            {m.term.targetTerm}
                          </span>
                        </div>
                        <div className="text-zinc-500 dark:text-zinc-400 font-mono tabular-nums">
                          {m.term.sourceLang}/{m.term.targetLang} · {m.occurrences}×
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Compose / Reply Modal with AI & Voice Writing Assistant */}
      {isComposing && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 backdrop-blur-[2px] p-4 animate-modal-backdrop"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-3xl bg-white dark:bg-[#17191E] border border-zinc-200 dark:border-[#2B2F39] rounded-xl overflow-hidden flex flex-col max-h-[92vh] surface-25d animate-panel-reveal">
            <div className="px-6 py-4 border-b border-zinc-200 dark:border-[#252832] flex items-center justify-between gap-4 bg-zinc-50 dark:bg-[#131519]">
              <h2 className="text-base font-semibold font-display text-zinc-900 dark:text-zinc-100">
                {t.composeTitle}
              </h2>
              <button
                type="button"
                onClick={closeComposer}
                className="p-1.5 rounded-lg text-zinc-500 hover:bg-zinc-200/70 dark:hover:bg-[#22262E]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto">
              {/* Recipient Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                    {t.toLabel}
                  </label>
                  <input
                    type="email"
                    required
                    value={draft.to}
                    onChange={(e) => setDraft((prev) => ({ ...prev, to: e.target.value }))}
                    placeholder="colleague@example.com"
                    className="w-full h-9 px-3 text-sm rounded-lg border border-zinc-200 dark:border-[#282B34] bg-zinc-50 dark:bg-[#0D0E12] text-zinc-900 dark:text-zinc-100 focus-visible:outline-2 focus-visible:outline-blue-500 surface-25d-well"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                    {t.ccLabel}
                  </label>
                  <input
                    type="text"
                    value={draft.cc}
                    onChange={(e) => setDraft((prev) => ({ ...prev, cc: e.target.value }))}
                    placeholder="optional@example.com"
                    className="w-full h-9 px-3 text-sm rounded-lg border border-zinc-200 dark:border-[#282B34] bg-zinc-50 dark:bg-[#0D0E12] text-zinc-900 dark:text-zinc-100 focus-visible:outline-2 focus-visible:outline-blue-500 surface-25d-well"
                  />
                </div>
              </div>

              {/* 2.5D AI & Voice Writing Assistant Strip */}
              <div className="p-4 rounded-xl border border-zinc-200 dark:border-[#2A2E38] bg-zinc-50 dark:bg-[#121419] space-y-3 surface-25d">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-semibold font-display text-zinc-900 dark:text-zinc-100">
                    <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                    <span>{t.aiAssistantTitle}</span>
                  </div>

                  {/* Tone Selector (Formal | Friendly | Concise) */}
                  <div className="flex items-center gap-1 p-0.5 bg-zinc-200/70 dark:bg-[#0A0B0E] rounded-lg border border-zinc-200 dark:border-[#242730]">
                    {toneOptions.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setTone(opt.id)}
                        className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap ${
                          tone === opt.id
                            ? 'bg-white dark:bg-[#232730] text-zinc-950 dark:text-white surface-25d-btn'
                            : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Text instruction + Write draft + Voice buttons */}
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        void handleAiCompose();
                      }
                    }}
                    placeholder={t.aiPromptPlaceholder}
                    className="flex-1 h-9 px-3 text-xs rounded-lg border border-zinc-200 dark:border-[#282B34] bg-white dark:bg-[#0B0C0F] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus-visible:outline-2 focus-visible:outline-blue-500 surface-25d-well"
                  />

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={isAiDrafting || !aiPrompt.trim()}
                      onClick={() => void handleAiCompose()}
                      className="h-9 px-3.5 inline-flex items-center gap-1.5 text-xs font-semibold rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 transition-colors whitespace-nowrap disabled:opacity-50 surface-25d-btn"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{isAiDrafting ? t.writingWithAi : t.writeWithAi}</span>
                    </button>

                    <button
                      type="button"
                      disabled={voiceDraftState !== 'idle'}
                      onClick={() => void handleToggleLiveDictation()}
                      className={`h-9 px-3 inline-flex items-center gap-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap disabled:opacity-50 surface-25d-btn ${
                        liveDictationState !== 'idle'
                          ? 'border-blue-500 bg-blue-600 text-white hover:bg-blue-700'
                          : 'border-zinc-200 dark:border-[#2B2F39] bg-white dark:bg-[#191C22] text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-[#22262E]'
                      }`}
                    >
                      {liveDictationState !== 'idle' ? (
                        <>
                          <MicOff className="w-3.5 h-3.5" />
                          <span>
                            {liveDictationState === 'connecting'
                              ? t.dictationConnecting
                              : t.stopDictation}
                          </span>
                        </>
                      ) : (
                        <>
                          <Radio className="w-3.5 h-3.5" />
                          <span>{t.liveDictate}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={liveDictationState !== 'idle' || voiceDraftState === 'processing'}
                      onClick={() => void handleToggleVoiceDraft()}
                      className={`h-9 px-3 inline-flex items-center gap-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap disabled:opacity-50 surface-25d-btn ${
                        voiceDraftState === 'recording'
                          ? 'border-red-500 bg-red-600 text-white hover:bg-red-700'
                          : 'border-zinc-200 dark:border-[#2B2F39] bg-white dark:bg-[#191C22] text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-[#22262E]'
                      }`}
                    >
                      {voiceDraftState === 'recording' ? (
                        <>
                          <Square className="w-3 h-3 fill-current" />
                          <span className="font-mono tabular-nums">
                            {t.stopAndDraft} ({formatTimer(recordingSeconds)})
                          </span>
                        </>
                      ) : voiceDraftState === 'processing' ? (
                        <span>{t.processingVoiceDraft}</span>
                      ) : (
                        <>
                          <Mic className="w-3.5 h-3.5" />
                          <span>{t.voiceDraft}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Live Dictation Interim Strip */}
                {liveDictationState === 'listening' && (
                  <div className="px-3 py-2 rounded-lg bg-blue-50 dark:bg-blue-950/35 border border-blue-200 dark:border-blue-900/60 text-xs text-blue-900 dark:text-blue-200 flex items-center gap-2">
                    <Radio className="w-3.5 h-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
                    <span className="truncate">
                      {interimTranscript ? interimTranscript : t.dictationListening}
                    </span>
                  </div>
                )}

                {/* Captured Voice Transcript Reference */}
                {lastVoiceTranscript && (
                  <div className="px-3 py-2 rounded-lg bg-white dark:bg-[#0D0E12] border border-zinc-200 dark:border-[#252832] text-xs text-zinc-600 dark:text-zinc-300">
                    <span className="font-semibold text-zinc-800 dark:text-zinc-100">
                      {t.voiceTranscriptLabel}:{' '}
                    </span>
                    <span>{lastVoiceTranscript}</span>
                  </div>
                )}

                {aiError && (
                  <div
                    role="alert"
                    className="px-3 py-2 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs text-red-700 dark:text-red-300"
                  >
                    {aiError}
                  </div>
                )}
              </div>

              {/* Subject */}
              <div>
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                  {t.subjectLabel}
                </label>
                <input
                  type="text"
                  value={draft.subject}
                  onChange={(e) => setDraft((prev) => ({ ...prev, subject: e.target.value }))}
                  className="w-full h-9 px-3 text-sm rounded-lg border border-zinc-200 dark:border-[#282B34] bg-zinc-50 dark:bg-[#0D0E12] text-zinc-900 dark:text-zinc-100 focus-visible:outline-2 focus-visible:outline-blue-500 surface-25d-well"
                />
              </div>

              {/* Body + Template selector */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  {t.bodyLabel}
                </label>
                <div className="flex items-center gap-2">
                  <select
                    value={selectedTemplateId}
                    onChange={(e) => handleApplyTemplate(e.target.value)}
                    disabled={templates.length === 0}
                    className="h-8 px-2.5 text-xs rounded-lg border border-zinc-200 dark:border-[#2B2F39] bg-zinc-50 dark:bg-[#0D0E12] text-zinc-700 dark:text-zinc-200 disabled:opacity-50"
                  >
                    <option value="">
                      {templates.length === 0 ? t.noTemplatesAvailable : t.insertTemplate}
                    </option>
                    {templates.map((tpl) => (
                      <option key={tpl.id} value={tpl.id}>
                        {tpl.title} ({tpl.language})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <textarea
                rows={8}
                value={draft.body}
                onChange={(e) => setDraft((prev) => ({ ...prev, body: e.target.value }))}
                className="w-full p-3 text-sm rounded-lg border border-zinc-200 dark:border-[#282B34] bg-zinc-50 dark:bg-[#0D0E12] text-zinc-900 dark:text-zinc-100 leading-relaxed focus-visible:outline-2 focus-visible:outline-blue-500 surface-25d-well"
              />
            </div>

            <div className="px-6 py-4 border-t border-zinc-200 dark:border-[#252832] flex items-center justify-end gap-3 bg-zinc-50 dark:bg-[#131519]">
              <button
                type="button"
                onClick={closeComposer}
                className="px-4 py-2 text-xs font-medium rounded-lg border border-zinc-200 dark:border-[#2B2F39] text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-[#22262E] whitespace-nowrap"
              >
                {t.cancelButton}
              </button>
              <button
                type="button"
                disabled={!draft.to.trim() || !draft.body.trim()}
                onClick={() => setConfirmSendOpen(true)}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 inline-flex items-center gap-1.5 whitespace-nowrap disabled:opacity-50 surface-25d-btn"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{t.sendButton}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mandatory Send Email Confirmation Modal */}
      <ConfirmModal
        isOpen={confirmSendOpen}
        title={t.confirmSendTitle}
        description={t.confirmSendDesc}
        details={[
          `${t.toLabel}: ${draft.to}`,
          ...(draft.cc ? [`${t.ccLabel}: ${draft.cc}`] : []),
          `${t.subjectLabel}: ${draft.subject || '(No subject)'}`,
        ]}
        confirmLabel={t.sendButton}
        cancelLabel={t.cancelButton}
        isBusy={isMutating}
        onConfirm={() => void handleConfirmSend()}
        onCancel={() => setConfirmSendOpen(false)}
      />

      {/* Mandatory Trash Email Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(confirmTrashTarget)}
        title={t.confirmTrashTitle}
        description={t.confirmTrashDesc}
        details={
          confirmTrashTarget
            ? [confirmTrashTarget.subject, confirmTrashTarget.from]
            : undefined
        }
        confirmLabel={t.trashAction}
        cancelLabel={t.cancelButton}
        isDestructive
        isBusy={isMutating}
        onConfirm={() => void handleConfirmTrash()}
        onCancel={() => setConfirmTrashTarget(null)}
      />
    </div>
  );
}
