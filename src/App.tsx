import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  MessageCircle,
  Map as MapIcon,
  Users,
  Settings,
  WifiOff,
  Plus,
  Search,
  Video,
  Phone,
  MapPin,
  Share2,
  FlaskConical,
  Pin,
  Check,
  ShieldCheck,
  Shield,
  Sun,
  Moon,
  Globe,
  Layers,
  ChevronDown,
} from 'lucide-react';
import {
  AppTab,
  CallSession,
  CallType,
  ChatRoom,
  Language,
  LocationData,
  MemberProfile,
  Message,
  ReplyPreview,
  SavedSpace,
  SpaceMeta,
  ThemeMode,
} from './types';
import {
  getLastReadMap,
  getOrCreateLocalUid,
  loadActiveSpace,
  loadPreferredLanguage,
  loadPreferredTheme,
  loadSavedSpaces,
  markRoomRead,
  removeSavedSpace,
  savePreferredLanguage,
  savePreferredTheme,
  saveSpaces,
  setActiveSpaceId,
  upsertSavedSpace,
} from './lib/storage';
import {
  buildMagicInviteLink,
  clearKeyCache,
  clearMagicInviteParams,
  deriveAesKey,
  deriveFamilyId,
  deriveJitsiRoomId,
  parseMagicInviteParams,
} from './lib/crypto';
import { ensureAnonymousAuth } from './lib/firebase';
import { requestCurrentLocation, watchUserLocation } from './lib/geo';
import {
  buildDmRoomId,
  createCustomGroup,
  getSpaceMeta,
  removeMemberFromSpace,
  sendEncryptedMessage,
  setMemberStatus,
  subscribeCustomGroups,
  subscribeMembers,
  subscribeRoomMessages,
  subscribeSpaceMeta,
  toggleMessageReaction,
  updateMemberLocation,
  updateMemberPresence,
  upsertMemberProfile,
  upsertSpaceMeta,
} from './lib/firestoreService';
import {
  RingtonePlayer,
  subscribeIncomingCalls,
  updateCallStatus,
  WebRTCCallController,
} from './lib/webrtc';
import { buildDemoGroups, buildDemoMembers, buildDemoMessages } from './lib/demoData';
import { applyDocumentLanguage, formatLastSeen, formatShortTime, t } from './lib/i18n';
import { Avatar } from './components/Avatar';
import { OnboardingFlow, OnboardingResult } from './components/OnboardingFlow';
import { ChatView } from './components/ChatView';
import { FamilyMapTab } from './components/FamilyMapTab';
import { MemberLocationDrawer } from './components/MemberLocationDrawer';
import { CreateGroupModal } from './components/CreateGroupModal';
import { CallOverlay } from './components/CallOverlay';
import { JitsiModal } from './components/JitsiModal';
import { SettingsTab } from './components/SettingsTab';
import { LanguagePickerModal } from './components/LanguagePickerModal';
import { SpaceSwitcherDrawer } from './components/SpaceSwitcherDrawer';
import { AdminControlsPanel } from './components/AdminControlsPanel';
import { WaitingApprovalScreen } from './components/WaitingApprovalScreen';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const App: React.FC = () => {
  const magicInvite = useMemo(() => parseMagicInviteParams(), []);
  const hasMagicInvite = Boolean(magicInvite.space && magicInvite.pass);

  const [savedSpaces, setSavedSpaces] = useState<SavedSpace[]>(() => loadSavedSpaces());
  const [activeSpace, setActiveSpace] = useState<SavedSpace | null>(() => loadActiveSpace());
  const [showOnboardingModal, setShowOnboardingModal] = useState<boolean>(hasMagicInvite);
  const [lang, setLang] = useState<Language>(() => loadPreferredLanguage());
  const [theme, setTheme] = useState<ThemeMode>(() => loadPreferredTheme());
  const [aesKey, setAesKey] = useState<CryptoKey | null>(null);
  const [spaceMeta, setSpaceMeta] = useState<SpaceMeta | null>(null);

  const [activeTab, setActiveTab] = useState<AppTab>('chats');
  const [activeRoomId, setActiveRoomId] = useState<string>('public');
  const [mobileChatOpen, setMobileChatOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [firestoreMembers, setFirestoreMembers] = useState<MemberProfile[]>([]);
  const [firestoreGroups, setFirestoreGroups] = useState<ChatRoom[]>([]);
  const [roomMessages, setRoomMessages] = useState<Record<string, Message[]>>({});
  const [demoMessages, setDemoMessages] = useState<Record<string, Message[]>>({});
  const [lastReadMap, setLastReadMap] = useState<Record<string, number>>(() => {
    const active = loadActiveSpace();
    return active ? getLastReadMap(active.familyId) : {};
  });

  const [myLocation, setMyLocation] = useState<LocationData | null>(null);
  const [locationStatus, setLocationStatus] = useState<'granted' | 'denied' | 'pending'>('pending');
  const [refreshingLoc, setRefreshingLoc] = useState(false);

  const [inspectedMember, setInspectedMember] = useState<MemberProfile | null>(null);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [showJitsi, setShowJitsi] = useState(false);
  const [showLangModal, setShowLangModal] = useState(false);
  const [showSpaceSwitcher, setShowSpaceSwitcher] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [inviteToast, setInviteToast] = useState(false);

  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  // WebRTC Calling state
  const [incomingCall, setIncomingCall] = useState<CallSession | null>(null);
  const [activeCall, setActiveCall] = useState<CallSession | null>(null);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [callMuted, setCallMuted] = useState(false);
  const [callCameraOff, setCallCameraOff] = useState(false);
  const [callSpeakerOn, setCallSpeakerOn] = useState(true);
  const [demoCallActive, setDemoCallActive] = useState(false);
  const webrtcRef = useRef<WebRTCCallController | null>(null);
  const ringtoneRef = useRef<RingtonePlayer>(new RingtonePlayer());

  const tr = t(lang);

  // Apply document lang & RTL direction (Arabic = rtl)
  useEffect(() => {
    applyDocumentLanguage(lang);
  }, [lang]);

  // Apply Dark/Light mode
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    savePreferredTheme(theme);
  }, [theme]);

  // Online/offline listeners
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // PWA beforeinstallprompt capture
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // Persist updates to active space inside savedSpaces list
  const updateActiveSpaceRecord = useCallback((patch: Partial<SavedSpace>) => {
    setActiveSpace((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...patch };
      setSavedSpaces((list) => {
        const next = list.map((s) => (s.familyId === updated.familyId ? updated : s));
        saveSpaces(next);
        return next;
      });
      return updated;
    });
  }, []);

  // Derive AES-256 key whenever active Space changes
  useEffect(() => {
    if (!activeSpace) {
      setAesKey(null);
      setSpaceMeta(null);
      return;
    }
    let cancelled = false;
    setFirestoreMembers([]);
    setFirestoreGroups([]);
    setRoomMessages({});
    setLastReadMap(getLastReadMap(activeSpace.familyId));
    setActiveRoomId('public');
    setMobileChatOpen(false);

    deriveAesKey(activeSpace.spaceName, activeSpace.spacePassword).then((key) => {
      if (!cancelled) setAesKey(key);
    });
    if (activeSpace.demoMode) {
      setDemoMessages(buildDemoMessages(activeSpace.uid));
    } else {
      setDemoMessages({});
    }
    return () => {
      cancelled = true;
    };
  }, [activeSpace?.familyId, activeSpace?.spaceName, activeSpace?.spacePassword]);

  // Sync Firebase Auth + Space Meta + Members + Groups + Incoming Calls + Presence
  useEffect(() => {
    if (!activeSpace || !aesKey) return;
    let active = true;
    let unsubMeta: (() => void) | undefined;
    let unsubMembers: (() => void) | undefined;
    let unsubGroups: (() => void) | undefined;
    let unsubCalls: (() => void) | undefined;

    (async () => {
      await ensureAnonymousAuth();
      if (!active) return;

      upsertSpaceMeta({
        familyId: activeSpace.familyId,
        key: aesKey,
        spaceName: activeSpace.spaceName,
        adminUid: activeSpace.isCreator ? activeSpace.uid : undefined,
        requireApproval: activeSpace.isCreator ? activeSpace.requireApproval : undefined,
      }).catch(() => {});

      upsertMemberProfile({
        familyId: activeSpace.familyId,
        key: aesKey,
        uid: activeSpace.uid,
        name: activeSpace.name,
        avatarColor: activeSpace.avatarColor,
        avatarEmoji: activeSpace.avatarEmoji,
        roleLabel: activeSpace.roleLabel,
        online: navigator.onLine,
        status: activeSpace.approvalStatus,
        isAdmin: activeSpace.isCreator,
      }).catch(() => {});

      unsubMeta = subscribeSpaceMeta(activeSpace.familyId, aesKey, (meta) => {
        setSpaceMeta(meta);
        if (meta && typeof meta.requireApproval === 'boolean') {
          updateActiveSpaceRecord({ requireApproval: meta.requireApproval });
        }
      });

      unsubMembers = subscribeMembers(activeSpace.familyId, aesKey, activeSpace.uid, (list) => {
        setFirestoreMembers(list);
        const me = list.find((m) => m.uid === activeSpace.uid);
        if (me?.status && me.status !== activeSpace.approvalStatus) {
          updateActiveSpaceRecord({ approvalStatus: me.status });
        }
      });

      if (activeSpace.approvalStatus === 'approved') {
        unsubGroups = subscribeCustomGroups(activeSpace.familyId, aesKey, activeSpace.uid, (groups) => {
          setFirestoreGroups(groups);
        });

        unsubCalls = subscribeIncomingCalls(activeSpace.familyId, activeSpace.uid, (call) => {
          if (call && !activeCall) {
            setIncomingCall(call);
            ringtoneRef.current.start('incoming');
          } else if (!call) {
            setIncomingCall(null);
            if (!activeCall) ringtoneRef.current.stop();
          }
        });
      }
    })();

    const heartbeat = window.setInterval(() => {
      if (navigator.onLine) {
        updateMemberPresence(activeSpace.familyId, activeSpace.uid, true);
      }
    }, 60 * 1000);

    const onVis = () => {
      updateMemberPresence(activeSpace.familyId, activeSpace.uid, !document.hidden && navigator.onLine);
    };
    const onUnload = () => {
      updateMemberPresence(activeSpace.familyId, activeSpace.uid, false);
    };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('beforeunload', onUnload);

    return () => {
      active = false;
      clearInterval(heartbeat);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('beforeunload', onUnload);
      unsubMeta?.();
      unsubMembers?.();
      unsubGroups?.();
      unsubCalls?.();
    };
  }, [activeSpace?.familyId, activeSpace?.uid, activeSpace?.approvalStatus, aesKey]);

  // Automatic silent GPS updates (only when approved)
  const pushMyLocation = useCallback(
    async (loc: LocationData) => {
      setMyLocation(loc);
      setLocationStatus('granted');
      if (activeSpace && aesKey && activeSpace.approvalStatus === 'approved') {
        await updateMemberLocation(activeSpace.familyId, aesKey, activeSpace.uid, loc).catch(() => {});
      }
    },
    [activeSpace, aesKey]
  );

  const refreshLocationNow = useCallback(async () => {
    setRefreshingLoc(true);
    try {
      const loc = await requestCurrentLocation();
      await pushMyLocation(loc);
    } catch {
      setLocationStatus('denied');
    } finally {
      setRefreshingLoc(false);
    }
  }, [pushMyLocation]);

  useEffect(() => {
    if (!activeSpace || !aesKey || activeSpace.approvalStatus !== 'approved') return;

    requestCurrentLocation()
      .then((loc) => pushMyLocation(loc))
      .catch(() => setLocationStatus((prev) => (prev === 'granted' ? prev : 'denied')));

    const stopWatch = watchUserLocation(
      (loc) => pushMyLocation(loc),
      () => {}
    );

    const onVis = () => {
      if (!document.hidden) {
        requestCurrentLocation()
          .then((loc) => pushMyLocation(loc))
          .catch(() => {});
      }
    };
    document.addEventListener('visibilitychange', onVis);

    return () => {
      stopWatch();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [activeSpace?.familyId, activeSpace?.approvalStatus, aesKey, pushMyLocation]);

  // Subscribe to active room messages
  useEffect(() => {
    if (
      !activeSpace ||
      !aesKey ||
      activeSpace.approvalStatus !== 'approved' ||
      !activeRoomId ||
      activeRoomId.startsWith('demo_')
    ) {
      return;
    }
    const unsub = subscribeRoomMessages(activeSpace.familyId, activeRoomId, aesKey, (msgs) => {
      setRoomMessages((prev) => ({ ...prev, [activeRoomId]: msgs }));
    });
    return () => unsub();
  }, [activeSpace?.familyId, activeSpace?.approvalStatus, activeRoomId, aesKey]);

  // Background public lobby messages for unread badge
  useEffect(() => {
    if (!activeSpace || !aesKey || activeSpace.approvalStatus !== 'approved' || activeRoomId === 'public') {
      return;
    }
    const unsub = subscribeRoomMessages(activeSpace.familyId, 'public', aesKey, (msgs) => {
      setRoomMessages((prev) => ({ ...prev, public: msgs }));
    });
    return () => unsub();
  }, [activeSpace?.familyId, activeSpace?.approvalStatus, aesKey, activeRoomId]);

  const isAdmin = Boolean(
    activeSpace && (activeSpace.isCreator || (spaceMeta?.adminUid && spaceMeta.adminUid === activeSpace.uid))
  );

  const pendingMembers = useMemo(
    () => firestoreMembers.filter((m) => m.status === 'pending'),
    [firestoreMembers]
  );

  const currentUserMember: MemberProfile = useMemo(() => {
    const existing = firestoreMembers.find((m) => m.uid === activeSpace?.uid);
    return {
      uid: activeSpace?.uid || 'me',
      name: activeSpace?.name || 'Me',
      avatarColor: activeSpace?.avatarColor || 'emerald',
      avatarEmoji: activeSpace?.avatarEmoji || '',
      roleLabel: activeSpace?.roleLabel || '',
      online: isOnline,
      lastActiveAt: Date.now(),
      location: myLocation || existing?.location || null,
      locationStatus,
      status: activeSpace?.approvalStatus || 'approved',
      isAdmin,
      isCurrentUser: true,
    };
  }, [activeSpace, firestoreMembers, myLocation, isOnline, locationStatus, isAdmin]);

  const approvedMembers: MemberProfile[] = useMemo(() => {
    if (!activeSpace) return [];
    const byUid = new Map<string, MemberProfile>();
    byUid.set(activeSpace.uid, currentUserMember);
    firestoreMembers.forEach((m) => {
      if (m.uid === activeSpace.uid) return;
      if (m.status && m.status !== 'approved') return;
      byUid.set(m.uid, m);
    });
    if (activeSpace.demoMode) {
      buildDemoMembers(activeSpace.uid).forEach((m) => {
        if (!byUid.has(m.uid)) byUid.set(m.uid, m);
      });
    }
    return Array.from(byUid.values());
  }, [activeSpace, currentUserMember, firestoreMembers]);

  const allGroups: ChatRoom[] = useMemo(() => {
    if (!activeSpace) return [];
    return activeSpace.demoMode
      ? [...firestoreGroups, ...buildDemoGroups(activeSpace.uid)]
      : firestoreGroups;
  }, [activeSpace, firestoreGroups]);

  const publicRoom: ChatRoom = useMemo(
    () => ({
      id: 'public',
      type: 'public',
      name: tr.publicRoomTitle,
      memberIds: approvedMembers.map((m) => m.uid),
      createdBy: 'system',
      createdAt: 0,
    }),
    [tr.publicRoomTitle, approvedMembers]
  );

  const dmRooms: ChatRoom[] = useMemo(() => {
    if (!activeSpace) return [];
    return approvedMembers
      .filter((m) => m.uid !== activeSpace.uid)
      .map((m) => ({
        id: buildDmRoomId(activeSpace.uid, m.uid),
        type: 'dm' as const,
        name: m.name,
        memberIds: [activeSpace.uid, m.uid],
        color: m.avatarColor,
        createdBy: activeSpace.uid,
        createdAt: m.lastActiveAt,
        isDemo: m.isDemo,
      }));
  }, [activeSpace, approvedMembers]);

  const activeRoom: ChatRoom = useMemo(() => {
    if (activeRoomId === 'public') return publicRoom;
    const grp = allGroups.find((g) => g.id === activeRoomId);
    if (grp) return grp;
    const dm = dmRooms.find((d) => d.id === activeRoomId);
    if (dm) return dm;
    return publicRoom;
  }, [activeRoomId, publicRoom, allGroups, dmRooms]);

  const activeMessages: Message[] = useMemo(() => {
    const live = roomMessages[activeRoom.id] || [];
    const demo = activeSpace?.demoMode ? demoMessages[activeRoom.id] || [] : [];
    if (demo.length === 0) return live;
    return [...demo, ...live].sort((a, b) => a.createdAt - b.createdAt);
  }, [roomMessages, demoMessages, activeRoom.id, activeSpace?.demoMode]);

  useEffect(() => {
    if (!activeSpace || activeTab !== 'chats' || activeMessages.length === 0) return;
    const latest = activeMessages[activeMessages.length - 1].createdAt;
    if ((lastReadMap[activeRoom.id] || 0) < latest) {
      markRoomRead(activeSpace.familyId, activeRoom.id, latest);
      setLastReadMap((prev) => ({ ...prev, [activeRoom.id]: latest }));
    }
  }, [activeRoom.id, activeMessages.length, activeTab, activeSpace]);

  const getUnreadCount = (roomId: string): number => {
    const lastRead = lastReadMap[roomId] || 0;
    const msgs = roomMessages[roomId] || [];
    return msgs.filter((m) => m.senderId !== activeSpace?.uid && m.createdAt > lastRead).length;
  };

  // Language handler (updates UI & RTL immediately)
  const handleLanguageChange = (nextLang: Language) => {
    setLang(nextLang);
    savePreferredLanguage(nextLang, true);
    applyDocumentLanguage(nextLang);
  };

  const handleThemeChange = (nextTheme: ThemeMode) => {
    setTheme(nextTheme);
  };

  // Onboarding Create/Join Space completion
  const handleOnboardingComplete = async (res: OnboardingResult) => {
    handleLanguageChange(res.language);
    const [familyId, jitsiRoomId, key] = await Promise.all([
      deriveFamilyId(res.spaceName, res.spacePassword),
      deriveJitsiRoomId(res.spaceName, res.spacePassword),
      deriveAesKey(res.spaceName, res.spacePassword),
    ]);
    const uid = getOrCreateLocalUid();

    let isCreator = res.mode === 'create';
    let approvalRequired = res.mode === 'create' ? res.requireApproval : false;
    let initialStatus: SavedSpace['approvalStatus'] = 'approved';

    try {
      await ensureAnonymousAuth();
      if (res.mode === 'join') {
        const meta = await getSpaceMeta(familyId, key);
        if (meta) {
          approvalRequired = Boolean(meta.requireApproval);
          if (meta.adminUid === uid) {
            isCreator = true;
            initialStatus = 'approved';
          } else if (approvalRequired) {
            initialStatus = 'pending';
          }
        }
      } else {
        await upsertSpaceMeta({
          familyId,
          key,
          spaceName: res.spaceName,
          adminUid: uid,
          requireApproval: res.requireApproval,
          isNew: true,
        });
      }

      await upsertMemberProfile({
        familyId,
        key,
        uid,
        name: res.name,
        avatarColor: res.avatarColor,
        avatarEmoji: res.avatarEmoji,
        roleLabel: res.roleLabel,
        online: navigator.onLine,
        locationStatus: res.locationStatus,
        location: res.location,
        status: initialStatus,
        isAdmin: isCreator,
      });
    } catch {
      // Offline writes queue cleanly via Firestore IndexedDB persistence
    }

    const newSpace: SavedSpace = {
      familyId,
      spaceName: res.spaceName,
      spacePassword: res.spacePassword,
      jitsiRoomId,
      uid,
      name: res.name,
      avatarColor: res.avatarColor,
      avatarEmoji: res.avatarEmoji,
      roleLabel: res.roleLabel,
      isCreator,
      requireApproval: approvalRequired,
      approvalStatus: initialStatus,
      demoMode: false,
      joinedAt: Date.now(),
    };

    const nextList = upsertSavedSpace(newSpace);
    setSavedSpaces(nextList);
    setActiveSpace(newSpace);
    setAesKey(key);
    setShowOnboardingModal(false);
    clearMagicInviteParams();
    if (res.location) setMyLocation(res.location);
    setLocationStatus(res.locationStatus);
  };

  const handleSelectSpace = (space: SavedSpace) => {
    setActiveSpaceId(space.familyId);
    setActiveSpace(space);
    setShowSpaceSwitcher(false);
    setActiveTab('chats');
  };

  const handleLeaveSpace = (familyId: string) => {
    if (activeSpace?.familyId === familyId) {
      updateMemberPresence(familyId, activeSpace.uid, false).catch(() => {});
    }
    const nextList = removeSavedSpace(familyId);
    setSavedSpaces(nextList);
    setActiveSpace(nextList[0] || null);
    setShowSpaceSwitcher(false);
    setShowAdminPanel(false);
  };

  const handleSignOutAll = () => {
    if (activeSpace) {
      updateMemberPresence(activeSpace.familyId, activeSpace.uid, false).catch(() => {});
    }
    clearKeyCache();
    saveSpaces([]);
    setActiveSpaceId(null);
    setSavedSpaces([]);
    setActiveSpace(null);
    setFirestoreMembers([]);
    setFirestoreGroups([]);
    setRoomMessages({});
    setDemoMessages({});
    setActiveTab('chats');
  };

  const handleUpdateProfile = async (patch: {
    name: string;
    avatarColor: string;
    roleLabel: string;
  }) => {
    if (!activeSpace) return;
    updateActiveSpaceRecord(patch);
    if (aesKey) {
      await upsertMemberProfile({
        familyId: activeSpace.familyId,
        key: aesKey,
        uid: activeSpace.uid,
        name: patch.name,
        avatarColor: patch.avatarColor,
        avatarEmoji: activeSpace.avatarEmoji,
        roleLabel: patch.roleLabel,
        online: navigator.onLine,
      }).catch(() => {});
    }
  };

  const handleToggleDemo = () => {
    if (!activeSpace) return;
    const nextDemo = !activeSpace.demoMode;
    updateActiveSpaceRecord({ demoMode: nextDemo });
    setDemoMessages(nextDemo ? buildDemoMessages(activeSpace.uid) : {});
    if (!nextDemo && activeRoomId.startsWith('demo_')) {
      setActiveRoomId('public');
    }
  };

  // Messaging actions
  const handleSendText = async (text: string, replyTo?: ReplyPreview | null) => {
    if (!activeSpace || !aesKey) return;
    if (activeRoom.isDemo) {
      const msg: Message = {
        id: `local_${Date.now()}`,
        roomId: activeRoom.id,
        senderId: activeSpace.uid,
        senderName: activeSpace.name,
        type: 'text',
        text,
        replyTo: replyTo || null,
        reactions: {},
        createdAt: Date.now(),
      };
      setDemoMessages((prev) => ({
        ...prev,
        [activeRoom.id]: [...(prev[activeRoom.id] || []), msg],
      }));
      return;
    }

    await sendEncryptedMessage({
      familyId: activeSpace.familyId,
      roomId: activeRoom.id,
      key: aesKey,
      senderId: activeSpace.uid,
      senderName: activeSpace.name,
      type: 'text',
      text,
      replyTo,
      isCustomGroup: activeRoom.type === 'group',
    });
  };

  const handleSendVoice = async (
    dataUrl: string,
    durationSec: number,
    replyTo?: ReplyPreview | null
  ) => {
    if (!activeSpace || !aesKey) return;
    if (activeRoom.isDemo) {
      const msg: Message = {
        id: `local_v_${Date.now()}`,
        roomId: activeRoom.id,
        senderId: activeSpace.uid,
        senderName: activeSpace.name,
        type: 'voice',
        text: '',
        voiceDataUrl: dataUrl,
        voiceDurationSec: durationSec,
        replyTo: replyTo || null,
        reactions: {},
        createdAt: Date.now(),
      };
      setDemoMessages((prev) => ({
        ...prev,
        [activeRoom.id]: [...(prev[activeRoom.id] || []), msg],
      }));
      return;
    }

    await sendEncryptedMessage({
      familyId: activeSpace.familyId,
      roomId: activeRoom.id,
      key: aesKey,
      senderId: activeSpace.uid,
      senderName: activeSpace.name,
      type: 'voice',
      text: '',
      voiceDataUrl: dataUrl,
      voiceDurationSec: durationSec,
      replyTo,
      isCustomGroup: activeRoom.type === 'group',
    });
  };

  const handleToggleReaction = (messageId: string, emoji: string, currentlyReacted: boolean) => {
    if (!activeSpace) return;
    if (activeRoom.isDemo || messageId.startsWith('d_') || messageId.startsWith('local_')) {
      setDemoMessages((prev) => {
        const list = prev[activeRoom.id] || [];
        return {
          ...prev,
          [activeRoom.id]: list.map((m) => {
            if (m.id !== messageId) return m;
            const current = m.reactions[emoji] || [];
            const next = currentlyReacted
              ? current.filter((u) => u !== activeSpace.uid)
              : [...current, activeSpace.uid];
            return { ...m, reactions: { ...m.reactions, [emoji]: next } };
          }),
        };
      });
      return;
    }

    toggleMessageReaction({
      familyId: activeSpace.familyId,
      roomId: activeRoom.id,
      messageId,
      emoji,
      uid: activeSpace.uid,
      currentlyReacted,
    });
  };

  const handleCreateGroup = async (params: {
    name: string;
    color: string;
    memberIds: string[];
  }) => {
    if (!activeSpace || !aesKey) return;
    const newId = await createCustomGroup({
      familyId: activeSpace.familyId,
      key: aesKey,
      name: params.name,
      color: params.color,
      memberIds: params.memberIds,
      createdBy: activeSpace.uid,
    });
    setActiveRoomId(newId);
    setActiveTab('chats');
    setMobileChatOpen(true);
  };

  const openDirectChat = (member: MemberProfile) => {
    if (!activeSpace || member.uid === activeSpace.uid) return;
    setActiveRoomId(buildDmRoomId(activeSpace.uid, member.uid));
    setActiveTab('chats');
    setMobileChatOpen(true);
  };

  // WebRTC Calls
  const cleanupCall = () => {
    ringtoneRef.current.stop();
    webrtcRef.current?.cleanup();
    webrtcRef.current = null;
    setLocalStream(null);
    setRemoteStream(null);
    setActiveCall(null);
    setIncomingCall(null);
    setCallMuted(false);
    setCallCameraOff(false);
    setDemoCallActive(false);
  };

  const startCall = async (peer: MemberProfile, type: CallType) => {
    if (!activeSpace) return;
    if (peer.isDemo) {
      setDemoCallActive(true);
      setActiveCall({
        id: 'demo_call',
        type,
        status: 'ringing',
        callerId: activeSpace.uid,
        callerName: activeSpace.name,
        callerAvatarColor: activeSpace.avatarColor,
        calleeId: peer.uid,
        calleeName: peer.name,
        calleeAvatarColor: peer.avatarColor,
        createdAt: Date.now(),
      });
      return;
    }

    const ctrl = new WebRTCCallController();
    webrtcRef.current = ctrl;
    ringtoneRef.current.start('outgoing');
    setActiveCall({
      id: 'pending',
      type,
      status: 'ringing',
      callerId: activeSpace.uid,
      callerName: activeSpace.name,
      callerAvatarColor: activeSpace.avatarColor,
      calleeId: peer.uid,
      calleeName: peer.name,
      calleeAvatarColor: peer.avatarColor,
      createdAt: Date.now(),
    });

    try {
      const id = await ctrl.startOutgoingCall({
        familyId: activeSpace.familyId,
        type,
        caller: { uid: activeSpace.uid, name: activeSpace.name, avatarColor: activeSpace.avatarColor },
        callee: { uid: peer.uid, name: peer.name, avatarColor: peer.avatarColor },
        onRemoteStream: (stream) => setRemoteStream(new MediaStream(stream.getTracks())),
        onStatusChange: (status) => {
          setActiveCall((prev) => (prev ? { ...prev, status } : null));
          if (status === 'accepted') ringtoneRef.current.stop();
          if (status === 'ended' || status === 'declined' || status === 'missed') {
            setTimeout(cleanupCall, 600);
          }
        },
        onConnectionState: () => {},
      });
      setLocalStream(ctrl.localStream);
      setActiveCall((prev) => (prev ? { ...prev, id } : null));
    } catch {
      alert(tr.callPermissionError);
      cleanupCall();
    }
  };

  const acceptIncomingCall = async () => {
    if (!activeSpace || !incomingCall) return;
    ringtoneRef.current.stop();
    const call = incomingCall;
    setIncomingCall(null);
    setActiveCall({ ...call, status: 'accepted' });

    const ctrl = new WebRTCCallController();
    webrtcRef.current = ctrl;
    try {
      await ctrl.answerIncomingCall({
        familyId: activeSpace.familyId,
        call,
        onRemoteStream: (stream) => setRemoteStream(new MediaStream(stream.getTracks())),
        onStatusChange: (status) => {
          setActiveCall((prev) => (prev ? { ...prev, status } : null));
          if (status === 'ended' || status === 'declined') {
            setTimeout(cleanupCall, 500);
          }
        },
        onConnectionState: () => {},
      });
      setLocalStream(ctrl.localStream);
    } catch {
      alert(tr.callPermissionError);
      cleanupCall();
    }
  };

  const declineIncomingCall = async () => {
    if (!activeSpace || !incomingCall) return;
    const id = incomingCall.id;
    ringtoneRef.current.stop();
    setIncomingCall(null);
    await updateCallStatus(activeSpace.familyId, id, 'declined');
  };

  const hangupActiveCall = async () => {
    const id = activeCall?.id || webrtcRef.current?.callId;
    if (activeSpace && id && id !== 'demo_call' && id !== 'pending') {
      await updateCallStatus(activeSpace.familyId, id, 'ended');
    }
    cleanupCall();
  };

  const handleInviteFamily = async () => {
    if (!activeSpace) return;
    const link = buildMagicInviteLink(activeSpace.spaceName, activeSpace.spacePassword);
    const msg = tr.inviteMessage(activeSpace.spaceName, activeSpace.spacePassword, link);
    if (navigator.share) {
      try {
        await navigator.share({ title: activeSpace.spaceName, text: msg });
        return;
      } catch {
        // fallback
      }
    }
    try {
      await navigator.clipboard.writeText(msg);
      setInviteToast(true);
      setTimeout(() => setInviteToast(false), 2500);
    } catch {
      window.prompt(tr.inviteFamily, msg);
    }
  };

  const handleInstallPwa = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    setInstallPrompt(null);
  };

  // First launch OR creating/joining another Space OR Magic Invite Link
  if (!activeSpace || showOnboardingModal) {
    return (
      <OnboardingFlow
        initialLanguage={lang}
        skipLanguageStep={Boolean(activeSpace) && !hasMagicInvite}
        prefillSpaceName={hasMagicInvite ? magicInvite.space : undefined}
        prefillSpacePassword={hasMagicInvite ? magicInvite.pass : undefined}
        onLanguageChange={handleLanguageChange}
        onCancel={activeSpace ? () => setShowOnboardingModal(false) : undefined}
        onComplete={handleOnboardingComplete}
      />
    );
  }

  // Gate pending, rejected, or removed joiners until approved
  if (activeSpace.approvalStatus !== 'approved') {
    return (
      <>
        <WaitingApprovalScreen
          spaceName={activeSpace.spaceName}
          status={activeSpace.approvalStatus}
          lang={lang}
          hasOtherSpaces={savedSpaces.length > 1}
          onOpenLanguage={() => setShowLangModal(true)}
          onOpenSwitcher={() => setShowSpaceSwitcher(true)}
          onLeaveSpace={() => handleLeaveSpace(activeSpace.familyId)}
        />
        {showLangModal && (
          <LanguagePickerModal
            currentLang={lang}
            onSelect={handleLanguageChange}
            onClose={() => setShowLangModal(false)}
          />
        )}
        {showSpaceSwitcher && (
          <SpaceSwitcherDrawer
            lang={lang}
            spaces={savedSpaces}
            activeFamilyId={activeSpace.familyId}
            onSelectSpace={handleSelectSpace}
            onAddSpace={() => setShowOnboardingModal(true)}
            onLeaveSpace={handleLeaveSpace}
            onClose={() => setShowSpaceSwitcher(false)}
          />
        )}
      </>
    );
  }

  const filteredQuery = searchQuery.trim().toLowerCase();
  const filteredGroups = allGroups.filter((g) => g.name.toLowerCase().includes(filteredQuery));
  const filteredDms = dmRooms.filter((d) => d.name.toLowerCase().includes(filteredQuery));

  const renderChatListSidebar = () => (
    <div className="h-full flex flex-col bg-white dark:bg-slate-900 md:border-e border-slate-200 dark:border-slate-800">
      {/* Top App Bar with Space Switcher, Globe Language Picker, Admin badge */}
      <div className="safe-top shrink-0 px-3.5 pt-3 pb-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setInspectedMember(currentUserMember)}
            className="shrink-0"
            title={tr.tapToInspect}
          >
            <Avatar
              name={currentUserMember.name}
              color={currentUserMember.avatarColor}
              emoji={currentUserMember.avatarEmoji}
              size="sm"
              online={isOnline}
              showStatus
            />
          </button>

          <button
            type="button"
            onClick={() => setShowSpaceSwitcher(true)}
            className="min-w-0 text-start rounded-xl px-1.5 py-1 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            title={tr.switchSpace}
          >
            <div className="flex items-center gap-1 font-extrabold text-sm text-slate-900 dark:text-white leading-tight truncate">
              <span className="truncate max-w-[140px]">{activeSpace.spaceName}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </div>
            <div className="flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="w-3 h-3 shrink-0" />
              <span className="truncate">AES-256 · {tr.joinedCount(approvedMembers.length)}</span>
            </div>
          </button>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {isAdmin && (
            <button
              type="button"
              onClick={() => setShowAdminPanel(true)}
              className="relative w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center"
              title={tr.adminControlsTitle}
            >
              <Shield className="w-4 h-4" />
              {pendingMembers.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-amber-400 text-slate-950 text-[9px] font-black flex items-center justify-center">
                  {pendingMembers.length}
                </span>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowLangModal(true)}
            className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center"
            title={tr.changeLanguage}
          >
            <Globe className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => handleThemeChange(theme === 'dark' ? 'light' : 'dark')}
            className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300"
            aria-label={tr.appearanceSetting}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setShowCreateGroup(true)}
            className="w-8 h-8 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center shadow-sm transition"
            title={tr.createGroup}
            aria-label={tr.createGroup}
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Search bar */}
      <div className="px-4 pb-2.5 shrink-0">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={tr.searchPlaceholder}
            className="w-full rounded-2xl bg-slate-100 dark:bg-slate-800 pl-10 pr-4 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      {/* Demo mode banner */}
      {activeSpace.demoMode && (
        <div className="mx-4 mb-2 px-3 py-2 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 flex items-center justify-between gap-2 text-[11px] text-amber-800 dark:text-amber-200">
          <span className="truncate font-medium">
            <FlaskConical className="w-3.5 h-3.5 inline me-1 -mt-0.5" />
            {tr.demoBadge}
          </span>
          <button type="button" onClick={handleToggleDemo} className="font-bold underline shrink-0">
            {tr.exitDemoBtn}
          </button>
        </div>
      )}

      {/* Room List */}
      <div className="flex-1 overflow-y-auto custom-scroll px-2.5 pb-20 md:pb-4 space-y-4">
        {/* Pinned Main Lobby */}
        <div>
          <button
            type="button"
            onClick={() => {
              setActiveRoomId('public');
              setMobileChatOpen(true);
            }}
            className={`w-full flex items-center gap-3 p-3 rounded-2xl transition text-start ${
              activeRoomId === 'public' && mobileChatOpen
                ? 'bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60'
                : 'hover:bg-slate-100 dark:hover:bg-slate-800/60 border border-transparent'
            }`}
          >
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-md shadow-emerald-500/20 shrink-0">
              <Users className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-1 truncate">
                  {tr.publicRoomTitle}
                  <Pin className="w-3 h-3 text-emerald-500 shrink-0" />
                </span>
                {getUnreadCount('public') > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-bold">
                    {getUnreadCount('public')}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                {tr.publicRoomSub}
              </p>
            </div>
          </button>
        </div>

        {/* Custom Sub-Groups */}
        {filteredGroups.length > 0 && (
          <div className="space-y-1">
            <div className="px-2 flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                {tr.customGroups}
              </span>
              <button
                type="button"
                onClick={() => setShowCreateGroup(true)}
                className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                + {tr.createGroup}
              </button>
            </div>
            {filteredGroups.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => {
                  setActiveRoomId(g.id);
                  setMobileChatOpen(true);
                }}
                className={`w-full flex items-center gap-3 p-2.5 rounded-2xl transition text-start ${
                  activeRoomId === g.id && mobileChatOpen
                    ? 'bg-emerald-50 dark:bg-emerald-950/40'
                    : 'hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
              >
                <Avatar name={g.name} color={g.color || 'ocean'} size="md" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-slate-900 dark:text-white truncate">
                      {g.name}
                    </span>
                    {g.lastMessageAt && (
                      <span className="text-[10px] text-slate-400 shrink-0">
                        {formatShortTime(g.lastMessageAt, lang)}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {g.lastMessageText || tr.membersCount(g.memberIds.length)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Direct 1-on-1 Chats */}
        <div className="space-y-1">
          <div className="px-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
              {tr.directChats} ({filteredDms.length})
            </span>
          </div>
          {filteredDms.length === 0 ? (
            <div className="mx-2 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-dashed border-slate-200 dark:border-slate-700 text-center space-y-2.5">
              <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                {tr.joinedCount(approvedMembers.length)}
              </p>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleInviteFamily}
                  className="w-full py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  {inviteToast ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
                  {inviteToast ? tr.inviteCopied : tr.inviteFamily}
                </button>
                {!activeSpace.demoMode && (
                  <button
                    type="button"
                    onClick={handleToggleDemo}
                    className="w-full py-2 rounded-xl bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200 text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <FlaskConical className="w-3.5 h-3.5" />
                    {tr.loadDemoBtn}
                  </button>
                )}
              </div>
            </div>
          ) : (
            filteredDms.map((dm) => {
              const peerUid = dm.memberIds.find((id) => id !== activeSpace.uid);
              const peer = approvedMembers.find((m) => m.uid === peerUid);
              if (!peer) return null;
              const unread = getUnreadCount(dm.id);
              return (
                <button
                  key={dm.id}
                  type="button"
                  onClick={() => {
                    setActiveRoomId(dm.id);
                    setMobileChatOpen(true);
                  }}
                  className={`w-full flex items-center gap-3 p-2.5 rounded-2xl transition text-start ${
                    activeRoomId === dm.id && mobileChatOpen
                      ? 'bg-emerald-50 dark:bg-emerald-950/40'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <Avatar
                    name={peer.name}
                    color={peer.avatarColor}
                    emoji={peer.avatarEmoji}
                    size="md"
                    online={peer.online}
                    showStatus
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm text-slate-900 dark:text-white truncate">
                        {peer.name}
                      </span>
                      {unread > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-bold">
                          {unread}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-emerald-500 shrink-0" />
                      <span className="truncate">
                        {peer.location?.placeLabel || peer.roleLabel || (peer.online ? tr.online : tr.offline)}
                      </span>
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );

  const renderFamilyTab = () => (
    <div className="h-full overflow-y-auto custom-scroll bg-slate-50 dark:bg-slate-950 p-4 space-y-4 pb-24 safe-top">
      <div className="flex items-center justify-between gap-2 px-1">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {tr.familyMembersTitle}
          </h1>
          <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            {activeSpace.spaceName} · {tr.joinedCount(approvedMembers.length)}
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          {isAdmin && (
            <button
              type="button"
              onClick={() => setShowAdminPanel(true)}
              className="relative px-3 py-2 rounded-2xl bg-indigo-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
            >
              <Shield className="w-4 h-4" />
              <span className="hidden sm:inline">{tr.adminControlsTitle}</span>
              {pendingMembers.length > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black">
                  {pendingMembers.length}
                </span>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={handleInviteFamily}
            className="px-3.5 py-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition"
          >
            {inviteToast ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
            {inviteToast ? tr.inviteCopied : tr.inviteFamily}
          </button>
        </div>
      </div>

      {/* Group Video Call Banner */}
      <button
        type="button"
        onClick={() => setShowJitsi(true)}
        className="w-full p-4 rounded-3xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-600/20 flex items-center justify-between gap-3 text-start active:scale-[0.99] transition"
      >
        <div>
          <div className="font-extrabold text-base">{tr.familyVideoRoom}</div>
          <div className="text-xs text-emerald-50/90 mt-0.5">{tr.familyVideoSub}</div>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
          <Video className="w-6 h-6" />
        </div>
      </button>

      {activeSpace.demoMode && (
        <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-3 text-xs text-amber-800 dark:text-amber-200 flex items-start justify-between gap-2">
          <span>{tr.demoBannerText}</span>
          <button type="button" onClick={handleToggleDemo} className="font-bold underline shrink-0">
            {tr.exitDemoBtn}
          </button>
        </div>
      )}

      {!activeSpace.demoMode && approvedMembers.length < 2 && (
        <button
          type="button"
          onClick={handleToggleDemo}
          className="w-full py-3 rounded-2xl bg-amber-100/80 dark:bg-amber-900/30 border border-amber-300/60 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs font-bold flex items-center justify-center gap-2"
        >
          <FlaskConical className="w-4 h-4" />
          {tr.loadDemoBtn}
        </button>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {approvedMembers.map((m) => (
          <div
            key={m.uid}
            className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 p-4 shadow-sm hover:border-emerald-400 transition flex flex-col gap-3"
          >
            <button
              type="button"
              onClick={() => setInspectedMember(m)}
              className="flex items-center gap-3 text-start w-full"
            >
              <Avatar
                name={m.name}
                color={m.avatarColor}
                emoji={m.avatarEmoji}
                size="lg"
                online={m.online}
                showStatus
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-extrabold text-sm text-slate-900 dark:text-white truncate">
                    {m.name}
                  </span>
                  {m.isCurrentUser && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300">
                      {tr.you}
                    </span>
                  )}
                  {m.isAdmin && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300">
                      {tr.adminBadge}
                    </span>
                  )}
                </div>
                <div className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold truncate flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{m.location?.placeLabel || m.roleLabel || tr.tapToInspect}</span>
                </div>
                {m.location && (
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {formatLastSeen(m.location.updatedAt, lang)}
                  </div>
                )}
              </div>
            </button>

            {!m.isCurrentUser && (
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => openDirectChat(m)}
                  className="py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 flex items-center justify-center transition"
                  title={tr.sendMessage}
                >
                  <MessageCircle className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => startCall(m, 'voice')}
                  className="py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-sky-600 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/50 flex items-center justify-center transition"
                  title={tr.voiceCall}
                >
                  <Phone className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => startCall(m, 'video')}
                  className="py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-violet-600 dark:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-950/50 flex items-center justify-center transition"
                  title={tr.videoCall}
                >
                  <Video className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  const navItems: Array<{ id: AppTab; label: string; icon: React.ReactNode }> = [
    { id: 'chats', label: tr.tabChats, icon: <MessageCircle className="w-5 h-5" /> },
    { id: 'map', label: tr.tabMap, icon: <MapIcon className="w-5 h-5" /> },
    { id: 'family', label: tr.tabFamily, icon: <Users className="w-5 h-5" /> },
    { id: 'settings', label: tr.tabSettings, icon: <Settings className="w-5 h-5" /> },
  ];

  const hideBottomNav = activeTab === 'chats' && mobileChatOpen;

  return (
    <div className="h-[100dvh] w-full flex flex-col bg-slate-50 dark:bg-slate-950 overflow-hidden">
      {!isOnline && (
        <div className="shrink-0 bg-amber-500 text-white px-4 py-1.5 text-xs font-bold flex items-center justify-center gap-2 z-30">
          <WifiOff className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{tr.offlineBanner}</span>
        </div>
      )}

      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* Desktop left icon rail */}
        <nav className="hidden md:flex flex-col items-center gap-2 w-20 py-4 bg-white dark:bg-slate-900 border-e border-slate-200 dark:border-slate-800 shrink-0">
          <button
            type="button"
            onClick={() => setShowSpaceSwitcher(true)}
            className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center font-black shadow-md mb-4 hover:scale-105 transition"
            title={tr.switchSpace}
          >
            <Layers className="w-5 h-5" />
          </button>
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-14 py-2.5 rounded-2xl flex flex-col items-center gap-1 transition ${
                  active
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400'
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {item.icon}
                <span className="text-[10px] font-bold leading-none">{item.label}</span>
              </button>
            );
          })}
          <div className="mt-auto">
            <button
              type="button"
              onClick={() => setShowLangModal(true)}
              className="w-11 h-11 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition"
              title={tr.changeLanguage}
            >
              <Globe className="w-5 h-5" />
            </button>
          </div>
        </nav>

        <div className="flex-1 min-w-0 min-h-0 flex">
          {activeTab === 'chats' && (
            <>
              <div
                className={`w-full md:w-[340px] lg:w-[370px] shrink-0 h-full ${
                  mobileChatOpen ? 'hidden md:block' : 'block'
                }`}
              >
                {renderChatListSidebar()}
              </div>
              <div
                className={`flex-1 min-w-0 h-full ${
                  mobileChatOpen ? 'block' : 'hidden md:block'
                }`}
              >
                <ChatView
                  room={activeRoom}
                  messages={activeMessages}
                  members={approvedMembers}
                  currentUser={currentUserMember}
                  lang={lang}
                  darkMode={theme === 'dark'}
                  onBack={() => setMobileChatOpen(false)}
                  onSendText={handleSendText}
                  onSendVoice={handleSendVoice}
                  onToggleReaction={handleToggleReaction}
                  onInspectMember={(m) => setInspectedMember(m)}
                  onStartVoiceCall={(peer) => startCall(peer, 'voice')}
                  onStartVideoCall={(peer) => startCall(peer, 'video')}
                  onOpenFamilyVideoRoom={() => setShowJitsi(true)}
                />
              </div>
            </>
          )}

          {activeTab === 'map' && (
            <div className="flex-1 h-full pb-16 md:pb-0">
              <FamilyMapTab
                members={approvedMembers}
                lang={lang}
                locationActive={locationStatus === 'granted'}
                onSelectMember={(m) => setInspectedMember(m)}
                onRefreshMyLocation={refreshLocationNow}
                refreshingLocation={refreshingLoc}
              />
            </div>
          )}

          {activeTab === 'family' && <div className="flex-1 h-full">{renderFamilyTab()}</div>}

          {activeTab === 'settings' && (
            <div className="flex-1 h-full">
              <SettingsTab
                space={activeSpace}
                lang={lang}
                theme={theme}
                spacesCount={savedSpaces.length}
                isAdmin={isAdmin}
                pendingCount={pendingMembers.length}
                locationStatus={locationStatus}
                refreshingLocation={refreshingLoc}
                canInstallPwa={Boolean(installPrompt)}
                onInstallPwa={handleInstallPwa}
                onLanguageChange={handleLanguageChange}
                onThemeChange={handleThemeChange}
                onUpdateProfile={handleUpdateProfile}
                onRefreshLocation={refreshLocationNow}
                onOpenSwitcher={() => setShowSpaceSwitcher(true)}
                onOpenAdmin={() => setShowAdminPanel(true)}
                onToggleDemo={handleToggleDemo}
                onLeaveSpace={() => handleLeaveSpace(activeSpace.familyId)}
                onSignOutAll={handleSignOutAll}
              />
            </div>
          )}
        </div>
      </div>

      {!hideBottomNav && (
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-t border-slate-200/80 dark:border-slate-800 px-2 pt-1.5 pb-safe flex items-center justify-around">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  if (item.id !== 'chats') setMobileChatOpen(false);
                }}
                className={`flex-1 py-1.5 flex flex-col items-center gap-1 rounded-2xl transition ${
                  active ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'
                }`}
              >
                <div
                  className={`px-4 py-1 rounded-full transition ${
                    active ? 'bg-emerald-100 dark:bg-emerald-950/60' : ''
                  }`}
                >
                  {item.icon}
                </div>
                <span className="text-[10px] font-bold">{item.label}</span>
              </button>
            );
          })}
        </nav>
      )}

      {showLangModal && (
        <LanguagePickerModal
          currentLang={lang}
          onSelect={handleLanguageChange}
          onClose={() => setShowLangModal(false)}
        />
      )}

      {showSpaceSwitcher && (
        <SpaceSwitcherDrawer
          lang={lang}
          spaces={savedSpaces}
          activeFamilyId={activeSpace.familyId}
          onSelectSpace={handleSelectSpace}
          onAddSpace={() => setShowOnboardingModal(true)}
          onLeaveSpace={handleLeaveSpace}
          onClose={() => setShowSpaceSwitcher(false)}
        />
      )}

      {showAdminPanel && isAdmin && (
        <AdminControlsPanel
          space={activeSpace}
          lang={lang}
          requireApproval={Boolean(spaceMeta?.requireApproval ?? activeSpace.requireApproval)}
          pendingMembers={pendingMembers}
          approvedMembers={approvedMembers}
          onToggleApproval={async (next) => {
            if (!aesKey) return;
            await upsertSpaceMeta({
              familyId: activeSpace.familyId,
              key: aesKey,
              requireApproval: next,
            });
            updateActiveSpaceRecord({ requireApproval: next });
          }}
          onApprove={async (uid) => {
            await setMemberStatus(activeSpace.familyId, uid, 'approved');
          }}
          onReject={async (uid) => {
            await setMemberStatus(activeSpace.familyId, uid, 'rejected');
          }}
          onRemoveMember={async (uid) => {
            await removeMemberFromSpace(activeSpace.familyId, uid);
          }}
          onClose={() => setShowAdminPanel(false)}
        />
      )}

      {inspectedMember && (
        <MemberLocationDrawer
          member={inspectedMember}
          lang={lang}
          onClose={() => setInspectedMember(null)}
          onMessage={(m) => openDirectChat(m)}
          onVoiceCall={(m) => startCall(m, 'voice')}
          onVideoCall={(m) => startCall(m, 'video')}
          onRefreshMyLocation={refreshLocationNow}
          refreshingLocation={refreshingLoc}
        />
      )}

      {showCreateGroup && (
        <CreateGroupModal
          lang={lang}
          members={approvedMembers}
          currentUid={activeSpace.uid}
          onClose={() => setShowCreateGroup(false)}
          onCreate={handleCreateGroup}
        />
      )}

      {showJitsi && (
        <JitsiModal
          lang={lang}
          roomId={activeSpace.jitsiRoomId}
          displayName={activeSpace.name}
          onClose={() => setShowJitsi(false)}
        />
      )}

      {incomingCall && !activeCall && (
        <CallOverlay
          mode="incoming"
          call={incomingCall}
          currentUid={activeSpace.uid}
          lang={lang}
          localStream={null}
          remoteStream={null}
          muted={false}
          cameraOff={false}
          speakerOn
          onAccept={acceptIncomingCall}
          onDecline={declineIncomingCall}
          onHangup={declineIncomingCall}
          onToggleMute={() => {}}
          onToggleCamera={() => {}}
          onToggleSpeaker={() => {}}
          onFlipCamera={() => {}}
        />
      )}

      {activeCall && (
        <CallOverlay
          mode="active"
          call={activeCall}
          currentUid={activeSpace.uid}
          lang={lang}
          localStream={localStream}
          remoteStream={remoteStream}
          muted={callMuted}
          cameraOff={callCameraOff}
          speakerOn={callSpeakerOn}
          demoNotice={demoCallActive}
          onAccept={() => {}}
          onDecline={hangupActiveCall}
          onHangup={hangupActiveCall}
          onToggleMute={() => {
            const next = !callMuted;
            setCallMuted(next);
            webrtcRef.current?.setMuted(next);
          }}
          onToggleCamera={() => {
            const next = !callCameraOff;
            setCallCameraOff(next);
            webrtcRef.current?.setCameraOff(next);
          }}
          onToggleSpeaker={() => setCallSpeakerOn((s) => !s)}
          onFlipCamera={() => webrtcRef.current?.flipCamera()}
        />
      )}
    </div>
  );
};

export default App;
