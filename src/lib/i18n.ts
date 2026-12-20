import { Language } from '../types';

export interface Translations {
  appName: string;
  tagline: string;
  // Language & Onboarding
  chooseLanguage: string;
  chooseLanguageSub: string;
  kinyarwanda: string;
  english: string;
  continueBtn: string;
  backBtn: string;
  secretCodeTitle: string;
  secretCodeSub: string;
  secretCodeLabel: string;
  secretCodePlaceholder: string;
  secretCodeHint: string;
  secretCodeError: string;
  showCode: string;
  hideCode: string;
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
  skipForNow: string;
  enterFamilyBtn: string;
  nameError: string;
  encryptedNote: string;
  // Navigation Tabs
  tabChats: string;
  tabMap: string;
  tabFamily: string;
  tabSettings: string;
  // Offline / Online banners
  offlineBanner: string;
  syncingBanner: string;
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
  pinned: string;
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
  callEnded: string;
  callDeclined: string;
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
  // Family Map
  familyMapTitle: string;
  familyMapSub: string;
  fitAll: string;
  rwandaHub: string;
  texasHub: string;
  sharedLocations: (n: number, total: number) => string;
  autoLocationActive: string;
  autoLocationOff: string;
  // Family Members Tab
  familyMembersTitle: string;
  joinedCount: (n: number) => string;
  inviteFamily: string;
  inviteCopied: string;
  inviteMessage: (code: string) => string;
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
    tagline: 'Umuryango wacu hamwe igihe cyose · Rwanda & Texas',
    chooseLanguage: 'Hitamo Ururimi',
    chooseLanguageSub: 'Ushobora guhindura ururimi igihe icyo ari cyo cyose muri Igenamiterere.',
    kinyarwanda: 'Kinyarwanda',
    english: 'English',
    continueBtn: 'Komeza',
    backBtn: 'Subira inyuma',
    secretCodeTitle: 'Kode y’Ibanga y’Umuryango',
    secretCodeSub: 'Andika kode y’umuryango kugira ngo uwinjire mu kiganiro kirinzwe nta wundi ubasha kwinjira.',
    secretCodeLabel: 'Kode y’Ibanga',
    secretCodePlaceholder: 'Urugero: UMURYANGO-8',
    secretCodeHint: 'Iyi kode irinda ubutumwa bwawe na GPS (AES-256). Abafite iyi kode gusa ni bo babona iby’umuryango.',
    secretCodeError: 'Andika kode ifite nibura inyuguti cyangwa imibare 6.',
    showCode: 'Erekana kode',
    hideCode: 'Hisha kode',
    profileTitle: 'Kora Umwirondoro Wawe',
    profileSub: 'Abandi bo mu muryango bazakumenya ku izina n’ibara wahisemo.',
    yourName: 'Izina ryawe',
    namePlaceholder: 'Urugero: Papa, Mama, Jean, Grace...',
    yourLocationTag: 'Aho utuye (si itegeko)',
    chooseColor: 'Hitamo ibara ryawe',
    chooseEmoji: 'Akarango (si itegeko)',
    locationStepTitle: 'Aho Uherereye ku bwa Umutekano',
    locationStepSub:
      'Emera GPS uyu munsi kugira ngo umuryango umenye aho uheruka kugaragara igihe cyose—nta muntu uzongera kukubaza aho uri.',
    enableLocationBtn: 'Emera Ikarita y’Umutekano (GPS)',
    locationGranted: 'GPS yemerewe! Aho uri hazajya havugururwa mu ibanga.',
    locationDeniedNote: 'Ntibyashobotse kubona GPS ubu. Ushobora kuyemera nyuma muri Igenamiterere.',
    skipForNow: 'Simbuka ubu',
    enterFamilyBtn: 'Injira mu Muryango',
    nameError: 'Nyamuneka andika izina ryawe.',
    encryptedNote: 'Ubutumwa na GPS byose birinzwe n’icyuma cy’ibanga (AES-256) mbere yo koherezwa.',
    tabChats: 'Ibiganiro',
    tabMap: 'Ikarita',
    tabFamily: 'Umuryango',
    tabSettings: 'Igenamiterere',
    offlineBanner: 'Nta interineti — Urabona ubutumwa n’aho baheruka. Ibyo wandika bizoherezwa interineti igarutse.',
    syncingBanner: 'Birimo koherezwa kuri interineti...',
    online: 'Ari kuri interineti',
    offline: 'Nta interineti',
    demoBadge: 'Igerageza',
    publicRoomTitle: 'Umuryango Wose',
    publicRoomSub: 'Urubuga rusange rw’abagize umuryango bose (8)',
    directChats: 'Ibiganiro by’umuntu ku wundi',
    customGroups: 'Amatsinda Yihariye',
    createGroup: 'Kora Itsinda',
    createGroupTitle: 'Kora Itsinda Rishya',
    groupNameLabel: 'Izina ry’itsinda',
    groupNamePlaceholder: 'Urugero: Inzu ya Gasabo',
    groupPresetsLabel: 'Cyangwa hitamo rimwe:',
    selectMembers: 'Hitamo abajya mu itsinda',
    createBtn: 'Kora Itsinda',
    noMessagesYet: 'Nta butumwa burahari. Tanga ikaze!',
    searchPlaceholder: 'Shakisha ikiganiro cyangwa umuntu...',
    pinned: 'Gishyizwe hejuru',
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
    decryptionError: 'Ntibyashoboye gufungura ubu butumwa (kode iratandukanye)',
    encryptedChatNotice: 'Iki kiganiro kirinzwe na AES-256 ku matelefoni yanyu.',
    micDenied: 'Emera mikorofone kugira ngo ufate ubutumwa bw’ijwi.',
    voiceTooShort: 'Ijwi ni rigufi cyane.',
    voiceCall: 'Guhamagara',
    videoCall: 'Videwo',
    familyVideoRoom: 'Inama y’Umuryango',
    familyVideoSub: 'Icyumba cya videwo cy’abagize umuryango bose 8',
    incomingVoiceCall: 'Aguterefonye (Ijwi)',
    incomingVideoCall: 'Aguterefonye (Videwo)',
    calling: 'Birimo guhamagara...',
    connecting: 'Birimo guhuza...',
    ringing: 'Birasakuza...',
    callEnded: 'Ikiganiro kirangiye',
    callDeclined: 'Yahakanye',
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
    demoCallNote: 'Ubu uri mu buryo bw’igerageza (Demo). Mu buryo bwa nyabwo, iyi terefone izahita ihuza na WebRTC kuri Firebase.',
    safetyLocationTitle: 'Aho Aherereye & Umutekano',
    lastSeenAt: 'Aho aheruka kugaragara',
    noLocationYet: 'Nta makuru ya GPS araboneka kuri uyu muntu.',
    openInGoogleMaps: 'Fungura muri Maps',
    accuracyLabel: (m) => `Ubuziranenge: ~m ${m}`,
    coordinatesLabel: 'Imibare ya GPS',
    sendMessage: 'Andikira',
    refreshLocation: 'Vugurura GPS yanjye',
    updatingLocation: 'Birimo gushaka GPS...',
    familyMapTitle: 'Ikarita y’Umuryango',
    familyMapSub: 'Reba aho abagize umuryango bose baheruka kugaragara',
    fitAll: 'Reba Bose',
    rwandaHub: 'Rwanda',
    texasHub: 'Texas',
    sharedLocations: (n, total) => `${n}/${total} basangije aho bari`,
    autoLocationActive: 'GPS yikora irakora',
    autoLocationOff: 'GPS irafunze',
    familyMembersTitle: 'Abagize Umuryango',
    joinedCount: (n) => `${n} / 8 binjiye`,
    inviteFamily: 'Tumira Umuryango',
    inviteCopied: 'Ubutumwa bwo gutumira bwkopiwe!',
    inviteMessage: (code) =>
      `Muraho muryango! Mwinjire muri Umuryango Connect dukomeze kuvugana no kumenya amakuru y'umutekano.\nKode y'ibanga: ${code}\nLink: ${window.location.origin}${window.location.pathname}`,
    loadDemoBtn: 'Reba Igerageza ry’Abantu 8',
    exitDemoBtn: 'Vamo mu Igerageza',
    demoBannerText: 'Uri kureba amakuru y’igerageza (ntari kuri Firebase). Abandi bo mu muryango nibinjira bazahita bagaragara hano.',
    tapToInspect: 'Kanda urebe aho ari',
    settingsTitle: 'Igenamiterere',
    languageSetting: 'Ururimi',
    appearanceSetting: 'Imigaragarire',
    lightMode: 'Umucyo',
    darkMode: 'Umwijima',
    locationSetting: 'GPS y’Umutekano',
    locationSettingSub: 'Ivugururwa mu ibanga igihe ufunguye app',
    securitySetting: 'Umutekano & Ubutumwa Burinzwe',
    familyRoomHash: 'ID y’Icyumba cy’Umuryango',
    encryptionStatus: 'AES-256-GCM Irakora',
    editProfile: 'Hindura Umwirondoro',
    saveChanges: 'Bika Impinduka',
    savedToast: 'Byabitswe!',
    installAppTitle: 'Shyira App kuri Telefone',
    installIosTip: 'Kuri iPhone (Safari): Kanda akamenyetso ko gusangira (Share) maze uhitemo "Add to Home Screen".',
    installAndroidTip: 'Kuri Android (Chrome): Kanda buto iri hasi cyangwa menu → "Install app".',
    installBtn: 'Shyira kuri Telefone',
    signOutBtn: 'Sohoka muri App',
    signOutConfirm: 'Uremeza ko ushaka gusohoka? Uzongera gukenera kode y’ibanga kugira ngo winjire.',
  },
  en: {
    appName: 'Umuryango Connect',
    tagline: 'Our family together anytime · Rwanda & Texas',
    chooseLanguage: 'Choose Your Language',
    chooseLanguageSub: 'You can switch between Kinyarwanda and English anytime in Settings.',
    kinyarwanda: 'Kinyarwanda',
    english: 'English',
    continueBtn: 'Continue',
    backBtn: 'Back',
    secretCodeTitle: 'Family Secret Code',
    secretCodeSub: 'Enter our private family code so only our 8 family members can enter and decrypt chats or locations.',
    secretCodeLabel: 'Secret Code',
    secretCodePlaceholder: 'e.g., UMURYANGO-8',
    secretCodeHint: 'This code derives our AES-256 encryption key. Nobody outside our family can read messages or locations.',
    secretCodeError: 'Please enter a code with at least 6 characters.',
    showCode: 'Show code',
    hideCode: 'Hide code',
    profileTitle: 'Set Up Your Profile',
    profileSub: 'Family members will recognize you by your name and colorful avatar.',
    yourName: 'Your Name',
    namePlaceholder: 'e.g., Dad, Mom, Jean, Grace...',
    yourLocationTag: 'Home area label (optional)',
    chooseColor: 'Choose your avatar color',
    chooseEmoji: 'Badge icon (optional)',
    locationStepTitle: 'Automatic Safety Location',
    locationStepSub:
      'Allow location once right now so family members can always see your last recorded spot for safety—zero check-ins or requests needed later.',
    enableLocationBtn: 'Enable Safety Location (GPS)',
    locationGranted: 'Location enabled! Your encrypted spot updates automatically in the foreground.',
    locationDeniedNote: 'Location permission was declined. You can enable it anytime in Settings or browser settings.',
    skipForNow: 'Skip for now',
    enterFamilyBtn: 'Enter Family Room',
    nameError: 'Please enter your name.',
    encryptedNote: 'All messages & GPS coordinates are encrypted with AES-256 on your phone before saving.',
    tabChats: 'Chats',
    tabMap: 'Family Map',
    tabFamily: 'Family',
    tabSettings: 'Settings',
    offlineBanner: 'You are offline — reading cached chats & last-seen locations. New messages auto-sync when online.',
    syncingBanner: 'Syncing pending updates...',
    online: 'Online',
    offline: 'Offline',
    demoBadge: 'Preview',
    publicRoomTitle: 'Family Public',
    publicRoomSub: 'Shared room for all 8 family members',
    directChats: 'Private 1-on-1 Chats',
    customGroups: 'Custom Sub-Groups',
    createGroup: 'Create Group',
    createGroupTitle: 'Create Family Sub-Group',
    groupNameLabel: 'Group name',
    groupNamePlaceholder: 'e.g., Gasabo House',
    groupPresetsLabel: 'Or pick a quick preset:',
    selectMembers: 'Select family members',
    createBtn: 'Create Group',
    noMessagesYet: 'No messages yet. Say hello to the family!',
    searchPlaceholder: 'Search chats or members...',
    pinned: 'Pinned',
    typeMessage: 'Type a message...',
    send: 'Send',
    replyingTo: 'Replying to',
    cancel: 'Cancel',
    voiceNote: 'Voice note',
    recording: 'Recording...',
    tapToStop: 'Tap to stop',
    tapProfileForLocation: 'Tap header to view last known location',
    membersCount: (n) => `${n} members`,
    you: 'You',
    pendingSync: 'Waiting to sync',
    decryptionError: 'Unable to decrypt (secret code mismatch)',
    encryptedChatNotice: 'Messages are end-to-end encrypted with AES-256.',
    micDenied: 'Please allow microphone access to record voice notes.',
    voiceTooShort: 'Voice note is too short.',
    voiceCall: 'Voice Call',
    videoCall: 'Video Call',
    familyVideoRoom: 'Family Video Room',
    familyVideoSub: 'Private Jitsi room for all 8 family members',
    incomingVoiceCall: 'Incoming Voice Call',
    incomingVideoCall: 'Incoming Video Call',
    calling: 'Calling...',
    connecting: 'Connecting...',
    ringing: 'Ringing...',
    callEnded: 'Call ended',
    callDeclined: 'Declined',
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
    callPermissionError: 'Please allow camera/microphone permissions to call.',
    demoCallNote: 'Demo preview active. In live mode, calls connect phone-to-phone via WebRTC & Firestore signaling.',
    safetyLocationTitle: 'Member Safety & Location',
    lastSeenAt: 'Last seen at this location',
    noLocationYet: 'No GPS location recorded yet for this member.',
    openInGoogleMaps: 'Open in Google Maps',
    accuracyLabel: (m) => `Accuracy: ~${m}m`,
    coordinatesLabel: 'Coordinates',
    sendMessage: 'Message',
    refreshLocation: 'Update my GPS now',
    updatingLocation: 'Getting GPS fix...',
    familyMapTitle: 'Family Map',
    familyMapSub: 'All 8 family members’ last known locations at once',
    fitAll: 'Fit All',
    rwandaHub: 'Rwanda',
    texasHub: 'Texas',
    sharedLocations: (n, total) => `${n}/${total} locations shared`,
    autoLocationActive: 'Auto-location active',
    autoLocationOff: 'Location paused',
    familyMembersTitle: 'Family Members',
    joinedCount: (n) => `${n} / 8 joined`,
    inviteFamily: 'Invite Family',
    inviteCopied: 'Invite message copied!',
    inviteMessage: (code) =>
      `Hi family! Join Umuryango Connect so we can chat, call, and share safety locations.\nSecret Code: ${code}\nLink: ${window.location.origin}${window.location.pathname}`,
    loadDemoBtn: 'Preview 8-Member Demo',
    exitDemoBtn: 'Exit Demo',
    demoBannerText: 'Viewing local preview data (not saved to Firebase). Real family members will appear here once they join.',
    tapToInspect: 'Tap for location',
    settingsTitle: 'Settings',
    languageSetting: 'Language',
    appearanceSetting: 'Appearance',
    lightMode: 'Light',
    darkMode: 'Dark',
    locationSetting: 'Automatic Safety Location',
    locationSettingSub: 'Silently updates encrypted GPS when the app opens',
    securitySetting: 'Security & Encryption',
    familyRoomHash: 'Family Room ID',
    encryptionStatus: 'AES-256-GCM Active',
    editProfile: 'Edit Profile',
    saveChanges: 'Save Changes',
    savedToast: 'Saved!',
    installAppTitle: 'Install on Your Phone',
    installIosTip: 'iPhone (Safari): Tap the Share button and choose "Add to Home Screen".',
    installAndroidTip: 'Android (Chrome): Tap the install button below or menu → "Install app".',
    installBtn: 'Install App',
    signOutBtn: 'Sign Out',
    signOutConfirm: 'Sign out of this device? You will need the Family Secret Code to re-enter.',
  },
};

export function t(lang: Language): Translations {
  return translations[lang];
}

export function formatLastSeen(ts: number | undefined | null, lang: Language): string {
  if (!ts) return lang === 'rw' ? 'Ntibizwi' : 'Unknown';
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

  const hh = date.getHours();
  const mm = date.getMinutes().toString().padStart(2, '0');

  if (lang === 'rw') {
    const time24 = `${hh.toString().padStart(2, '0')}:${mm}`;
    if (isToday) return `Uyu munsi saa ${time24}`;
    if (isYesterday) return `Ejo saa ${time24}`;
    const dStr = date.toLocaleDateString('fr-RW', { day: 'numeric', month: 'short' });
    return `${dStr} saa ${time24}`;
  } else {
    const time12 = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    if (isToday) return `Today, ${time12}`;
    if (isYesterday) return `Yesterday, ${time12}`;
    const dStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return `${dStr}, ${time12}`;
  }
}

export function formatShortTime(ts: number, lang: Language): string {
  const date = new Date(ts);
  if (lang === 'rw') {
    return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  }
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}
