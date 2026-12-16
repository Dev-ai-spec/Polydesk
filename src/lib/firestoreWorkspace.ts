import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase.ts';
import type {
  EmailTemplate,
  GlossaryTerm,
  LocaleCode,
  SupportedDocType,
  ThemeMode,
  UserPreference,
  WorkspaceDocumentRecord,
} from '../types/workspace.ts';

function clampText(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

function timestampToMs(value: unknown): number {
  if (!value || typeof value !== 'object') return 0;
  const maybeTs = value as { toMillis?: () => number; seconds?: number };
  if (typeof maybeTs.toMillis === 'function') {
    return maybeTs.toMillis();
  }
  if (typeof maybeTs.seconds === 'number') {
    return maybeTs.seconds * 1000;
  }
  return 0;
}

export async function getOrInitUserPreferences(
  uid: string,
  fallbackLocale: LocaleCode,
  fallbackTheme: ThemeMode,
): Promise<UserPreference> {
  const path = `users/${uid}`;
  try {
    const ref = doc(db, 'users', uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data() as UserPreference;
      return {
        uid: data.uid,
        preferredLocale: data.preferredLocale ?? fallbackLocale,
        preferredTheme: data.preferredTheme ?? fallbackTheme,
      };
    }
    const nowPayload = {
      uid,
      preferredLocale: fallbackLocale,
      preferredTheme: fallbackTheme,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, nowPayload);
    return {
      uid,
      preferredLocale: fallbackLocale,
      preferredTheme: fallbackTheme,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function updateUserPreferences(
  uid: string,
  preferredLocale: LocaleCode,
  preferredTheme: ThemeMode,
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const ref = doc(db, 'users', uid);
    await updateDoc(ref, {
      preferredLocale,
      preferredTheme,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function listGlossaryTerms(uid: string): Promise<GlossaryTerm[]> {
  const path = `users/${uid}/glossaryTerms`;
  try {
    const q = query(
      collection(db, 'users', uid, 'glossaryTerms'),
      where('ownerId', '==', uid),
      limit(50),
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({
        id: d.id,
        ...(d.data() as Omit<GlossaryTerm, 'id'>),
      }))
      .sort((a, b) => timestampToMs(b.createdAt) - timestampToMs(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createGlossaryTerm(
  uid: string,
  input: {
    sourceLang: string;
    targetLang: string;
    sourceTerm: string;
    targetTerm: string;
    category: string;
    notes: string;
  },
): Promise<GlossaryTerm> {
  const path = `users/${uid}/glossaryTerms`;
  try {
    const payload = {
      ownerId: uid,
      sourceLang: clampText(input.sourceLang, 10) || 'en',
      targetLang: clampText(input.targetLang, 10) || 'es',
      sourceTerm: clampText(input.sourceTerm, 200),
      targetTerm: clampText(input.targetTerm, 200),
      category: clampText(input.category, 60),
      notes: clampText(input.notes, 500),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    const docRef = await addDoc(collection(db, 'users', uid, 'glossaryTerms'), payload);
    return {
      id: docRef.id,
      ownerId: uid,
      sourceLang: payload.sourceLang,
      targetLang: payload.targetLang,
      sourceTerm: payload.sourceTerm,
      targetTerm: payload.targetTerm,
      category: payload.category,
      notes: payload.notes,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateGlossaryTerm(
  uid: string,
  termId: string,
  input: {
    sourceLang: string;
    targetLang: string;
    sourceTerm: string;
    targetTerm: string;
    category: string;
    notes: string;
  },
): Promise<void> {
  const path = `users/${uid}/glossaryTerms/${termId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'glossaryTerms', termId), {
      sourceLang: clampText(input.sourceLang, 10) || 'en',
      targetLang: clampText(input.targetLang, 10) || 'es',
      sourceTerm: clampText(input.sourceTerm, 200),
      targetTerm: clampText(input.targetTerm, 200),
      category: clampText(input.category, 60),
      notes: clampText(input.notes, 500),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteGlossaryTerm(uid: string, termId: string): Promise<void> {
  const path = `users/${uid}/glossaryTerms/${termId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'glossaryTerms', termId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function listEmailTemplates(uid: string): Promise<EmailTemplate[]> {
  const path = `users/${uid}/emailTemplates`;
  try {
    const q = query(
      collection(db, 'users', uid, 'emailTemplates'),
      where('ownerId', '==', uid),
      limit(50),
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({
        id: d.id,
        ...(d.data() as Omit<EmailTemplate, 'id'>),
      }))
      .sort((a, b) => timestampToMs(b.createdAt) - timestampToMs(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createEmailTemplate(
  uid: string,
  input: {
    title: string;
    language: string;
    subject: string;
    body: string;
  },
): Promise<EmailTemplate> {
  const path = `users/${uid}/emailTemplates`;
  try {
    const payload = {
      ownerId: uid,
      title: clampText(input.title, 120),
      language: clampText(input.language, 10) || 'en',
      subject: clampText(input.subject, 200),
      body: clampText(input.body, 5000),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    const docRef = await addDoc(collection(db, 'users', uid, 'emailTemplates'), payload);
    return {
      id: docRef.id,
      ownerId: uid,
      title: payload.title,
      language: payload.language,
      subject: payload.subject,
      body: payload.body,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateEmailTemplate(
  uid: string,
  templateId: string,
  input: {
    title: string;
    language: string;
    subject: string;
    body: string;
  },
): Promise<void> {
  const path = `users/${uid}/emailTemplates/${templateId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'emailTemplates', templateId), {
      title: clampText(input.title, 120),
      language: clampText(input.language, 10) || 'en',
      subject: clampText(input.subject, 200),
      body: clampText(input.body, 5000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteEmailTemplate(uid: string, templateId: string): Promise<void> {
  const path = `users/${uid}/emailTemplates/${templateId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'emailTemplates', templateId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function listWorkspaceDocuments(uid: string): Promise<WorkspaceDocumentRecord[]> {
  const path = `users/${uid}/documents`;
  try {
    const q = query(
      collection(db, 'users', uid, 'documents'),
      where('ownerId', '==', uid),
      limit(50),
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({
        id: d.id,
        ...(d.data() as Omit<WorkspaceDocumentRecord, 'id'>),
      }))
      .sort((a, b) => timestampToMs(b.createdAt) - timestampToMs(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveWorkspaceDocument(
  uid: string,
  input: {
    fileName: string;
    fileType: SupportedDocType;
    fileSizeBytes: number;
    sectionCount: number;
    wordCount: number;
    previewText: string;
    userNotes: string;
    tags: string[];
  },
): Promise<WorkspaceDocumentRecord> {
  const path = `users/${uid}/documents`;
  try {
    const safeTags = input.tags
      .map((t) => clampText(t, 40))
      .filter(Boolean)
      .slice(0, 10);
    const payload = {
      ownerId: uid,
      fileName: clampText(input.fileName, 255),
      fileType: input.fileType,
      fileSizeBytes: Math.max(0, Math.min(104857600, Math.round(input.fileSizeBytes))),
      sectionCount: Math.max(0, Math.min(10000, Math.round(input.sectionCount))),
      wordCount: Math.max(0, Math.min(5000000, Math.round(input.wordCount))),
      previewText: clampText(input.previewText, 4000),
      userNotes: clampText(input.userNotes, 4000),
      tags: safeTags,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    const docRef = await addDoc(collection(db, 'users', uid, 'documents'), payload);
    return {
      id: docRef.id,
      ownerId: uid,
      fileName: payload.fileName,
      fileType: payload.fileType,
      fileSizeBytes: payload.fileSizeBytes,
      sectionCount: payload.sectionCount,
      wordCount: payload.wordCount,
      previewText: payload.previewText,
      userNotes: payload.userNotes,
      tags: payload.tags,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateWorkspaceDocumentNotes(
  uid: string,
  docId: string,
  userNotes: string,
  tags: string[],
): Promise<void> {
  const path = `users/${uid}/documents/${docId}`;
  try {
    const safeTags = tags
      .map((t) => clampText(t, 40))
      .filter(Boolean)
      .slice(0, 10);
    await updateDoc(doc(db, 'users', uid, 'documents', docId), {
      userNotes: clampText(userNotes, 4000),
      tags: safeTags,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteWorkspaceDocument(uid: string, docId: string): Promise<void> {
  const path = `users/${uid}/documents/${docId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'documents', docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
