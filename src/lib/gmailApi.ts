import type {
  GmailAttachmentInfo,
  GmailFolder,
  GmailMessageDetail,
  GmailMessageSummary,
} from '../types/workspace.ts';

const GMAIL_API_BASE = 'https://gmail.googleapis.com/gmail/v1/users/me';

export class GmailAuthError extends Error {
  constructor(message = 'Gmail session expired or unauthorized.') {
    super(message);
    this.name = 'GmailAuthError';
  }
}

interface RawGmailHeader {
  name: string;
  value: string;
}

interface RawGmailPart {
  partId?: string;
  mimeType?: string;
  filename?: string;
  body?: {
    attachmentId?: string;
    size?: number;
    data?: string;
  };
  parts?: RawGmailPart[];
}

interface RawGmailMessage {
  id: string;
  threadId: string;
  labelIds?: string[];
  snippet?: string;
  internalDate?: string;
  payload?: {
    mimeType?: string;
    headers?: RawGmailHeader[];
    body?: {
      data?: string;
      size?: number;
    };
    parts?: RawGmailPart[];
  };
}

function decodeBase64Url(base64Url: string): string {
  if (!base64Url) return '';
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
}

function encodeBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function encodeRfc2047Subject(subject: string): string {
  // Encode non-ASCII subjects safely as UTF-8 Base64 RFC 2047 header
  if (/^[\x20-\x7E]*$/.test(subject)) {
    return subject;
  }
  const bytes = new TextEncoder().encode(subject);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `=?UTF-8?B?${btoa(binary)}?=`;
}

function getHeader(headers: RawGmailHeader[] | undefined, name: string): string {
  if (!headers) return '';
  const lower = name.toLowerCase();
  const found = headers.find((h) => h.name.toLowerCase() === lower);
  return found?.value ?? '';
}

function extractParts(
  part: RawGmailPart | RawGmailMessage['payload'] | undefined,
  acc: { plain: string[]; html: string[]; attachments: GmailAttachmentInfo[] },
): void {
  if (!part) return;
  const mimeType = part.mimeType ?? '';
  const filename = 'filename' in part ? part.filename ?? '' : '';

  if (filename && 'body' in part && part.body && 'attachmentId' in part.body && part.body.attachmentId) {
    acc.attachments.push({
      attachmentId: part.body.attachmentId,
      filename,
      mimeType,
      size: part.body.size ?? 0,
    });
  } else if (mimeType === 'text/plain' && part.body?.data) {
    acc.plain.push(decodeBase64Url(part.body.data));
  } else if (mimeType === 'text/html' && part.body?.data) {
    acc.html.push(decodeBase64Url(part.body.data));
  }

  if (part.parts) {
    for (const child of part.parts) {
      extractParts(child, acc);
    }
  }
}

function decodeHtmlEntities(text: string): string {
  const doc = new DOMParser().parseFromString(text, 'text/html');
  return doc.body.textContent ?? text;
}

function stripHtmlToReadableText(html: string): string {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('script, style, noscript').forEach((el) => el.remove());
  return (doc.body.textContent ?? '').replace(/\n{3,}/g, '\n\n').trim();
}

function mapSummary(raw: RawGmailMessage): GmailMessageSummary {
  const headers = raw.payload?.headers;
  const labels = raw.labelIds ?? [];
  const timestampMs = raw.internalDate ? Number(raw.internalDate) : Date.now();
  return {
    id: raw.id,
    threadId: raw.threadId,
    from: getHeader(headers, 'From') || '(Unknown sender)',
    to: getHeader(headers, 'To'),
    subject: getHeader(headers, 'Subject') || '(No subject)',
    snippet: decodeHtmlEntities(raw.snippet ?? ''),
    date: getHeader(headers, 'Date'),
    timestampMs: Number.isFinite(timestampMs) ? timestampMs : Date.now(),
    isUnread: labels.includes('UNREAD'),
    isStarred: labels.includes('STARRED'),
    labelIds: labels,
  };
}

async function gmailFetch<T>(accessToken: string, path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${accessToken}`);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const response = await fetch(`${GMAIL_API_BASE}${path}`, {
    ...init,
    headers,
  });
  if (response.status === 401) {
    throw new GmailAuthError();
  }
  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Gmail API error (${response.status}): ${errText || response.statusText}`);
  }
  if (response.status === 204) {
    return {} as T;
  }
  return (await response.json()) as T;
}

export async function fetchGmailMessages(
  accessToken: string,
  folder: GmailFolder,
  searchQuery: string,
  maxResults = 20,
): Promise<GmailMessageSummary[]> {
  const params = new URLSearchParams({
    maxResults: String(maxResults),
    labelIds: folder,
  });
  if (searchQuery.trim()) {
    params.set('q', searchQuery.trim());
  }

  const listData = await gmailFetch<{ messages?: Array<{ id: string }> }>(
    accessToken,
    `/messages?${params.toString()}`,
  );

  const ids = listData.messages?.map((m) => m.id) ?? [];
  if (ids.length === 0) {
    return [];
  }

  const details = await Promise.all(
    ids.map((id) =>
      gmailFetch<RawGmailMessage>(
        accessToken,
        `/messages/${encodeURIComponent(id)}?format=metadata&metadataHeaders=From&metadataHeaders=To&metadataHeaders=Subject&metadataHeaders=Date`,
      ),
    ),
  );

  return details.map(mapSummary);
}

export async function fetchGmailMessageDetail(
  accessToken: string,
  messageId: string,
): Promise<GmailMessageDetail> {
  const raw = await gmailFetch<RawGmailMessage>(
    accessToken,
    `/messages/${encodeURIComponent(messageId)}?format=full`,
  );
  const summary = mapSummary(raw);
  const acc = {
    plain: [] as string[],
    html: [] as string[],
    attachments: [] as GmailAttachmentInfo[],
  };
  extractParts(raw.payload, acc);

  const htmlBody = acc.html.join('\n');
  const plainBody =
    acc.plain.join('\n').trim() ||
    (htmlBody ? stripHtmlToReadableText(htmlBody) : summary.snippet);

  return {
    ...summary,
    cc: getHeader(raw.payload?.headers, 'Cc'),
    messageIdHeader: getHeader(raw.payload?.headers, 'Message-ID'),
    plainBody,
    htmlBody,
    attachments: acc.attachments,
  };
}

export async function sendGmailMessage(
  accessToken: string,
  params: {
    to: string;
    cc?: string;
    subject: string;
    body: string;
    threadId?: string;
    inReplyTo?: string;
  },
): Promise<void> {
  const lines = [
    `To: ${params.to.trim()}`,
    ...(params.cc?.trim() ? [`Cc: ${params.cc.trim()}`] : []),
    `Subject: ${encodeRfc2047Subject(params.subject.trim() || '(No subject)')}`,
    ...(params.inReplyTo ? [`In-Reply-To: ${params.inReplyTo}`, `References: ${params.inReplyTo}`] : []),
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: 8bit',
    '',
    params.body,
  ];
  const raw = encodeBase64Url(lines.join('\r\n'));

  await gmailFetch(accessToken, '/messages/send', {
    method: 'POST',
    body: JSON.stringify({
      raw,
      ...(params.threadId ? { threadId: params.threadId } : {}),
    }),
  });
}

export async function modifyGmailMessageLabels(
  accessToken: string,
  messageId: string,
  addLabelIds: string[],
  removeLabelIds: string[],
): Promise<void> {
  await gmailFetch(accessToken, `/messages/${encodeURIComponent(messageId)}/modify`, {
    method: 'POST',
    body: JSON.stringify({ addLabelIds, removeLabelIds }),
  });
}

export async function trashGmailMessage(accessToken: string, messageId: string): Promise<void> {
  await gmailFetch(accessToken, `/messages/${encodeURIComponent(messageId)}/trash`, {
    method: 'POST',
  });
}
