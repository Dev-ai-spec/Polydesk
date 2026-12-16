import type { LanguageOption, LocaleCode } from '../types/workspace.ts';

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'en', nativeLabel: 'English', englishName: 'English' },
  { code: 'es', nativeLabel: 'Español', englishName: 'Spanish' },
  { code: 'fr', nativeLabel: 'Français', englishName: 'French' },
  { code: 'de', nativeLabel: 'Deutsch', englishName: 'German' },
  { code: 'hi', nativeLabel: 'हिन्दी', englishName: 'Hindi' },
  { code: 'ja', nativeLabel: '日本語', englishName: 'Japanese' },
];

export interface TranslationDictionary {
  brandName: string;
  tagline: string;
  navMail: string;
  navDocuments: string;
  navGlossary: string;
  themeLight: string;
  themeDark: string;
  switchToLight: string;
  switchToDark: string;
  languageLabel: string;
  signInGoogle: string;
  signOut: string;
  signingIn: string;
  checkingSession: string;
  landingHeadline: string;
  landingSubhead: string;
  landingFeatureMailTitle: string;
  landingFeatureMailDesc: string;
  landingFeatureDocsTitle: string;
  landingFeatureDocsDesc: string;
  landingFeatureGlossaryTitle: string;
  landingFeatureGlossaryDesc: string;
  landingZeroKeyNote: string;
  landingPrivacyNote: string;
  composeEmail: string;
  refreshInbox: string;
  folderInbox: string;
  folderStarred: string;
  folderSent: string;
  folderDrafts: string;
  searchEmailsPlaceholder: string;
  searchButton: string;
  clearSearch: string;
  noEmailsTitle: string;
  noEmailsBody: string;
  selectEmailPrompt: string;
  replyAction: string;
  starAction: string;
  unstarAction: string;
  archiveAction: string;
  trashAction: string;
  markReadAction: string;
  markUnreadAction: string;
  readAloud: string;
  stopReading: string;
  glossaryMatchesLabel: string;
  noGlossaryMatches: string;
  attachmentsLabel: string;
  composeTitle: string;
  toLabel: string;
  ccLabel: string;
  subjectLabel: string;
  bodyLabel: string;
  insertTemplate: string;
  noTemplatesAvailable: string;
  sendButton: string;
  cancelButton: string;
  confirmSendTitle: string;
  confirmSendDesc: string;
  confirmTrashTitle: string;
  confirmTrashDesc: string;
  confirmDeleteTitle: string;
  confirmDeleteDesc: string;
  confirmActionButton: string;
  reauthBannerTitle: string;
  reauthBannerDesc: string;
  reconnectGoogle: string;
  aiAssistantTitle: string;
  aiPromptPlaceholder: string;
  toneFormal: string;
  toneFriendly: string;
  toneConcise: string;
  writeWithAi: string;
  writingWithAi: string;
  liveDictate: string;
  stopDictation: string;
  dictationConnecting: string;
  dictationListening: string;
  voiceDraft: string;
  stopAndDraft: string;
  processingVoiceDraft: string;
  voiceTranscriptLabel: string;
  micPermissionError: string;
  docsTitle: string;
  docsSubtitle: string;
  uploadDropTitle: string;
  uploadDropHint: string;
  chooseFile: string;
  parsingFile: string;
  savedDocumentsTitle: string;
  noSavedDocs: string;
  saveToLibrary: string;
  savedBadge: string;
  docStatsSize: string;
  docStatsWords: string;
  docStatsChars: string;
  docStatsSections: string;
  docSearchPlaceholder: string;
  docTopKeywords: string;
  docNotesLabel: string;
  docNotesPlaceholder: string;
  docTagsLabel: string;
  docTagsPlaceholder: string;
  saveNotesButton: string;
  notesSavedNotice: string;
  deleteDocument: string;
  pageLabel: string;
  slideLabel: string;
  speakerNotesLabel: string;
  sheetLabel: string;
  glossaryTabTitle: string;
  templatesTabTitle: string;
  addTermButton: string;
  addTemplateButton: string;
  sourceLangLabel: string;
  targetLangLabel: string;
  sourceTermLabel: string;
  targetTermLabel: string;
  categoryLabel: string;
  notesLabel: string;
  exportCsv: string;
  filterTermsPlaceholder: string;
  noTermsYet: string;
  templateTitleLabel: string;
  templateLanguageLabel: string;
  useInCompose: string;
  noTemplatesYet: string;
  saveButton: string;
  editButton: string;
  deleteButton: string;
  errorGeneric: string;
  retryButton: string;
  librarySearchPlaceholder: string;
  filterAllLabel: string;
  clearFiltersLabel: string;
  noMatchingDocs: string;
  tagsFilterLabel: string;
  categoriesFilterLabel: string;
  languagePairsFilterLabel: string;
  uncategorizedLabel: string;
  noMatchingTerms: string;
}

const en: TranslationDictionary = {
  brandName: 'PolyDesk',
  tagline: 'Multilingual Email & Document Workspace',
  navMail: 'Mail',
  navDocuments: 'Documents',
  navGlossary: 'Glossary',
  themeLight: 'Daylight',
  themeDark: '2.5D Dark',
  switchToLight: 'Switch to daylight mode',
  switchToDark: 'Switch to 2.5D dark mode',
  languageLabel: 'Workspace language',
  signInGoogle: 'Sign in with Google',
  signOut: 'Sign out',
  signingIn: 'Connecting Google account...',
  checkingSession: 'Verifying your workspace session...',
  landingHeadline: 'Multilingual mail and documents with voice-powered AI drafting.',
  landingSubhead: 'Connect your Gmail account, dictate or draft tone-calibrated emails with voice-to-text, inspect PDF and Office files, and keep a synced bilingual glossary.',
  landingFeatureMailTitle: 'AI Gmail Composer & Dictation',
  landingFeatureMailDesc: 'Write Formal, Friendly, or Concise emails via text or voice instructions, plus live microphone dictation.',
  landingFeatureDocsTitle: 'Deterministic File Inspector',
  landingFeatureDocsDesc: 'Extract pages, spreadsheets, and slide outlines from PDF, Word, Excel, and PowerPoint files directly.',
  landingFeatureGlossaryTitle: 'Synced Glossary & Templates',
  landingFeatureGlossaryDesc: 'Store custom term pairs, multilingual snippets, and document notes in your private workspace.',
  landingZeroKeyNote: 'Server-side AI email composition and live voice transcription managed securely via AI Studio.',
  landingPrivacyNote: 'Google sign-in grants permission solely to view and send your Gmail messages when requested.',
  composeEmail: 'Compose',
  refreshInbox: 'Refresh',
  folderInbox: 'Inbox',
  folderStarred: 'Starred',
  folderSent: 'Sent',
  folderDrafts: 'Drafts',
  searchEmailsPlaceholder: 'Search Gmail messages by sender, subject, or keyword...',
  searchButton: 'Search',
  clearSearch: 'Clear',
  noEmailsTitle: 'No messages found',
  noEmailsBody: 'No Gmail messages match this folder or search query.',
  selectEmailPrompt: 'Select an email thread to inspect its contents and glossary matches.',
  replyAction: 'Reply',
  starAction: 'Star',
  unstarAction: 'Remove star',
  archiveAction: 'Archive',
  trashAction: 'Move to trash',
  markReadAction: 'Mark read',
  markUnreadAction: 'Mark unread',
  readAloud: 'Read aloud',
  stopReading: 'Stop audio',
  glossaryMatchesLabel: 'Glossary terms found in message',
  noGlossaryMatches: 'No matching glossary terms in this item.',
  attachmentsLabel: 'Attachments',
  composeTitle: 'New Message',
  toLabel: 'To',
  ccLabel: 'Cc',
  subjectLabel: 'Subject',
  bodyLabel: 'Message',
  insertTemplate: 'Insert template',
  noTemplatesAvailable: 'Create templates in Glossary & Templates to insert them here.',
  sendButton: 'Send email',
  cancelButton: 'Cancel',
  confirmSendTitle: 'Confirm sending email',
  confirmSendDesc: 'Review the recipient and subject below before sending this email through Gmail.',
  confirmTrashTitle: 'Move email to trash?',
  confirmTrashDesc: 'This will move the selected message to your Gmail Trash folder.',
  confirmDeleteTitle: 'Delete saved item?',
  confirmDeleteDesc: 'This permanently removes the selected record from your workspace library.',
  confirmActionButton: 'Confirm',
  reauthBannerTitle: 'Gmail session expired',
  reauthBannerDesc: 'Reconnect your Google account to refresh Gmail access while keeping your workspace open.',
  reconnectGoogle: 'Reconnect Google',
  aiAssistantTitle: 'AI & Voice Writer',
  aiPromptPlaceholder: 'Describe what you want to say (e.g. Confirm Friday shipment and ask for invoice)...',
  toneFormal: 'Formal',
  toneFriendly: 'Friendly',
  toneConcise: 'Concise',
  writeWithAi: 'Write draft',
  writingWithAi: 'Drafting...',
  liveDictate: 'Live dictate',
  stopDictation: 'Stop dictation',
  dictationConnecting: 'Connecting mic...',
  dictationListening: 'Listening live — speak clearly into your microphone',
  voiceDraft: 'Voice draft',
  stopAndDraft: 'Stop & draft',
  processingVoiceDraft: 'Transcribing & drafting...',
  voiceTranscriptLabel: 'Voice transcript',
  micPermissionError: 'Microphone access was denied or unavailable. Please enable microphone permissions and try again.',
  docsTitle: 'Document Inspector',
  docsSubtitle: 'Inspect PDF, Word, Excel, and PowerPoint files deterministically and cross-reference glossary terms.',
  uploadDropTitle: 'Drop a document here to inspect',
  uploadDropHint: 'Supports .pdf, .docx, .xlsx, .pptx, .csv, and .txt files.',
  chooseFile: 'Choose file',
  parsingFile: 'Extracting document structure...',
  savedDocumentsTitle: 'Saved Workspace Library',
  noSavedDocs: 'Inspect a file and save it to keep notes and tags across sessions.',
  saveToLibrary: 'Save to library',
  savedBadge: 'Saved',
  docStatsSize: 'File size',
  docStatsWords: 'Words',
  docStatsChars: 'Characters',
  docStatsSections: 'Sections',
  docSearchPlaceholder: 'Filter extracted text, cells, or slides...',
  docTopKeywords: 'Frequent Terms',
  docNotesLabel: 'Document Notes',
  docNotesPlaceholder: 'Add translation notes, review comments, or action items...',
  docTagsLabel: 'Tags (comma-separated)',
  docTagsPlaceholder: 'contract, spanish, q4-review',
  saveNotesButton: 'Save notes',
  notesSavedNotice: 'Notes saved to workspace.',
  deleteDocument: 'Remove from library',
  pageLabel: 'Page',
  slideLabel: 'Slide',
  speakerNotesLabel: 'Speaker notes',
  sheetLabel: 'Sheet',
  glossaryTabTitle: 'Bilingual Glossary',
  templatesTabTitle: 'Email Templates',
  addTermButton: 'Add glossary term',
  addTemplateButton: 'New template',
  sourceLangLabel: 'Source language',
  targetLangLabel: 'Target language',
  sourceTermLabel: 'Source term',
  targetTermLabel: 'Translation',
  categoryLabel: 'Category',
  notesLabel: 'Context notes',
  exportCsv: 'Export CSV',
  filterTermsPlaceholder: 'Filter terms, translations, or categories...',
  noTermsYet: 'Add your first bilingual term pair to automatically highlight it across emails and documents.',
  templateTitleLabel: 'Template title',
  templateLanguageLabel: 'Language',
  useInCompose: 'Use in composer',
  noTemplatesYet: 'Save reusable multilingual greetings, follow-ups, and sign-offs here.',
  saveButton: 'Save',
  editButton: 'Edit',
  deleteButton: 'Delete',
  errorGeneric: 'Something went wrong while completing this request.',
  retryButton: 'Try again',
  librarySearchPlaceholder: 'Search library by name, tag, or notes...',
  filterAllLabel: 'All',
  clearFiltersLabel: 'Clear filters',
  noMatchingDocs: 'No saved documents match the current search or tag filters.',
  tagsFilterLabel: 'Tags',
  categoriesFilterLabel: 'Categories',
  languagePairsFilterLabel: 'Language pairs',
  uncategorizedLabel: 'Uncategorized',
  noMatchingTerms: 'No glossary terms match the active search or filter selections.',
};

const es: TranslationDictionary = {
  ...en,
  tagline: 'Espacio multilingüe de correo y documentos',
  navMail: 'Correo',
  navDocuments: 'Documentos',
  navGlossary: 'Glosario',
  themeLight: 'Claro',
  themeDark: 'Oscuro 2.5D',
  switchToLight: 'Cambiar a modo claro',
  switchToDark: 'Cambiar a modo oscuro 2.5D',
  languageLabel: 'Idioma del espacio',
  signInGoogle: 'Iniciar sesión con Google',
  signOut: 'Cerrar sesión',
  signingIn: 'Conectando cuenta de Google...',
  checkingSession: 'Verificando tu sesión...',
  composeEmail: 'Redactar',
  refreshInbox: 'Actualizar',
  folderInbox: 'Recibidos',
  folderStarred: 'Destacados',
  folderSent: 'Enviados',
  folderDrafts: 'Borradores',
  searchEmailsPlaceholder: 'Buscar mensajes por remitente, asunto o palabra clave...',
  searchButton: 'Buscar',
  clearSearch: 'Limpiar',
  replyAction: 'Responder',
  sendButton: 'Enviar correo',
  cancelButton: 'Cancelar',
  confirmActionButton: 'Confirmar',
  aiAssistantTitle: 'Redactor IA y Voz',
  aiPromptPlaceholder: 'Describe lo que quieres escribir...',
  toneFormal: 'Formal',
  toneFriendly: 'Amigable',
  toneConcise: 'Conciso',
  writeWithAi: 'Redactar borrador',
  writingWithAi: 'Redactando...',
  liveDictate: 'Dictado en vivo',
  stopDictation: 'Detener dictado',
  dictationConnecting: 'Conectando micrófono...',
  dictationListening: 'Escuchando en vivo...',
  voiceDraft: 'Borrador por voz',
  stopAndDraft: 'Detener y redactar',
  processingVoiceDraft: 'Transcribiendo y redactando...',
  voiceTranscriptLabel: 'Transcripción de voz',
  docsTitle: 'Inspector de documentos',
  chooseFile: 'Elegir archivo',
  saveButton: 'Guardar',
  deleteButton: 'Eliminar',
  librarySearchPlaceholder: 'Buscar por nombre, etiqueta o notas...',
  filterAllLabel: 'Todos',
  clearFiltersLabel: 'Limpiar filtros',
  noMatchingDocs: 'Ningún documento coincide con la búsqueda o etiquetas seleccionadas.',
  tagsFilterLabel: 'Etiquetas',
  categoriesFilterLabel: 'Categorías',
  languagePairsFilterLabel: 'Pares de idiomas',
  uncategorizedLabel: 'Sin categoría',
  noMatchingTerms: 'Ningún término coincide con la búsqueda o filtros activos.',
};

const fr: TranslationDictionary = {
  ...en,
  tagline: 'Espace multilingue e-mails et documents',
  navMail: 'Messagerie',
  navDocuments: 'Documents',
  navGlossary: 'Glossaire',
  themeLight: 'Clair',
  themeDark: 'Sombre 2.5D',
  languageLabel: 'Langue de l’espace',
  signInGoogle: 'Se connecter avec Google',
  signOut: 'Déconnexion',
  composeEmail: 'Nouveau message',
  refreshInbox: 'Actualiser',
  folderInbox: 'Boîte de réception',
  folderStarred: 'Suivis',
  folderSent: 'Envoyés',
  folderDrafts: 'Brouillons',
  replyAction: 'Répondre',
  sendButton: 'Envoyer',
  cancelButton: 'Annuler',
  confirmActionButton: 'Confirmer',
  aiAssistantTitle: 'Rédacteur IA & Voix',
  toneFormal: 'Formel',
  toneFriendly: 'Amical',
  toneConcise: 'Concis',
  writeWithAi: 'Rédiger',
  liveDictate: 'Dictée en direct',
  stopDictation: 'Arrêter la dictée',
  voiceDraft: 'Brouillon vocal',
  stopAndDraft: 'Arrêter & rédiger',
  docsTitle: 'Inspecteur de documents',
  chooseFile: 'Choisir un fichier',
  saveButton: 'Enregistrer',
  deleteButton: 'Supprimer',
  librarySearchPlaceholder: 'Rechercher par nom, tag ou notes...',
  filterAllLabel: 'Tous',
  clearFiltersLabel: 'Réinitialiser',
  noMatchingDocs: 'Aucun document enregistré ne correspond aux filtres actifs.',
  tagsFilterLabel: 'Tags',
  categoriesFilterLabel: 'Catégories',
  languagePairsFilterLabel: 'Paires de langues',
  uncategorizedLabel: 'Sans catégorie',
  noMatchingTerms: 'Aucun terme ne correspond à la recherche ou aux filtres actifs.',
};

const de: TranslationDictionary = {
  ...en,
  tagline: 'Mehrsprachiger E-Mail- & Dokument-Arbeitsbereich',
  navMail: 'Postfach',
  navDocuments: 'Dokumente',
  navGlossary: 'Glossar',
  themeLight: 'Hell',
  themeDark: 'Dunkel 2.5D',
  languageLabel: 'Sprache',
  signInGoogle: 'Mit Google anmelden',
  signOut: 'Abmelden',
  composeEmail: 'Verfassen',
  refreshInbox: 'Aktualisieren',
  folderInbox: 'Posteingang',
  folderStarred: 'Markiert',
  folderSent: 'Gesendet',
  folderDrafts: 'Entwürfe',
  replyAction: 'Antworten',
  sendButton: 'Senden',
  cancelButton: 'Abbrechen',
  confirmActionButton: 'Bestätigen',
  aiAssistantTitle: 'KI- & Sprach-Assistent',
  toneFormal: 'Formell',
  toneFriendly: 'Freundlich',
  toneConcise: 'Prägnant',
  writeWithAi: 'Entwurf erstellen',
  liveDictate: 'Live-Diktat',
  stopDictation: 'Diktat stoppen',
  voiceDraft: 'Sprachentwurf',
  stopAndDraft: 'Stoppen & entwerfen',
  docsTitle: 'Dokument-Inspektor',
  chooseFile: 'Datei wählen',
  saveButton: 'Speichern',
  deleteButton: 'Löschen',
  librarySearchPlaceholder: 'Nach Name, Tag oder Notiz suchen...',
  filterAllLabel: 'Alle',
  clearFiltersLabel: 'Filter zurücksetzen',
  noMatchingDocs: 'Keine gespeicherten Dokumente entsprechen den aktiven Filtern.',
  tagsFilterLabel: 'Tags',
  categoriesFilterLabel: 'Kategorien',
  languagePairsFilterLabel: 'Sprachpaare',
  uncategorizedLabel: 'Ohne Kategorie',
  noMatchingTerms: 'Keine Glossareinträge entsprechen den aktiven Filtern.',
};

const hi: TranslationDictionary = {
  ...en,
  tagline: 'बहुभाषी ईमेल और दस्तावेज़ कार्यक्षेत्र',
  navMail: 'मेल',
  navDocuments: 'दस्तावेज़',
  navGlossary: 'शब्दकोश',
  themeLight: 'दिन',
  themeDark: '2.5D डार्क',
  languageLabel: 'कार्यक्षेत्र भाषा',
  signInGoogle: 'Google से साइन इन करें',
  signOut: 'साइन आउट',
  composeEmail: 'नया ईमेल',
  refreshInbox: 'रिफ्रेश',
  folderInbox: 'इनबॉक्स',
  folderStarred: 'स्टार किए गए',
  folderSent: 'भेजे गए',
  folderDrafts: 'ड्राफ्ट',
  replyAction: 'जवाब दें',
  sendButton: 'ईमेल भेजें',
  cancelButton: 'रद्द करें',
  confirmActionButton: 'पुष्टि करें',
  aiAssistantTitle: 'AI और वॉइस लेखक',
  toneFormal: 'औपचारिक',
  toneFriendly: 'मैत्रीपूर्ण',
  toneConcise: 'संक्षिप्त',
  writeWithAi: 'ड्राफ्ट लिखें',
  liveDictate: 'लाइव डिक्टेशन',
  stopDictation: 'डिक्टेशन रोकें',
  voiceDraft: 'वॉइस ड्राफ्ट',
  stopAndDraft: 'रोकें और लिखें',
  docsTitle: 'दस्तावेज़ निरीक्षक',
  chooseFile: 'फ़ाइल चुनें',
  saveButton: 'सहेजें',
  deleteButton: 'हटाएं',
  librarySearchPlaceholder: 'नाम, टैग या नोट्स से खोजें...',
  filterAllLabel: 'सभी',
  clearFiltersLabel: 'फ़िल्टर साफ़ करें',
  noMatchingDocs: 'वर्तमान खोज या टैग फ़िल्टर से कोई दस्तावेज़ मेल नहीं खाता।',
  tagsFilterLabel: 'टैग',
  categoriesFilterLabel: 'श्रेणियाँ',
  languagePairsFilterLabel: 'भाषा जोड़े',
  uncategorizedLabel: 'बिना श्रेणी',
  noMatchingTerms: 'सक्रिय खोज या फ़िल्टर से कोई शब्दकोश प्रविष्टि मेल नहीं खाती।',
};

const ja: TranslationDictionary = {
  ...en,
  tagline: '多言語メール＆ドキュメントワークスペース',
  navMail: 'メール',
  navDocuments: 'ドキュメント',
  navGlossary: '用語集',
  themeLight: 'ライト',
  themeDark: '2.5D ダーク',
  languageLabel: '表示言語',
  signInGoogle: 'Google でログイン',
  signOut: 'ログアウト',
  composeEmail: '作成',
  refreshInbox: '更新',
  folderInbox: '受信トレイ',
  folderStarred: 'スター付き',
  folderSent: '送信済み',
  folderDrafts: '下書き',
  replyAction: '返信',
  sendButton: '送信',
  cancelButton: 'キャンセル',
  confirmActionButton: '確認',
  aiAssistantTitle: 'AI・音声ライティング',
  toneFormal: '丁寧',
  toneFriendly: '親しみやすい',
  toneConcise: '簡潔',
  writeWithAi: '下書き作成',
  liveDictate: '音声入力',
  stopDictation: '音声入力を停止',
  voiceDraft: '音声で下書き',
  stopAndDraft: '停止して作成',
  docsTitle: 'ドキュメント検査',
  chooseFile: 'ファイルを選択',
  saveButton: '保存',
  deleteButton: '削除',
  librarySearchPlaceholder: 'ファイル名・タグ・メモで検索...',
  filterAllLabel: 'すべて',
  clearFiltersLabel: 'フィルターを解除',
  noMatchingDocs: '現在の検索またはタグに一致するドキュメントはありません。',
  tagsFilterLabel: 'タグ',
  categoriesFilterLabel: 'カテゴリ',
  languagePairsFilterLabel: '言語ペア',
  uncategorizedLabel: '未分類',
  noMatchingTerms: '現在の検索またはフィルターに一致する用語はありません。',
};

const DICTIONARIES: Record<LocaleCode, TranslationDictionary> = {
  en,
  es,
  fr,
  de,
  hi,
  ja,
};

export function getTranslations(locale: LocaleCode): TranslationDictionary {
  return DICTIONARIES[locale] ?? en;
}
