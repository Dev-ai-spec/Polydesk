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
  shortcutsTitle: string;
  shortcutsSubtitle: string;
  shortcutsNavHeading: string;
  shortcutsGeneralHeading: string;
  shortcutOpenModalDesc: string;
  shortcutCloseModalDesc: string;
  shortcutToggleThemeDesc: string;
  shortcutsButtonLabel: string;
  shortcutCurrentLabel: string;
  shortcutPressHint: string;
  exportMarkdown: string;
  exportPdf: string;
  installApp: string;
  installingApp: string;
  appInstalledLabel: string;
  installGuideTitle: string;
  installGuideIframeHint: string;
  installGuideOpenTab: string;
  installGuideBrowserHint: string;
  installGuideIosStep1: string;
  installGuideIosStep2: string;
  offlineBanner: string;
  installStepShell: string;
  installStepCache: string;
  installStepReady: string;
  loginSetupTitle: string;
  loginStepAuth: string;
  loginStepSync: string;
  loginStepReady: string;
  swipeHintLabel: string;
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
  shortcutsTitle: 'Keyboard shortcuts',
  shortcutsSubtitle: 'Press a shortcut key or select a workspace below to jump immediately.',
  shortcutsNavHeading: 'Workspace navigation',
  shortcutsGeneralHeading: 'Workspace controls',
  shortcutOpenModalDesc: 'Open or close this shortcuts dialog',
  shortcutCloseModalDesc: 'Close dialog',
  shortcutToggleThemeDesc: 'Toggle Daylight / 2.5D Dark mode',
  shortcutsButtonLabel: 'Keyboard shortcuts',
  shortcutCurrentLabel: 'Current',
  shortcutPressHint: 'Shortcuts pause automatically while typing in text fields.',
  exportMarkdown: 'Export Markdown',
  exportPdf: 'Export PDF',
  installApp: 'Install App',
  installingApp: 'Installing...',
  appInstalledLabel: 'Installed',
  installGuideTitle: 'Install PolyDesk',
  installGuideIframeHint: 'Open PolyDesk in a standalone browser tab, then click Install in your browser bar or sidebar for one-click desktop/mobile installation.',
  installGuideOpenTab: 'Open standalone tab',
  installGuideBrowserHint: 'Use your browser address bar Install button or browser menu ("Install PolyDesk" / "Add to Home Screen") to launch as a standalone app.',
  installGuideIosStep1: '1. Tap the Share icon in the Safari toolbar.',
  installGuideIosStep2: '2. Scroll down and select Add to Home Screen.',
  offlineBanner: 'Offline mode — cached workspace assets active',
  installStepShell: 'Preparing standalone app shell',
  installStepCache: 'Registering offline cache & 3D icon',
  installStepReady: 'Ready for one-tap launch',
  loginSetupTitle: 'Setting up your workspace',
  loginStepAuth: 'Verifying Google account & Gmail access',
  loginStepSync: 'Syncing Documents & bilingual Glossary',
  loginStepReady: 'Entering PolyDesk workspace',
  swipeHintLabel: 'Swipe left or right to switch workspaces',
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
  shortcutsTitle: 'Atajos de teclado',
  shortcutsSubtitle: 'Pulsa una tecla o elige un espacio abajo para cambiar al instante.',
  shortcutsNavHeading: 'Navegación de espacios',
  shortcutsGeneralHeading: 'Controles del espacio',
  shortcutOpenModalDesc: 'Abrir o cerrar este modal de atajos',
  shortcutCloseModalDesc: 'Cerrar diálogo',
  shortcutToggleThemeDesc: 'Alternar modo Claro / Oscuro 2.5D',
  shortcutsButtonLabel: 'Atajos de teclado',
  shortcutCurrentLabel: 'Actual',
  shortcutPressHint: 'Los atajos se pausan al escribir en campos de texto.',
  exportMarkdown: 'Exportar Markdown',
  exportPdf: 'Exportar PDF',
  installApp: 'Instalar app',
  installingApp: 'Instalando...',
  appInstalledLabel: 'Instalada',
  installGuideTitle: 'Instalar PolyDesk',
  installGuideIframeHint: 'Abre PolyDesk en una pestaña independiente y haz clic en Instalar en la barra del navegador o barra lateral.',
  installGuideOpenTab: 'Abrir pestaña independiente',
  installGuideBrowserHint: 'Usa el icono de Instalar en la barra de direcciones o el menú del navegador para abrirla como aplicación independiente.',
  installGuideIosStep1: '1. Toca el botón Compartir en Safari.',
  installGuideIosStep2: '2. Desplázate y elige Añadir a pantalla de inicio.',
  offlineBanner: 'Sin conexión — usando recursos en caché',
  installStepShell: 'Preparando aplicación independiente',
  installStepCache: 'Registrando caché sin conexión e icono 3D',
  installStepReady: 'Lista para abrir con un toque',
  loginSetupTitle: 'Configurando tu espacio de trabajo',
  loginStepAuth: 'Verificando cuenta de Google y acceso a Gmail',
  loginStepSync: 'Sincronizando Documentos y Glosario bilingüe',
  loginStepReady: 'Entrando al espacio PolyDesk',
  swipeHintLabel: 'Desliza a izquierda o derecha para cambiar de espacio',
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
  shortcutsTitle: 'Raccourcis clavier',
  shortcutsSubtitle: 'Appuyez sur une touche ou sélectionnez un espace ci-dessous.',
  shortcutsNavHeading: 'Navigation entre espaces',
  shortcutsGeneralHeading: 'Commandes de l’espace',
  shortcutOpenModalDesc: 'Ouvrir ou fermer cette fenêtre',
  shortcutCloseModalDesc: 'Fermer la fenêtre',
  shortcutToggleThemeDesc: 'Basculer entre Clair et Sombre 2.5D',
  shortcutsButtonLabel: 'Raccourcis clavier',
  shortcutCurrentLabel: 'Actif',
  shortcutPressHint: 'Les raccourcis se désactivent lors de la saisie.',
  exportMarkdown: 'Exporter Markdown',
  exportPdf: 'Exporter PDF',
  installApp: 'Installer l’app',
  installingApp: 'Installation...',
  appInstalledLabel: 'Installée',
  installGuideTitle: 'Installer PolyDesk',
  installGuideIframeHint: 'Ouvrez PolyDesk dans un onglet indépendant puis cliquez sur Installer dans la barre du navigateur ou la barre latérale.',
  installGuideOpenTab: 'Ouvrir un onglet indépendant',
  installGuideBrowserHint: 'Utilisez l’icône Installer dans la barre d’adresse ou le menu du navigateur pour lancer l’application de bureau.',
  installGuideIosStep1: '1. Touchez le bouton Partager dans Safari.',
  installGuideIosStep2: '2. Faites défiler et choisissez Sur l’écran d’accueil.',
  offlineBanner: 'Hors ligne — utilisation des ressources en cache',
  installStepShell: 'Préparation de l’application autonome',
  installStepCache: 'Enregistrement du cache hors ligne et de l’icône 3D',
  installStepReady: 'Prête pour un lancement instantané',
  loginSetupTitle: 'Configuration de votre espace',
  loginStepAuth: 'Vérification du compte Google et de Gmail',
  loginStepSync: 'Synchronisation des Documents et du Glossaire',
  loginStepReady: 'Ouverture de PolyDesk',
  swipeHintLabel: 'Glissez à gauche ou à droite pour changer d’espace',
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
  shortcutsTitle: 'Tastenkürzel',
  shortcutsSubtitle: 'Taste drücken oder unten einen Bereich zum schnellen Wechsel wählen.',
  shortcutsNavHeading: 'Bereichsnavigation',
  shortcutsGeneralHeading: 'Arbeitsbereich-Steuerung',
  shortcutOpenModalDesc: 'Dieses Fenster öffnen oder schließen',
  shortcutCloseModalDesc: 'Dialog schließen',
  shortcutToggleThemeDesc: 'Hell- / 2.5D-Dunkelmodus umschalten',
  shortcutsButtonLabel: 'Tastenkürzel',
  shortcutCurrentLabel: 'Aktiv',
  shortcutPressHint: 'Kürzel pausieren automatisch bei Eingaben in Textfeldern.',
  exportMarkdown: 'Als Markdown',
  exportPdf: 'Als PDF',
  installApp: 'App installieren',
  installingApp: 'Wird installiert...',
  appInstalledLabel: 'Installiert',
  installGuideTitle: 'PolyDesk installieren',
  installGuideIframeHint: 'Öffnen Sie PolyDesk in einem eigenen Tab und klicken Sie auf Installieren in der Browserleiste.',
  installGuideOpenTab: 'Eigenen Tab öffnen',
  installGuideBrowserHint: 'Klicken Sie in der Adressleiste auf das Installationssymbol oder wählen Sie „PolyDesk installieren“ im Browsermenü.',
  installGuideIosStep1: '1. Tippen Sie in Safari auf Teilen.',
  installGuideIosStep2: '2. Wählen Sie „Zum Home-Bildschirm“.',
  offlineBanner: 'Offlinemodus — zwischengespeicherte Daten aktiv',
  installStepShell: 'Eigenständige App-Umgebung vorbereiten',
  installStepCache: 'Offline-Cache & 3D-Symbol registrieren',
  installStepReady: 'Bereit zum sofortigen Start',
  loginSetupTitle: 'Arbeitsbereich wird eingerichtet',
  loginStepAuth: 'Google-Konto & Gmail-Zugriff prüfen',
  loginStepSync: 'Dokumente & Glossar synchronisieren',
  loginStepReady: 'PolyDesk wird geöffnet',
  swipeHintLabel: 'Nach links oder rechts wischen zum Wechseln',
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
  shortcutsTitle: 'कीबोर्ड शॉर्टकट',
  shortcutsSubtitle: 'तुरंत जाने के लिए शॉर्टकट कुंजी दबाएं या नीचे कार्यक्षेत्र चुनें।',
  shortcutsNavHeading: 'कार्यक्षेत्र नेविगेशन',
  shortcutsGeneralHeading: 'कार्यक्षेत्र नियंत्रण',
  shortcutOpenModalDesc: 'शॉर्टकट विंडो खोलें या बंद करें',
  shortcutCloseModalDesc: 'विंडो बंद करें',
  shortcutToggleThemeDesc: 'डेलाइट / 2.5D डार्क मोड बदलें',
  shortcutsButtonLabel: 'कीबोर्ड शॉर्टकट',
  shortcutCurrentLabel: 'वर्तमान',
  shortcutPressHint: 'टेक्स्ट फ़ील्ड में टाइप करते समय शॉर्टकट अपने आप रुक जाते हैं।',
  exportMarkdown: 'Markdown निर्यात',
  exportPdf: 'PDF निर्यात',
  installApp: 'ऐप इंस्टॉल करें',
  installingApp: 'इंस्टॉल हो रहा है...',
  appInstalledLabel: 'इंस्टॉल हो गया',
  installGuideTitle: 'PolyDesk इंस्टॉल करें',
  installGuideIframeHint: 'एक अलग ब्राउज़र टैब में PolyDesk खोलें, फिर एड्रेस बार या साइडबार से इंस्टॉल करें।',
  installGuideOpenTab: 'अलग टैब में खोलें',
  installGuideBrowserHint: 'ऐप के रूप में इंस्टॉल करने के लिए ब्राउज़र एड्रेस बार में इंस्टॉल आइकन या मेनू का उपयोग करें।',
  installGuideIosStep1: '1. Safari टूलबार में Share आइकन दबाएं।',
  installGuideIosStep2: '2. Add to Home Screen चुनें।',
  offlineBanner: 'ऑफ़लाइन मोड — कैश्ड डेटा सक्रिय है',
  installStepShell: 'स्टैंडअलोन ऐप शेल तैयार हो रहा है',
  installStepCache: 'ऑफ़लाइन कैश और 3D आइकन पंजीकृत हो रहा है',
  installStepReady: 'वन-टैप लॉन्च के लिए तैयार',
  loginSetupTitle: 'आपका कार्यक्षेत्र सेट किया जा रहा है',
  loginStepAuth: 'Google खाता और Gmail एक्सेस की पुष्टि',
  loginStepSync: 'दस्तावेज़ और द्विभाषी शब्दकोश सिंक हो रहे हैं',
  loginStepReady: 'PolyDesk कार्यक्षेत्र खुल रहा है',
  swipeHintLabel: 'कार्यक्षेत्र बदलने के लिए बाएँ या दाएँ स्वाइप करें',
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
  shortcutsTitle: 'キーボードショートカット',
  shortcutsSubtitle: 'キーを押すか下のワークスペースを選択してすぐに移動できます。',
  shortcutsNavHeading: 'ワークスペース移動',
  shortcutsGeneralHeading: 'ワークスペース操作',
  shortcutOpenModalDesc: 'このショートカット一覧を開閉',
  shortcutCloseModalDesc: 'ダイアログを閉じる',
  shortcutToggleThemeDesc: 'ライト / 2.5D ダークを切り替え',
  shortcutsButtonLabel: 'キーボードショートカット',
  shortcutCurrentLabel: '現在',
  shortcutPressHint: 'テキスト入力中はショートカットが自動的に無効になります。',
  exportMarkdown: 'Markdown 出力',
  exportPdf: 'PDF 出力',
  installApp: 'アプリをインストール',
  installingApp: 'インストール中...',
  appInstalledLabel: 'インストール済み',
  installGuideTitle: 'PolyDesk をインストール',
  installGuideIframeHint: '独立したブラウザタブで PolyDesk を開くと、アドレスバーやサイドバーからワンクリックでインストールできます。',
  installGuideOpenTab: '新しいタブで開く',
  installGuideBrowserHint: 'アドレスバーのインストールアイコン、またはブラウザメニューから「アプリをインストール」を選択してください。',
  installGuideIosStep1: '1. Safari の共有ボタンをタップします。',
  installGuideIosStep2: '2. 「ホーム画面に追加」を選択します。',
  offlineBanner: 'オフラインモード — キャッシュを使用中',
  installStepShell: 'アプリシェルを準備中',
  installStepCache: 'オフラインキャッシュと 3D アイコンを登録中',
  installStepReady: 'ワンタップ起動の準備完了',
  loginSetupTitle: 'ワークスペースを準備しています',
  loginStepAuth: 'Google アカウントと Gmail 接続を確認中',
  loginStepSync: 'ドキュメントと用語集を同期中',
  loginStepReady: 'PolyDesk を開いています',
  swipeHintLabel: '左右スワイプでワークスペースを切り替え',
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
