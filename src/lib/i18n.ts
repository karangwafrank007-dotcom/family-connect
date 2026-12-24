import { Language } from '../types';

export interface LanguageOption {
  code: Language;
  nativeName: string;
  englishName: string;
  flag: string;
  dir: 'ltr' | 'rtl';
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'rw', nativeName: 'Kinyarwanda', englishName: 'Kinyarwanda', flag: '🇷🇼', dir: 'ltr' },
  { code: 'en', nativeName: 'English', englishName: 'English', flag: '🇺🇸', dir: 'ltr' },
  { code: 'fr', nativeName: 'Français', englishName: 'French', flag: '🇫🇷', dir: 'ltr' },
  { code: 'sw', nativeName: 'Kiswahili', englishName: 'Swahili', flag: '🇹🇿', dir: 'ltr' },
  { code: 'es', nativeName: 'Español', englishName: 'Spanish', flag: '🇪🇸', dir: 'ltr' },
  { code: 'ar', nativeName: 'العربية', englishName: 'Arabic', flag: '🇸🇦', dir: 'rtl' },
];

export function isRtl(lang: Language): boolean {
  return lang === 'ar';
}

export function applyDocumentLanguage(lang: Language): void {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = lang;
  document.documentElement.dir = isRtl(lang) ? 'rtl' : 'ltr';
}

export interface Translations {
  appName: string;
  tagline: string;
  // Language Picker
  chooseLanguage: string;
  chooseLanguageSub: string;
  changeLanguage: string;
  continueBtn: string;
  backBtn: string;
  // Multi-Space Lobby
  lobbyTitle: string;
  lobbySub: string;
  createSpaceTitle: string;
  createSpaceDesc: string;
  joinSpaceTitle: string;
  joinSpaceDesc: string;
  spaceNameLabel: string;
  spaceNamePlaceholder: string;
  spacePasswordLabel: string;
  spacePasswordPlaceholder: string;
  spacePasswordHint: string;
  spaceNameError: string;
  spacePasswordError: string;
  requireApprovalLabel: string;
  requireApprovalDesc: string;
  magicLinkDetected: string;
  spaceNotFoundNote: string;
  showCode: string;
  hideCode: string;
  // Profile & Location Onboarding
  profileTitle: string;
  profileSub: string;
  yourName: string;
  namePlaceholder: string;
  yourLocationTag: string;
  chooseColor: string;
  chooseEmoji: string;
  locationStepTitle: string;
  locationStepSub: string;
  enableLocationBtn: string;
  locationGranted: string;
  locationDeniedNote: string;
  enterSpaceBtn: string;
  createAndEnterBtn: string;
  joinAndEnterBtn: string;
  nameError: string;
  encryptedNote: string;
  // Waiting for Approval
  waitingTitle: string;
  waitingSub: (space: string) => string;
  waitingTip: string;
  rejectedTitle: string;
  rejectedSub: (space: string) => string;
  removedTitle: string;
  removedSub: (space: string) => string;
  leaveRequestBtn: string;
  // Space Switcher
  yourSpaces: string;
  switchSpace: string;
  activeBadge: string;
  pendingBadge: string;
  adminBadge: string;
  addAnotherSpace: string;
  leaveSpaceBtn: string;
  leaveSpaceConfirm: string;
  // Admin Controls
  adminControlsTitle: string;
  adminControlsSub: string;
  magicInviteTitle: string;
  magicInviteDesc: string;
  copyMagicLink: string;
  magicLinkCopied: string;
  shareMagicLink: string;
  credentialsLabel: string;
  pendingRequestsTitle: (n: number) => string;
  noPendingRequests: string;
  approveBtn: string;
  rejectBtn: string;
  manageMembersTitle: (n: number) => string;
  removeBtn: string;
  removeMemberConfirm: (name: string) => string;
  // Navigation Tabs
  tabChats: string;
  tabMap: string;
  tabFamily: string;
  tabSettings: string;
  // Offline / Online banners
  offlineBanner: string;
  online: string;
  offline: string;
  demoBadge: string;
  // Chat list & Rooms
  publicRoomTitle: string;
  publicRoomSub: string;
  directChats: string;
  customGroups: string;
  createGroup: string;
  createGroupTitle: string;
  groupNameLabel: string;
  groupNamePlaceholder: string;
  groupPresetsLabel: string;
  selectMembers: string;
  createBtn: string;
  noMessagesYet: string;
  searchPlaceholder: string;
  // Chat Window
  typeMessage: string;
  send: string;
  replyingTo: string;
  cancel: string;
  voiceNote: string;
  recording: string;
  tapToStop: string;
  tapProfileForLocation: string;
  membersCount: (n: number) => string;
  you: string;
  pendingSync: string;
  decryptionError: string;
  encryptedChatNotice: string;
  micDenied: string;
  voiceTooShort: string;
  // Calls
  voiceCall: string;
  videoCall: string;
  familyVideoRoom: string;
  familyVideoSub: string;
  incomingVoiceCall: string;
  incomingVideoCall: string;
  calling: string;
  connecting: string;
  ringing: string;
  acceptCall: string;
  declineCall: string;
  endCall: string;
  mute: string;
  unmute: string;
  speaker: string;
  earpiece: string;
  cameraOn: string;
  cameraOff: string;
  flipCamera: string;
  openJitsiExternal: string;
  callPermissionError: string;
  demoCallNote: string;
  // Safety Location & Member Drawer
  safetyLocationTitle: string;
  lastSeenAt: string;
  noLocationYet: string;
  openInGoogleMaps: string;
  accuracyLabel: (m: number) => string;
  coordinatesLabel: string;
  sendMessage: string;
  refreshLocation: string;
  updatingLocation: string;
  // Map
  familyMapTitle: string;
  fitAll: string;
  rwandaHub: string;
  texasHub: string;
  sharedLocations: (n: number, total: number) => string;
  autoLocationActive: string;
  autoLocationOff: string;
  // Members Tab
  familyMembersTitle: string;
  joinedCount: (n: number) => string;
  inviteFamily: string;
  inviteCopied: string;
  inviteMessage: (spaceName: string, password: string, link: string) => string;
  loadDemoBtn: string;
  exitDemoBtn: string;
  demoBannerText: string;
  tapToInspect: string;
  // Settings
  settingsTitle: string;
  languageSetting: string;
  appearanceSetting: string;
  lightMode: string;
  darkMode: string;
  locationSetting: string;
  locationSettingSub: string;
  securitySetting: string;
  familyRoomHash: string;
  encryptionStatus: string;
  editProfile: string;
  saveChanges: string;
  savedToast: string;
  installAppTitle: string;
  installIosTip: string;
  installAndroidTip: string;
  installBtn: string;
  signOutBtn: string;
  signOutConfirm: string;
}

export const translations: Record<Language, Translations> = {
  rw: {
    appName: 'Umuryango Connect',
    tagline: 'Ibyumba by’ibanga by’imiryango n’amatsinda ku isi yose',
    chooseLanguage: 'Hitamo Ururimi',
    chooseLanguageSub: 'Ushobora guhindura ururimi igihe icyo ari cyo cyose ukoresheje akamenyetso k’isi.',
    changeLanguage: 'Hindura ururimi',
    continueBtn: 'Komeza',
    backBtn: 'Subira inyuma',
    lobbyTitle: 'Kora cyangwa Injira mu Itsinda',
    lobbySub: 'Buri tsinda rifite ibanga ryaryo, ikiganiro rusange, videwo n’ikarita y’umutekano.',
    createSpaceTitle: 'Kora Itsinda',
    createSpaceDesc: 'Tangira icyumba gishya cy’umuryango cyangwa inshuti ufite ijambobanga n’ububasha bw’ubuyobozi.',
    joinSpaceTitle: 'Injira mu Itsinda',
    joinSpaceDesc: 'Andika izina n’ijambobanga ry’itsinda cyangwa ufungure link y’ubutumire.',
    spaceNameLabel: 'Izina ry’Itsinda',
    spaceNamePlaceholder: 'Urugero: Umuryango wa Karan',
    spacePasswordLabel: 'Ijambobanga ry’Itsinda',
    spacePasswordPlaceholder: 'Urugero: UMURYANGO-8',
    spacePasswordHint: 'Izina n’ijambobanga bikora urufunguzo rwa AES-256. Nta wundi utabifite ushobora kwinjira cyangwa gusoma.',
    spaceNameError: 'Andika izina ry’itsinda (nibura inyuguti 3).',
    spacePasswordError: 'Andika ijambobanga rifite nibura inyuguti 6.',
    requireApprovalLabel: 'Saba uburenganzira bw’Umuyobozi',
    requireApprovalDesc: 'Abashya bazategereza ko ubemera mbere yo kubona ubutumwa cyangwa ikarita.',
    magicLinkDetected: 'Link y’ubutumire yafashwe! Izina n’ijambobanga byujujwe.',
    spaceNotFoundNote: 'Ntibyashoboye kumenya niba iri tsinda risanzwe kuri interineti. Komeza wenda ni bishya cyangwa uri offline.',
    showCode: 'Erekana',
    hideCode: 'Hisha',
    profileTitle: 'Umwirondoro Wawe',
    profileSub: 'Abagize itsinda bazakumenya ku izina n’ibara wahisemo.',
    yourName: 'Izina ryawe',
    namePlaceholder: 'Urugero: Papa, Mama, Jean, Grace...',
    yourLocationTag: 'Aho utuye (si itegeko)',
    chooseColor: 'Hitamo ibara',
    chooseEmoji: 'Akarango (si itegeko)',
    locationStepTitle: 'Aho Uherereye ku bwa Umutekano',
    locationStepSub: 'Emera GPS rimwe kugira ngo bagenzi bawe bamenye aho uheruka kugaragara mu ibanga.',
    enableLocationBtn: 'Emera GPS y’Umutekano',
    locationGranted: 'GPS yemerewe! Izajya ivugururwa mu ibanga.',
    locationDeniedNote: 'Ntibyashobotse kubona GPS ubu. Ushobora kuyemera nyuma muri Igenamiterere.',
    enterSpaceBtn: 'Injira mu Itsinda',
    createAndEnterBtn: 'Kora Itsinda Uryinjiremo',
    joinAndEnterBtn: 'Saba Kwinjira mu Itsinda',
    nameError: 'Nyamuneka andika izina ryawe.',
    encryptedNote: 'Ubutumwa na GPS byose birinzwe na AES-256 ku telefone yawe.',
    waitingTitle: 'Utegereje Kwemerwa n’Umuyobozi',
    waitingSub: (s) => `Icyifuzo cyawe cyo kwinjira muri "${s}" cyoherejwe.`,
    waitingTip: 'Iki gice kizafunguka ako kanya umuyobozi nagukundira. Ushobora no guhindura itsinda.',
    rejectedTitle: 'Icyifuzo Cyawe Cyanze',
    rejectedSub: (s) => `Umuyobozi w’itsinda "${s}" yanze icyifuzo cyawe.`,
    removedTitle: 'Wakuwe mu Itsinda',
    removedSub: (s) => `Ntukiri mu bagize itsinda "${s}".`,
    leaveRequestBtn: 'Vamo / Hitamo irindi tsinda',
    yourSpaces: 'Amatsinda Yawe',
    switchSpace: 'Hindura Itsinda',
    activeBadge: 'Ririho',
    pendingBadge: 'Bitegereje',
    adminBadge: 'Umuyobozi',
    addAnotherSpace: 'Kora / Injira mu rindi',
    leaveSpaceBtn: 'Sohoka muri iri tsinda',
    leaveSpaceConfirm: 'Uremeza ko ushaka kuva muri iri tsinda kuri iyi telefone?',
    adminControlsTitle: 'Ubuyobozi bw’Itsinda',
    adminControlsSub: 'Cunga ubutumire, abasaba kwinjira, n’abagize itsinda.',
    magicInviteTitle: 'Link y’Ubutumire (Magic Link)',
    magicInviteDesc: 'Uyikanda rimwe ikamwuzuriza izina n’ijambobanga ahita yinjira.',
    copyMagicLink: 'Kopa Link',
    magicLinkCopied: 'Link yakopiwe!',
    shareMagicLink: 'Sangiza',
    credentialsLabel: 'Amakuru yo Kwinjira',
    pendingRequestsTitle: (n) => `Abasaba Kwinjira (${n})`,
    noPendingRequests: 'Nta muntu utegereje kwemerwa ubu.',
    approveBtn: 'Emera',
    rejectBtn: 'Anga',
    manageMembersTitle: (n) => `Abagize Itsinda (${n})`,
    removeBtn: 'Kura',
    removeMemberConfirm: (name) => `Uremeza gukura ${name} muri iri tsinda?`,
    tabChats: 'Ibiganiro',
    tabMap: 'Ikarita',
    tabFamily: 'Abagize',
    tabSettings: 'Igenamiterere',
    offlineBanner: 'Nta interineti — Urabona ubutumwa n’aho baheruka. Ibyo wandika bizoherezwa garutse.',
    online: 'Ari kuri interineti',
    offline: 'Nta interineti',
    demoBadge: 'Igerageza',
    publicRoomTitle: 'Urubuga Rusange',
    publicRoomSub: 'Icyumba rusange cy’abagize itsinda bose',
    directChats: 'Ibiganiro by’umuntu ku wundi',
    customGroups: 'Amatsinda Mato Yihariye',
    createGroup: 'Kora Agatsinda',
    createGroupTitle: 'Kora Agatsinda Gashya',
    groupNameLabel: 'Izina ry’agatsinda',
    groupNamePlaceholder: 'Urugero: Inzu ya Gasabo',
    groupPresetsLabel: 'Cyangwa hitamo:',
    selectMembers: 'Hitamo abagajyamo',
    createBtn: 'Kora',
    noMessagesYet: 'Nta butumwa burahari. Tanga ikaze!',
    searchPlaceholder: 'Shakisha ikiganiro cyangwa umuntu...',
    typeMessage: 'Andika ubutumwa...',
    send: 'Ohereza',
    replyingTo: 'Usubiza',
    cancel: 'Hagarika',
    voiceNote: 'Ijwi',
    recording: 'Birimo gufata ijwi...',
    tapToStop: 'Kanda uhagarike',
    tapProfileForLocation: 'Kanda hejuru urebe aho aheruka kugaragara',
    membersCount: (n) => `Abantu ${n}`,
    you: 'Wowe',
    pendingSync: 'Birategereje interineti',
    decryptionError: 'Ntibyashoboye gufungura ubu butumwa',
    encryptedChatNotice: 'Iki kiganiro kirinzwe na AES-256 ku matelefoni yanyu.',
    micDenied: 'Emera mikorofone kugira ngo ufate ijwi.',
    voiceTooShort: 'Ijwi ni rigufi cyane.',
    voiceCall: 'Guhamagara',
    videoCall: 'Videwo',
    familyVideoRoom: 'Inama ya Videwo',
    familyVideoSub: 'Icyumba cya videwo cy’abagize itsinda bose',
    incomingVoiceCall: 'Aguterefonye (Ijwi)',
    incomingVideoCall: 'Aguterefonye (Videwo)',
    calling: 'Birimo guhamagara...',
    connecting: 'Birimo guhuza...',
    ringing: 'Birasakuza...',
    acceptCall: 'Itaba',
    declineCall: 'Anga',
    endCall: 'Hagarika',
    mute: 'Cecekesha',
    unmute: 'Fungura ijwi',
    speaker: 'Indangururamajwi',
    earpiece: 'Ku gutwi',
    cameraOn: 'Kamera iriho',
    cameraOff: 'Kamera ihagaze',
    flipCamera: 'Hindura kamera',
    openJitsiExternal: 'Fungura muri Browser',
    callPermissionError: 'Emera kamera na mikorofone kugira ngo uhamagare.',
    demoCallNote: 'Ubu uri mu buryo bw’igerageza (Demo).',
    safetyLocationTitle: 'Aho Aherereye & Umutekano',
    lastSeenAt: 'Aho aheruka kugaragara',
    noLocationYet: 'Nta makuru ya GPS araboneka kuri uyu muntu.',
    openInGoogleMaps: 'Fungura muri Maps',
    accuracyLabel: (m) => `Ubuziranenge: ~m ${m}`,
    coordinatesLabel: 'Imibare ya GPS',
    sendMessage: 'Andikira',
    refreshLocation: 'Vugurura GPS yanjye',
    updatingLocation: 'Birimo gushaka GPS...',
    familyMapTitle: 'Ikarita y’Itsinda',
    fitAll: 'Reba Bose',
    rwandaHub: 'Rwanda',
    texasHub: 'Texas',
    sharedLocations: (n, total) => `${n}/${total} basangije aho bari`,
    autoLocationActive: 'GPS irakora',
    autoLocationOff: 'GPS irafunze',
    familyMembersTitle: 'Abagize Itsinda',
    joinedCount: (n) => `Abantu ${n}`,
    inviteFamily: 'Tumira',
    inviteCopied: 'Byakopiwe!',
    inviteMessage: (space, pass, link) =>
      `Muraho! Mwinjire mu itsinda "${space}" kuri Umuryango Connect.\nIjambobanga: ${pass}\nKanda iyi link: ${link}`,
    loadDemoBtn: 'Reba Igerageza',
    exitDemoBtn: 'Vamo mu Igerageza',
    demoBannerText: 'Uri kureba amakuru y’igerageza (ntari kuri Firebase).',
    tapToInspect: 'Kanda urebe aho ari',
    settingsTitle: 'Igenamiterere',
    languageSetting: 'Ururimi',
    appearanceSetting: 'Imigaragarire',
    lightMode: 'Umucyo',
    darkMode: 'Umwijima',
    locationSetting: 'GPS y’Umutekano',
    locationSettingSub: 'Ivugururwa mu ibanga igihe ufunguye app',
    securitySetting: 'Umutekano & AES-256',
    familyRoomHash: 'ID y’Itsinda',
    encryptionStatus: 'AES-256-GCM Irakora',
    editProfile: 'Hindura Umwirondoro',
    saveChanges: 'Bika Impinduka',
    savedToast: 'Byabitswe!',
    installAppTitle: 'Shyira App kuri Telefone',
    installIosTip: 'iPhone (Safari): Kanda Share → "Add to Home Screen".',
    installAndroidTip: 'Android (Chrome): Kanda buto iri hasi cyangwa menu → "Install app".',
    installBtn: 'Shyira kuri Telefone',
    signOutBtn: 'Sohoka muri App yose',
    signOutConfirm: 'Uremeza ko ushaka gusohoka muri amatsinda yose kuri iyi telefone?',
  },
  en: {
    appName: 'Umuryango Connect',
    tagline: 'Private encrypted spaces for families, friends & teams worldwide',
    chooseLanguage: 'Choose Your Language',
    chooseLanguageSub: 'Switch languages anytime using the globe icon in the header or Settings.',
    changeLanguage: 'Change language',
    continueBtn: 'Continue',
    backBtn: 'Back',
    lobbyTitle: 'Create or Join a Space',
    lobbySub: 'Every Space is completely isolated with its own lobby, 1-on-1 chats, calls, and safety map.',
    createSpaceTitle: 'Create a Space',
    createSpaceDesc: 'Start a new private Space for your family, friends, or team with password & admin controls.',
    joinSpaceTitle: 'Join a Space',
    joinSpaceDesc: 'Enter a Space Name + Password, or open a 1-click Magic Invite Link.',
    spaceNameLabel: 'Space Name',
    spaceNamePlaceholder: 'e.g., Umuryango wa Karan',
    spacePasswordLabel: 'Space Password',
    spacePasswordPlaceholder: 'e.g., FAMILY-2026',
    spacePasswordHint: 'Your Space Name + Password derive a unique AES-256 key. Outsiders cannot find or decrypt your Space.',
    spaceNameError: 'Please enter a Space Name (at least 3 characters).',
    spacePasswordError: 'Please enter a Space Password (at least 6 characters).',
    requireApprovalLabel: 'Require Admin Approval',
    requireApprovalDesc: 'New joiners wait in a lobby until you approve them before seeing chats or locations.',
    magicLinkDetected: 'Magic Invite Link detected! Space Name & Password auto-filled.',
    spaceNotFoundNote: 'Could not verify online status yet (you may be offline or creating a new Space).',
    showCode: 'Show',
    hideCode: 'Hide',
    profileTitle: 'Set Up Your Profile',
    profileSub: 'Members will recognize you by your name and colorful avatar.',
    yourName: 'Your Name',
    namePlaceholder: 'e.g., Dad, Mom, Jean, Grace...',
    yourLocationTag: 'Home area / Role (optional)',
    chooseColor: 'Choose color',
    chooseEmoji: 'Badge icon (optional)',
    locationStepTitle: 'Automatic Safety Location',
    locationStepSub: 'Allow GPS once so Space members can always see your last recorded spot for safety.',
    enableLocationBtn: 'Enable Safety Location (GPS)',
    locationGranted: 'Location enabled! Your encrypted spot updates automatically.',
    locationDeniedNote: 'Location permission declined. You can enable it anytime in Settings.',
    enterSpaceBtn: 'Enter Space',
    createAndEnterBtn: 'Create & Enter Space',
    joinAndEnterBtn: 'Join Space',
    nameError: 'Please enter your name.',
    encryptedNote: 'All messages & GPS coordinates are encrypted with AES-256 on your device.',
    waitingTitle: 'Waiting for Admin Approval',
    waitingSub: (s) => `Your request to join "${s}" has been sent.`,
    waitingTip: 'This screen unlocks automatically the moment the creator approves you.',
    rejectedTitle: 'Join Request Declined',
    rejectedSub: (s) => `The admin of "${s}" declined your join request.`,
    removedTitle: 'Removed from Space',
    removedSub: (s) => `You are no longer a member of "${s}".`,
    leaveRequestBtn: 'Cancel / Switch Space',
    yourSpaces: 'Your Spaces',
    switchSpace: 'Switch Space',
    activeBadge: 'Active',
    pendingBadge: 'Pending',
    adminBadge: 'Admin',
    addAnotherSpace: 'Create / Join Space',
    leaveSpaceBtn: 'Leave This Space',
    leaveSpaceConfirm: 'Remove this Space from your device?',
    adminControlsTitle: 'Admin Controls',
    adminControlsSub: 'Manage Magic Invite Links, join requests, and Space members.',
    magicInviteTitle: '1-Click Magic Invite Link',
    magicInviteDesc: 'Auto-fills Space Name & Password so invited people join in one tap.',
    copyMagicLink: 'Copy Link',
    magicLinkCopied: 'Magic Link copied!',
    shareMagicLink: 'Share',
    credentialsLabel: 'Space Credentials',
    pendingRequestsTitle: (n) => `Pending Join Requests (${n})`,
    noPendingRequests: 'No pending join requests right now.',
    approveBtn: 'Approve',
    rejectBtn: 'Reject',
    manageMembersTitle: (n) => `Space Members (${n})`,
    removeBtn: 'Remove',
    removeMemberConfirm: (name) => `Remove ${name} from this Space?`,
    tabChats: 'Chats',
    tabMap: 'Map',
    tabFamily: 'Members',
    tabSettings: 'Settings',
    offlineBanner: 'Offline — showing cached chats & locations. New messages auto-sync when online.',
    online: 'Online',
    offline: 'Offline',
    demoBadge: 'Preview',
    publicRoomTitle: 'Main Lobby',
    publicRoomSub: 'Shared channel for everyone in this Space',
    directChats: 'Private 1-on-1 Chats',
    customGroups: 'Custom Sub-Groups',
    createGroup: 'Create Group',
    createGroupTitle: 'Create Sub-Group',
    groupNameLabel: 'Group name',
    groupNamePlaceholder: 'e.g., Gasabo House',
    groupPresetsLabel: 'Or pick a quick preset:',
    selectMembers: 'Select members',
    createBtn: 'Create Group',
    noMessagesYet: 'No messages yet. Say hello!',
    searchPlaceholder: 'Search chats or members...',
    typeMessage: 'Type a message...',
    send: 'Send',
    replyingTo: 'Replying to',
    cancel: 'Cancel',
    voiceNote: 'Voice note',
    recording: 'Recording...',
    tapToStop: 'Tap to stop',
    tapProfileForLocation: 'Tap header for last known location',
    membersCount: (n) => `${n} members`,
    you: 'You',
    pendingSync: 'Waiting to sync',
    decryptionError: 'Unable to decrypt message',
    encryptedChatNotice: 'End-to-end encrypted with AES-256.',
    micDenied: 'Please allow microphone access to record voice notes.',
    voiceTooShort: 'Voice note is too short.',
    voiceCall: 'Voice Call',
    videoCall: 'Video Call',
    familyVideoRoom: 'Group Video Room',
    familyVideoSub: 'Private Jitsi room for all members in this Space',
    incomingVoiceCall: 'Incoming Voice Call',
    incomingVideoCall: 'Incoming Video Call',
    calling: 'Calling...',
    connecting: 'Connecting...',
    ringing: 'Ringing...',
    acceptCall: 'Accept',
    declineCall: 'Decline',
    endCall: 'End Call',
    mute: 'Mute',
    unmute: 'Unmute',
    speaker: 'Speaker',
    earpiece: 'Earpiece',
    cameraOn: 'Camera On',
    cameraOff: 'Camera Off',
    flipCamera: 'Flip',
    openJitsiExternal: 'Open in Browser',
    callPermissionError: 'Please allow camera and microphone permissions to call.',
    demoCallNote: 'Demo preview active. Live calls connect via WebRTC & Firestore signaling.',
    safetyLocationTitle: 'Safety & Location',
    lastSeenAt: 'Last seen at this location',
    noLocationYet: 'No GPS location recorded yet for this member.',
    openInGoogleMaps: 'Open in Google Maps',
    accuracyLabel: (m) => `Accuracy: ~${m}m`,
    coordinatesLabel: 'Coordinates',
    sendMessage: 'Message',
    refreshLocation: 'Update my GPS now',
    updatingLocation: 'Getting GPS fix...',
    familyMapTitle: 'Safety Map',
    fitAll: 'Fit All',
    rwandaHub: 'Rwanda',
    texasHub: 'Texas',
    sharedLocations: (n, total) => `${n}/${total} locations shared`,
    autoLocationActive: 'Auto-GPS active',
    autoLocationOff: 'GPS paused',
    familyMembersTitle: 'Space Members',
    joinedCount: (n) => `${n} joined`,
    inviteFamily: 'Invite',
    inviteCopied: 'Invite copied!',
    inviteMessage: (space, pass, link) =>
      `Join my private Space "${space}" on Umuryango Connect!\nPassword: ${pass}\n1-Click Invite: ${link}`,
    loadDemoBtn: 'Preview Demo Data',
    exitDemoBtn: 'Exit Demo',
    demoBannerText: 'Viewing local preview data (not saved to Firebase).',
    tapToInspect: 'Tap for location',
    settingsTitle: 'Settings',
    languageSetting: 'Language',
    appearanceSetting: 'Appearance',
    lightMode: 'Light',
    darkMode: 'Dark',
    locationSetting: 'Automatic Safety Location',
    locationSettingSub: 'Silently updates encrypted GPS when the app opens',
    securitySetting: 'Security & Encryption',
    familyRoomHash: 'Space ID',
    encryptionStatus: 'AES-256-GCM Active',
    editProfile: 'Edit Profile',
    saveChanges: 'Save Changes',
    savedToast: 'Saved!',
    installAppTitle: 'Install on Your Phone',
    installIosTip: 'iPhone (Safari): Tap Share → "Add to Home Screen".',
    installAndroidTip: 'Android (Chrome): Tap install below or menu → "Install app".',
    installBtn: 'Install App',
    signOutBtn: 'Sign Out of All Spaces',
    signOutConfirm: 'Clear all saved Spaces from this device?',
  },
  fr: {
    appName: 'Umuryango Connect',
    tagline: 'Espaces privés chiffrés pour familles, amis et équipes',
    chooseLanguage: 'Choisissez votre langue',
    chooseLanguageSub: 'Changez de langue à tout moment via l’icône globe ou les Paramètres.',
    changeLanguage: 'Changer de langue',
    continueBtn: 'Continuer',
    backBtn: 'Retour',
    lobbyTitle: 'Créer ou rejoindre un espace',
    lobbySub: 'Chaque espace est isolé avec son salon principal, ses messages privés, appels et carte de sécurité.',
    createSpaceTitle: 'Créer un espace',
    createSpaceDesc: 'Lancez un espace privé avec mot de passe et validation administrateur.',
    joinSpaceTitle: 'Rejoindre un espace',
    joinSpaceDesc: 'Entrez le nom et mot de passe, ou ouvrez un lien d’invitation magique.',
    spaceNameLabel: 'Nom de l’espace',
    spaceNamePlaceholder: 'ex. Famille Karan',
    spacePasswordLabel: 'Mot de passe de l’espace',
    spacePasswordPlaceholder: 'ex. FAMILLE-2026',
    spacePasswordHint: 'Nom + mot de passe génèrent votre clé AES-256 unique.',
    spaceNameError: 'Veuillez entrer un nom (3 caractères minimum).',
    spacePasswordError: 'Mot de passe requis (6 caractères minimum).',
    requireApprovalLabel: 'Approbation de l’admin requise',
    requireApprovalDesc: 'Les nouveaux membres attendent votre validation avant d’accéder à l’espace.',
    magicLinkDetected: 'Lien magique détecté ! Nom et mot de passe pré-remplis.',
    spaceNotFoundNote: 'Vérification en ligne impossible (hors ligne ou nouvel espace).',
    showCode: 'Afficher',
    hideCode: 'Masquer',
    profileTitle: 'Votre profil',
    profileSub: 'Les membres vous reconnaîtront grâce à votre nom et avatar.',
    yourName: 'Votre nom',
    namePlaceholder: 'ex. Papa, Maman, Jean, Grace...',
    yourLocationTag: 'Ville / Rôle (optionnel)',
    chooseColor: 'Couleur de l’avatar',
    chooseEmoji: 'Icône (optionnel)',
    locationStepTitle: 'Position de sécurité automatique',
    locationStepSub: 'Autorisez le GPS une fois pour partager votre dernière position chiffrée.',
    enableLocationBtn: 'Activer le GPS de sécurité',
    locationGranted: 'GPS activé ! Mise à jour automatique activée.',
    locationDeniedNote: 'GPS refusé. Vous pourrez l’activer plus tard dans les Paramètres.',
    enterSpaceBtn: 'Entrer dans l’espace',
    createAndEnterBtn: 'Créer et entrer',
    joinAndEnterBtn: 'Rejoindre l’espace',
    nameError: 'Veuillez entrer votre nom.',
    encryptedNote: 'Messages et GPS sont chiffrés en AES-256 sur votre appareil.',
    waitingTitle: 'En attente de validation',
    waitingSub: (s) => `Votre demande pour rejoindre « ${s} » a été envoyée.`,
    waitingTip: 'L’espace s’ouvrira automatiquement dès que l’administrateur vous approuve.',
    rejectedTitle: 'Demande refusée',
    rejectedSub: (s) => `L’administrateur de « ${s} » a refusé votre demande.`,
    removedTitle: 'Retiré de l’espace',
    removedSub: (s) => `Vous ne faites plus partie de « ${s} ».`,
    leaveRequestBtn: 'Annuler / Changer d’espace',
    yourSpaces: 'Vos espaces',
    switchSpace: 'Changer d’espace',
    activeBadge: 'Actif',
    pendingBadge: 'En attente',
    adminBadge: 'Admin',
    addAnotherSpace: 'Créer / Rejoindre',
    leaveSpaceBtn: 'Quitter cet espace',
    leaveSpaceConfirm: 'Retirer cet espace de cet appareil ?',
    adminControlsTitle: 'Contrôles Admin',
    adminControlsSub: 'Gérez le lien magique, les demandes et les membres.',
    magicInviteTitle: 'Lien d’invitation magique',
    magicInviteDesc: 'Remplit automatiquement le nom et mot de passe en un clic.',
    copyMagicLink: 'Copier le lien',
    magicLinkCopied: 'Lien copié !',
    shareMagicLink: 'Partager',
    credentialsLabel: 'Identifiants de l’espace',
    pendingRequestsTitle: (n) => `Demandes en attente (${n})`,
    noPendingRequests: 'Aucune demande en attente.',
    approveBtn: 'Approuver',
    rejectBtn: 'Refuser',
    manageMembersTitle: (n) => `Membres (${n})`,
    removeBtn: 'Retirer',
    removeMemberConfirm: (name) => `Retirer ${name} de cet espace ?`,
    tabChats: 'Discussions',
    tabMap: 'Carte',
    tabFamily: 'Membres',
    tabSettings: 'Paramètres',
    offlineBanner: 'Hors ligne — lecture en cache. Les messages seront synchronisés au retour.',
    online: 'En ligne',
    offline: 'Hors ligne',
    demoBadge: 'Aperçu',
    publicRoomTitle: 'Salon principal',
    publicRoomSub: 'Canal commun pour tout l’espace',
    directChats: 'Messages privés 1-à-1',
    customGroups: 'Sous-groupes',
    createGroup: 'Créer groupe',
    createGroupTitle: 'Créer un sous-groupe',
    groupNameLabel: 'Nom du groupe',
    groupNamePlaceholder: 'ex. Maison Gasabo',
    groupPresetsLabel: 'Ou choisir un modèle :',
    selectMembers: 'Sélectionner des membres',
    createBtn: 'Créer',
    noMessagesYet: 'Aucun message. Dites bonjour !',
    searchPlaceholder: 'Rechercher...',
    typeMessage: 'Écrire un message...',
    send: 'Envoyer',
    replyingTo: 'En réponse à',
    cancel: 'Annuler',
    voiceNote: 'Note vocale',
    recording: 'Enregistrement...',
    tapToStop: 'Appuyez pour arrêter',
    tapProfileForLocation: 'Touchez l’en-tête pour voir la position',
    membersCount: (n) => `${n} membres`,
    you: 'Vous',
    pendingSync: 'En attente de synchro',
    decryptionError: 'Impossible de déchiffrer',
    encryptedChatNotice: 'Chiffrement de bout en bout AES-256.',
    micDenied: 'Autorisez le micro pour enregistrer un message vocal.',
    voiceTooShort: 'Message vocal trop court.',
    voiceCall: 'Appel audio',
    videoCall: 'Appel vidéo',
    familyVideoRoom: 'Salon vidéo',
    familyVideoSub: 'Appel vidéo privé Jitsi pour cet espace',
    incomingVoiceCall: 'Appel audio entrant',
    incomingVideoCall: 'Appel vidéo entrant',
    calling: 'Appel en cours...',
    connecting: 'Connexion...',
    ringing: 'Ça sonne...',
    acceptCall: 'Accepter',
    declineCall: 'Refuser',
    endCall: 'Raccrocher',
    mute: 'Muet',
    unmute: 'Son actif',
    speaker: 'Haut-parleur',
    earpiece: 'Écouteur',
    cameraOn: 'Caméra ON',
    cameraOff: 'Caméra OFF',
    flipCamera: 'Inverser',
    openJitsiExternal: 'Ouvrir dans le navigateur',
    callPermissionError: 'Autorisez la caméra et le micro pour appeler.',
    demoCallNote: 'Mode aperçu actif. Les vrais appels utilisent WebRTC.',
    safetyLocationTitle: 'Sécurité & Position',
    lastSeenAt: 'Dernière position connue',
    noLocationYet: 'Aucune position GPS enregistrée.',
    openInGoogleMaps: 'Ouvrir dans Maps',
    accuracyLabel: (m) => `Précision : ~${m}m`,
    coordinatesLabel: 'Coordonnées',
    sendMessage: 'Message',
    refreshLocation: 'Actualiser mon GPS',
    updatingLocation: 'Recherche GPS...',
    familyMapTitle: 'Carte de sécurité',
    fitAll: 'Voir tout',
    rwandaHub: 'Rwanda',
    texasHub: 'Texas',
    sharedLocations: (n, total) => `${n}/${total} positions partagées`,
    autoLocationActive: 'GPS auto actif',
    autoLocationOff: 'GPS en pause',
    familyMembersTitle: 'Membres de l’espace',
    joinedCount: (n) => `${n} membres`,
    inviteFamily: 'Inviter',
    inviteCopied: 'Invitation copiée !',
    inviteMessage: (space, pass, link) =>
      `Rejoignez mon espace privé « ${space} » sur Umuryango Connect !\nMot de passe : ${pass}\nLien : ${link}`,
    loadDemoBtn: 'Aperçu démo',
    exitDemoBtn: 'Quitter démo',
    demoBannerText: 'Données locales d’aperçu (non enregistrées dans Firebase).',
    tapToInspect: 'Voir la position',
    settingsTitle: 'Paramètres',
    languageSetting: 'Langue',
    appearanceSetting: 'Apparence',
    lightMode: 'Clair',
    darkMode: 'Sombre',
    locationSetting: 'GPS de sécurité auto',
    locationSettingSub: 'Met à jour votre position chiffrée automatiquement',
    securitySetting: 'Sécurité & Chiffrement',
    familyRoomHash: 'ID de l’espace',
    encryptionStatus: 'AES-256-GCM Actif',
    editProfile: 'Modifier le profil',
    saveChanges: 'Enregistrer',
    savedToast: 'Enregistré !',
    installAppTitle: 'Installer sur téléphone',
    installIosTip: 'iPhone (Safari) : Partager → « Sur l’écran d’accueil ».',
    installAndroidTip: 'Android (Chrome) : Bouton ci-dessous ou menu → « Installer ».',
    installBtn: 'Installer l’app',
    signOutBtn: 'Se déconnecter de tout',
    signOutConfirm: 'Supprimer tous les espaces enregistrés sur cet appareil ?',
  },
  sw: {
    appName: 'Umuryango Connect',
    tagline: 'Vyumba vya siri vilivyosimbwa kwa familia, marafiki na timu',
    chooseLanguage: 'Chagua Lugha Yako',
    chooseLanguageSub: 'Badilisha lugha wakati wowote kupitia aikoni ya dunia au Mipangilio.',
    changeLanguage: 'Badilisha lugha',
    continueBtn: 'Endelea',
    backBtn: 'Rudi',
    lobbyTitle: 'Unda au Jiunge na Eneo',
    lobbySub: 'Kila eneo lina faragha yake, ukumbi mkuu, gumzo, simu na ramani ya usalama.',
    createSpaceTitle: 'Unda Eneo',
    createSpaceDesc: 'Anzisha eneo jipya lenye nenosiri na idhini ya msimamizi.',
    joinSpaceTitle: 'Jiunge na Eneo',
    joinSpaceDesc: 'Weka jina na nenosiri au fungua kiungo cha mwaliko.',
    spaceNameLabel: 'Jina la Eneo',
    spaceNamePlaceholder: 'mf. Familia ya Karan',
    spacePasswordLabel: 'Nenosiri la Eneo',
    spacePasswordPlaceholder: 'mf. FAMILIA-2026',
    spacePasswordHint: 'Jina na nenosiri vinaunda ufunguo wa kipekee wa AES-256.',
    spaceNameError: 'Weka jina la eneo (angalau herufi 3).',
    spacePasswordError: 'Weka nenosiri (angalau herufi 6).',
    requireApprovalLabel: 'Hitaji Idhini ya Msimamizi',
    requireApprovalDesc: 'Wanaojiunga wapya watasubiri idhini yako kabla ya kuona ujumbe.',
    magicLinkDetected: 'Kiungo cha mwaliko kimetambuliwa! Jina na nenosiri vimejazwa.',
    spaceNotFoundNote: 'Haikuwezekana kuthibitisha mtandaoni (huenda hauna mtandao au ni jipya).',
    showCode: 'Onyesha',
    hideCode: 'Ficha',
    profileTitle: 'Wasifu Wako',
    profileSub: 'Wanachama watakutambua kwa jina na rangi ya picha yako.',
    yourName: 'Jina lako',
    namePlaceholder: 'mf. Baba, Mama, Jean, Grace...',
    yourLocationTag: 'Eneo / Jukumu (si lazima)',
    chooseColor: 'Chagua rangi',
    chooseEmoji: 'Aikoni (si lazima)',
    locationStepTitle: 'Eneo la Usalama la Moja kwa Moja',
    locationStepSub: 'Ruhusu GPS mara moja ili wanachama waone mahali ulipokuwa mwisho.',
    enableLocationBtn: 'Washa GPS ya Usalama',
    locationGranted: 'GPS imewashwa! Inajisasisha kiotomatiki.',
    locationDeniedNote: 'GPS imekataliwa. Unaweza kuiwasha baadaye kwenye Mipangilio.',
    enterSpaceBtn: 'Ingia Eneo',
    createAndEnterBtn: 'Unda na Ingia',
    joinAndEnterBtn: 'Jiunge na Eneo',
    nameError: 'Tafadhali weka jina lako.',
    encryptedNote: 'Ujumbe na GPS vimesimbwa kwa AES-256 kwenye simu yako.',
    waitingTitle: 'Unasubiri Idhini ya Msimamizi',
    waitingSub: (s) => `Ombi lako la kujiunga na "${s}" limetumwa.`,
    waitingTip: 'Ukurasa huu utafunguka mara tu msimamizi atakapokuidhinisha.',
    rejectedTitle: 'Ombi Limekataliwa',
    rejectedSub: (s) => `Msimamizi wa "${s}" amekataa ombi lako.`,
    removedTitle: 'Umeondolewa Eneo',
    removedSub: (s) => `Huwezi tena kufikia "${s}".`,
    leaveRequestBtn: 'Ghairi / Badili Eneo',
    yourSpaces: 'Maeneo Yako',
    switchSpace: 'Badili Eneo',
    activeBadge: 'Inatumika',
    pendingBadge: 'Inasubiri',
    adminBadge: 'Msimamizi',
    addAnotherSpace: 'Unda / Jiunge',
    leaveSpaceBtn: 'Ondoka Eneo Hili',
    leaveSpaceConfirm: 'Ondoa eneo hili kwenye simu yako?',
    adminControlsTitle: 'Udhibiti wa Msimamizi',
    adminControlsSub: 'Dhibiti viungo vya mwaliko, maombi na wanachama.',
    magicInviteTitle: 'Kiungo cha Mwaliko (Magic Link)',
    magicInviteDesc: 'Hujaza jina na nenosiri kiotomatiki kwa kubofya mara moja.',
    copyMagicLink: 'Nakili Kiungo',
    magicLinkCopied: 'Kiungo kimenakiliwa!',
    shareMagicLink: 'Shiriki',
    credentialsLabel: 'Maelezo ya Kuingia',
    pendingRequestsTitle: (n) => `Maombi Yanayosubiri (${n})`,
    noPendingRequests: 'Hakuna maombi yanayosubiri.',
    approveBtn: 'Idhinisha',
    rejectBtn: 'Kataa',
    manageMembersTitle: (n) => `Wanachama (${n})`,
    removeBtn: 'Ondoa',
    removeMemberConfirm: (name) => `Umwondoe ${name} kwenye eneo hili?`,
    tabChats: 'Gumzo',
    tabMap: 'Ramani',
    tabFamily: 'Wanachama',
    tabSettings: 'Mipangilio',
    offlineBanner: 'Nje ya mtandao — ujumbe uliopo unaonekana. Mipya itatumwa baadaye.',
    online: 'Mtandaoni',
    offline: 'Nje ya mtandao',
    demoBadge: 'Jaribio',
    publicRoomTitle: 'Ukumbi Mkuu',
    publicRoomSub: 'Chumba cha pamoja kwa wanachama wote',
    directChats: 'Gumzo za Binafsi',
    customGroups: 'Vikundi Maalum',
    createGroup: 'Unda Kikundi',
    createGroupTitle: 'Unda Kikundi Kipya',
    groupNameLabel: 'Jina la kikundi',
    groupNamePlaceholder: 'mf. Nyumba ya Gasabo',
    groupPresetsLabel: 'Au chagua:',
    selectMembers: 'Chagua wanachama',
    createBtn: 'Unda',
    noMessagesYet: 'Hakuna ujumbe bado. Sema habari!',
    searchPlaceholder: 'Tafuta...',
    typeMessage: 'Andika ujumbe...',
    send: 'Tuma',
    replyingTo: 'Unajibu',
    cancel: 'Ghairi',
    voiceNote: 'Sauti',
    recording: 'Inarekodi...',
    tapToStop: 'Gusa kusimamisha',
    tapProfileForLocation: 'Gusa juu kuona eneo la mwisho',
    membersCount: (n) => `Wanachama ${n}`,
    you: 'Wewe',
    pendingSync: 'Inasubiri mtandao',
    decryptionError: 'Imeshindwa kufungua ujumbe',
    encryptedChatNotice: 'Imesimbwa kwa AES-256.',
    micDenied: 'Ruhusu kipaza sauti kurekodi.',
    voiceTooShort: 'Sauti ni fupi sana.',
    voiceCall: 'Piga Simu',
    videoCall: 'Video',
    familyVideoRoom: 'Chumba cha Video',
    familyVideoSub: 'Simu ya video ya Jitsi kwa wote',
    incomingVoiceCall: 'Simu ya Sauti Inayoingia',
    incomingVideoCall: 'Simu ya Video Inayoingia',
    calling: 'Inapiga...',
    connecting: 'Inaunganisha...',
    ringing: 'Inaita...',
    acceptCall: 'Pokea',
    declineCall: 'Kataa',
    endCall: 'Kata',
    mute: 'Nyamazisha',
    unmute: 'Fungua sauti',
    speaker: 'Spika',
    earpiece: 'Sikio',
    cameraOn: 'Kamera ON',
    cameraOff: 'Kamera OFF',
    flipCamera: 'Geuza',
    openJitsiExternal: 'Fungua kwenye kivinjari',
    callPermissionError: 'Ruhusu kamera na maikrofoni kupiga simu.',
    demoCallNote: 'Hali ya jaribio. Simu halisi zinatumia WebRTC.',
    safetyLocationTitle: 'Usalama & Eneo',
    lastSeenAt: 'Alipoonekana mwisho',
    noLocationYet: 'Hakuna GPS iliyorekodiwa bado.',
    openInGoogleMaps: 'Fungua katika Maps',
    accuracyLabel: (m) => `Usahihi: ~m ${m}`,
    coordinatesLabel: 'Kuratibu',
    sendMessage: 'Ujumbe',
    refreshLocation: 'Sasisha GPS yangu',
    updatingLocation: 'Inatafuta GPS...',
    familyMapTitle: 'Ramani ya Usalama',
    fitAll: 'Ona Wote',
    rwandaHub: 'Rwanda',
    texasHub: 'Texas',
    sharedLocations: (n, total) => `${n}/${total} wameshiriki maeneo`,
    autoLocationActive: 'GPS inafanya kazi',
    autoLocationOff: 'GPS imesitishwa',
    familyMembersTitle: 'Wanachama',
    joinedCount: (n) => `Wamejiunga ${n}`,
    inviteFamily: 'Alika',
    inviteCopied: 'Imenakiliwa!',
    inviteMessage: (space, pass, link) =>
      `Jiunge na eneo langu "${space}" kwenye Umuryango Connect!\nNenosiri: ${pass}\nKiungo: ${link}`,
    loadDemoBtn: 'Jaribu Data ya Mfano',
    exitDemoBtn: 'Toka Jaribio',
    demoBannerText: 'Unaona data ya mfano tu (haijahifadhiwa Firebase).',
    tapToInspect: 'Gusa kuona eneo',
    settingsTitle: 'Mipangilio',
    languageSetting: 'Lugha',
    appearanceSetting: 'Mwonekano',
    lightMode: 'Mwanga',
    darkMode: 'Giza',
    locationSetting: 'GPS ya Usalama',
    locationSettingSub: 'Inasasisha mahali ulipo kiotomatiki',
    securitySetting: 'Usalama & Usimbaji',
    familyRoomHash: 'ID ya Eneo',
    encryptionStatus: 'AES-256-GCM Inafanya kazi',
    editProfile: 'Hariri Wasifu',
    saveChanges: 'Hifadhi',
    savedToast: 'Imehifadhiwa!',
    installAppTitle: 'Sakinisha kwenye Simu',
    installIosTip: 'iPhone (Safari): Gusa Share → "Add to Home Screen".',
    installAndroidTip: 'Android (Chrome): Gusa sakinisha au menyu → "Install app".',
    installBtn: 'Sakinisha App',
    signOutBtn: 'Toka Maeneo Yote',
    signOutConfirm: 'Ondoa maeneo yote kwenye kifaa hiki?',
  },
  es: {
    appName: 'Umuryango Connect',
    tagline: 'Espacios privados cifrados para familias, amigos y equipos',
    chooseLanguage: 'Elige tu idioma',
    chooseLanguageSub: 'Cambia de idioma cuando quieras con el icono del globo o en Ajustes.',
    changeLanguage: 'Cambiar idioma',
    continueBtn: 'Continuar',
    backBtn: 'Atrás',
    lobbyTitle: 'Crear o unirse a un Espacio',
    lobbySub: 'Cada Espacio está aislado con su sala principal, chats 1-a-1, llamadas y mapa de seguridad.',
    createSpaceTitle: 'Crear un Espacio',
    createSpaceDesc: 'Crea un Espacio privado con contraseña y control de administrador.',
    joinSpaceTitle: 'Unirse a un Espacio',
    joinSpaceDesc: 'Introduce nombre y contraseña o abre un enlace mágico de invitación.',
    spaceNameLabel: 'Nombre del Espacio',
    spaceNamePlaceholder: 'ej. Familia Karan',
    spacePasswordLabel: 'Contraseña del Espacio',
    spacePasswordPlaceholder: 'ej. FAMILIA-2026',
    spacePasswordHint: 'Nombre + contraseña crean una clave AES-256 única.',
    spaceNameError: 'Introduce un nombre (mínimo 3 caracteres).',
    spacePasswordError: 'Contraseña obligatoria (mínimo 6 caracteres).',
    requireApprovalLabel: 'Requiere aprobación del admin',
    requireApprovalDesc: 'Los nuevos miembros esperan tu aprobación antes de entrar.',
    magicLinkDetected: '¡Enlace mágico detectado! Datos autocompletados.',
    spaceNotFoundNote: 'No se pudo verificar en línea (sin conexión o Espacio nuevo).',
    showCode: 'Mostrar',
    hideCode: 'Ocultar',
    profileTitle: 'Tu perfil',
    profileSub: 'Los miembros te reconocerán por tu nombre y avatar.',
    yourName: 'Tu nombre',
    namePlaceholder: 'ej. Papá, Mamá, Jean, Grace...',
    yourLocationTag: 'Ciudad / Rol (opcional)',
    chooseColor: 'Elige color',
    chooseEmoji: 'Icono (opcional)',
    locationStepTitle: 'Ubicación de seguridad automática',
    locationStepSub: 'Permite el GPS una vez para compartir tu última ubicación cifrada.',
    enableLocationBtn: 'Activar GPS de seguridad',
    locationGranted: '¡GPS activado! Se actualizará automáticamente.',
    locationDeniedNote: 'GPS denegado. Puedes activarlo luego en Ajustes.',
    enterSpaceBtn: 'Entrar al Espacio',
    createAndEnterBtn: 'Crear y entrar',
    joinAndEnterBtn: 'Unirse al Espacio',
    nameError: 'Por favor, introduce tu nombre.',
    encryptedNote: 'Mensajes y GPS cifrados con AES-256 en tu teléfono.',
    waitingTitle: 'Esperando aprobación del admin',
    waitingSub: (s) => `Tu solicitud para unirte a "${s}" ha sido enviada.`,
    waitingTip: 'Esta pantalla se abrirá automáticamente cuando el admin te apruebe.',
    rejectedTitle: 'Solicitud rechazada',
    rejectedSub: (s) => `El administrador de "${s}" rechazó tu solicitud.`,
    removedTitle: 'Expulsado del Espacio',
    removedSub: (s) => `Ya no formas parte de "${s}".`,
    leaveRequestBtn: 'Cancelar / Cambiar Espacio',
    yourSpaces: 'Tus Espacios',
    switchSpace: 'Cambiar Espacio',
    activeBadge: 'Activo',
    pendingBadge: 'Pendiente',
    adminBadge: 'Admin',
    addAnotherSpace: 'Crear / Unirse',
    leaveSpaceBtn: 'Salir de este Espacio',
    leaveSpaceConfirm: '¿Quitar este Espacio de tu dispositivo?',
    adminControlsTitle: 'Panel de Admin',
    adminControlsSub: 'Gestiona enlaces mágicos, solicitudes y miembros.',
    magicInviteTitle: 'Enlace mágico de invitación',
    magicInviteDesc: 'Rellena nombre y contraseña automáticamente en un clic.',
    copyMagicLink: 'Copiar enlace',
    magicLinkCopied: '¡Enlace copiado!',
    shareMagicLink: 'Compartir',
    credentialsLabel: 'Credenciales del Espacio',
    pendingRequestsTitle: (n) => `Solicitudes pendientes (${n})`,
    noPendingRequests: 'No hay solicitudes pendientes.',
    approveBtn: 'Aprobar',
    rejectBtn: 'Rechazar',
    manageMembersTitle: (n) => `Miembros (${n})`,
    removeBtn: 'Eliminar',
    removeMemberConfirm: (name) => `¿Eliminar a ${name} de este Espacio?`,
    tabChats: 'Chats',
    tabMap: 'Mapa',
    tabFamily: 'Miembros',
    tabSettings: 'Ajustes',
    offlineBanner: 'Sin conexión — viendo caché. Los nuevos mensajes se sincronizarán.',
    online: 'En línea',
    offline: 'Desconectado',
    demoBadge: 'Demo',
    publicRoomTitle: 'Sala principal',
    publicRoomSub: 'Canal compartido para todo el Espacio',
    directChats: 'Chats privados 1-a-1',
    customGroups: 'Subgrupos',
    createGroup: 'Crear grupo',
    createGroupTitle: 'Crear subgrupo',
    groupNameLabel: 'Nombre del grupo',
    groupNamePlaceholder: 'ej. Casa Gasabo',
    groupPresetsLabel: 'O elige uno:',
    selectMembers: 'Seleccionar miembros',
    createBtn: 'Crear',
    noMessagesYet: 'Aún no hay mensajes. ¡Saluda!',
    searchPlaceholder: 'Buscar...',
    typeMessage: 'Escribe un mensaje...',
    send: 'Enviar',
    replyingTo: 'Respondiendo a',
    cancel: 'Cancelar',
    voiceNote: 'Nota de voz',
    recording: 'Grabando...',
    tapToStop: 'Toca para detener',
    tapProfileForLocation: 'Toca arriba para ver la ubicación',
    membersCount: (n) => `${n} miembros`,
    you: 'Tú',
    pendingSync: 'Pendiente de sincronizar',
    decryptionError: 'No se pudo descifrar',
    encryptedChatNotice: 'Cifrado de extremo a extremo AES-256.',
    micDenied: 'Permite el micrófono para grabar voz.',
    voiceTooShort: 'Nota de voz demasiado corta.',
    voiceCall: 'Llamada',
    videoCall: 'Video',
    familyVideoRoom: 'Sala de video',
    familyVideoSub: 'Sala privada Jitsi para todos en el Espacio',
    incomingVoiceCall: 'Llamada de voz entrante',
    incomingVideoCall: 'Videollamada entrante',
    calling: 'Llamando...',
    connecting: 'Conectando...',
    ringing: 'Sonando...',
    acceptCall: 'Aceptar',
    declineCall: 'Rechazar',
    endCall: 'Colgar',
    mute: 'Silenciar',
    unmute: 'Activar audio',
    speaker: 'Altavoz',
    earpiece: 'Auricular',
    cameraOn: 'Cámara ON',
    cameraOff: 'Cámara OFF',
    flipCamera: 'Voltear',
    openJitsiExternal: 'Abrir en navegador',
    callPermissionError: 'Permite cámara y micrófono para llamar.',
    demoCallNote: 'Modo demo activo. Las llamadas reales usan WebRTC.',
    safetyLocationTitle: 'Seguridad y Ubicación',
    lastSeenAt: 'Última ubicación registrada',
    noLocationYet: 'Sin ubicación GPS aún.',
    openInGoogleMaps: 'Abrir en Maps',
    accuracyLabel: (m) => `Precisión: ~${m}m`,
    coordinatesLabel: 'Coordenadas',
    sendMessage: 'Mensaje',
    refreshLocation: 'Actualizar mi GPS',
    updatingLocation: 'Obteniendo GPS...',
    familyMapTitle: 'Mapa de seguridad',
    fitAll: 'Ver todos',
    rwandaHub: 'Ruanda',
    texasHub: 'Texas',
    sharedLocations: (n, total) => `${n}/${total} ubicaciones compartidas`,
    autoLocationActive: 'GPS activo',
    autoLocationOff: 'GPS en pausa',
    familyMembersTitle: 'Miembros',
    joinedCount: (n) => `${n} unidos`,
    inviteFamily: 'Invitar',
    inviteCopied: '¡Invitación copiada!',
    inviteMessage: (space, pass, link) =>
      `¡Únete a mi Espacio privado "${space}" en Umuryango Connect!\nContraseña: ${pass}\nEnlace: ${link}`,
    loadDemoBtn: 'Ver datos de prueba',
    exitDemoBtn: 'Salir de demo',
    demoBannerText: 'Datos locales de prueba (no guardados en Firebase).',
    tapToInspect: 'Ver ubicación',
    settingsTitle: 'Ajustes',
    languageSetting: 'Idioma',
    appearanceSetting: 'Apariencia',
    lightMode: 'Claro',
    darkMode: 'Oscuro',
    locationSetting: 'GPS automático',
    locationSettingSub: 'Actualiza tu ubicación cifrada al abrir la app',
    securitySetting: 'Seguridad y Cifrado',
    familyRoomHash: 'ID del Espacio',
    encryptionStatus: 'AES-256-GCM Activo',
    editProfile: 'Editar perfil',
    saveChanges: 'Guardar',
    savedToast: '¡Guardado!',
    installAppTitle: 'Instalar en el móvil',
    installIosTip: 'iPhone (Safari): Compartir → "Añadir a pantalla de inicio".',
    installAndroidTip: 'Android (Chrome): Pulsa instalar o menú → "Instalar app".',
    installBtn: 'Instalar App',
    signOutBtn: 'Cerrar todos los Espacios',
    signOutConfirm: '¿Borrar todos los Espacios guardados en este dispositivo?',
  },
  ar: {
    appName: 'Umuryango Connect',
    tagline: 'مساحات خاصة مشفرة للعائلات والأصدقاء والفرق حول العالم',
    chooseLanguage: 'اختر لغتك',
    chooseLanguageSub: 'يمكنك تغيير اللغة في أي وقت عبر أيقونة الكرة الأرضية أو الإعدادات.',
    changeLanguage: 'تغيير اللغة',
    continueBtn: 'متابعة',
    backBtn: 'رجوع',
    lobbyTitle: 'إنشاء مساحة أو الانضمام إليها',
    lobbySub: 'كل مساحة معزولة تماماً وتضم غرفة رئيسية، محادثات فردية، مكالمات وخريطة أمان.',
    createSpaceTitle: 'إنشاء مساحة',
    createSpaceDesc: 'ابدأ مساحة خاصة جديدة بكلمة مرور وموافقة المشرف للأعضاء الجدد.',
    joinSpaceTitle: 'الانضمام إلى مساحة',
    joinSpaceDesc: 'أدخل اسم المساحة وكلمة المرور، أو افتح رابط الدعوة السحري بنقرة واحدة.',
    spaceNameLabel: 'اسم المساحة',
    spaceNamePlaceholder: 'مثال: عائلة كاران',
    spacePasswordLabel: 'كلمة مرور المساحة',
    spacePasswordPlaceholder: 'مثال: FAMILY-2026',
    spacePasswordHint: 'اسم المساحة + كلمة المرور ينشئان مفتاح تشفير AES-256 فريداً.',
    spaceNameError: 'أدخل اسم المساحة (3 أحرف على الأقل).',
    spacePasswordError: 'أدخل كلمة مرور (6 أحرف على الأقل).',
    requireApprovalLabel: 'طلب موافقة المشرف',
    requireApprovalDesc: 'ينتظر الأعضاء الجدد موافقتك قبل رؤية الرسائل أو المواقع.',
    magicLinkDetected: 'تم اكتشاف رابط الدعوة السحري! تم ملء الاسم وكلمة المرور تلقائياً.',
    spaceNotFoundNote: 'تعذر التحقق عبر الإنترنت (قد تكون غير متصل أو تنشئ مساحة جديدة).',
    showCode: 'إظهار',
    hideCode: 'إخفاء',
    profileTitle: 'إعداد ملفك الشخصي',
    profileSub: 'سيتعرف عليك الأعضاء من خلال اسمك وصورتك الرمزية الملونة.',
    yourName: 'اسمك',
    namePlaceholder: 'مثال: أبي، أمي، سارة، أحمد...',
    yourLocationTag: 'المنطقة / الصفة (اختياري)',
    chooseColor: 'اختر اللون',
    chooseEmoji: 'رمز (اختياري)',
    locationStepTitle: 'تحديث موقع الأمان التلقائي',
    locationStepSub: 'اسمح بالوصول إلى GPS مرة واحدة ليرى أفراد المساحة آخر موقع مسجل لك.',
    enableLocationBtn: 'تفعيل موقع الأمان (GPS)',
    locationGranted: 'تم تفعيل الموقع! يتحدث تلقائياً وبشكل مشفر.',
    locationDeniedNote: 'تم رفض الموقع. يمكنك تفعيله لاحقاً من الإعدادات.',
    enterSpaceBtn: 'دخول المساحة',
    createAndEnterBtn: 'إنشاء ودخول المساحة',
    joinAndEnterBtn: 'الانضمام إلى المساحة',
    nameError: 'يرجى إدخال اسمك.',
    encryptedNote: 'جميع الرسائل وإحداثيات GPS مشفرة بـ AES-256 على جهازك.',
    waitingTitle: 'بانتظار موافقة المشرف',
    waitingSub: (s) => `تم إرسال طلبك للانضمام إلى "${s}".`,
    waitingTip: 'ستُفتح هذه الشاشة تلقائياً فور موافقة المشرف.',
    rejectedTitle: 'تم رفض طلب الانضمام',
    rejectedSub: (s) => `رفض مشرف "${s}" طلب انضمامك.`,
    removedTitle: 'تمت إزالتك من المساحة',
    removedSub: (s) => `لم تعد عضواً في "${s}".`,
    leaveRequestBtn: 'إلغاء / تغيير المساحة',
    yourSpaces: 'مساحاتك',
    switchSpace: 'تبديل المساحة',
    activeBadge: 'نشطة',
    pendingBadge: 'قيد الانتظار',
    adminBadge: 'مشرف',
    addAnotherSpace: 'إنشاء / انضمام',
    leaveSpaceBtn: 'مغادرة هذه المساحة',
    leaveSpaceConfirm: 'هل تريد إزالة هذه المساحة من جهازك؟',
    adminControlsTitle: 'لوحة المشرف',
    adminControlsSub: 'إدارة رابط الدعوة السحري، طلبات الانضمام والأعضاء.',
    magicInviteTitle: 'رابط الدعوة السحري',
    magicInviteDesc: 'يملأ اسم المساحة وكلمة المرور تلقائياً بنقرة واحدة.',
    copyMagicLink: 'نسخ الرابط',
    magicLinkCopied: 'تم نسخ الرابط!',
    shareMagicLink: 'مشاركة',
    credentialsLabel: 'بيانات الدخول للمساحة',
    pendingRequestsTitle: (n) => `طلبات الانضمام المعلقة (${n})`,
    noPendingRequests: 'لا توجد طلبات معلقة حالياً.',
    approveBtn: 'قبول',
    rejectBtn: 'رفض',
    manageMembersTitle: (n) => `أعضاء المساحة (${n})`,
    removeBtn: 'إزالة',
    removeMemberConfirm: (name) => `هل تريد إزالة ${name} من هذه المساحة؟`,
    tabChats: 'المحادثات',
    tabMap: 'الخريطة',
    tabFamily: 'الأعضاء',
    tabSettings: 'الإعدادات',
    offlineBanner: 'أنت غير متصل — عرض البيانات المحفوظة. ستُرسل الرسائل عند عودة الإنترنت.',
    online: 'متصل',
    offline: 'غير متصل',
    demoBadge: 'معاينة',
    publicRoomTitle: 'الغرفة الرئيسية',
    publicRoomSub: 'قناة مشتركة لجميع أعضاء المساحة',
    directChats: 'محادثات خاصة 1-إلى-1',
    customGroups: 'مجموعات فرعية',
    createGroup: 'إنشاء مجموعة',
    createGroupTitle: 'إنشاء مجموعة فرعية',
    groupNameLabel: 'اسم المجموعة',
    groupNamePlaceholder: 'مثال: منزل غاسابو',
    groupPresetsLabel: 'أو اختر اسماً سريعاً:',
    selectMembers: 'اختر الأعضاء',
    createBtn: 'إنشاء',
    noMessagesYet: 'لا توجد رسائل بعد. قل مرحباً!',
    searchPlaceholder: 'بحث...',
    typeMessage: 'اكتب رسالة...',
    send: 'إرسال',
    replyingTo: 'رداً على',
    cancel: 'إلغاء',
    voiceNote: 'رسالة صوتية',
    recording: 'جارٍ التسجيل...',
    tapToStop: 'اضغط للإيقاف',
    tapProfileForLocation: 'اضغط بالأعلى لعرض آخر موقع',
    membersCount: (n) => `${n} أعضاء`,
    you: 'أنت',
    pendingSync: 'بانتظار المزامنة',
    decryptionError: 'تعذر فك تشفير الرسالة',
    encryptedChatNotice: 'مشفرة من طرف إلى طرف بـ AES-256.',
    micDenied: 'يرجى السماح بالميكروفون للتسجيل.',
    voiceTooShort: 'التسجيل الصوتي قصير جداً.',
    voiceCall: 'مكالمة صوتية',
    videoCall: 'فيديو',
    familyVideoRoom: 'غرفة الفيديو الجماعية',
    familyVideoSub: 'غرفة Jitsi خاصة لجميع أعضاء المساحة',
    incomingVoiceCall: 'مكالمة صوتية واردة',
    incomingVideoCall: 'مكالمة فيديو واردة',
    calling: 'جارٍ الاتصال...',
    connecting: 'جارٍ التوصيل...',
    ringing: 'يرن...',
    acceptCall: 'قبول',
    declineCall: 'رفض',
    endCall: 'إنهاء',
    mute: 'كتم',
    unmute: 'إلغاء الكتم',
    speaker: 'مكبر الصوت',
    earpiece: 'سماعة الأذن',
    cameraOn: 'الكاميرا تعمل',
    cameraOff: 'الكاميرا مغلقة',
    flipCamera: 'تبديل',
    openJitsiExternal: 'فتح في المتصفح',
    callPermissionError: 'يرجى السماح بالكاميرا والميكروفون للمكالمة.',
    demoCallNote: 'وضع المعاينة نشط. المكالمات الحقيقية تعمل عبر WebRTC.',
    safetyLocationTitle: 'الأمان والموقع',
    lastSeenAt: 'آخر ظهور في هذا الموقع',
    noLocationYet: 'لا يوجد موقع GPS مسجل بعد.',
    openInGoogleMaps: 'فتح في خرائط Google',
    accuracyLabel: (m) => `الدقة: ~${m}م`,
    coordinatesLabel: 'الإحداثيات',
    sendMessage: 'رسالة',
    refreshLocation: 'تحديث موقعي الآن',
    updatingLocation: 'جارٍ تحديد GPS...',
    familyMapTitle: 'خريطة الأمان',
    fitAll: 'عرض الكل',
    rwandaHub: 'رواندا',
    texasHub: 'تكساس',
    sharedLocations: (n, total) => `${n}/${total} مواقع مشاركة`,
    autoLocationActive: 'GPS نشط',
    autoLocationOff: 'GPS متوقف',
    familyMembersTitle: 'أعضاء المساحة',
    joinedCount: (n) => `${n} عضو`,
    inviteFamily: 'دعوة',
    inviteCopied: 'تم النسخ!',
    inviteMessage: (space, pass, link) =>
      `انضم إلى مساحتي الخاصة "${space}" على Umuryango Connect!\nكلمة المرور: ${pass}\nالرابط: ${link}`,
    loadDemoBtn: 'معاينة بيانات تجريبية',
    exitDemoBtn: 'إنهاء المعاينة',
    demoBannerText: 'بيانات معاينة محلية (غير محفوظة في Firebase).',
    tapToInspect: 'عرض الموقع',
    settingsTitle: 'الإعدادات',
    languageSetting: 'اللغة',
    appearanceSetting: 'المظهر',
    lightMode: 'فاتح',
    darkMode: 'داكن',
    locationSetting: 'موقع الأمان التلقائي',
    locationSettingSub: 'يُحدّث موقعك المشفر تلقائياً عند فتح التطبيق',
    securitySetting: 'الأمان والتشفير',
    familyRoomHash: 'معرف المساحة',
    encryptionStatus: 'AES-256-GCM نشط',
    editProfile: 'تعديل الملف الشخصي',
    saveChanges: 'حفظ التغييرات',
    savedToast: 'تم الحفظ!',
    installAppTitle: 'تثبيت على الهاتف',
    installIosTip: 'آيفون (Safari): مشاركة ← "إضافة إلى الشاشة الرئيسية".',
    installAndroidTip: 'أندرويد (Chrome): اضغط تثبيت أو القائمة ← "تثبيت التطبيق".',
    installBtn: 'تثبيت التطبيق',
    signOutBtn: 'تسجيل الخروج من الكل',
    signOutConfirm: 'هل تريد إزالة جميع المساحات المحفوظة من هذا الجهاز؟',
  },
};

export function t(lang: Language): Translations {
  return translations[lang] || translations.en;
}

const LOCALE_MAP: Record<Language, string> = {
  rw: 'fr-RW',
  en: 'en-US',
  fr: 'fr-FR',
  sw: 'sw-TZ',
  es: 'es-ES',
  ar: 'ar-SA',
};

export function formatLastSeen(ts: number | undefined | null, lang: Language): string {
  if (!ts) {
    return lang === 'rw' ? 'Ntibizwi' : lang === 'ar' ? 'غير معروف' : 'Unknown';
  }
  const date = new Date(ts);
  const now = new Date();
  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear();

  const time24 = `${date.getHours().toString().padStart(2, '0')}:${date
    .getMinutes()
    .toString()
    .padStart(2, '0')}`;

  if (lang === 'rw') {
    if (isToday) return `Uyu munsi saa ${time24}`;
    if (isYesterday) return `Ejo saa ${time24}`;
    const dStr = date.toLocaleDateString('fr-RW', { day: 'numeric', month: 'short' });
    return `${dStr} saa ${time24}`;
  }

  const locale = LOCALE_MAP[lang];
  const timeStr = date.toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' });
  const todayWord: Record<Language, string> = {
    rw: 'Uyu munsi',
    en: 'Today',
    fr: 'Aujourd’hui',
    sw: 'Leo',
    es: 'Hoy',
    ar: 'اليوم',
  };
  const yestWord: Record<Language, string> = {
    rw: 'Ejo',
    en: 'Yesterday',
    fr: 'Hier',
    sw: 'Jana',
    es: 'Ayer',
    ar: 'أمس',
  };

  if (isToday) return `${todayWord[lang]}, ${timeStr}`;
  if (isYesterday) return `${yestWord[lang]}, ${timeStr}`;
  const dStr = date.toLocaleDateString(locale, { month: 'short', day: 'numeric' });
  return `${dStr}, ${timeStr}`;
}

export function formatShortTime(ts: number, lang: Language): string {
  const date = new Date(ts);
  if (lang === 'rw') {
    return `${date.getHours().toString().padStart(2, '0')}:${date
      .getMinutes()
      .toString()
      .padStart(2, '0')}`;
  }
  return date.toLocaleTimeString(LOCALE_MAP[lang], { hour: 'numeric', minute: '2-digit' });
}

export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}
