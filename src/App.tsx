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
  Sun,
  Moon,
} from 'lucide-react';
import {
  AppTab,
  CallSession,
  CallType,
  ChatRoom,
  Language,
  LocalSession,
  LocationData,
  MemberProfile,
  Message,
  ReplyPreview,
  ThemeMode,
} from './types';
import {
  clearSession,
  getLastReadMap,
  getOrCreateLocalUid,
  loadPreferredLanguage,
  loadPreferredTheme,
  loadSession,
  markRoomRead,
  savePreferredLanguage,
  savePreferredTheme,
  saveSession,
} from './lib/storage';
import { clearKeyCache, deriveAesKey, deriveFamilyId, deriveJitsiRoomId } from './lib/crypto';
import { ensureAnonymousAuth } from './lib/firebase';
import { requestCurrentLocation, watchUserLocation } from './lib/geo';
import {
  buildDmRoomId,
  createCustomGroup,
  sendEncryptedMessage,
  subscribeCustomGroups,
  subscribeMembers,
  subscribeRoomMessages,
  toggleMessageReaction,
  touchFamilyRoot,
  updateMemberLocation,
  updateMemberPresence,
  upsertMemberProfile,
} from './lib/firestoreService';
import {
  RingtonePlayer,
  subscribeIncomingCalls,
  updateCallStatus,
  WebRTCCallController,
} from './lib/webrtc';
import { buildDemoGroups, buildDemoMembers, buildDemoMessages } from './lib/demoData';
import { formatLastSeen, formatShortTime, t } from './lib/i18n';
import { Avatar } from './components/Avatar';
import { OnboardingFlow } from './components/OnboardingFlow';
import { ChatView } from './components/ChatView';
import { FamilyMapTab } from './components/FamilyMapTab';
import { MemberLocationDrawer } from './components/MemberLocationDrawer';
import { CreateGroupModal } from './components/CreateGroupModal';
import { CallOverlay } from './components/CallOverlay';
import { JitsiModal } from './components/JitsiModal';
import { SettingsTab } from './components/SettingsTab';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const App: React.FC = () => {
  const [session, setSession] = useState<LocalSession | null>(() => loadSession());
  const [preferredLang, setPreferredLang] = useState<Language>(() => loadPreferredLanguage());
  const [theme, setTheme] = useState<ThemeMode>(() => loadPreferredTheme());
  const [aesKey, setAesKey] = useState<CryptoKey | null>(null);

  const [activeTab, setActiveTab] = useState<AppTab>('chats');
  const [activeRoomId, setActiveRoomId] = useState<string>('public');
  const [mobileChatOpen, setMobileChatOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [firestoreMembers, setFirestoreMembers] = useState<MemberProfile[]>([]);
  const [firestoreGroups, setFirestoreGroups] = useState<ChatRoom[]>([]);
  const [roomMessages, setRoomMessages] = useState<Record<string, Message[]>>({});
  const [demoMessages, setDemoMessages] = useState<Record<string, Message[]>>({});
  const [lastReadMap, setLastReadMap] = useState<Record<string, number>>(() => getLastReadMap());

  const [myLocation, setMyLocation] = useState<LocationData | null>(null);
  const [locationStatus, setLocationStatus] = useState<'granted' | 'denied' | 'pending'>('pending');
  const [refreshingLoc, setRefreshingLoc] = useState(false);

  const [inspectedMember, setInspectedMember] = useState<MemberProfile | null>(null);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [showJitsi, setShowJitsi] = useState(false);
  const [inviteToast, setInviteToast] = useState(false);

  // PWA Install Prompt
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

  const lang: Language = session?.language || preferredLang;
  const tr = t(lang);

  // Apply Dark/Light mode class
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    savePreferredTheme(theme);
  }, [theme]);

  // Network online/offline listeners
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

  // Derive AES-256 key whenever session loads
  useEffect(() => {
    if (!session) {
      setAesKey(null);
      return;
    }
    let cancelled = false;
    deriveAesKey(session.familyCode).then((key) => {
      if (!cancelled) setAesKey(key);
    });
    if (session.demoMode) {
      setDemoMessages(buildDemoMessages(session.uid));
    }
    return () => {
      cancelled = true;
    };
  }, [session?.familyCode, session?.demoMode, session?.uid]);

  // Sync Firebase Auth + root + members + groups + incoming calls + presence
  useEffect(() => {
    if (!session || !aesKey) return;
    let active = true;
    let unsubMembers: (() => void) | undefined;
    let unsubGroups: (() => void) | undefined;
    let unsubCalls: (() => void) | undefined;

    (async () => {
      await ensureAnonymousAuth();
      if (!active) return;

      touchFamilyRoot(session.familyId, aesKey).catch(() => {});
      upsertMemberProfile({
        familyId: session.familyId,
        key: aesKey,
        uid: session.uid,
        name: session.name,
        avatarColor: session.avatarColor,
        avatarEmoji: session.avatarEmoji,
        roleLabel: session.roleLabel,
        online: navigator.onLine,
      }).catch(() => {});

      unsubMembers = subscribeMembers(session.familyId, aesKey, session.uid, (list) => {
        setFirestoreMembers(list);
      });

      unsubGroups = subscribeCustomGroups(session.familyId, aesKey, session.uid, (groups) => {
        setFirestoreGroups(groups);
      });

      unsubCalls = subscribeIncomingCalls(session.familyId, session.uid, (call) => {
        if (call && !activeCall) {
          setIncomingCall(call);
          ringtoneRef.current.start('incoming');
        } else if (!call) {
          setIncomingCall(null);
          if (!activeCall) ringtoneRef.current.stop();
        }
      });
    })();

    // Presence heartbeat every 60s + visibility changes
    const heartbeat = window.setInterval(() => {
      if (navigator.onLine) {
        updateMemberPresence(session.familyId, session.uid, true);
      }
    }, 60 * 1000);

    const onVis = () => {
      updateMemberPresence(session.familyId, session.uid, !document.hidden && navigator.onLine);
    };
    const onUnload = () => {
      updateMemberPresence(session.familyId, session.uid, false);
    };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('beforeunload', onUnload);

    return () => {
      active = false;
      clearInterval(heartbeat);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('beforeunload', onUnload);
      unsubMembers?.();
      unsubGroups?.();
      unsubCalls?.();
    };
  }, [session?.familyId, session?.uid, aesKey]);

  // Automatic silent Safety Location tracking in foreground
  const pushMyLocation = useCallback(
    async (loc: LocationData) => {
      setMyLocation(loc);
      setLocationStatus('granted');
      if (session && aesKey) {
        await updateMemberLocation(session.familyId, aesKey, session.uid, loc).catch(() => {});
      }
    },
    [session, aesKey]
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
    if (!session || !aesKey) return;

    // Immediate silent fix on open
    requestCurrentLocation()
      .then((loc) => pushMyLocation(loc))
      .catch(() => setLocationStatus((prev) => (prev === 'granted' ? prev : 'denied')));

    // Continuous foreground watchPosition (throttled >50m or >5min)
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
  }, [session?.familyId, session?.uid, aesKey, pushMyLocation]);

  // Subscribe to messages for the active room
  useEffect(() => {
    if (!session || !aesKey || !activeRoomId || activeRoomId.startsWith('demo_')) return;
    const unsub = subscribeRoomMessages(session.familyId, activeRoomId, aesKey, (msgs) => {
      setRoomMessages((prev) => ({ ...prev, [activeRoomId]: msgs }));
    });
    return () => unsub();
  }, [session?.familyId, activeRoomId, aesKey]);

  // Also subscribe to public room messages in background for unread counter
  useEffect(() => {
    if (!session || !aesKey || activeRoomId === 'public') return;
    const unsub = subscribeRoomMessages(session.familyId, 'public', aesKey, (msgs) => {
      setRoomMessages((prev) => ({ ...prev, public: msgs }));
    });
    return () => unsub();
  }, [session?.familyId, aesKey, activeRoomId]);

  // Combined member list (current user + real Firestore members + optional local demo members)
  const currentUserMember: MemberProfile = useMemo(() => {
    const existing = firestoreMembers.find((m) => m.uid === session?.uid);
    return {
      uid: session?.uid || 'me',
      name: session?.name || 'Me',
      avatarColor: session?.avatarColor || 'emerald',
      avatarEmoji: session?.avatarEmoji || '',
      roleLabel: session?.roleLabel || '',
      online: isOnline,
      lastActiveAt: Date.now(),
      location: myLocation || existing?.location || null,
      locationStatus,
      isCurrentUser: true,
    };
  }, [session, firestoreMembers, myLocation, isOnline, locationStatus]);

  const allMembers: MemberProfile[] = useMemo(() => {
    if (!session) return [];
    const byUid = new Map<string, MemberProfile>();
    byUid.set(session.uid, currentUserMember);
    firestoreMembers.forEach((m) => {
      if (m.uid !== session.uid) byUid.set(m.uid, m);
    });
    if (session.demoMode) {
      buildDemoMembers(session.uid).forEach((m) => {
        if (!byUid.has(m.uid)) byUid.set(m.uid, m);
      });
    }
    return Array.from(byUid.values());
  }, [session, currentUserMember, firestoreMembers]);

  const allGroups: ChatRoom[] = useMemo(() => {
    if (!session) return [];
    return session.demoMode
      ? [...firestoreGroups, ...buildDemoGroups(session.uid)]
      : firestoreGroups;
  }, [session, firestoreGroups]);

  const publicRoom: ChatRoom = useMemo(
    () => ({
      id: 'public',
      type: 'public',
      name: tr.publicRoomTitle,
      memberIds: allMembers.map((m) => m.uid),
      createdBy: 'system',
      createdAt: 0,
    }),
    [tr.publicRoomTitle, allMembers]
  );

  const dmRooms: ChatRoom[] = useMemo(() => {
    if (!session) return [];
    return allMembers
      .filter((m) => m.uid !== session.uid)
      .map((m) => ({
        id: buildDmRoomId(session.uid, m.uid),
        type: 'dm' as const,
        name: m.name,
        memberIds: [session.uid, m.uid],
        color: m.avatarColor,
        createdBy: session.uid,
        createdAt: m.lastActiveAt,
        isDemo: m.isDemo,
      }));
  }, [session, allMembers]);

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
    const demo = session?.demoMode ? demoMessages[activeRoom.id] || [] : [];
    if (demo.length === 0) return live;
    return [...demo, ...live].sort((a, b) => a.createdAt - b.createdAt);
  }, [roomMessages, demoMessages, activeRoom.id, session?.demoMode]);

  // Mark active room as read when opened / new messages arrive
  useEffect(() => {
    if (!session || activeTab !== 'chats') return;
    if (activeMessages.length === 0) return;
    const latest = activeMessages[activeMessages.length - 1].createdAt;
    if ((lastReadMap[activeRoom.id] || 0) < latest) {
      markRoomRead(activeRoom.id, latest);
      setLastReadMap((prev) => ({ ...prev, [activeRoom.id]: latest }));
    }
  }, [activeRoom.id, activeMessages.length, activeTab, session]);

  const getUnreadCount = (roomId: string): number => {
    const lastRead = lastReadMap[roomId] || 0;
    const msgs = roomMessages[roomId] || [];
    return msgs.filter((m) => m.senderId !== session?.uid && m.createdAt > lastRead).length;
  };

  // Onboarding completion
  const handleOnboardingComplete = async (res: {
    language: Language;
    familyCode: string;
    name: string;
    avatarColor: string;
    avatarEmoji: string;
    roleLabel: string;
    location: LocationData | null;
    locationStatus: 'granted' | 'denied' | 'pending';
  }) => {
    const [familyId, jitsiRoomId] = await Promise.all([
      deriveFamilyId(res.familyCode),
      deriveJitsiRoomId(res.familyCode),
    ]);
    const uid = getOrCreateLocalUid();
    const newSession: LocalSession = {
      familyCode: res.familyCode,
      familyId,
      jitsiRoomId,
      uid,
      name: res.name,
      avatarColor: res.avatarColor,
      avatarEmoji: res.avatarEmoji,
      roleLabel: res.roleLabel,
      language: res.language,
      theme,
      locationPermissionAsked: true,
      demoMode: false,
    };

    saveSession(newSession);
    setPreferredLang(res.language);
    setSession(newSession);
    if (res.location) setMyLocation(res.location);
    setLocationStatus(res.locationStatus);

    // Push initial profile + encrypted GPS location
    try {
      await ensureAnonymousAuth();
      const key = await deriveAesKey(res.familyCode);
      setAesKey(key);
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
      });
    } catch {
      // IndexedDB persistence handles offline queue gracefully
    }
  };

  const handleLanguageChange = (nextLang: Language) => {
    setPreferredLang(nextLang);
    savePreferredLanguage(nextLang);
    if (session) {
      const updated = { ...session, language: nextLang };
      setSession(updated);
      saveSession(updated);
    }
  };

  const handleThemeChange = (nextTheme: ThemeMode) => {
    setTheme(nextTheme);
    if (session) {
      const updated = { ...session, theme: nextTheme };
      setSession(updated);
      saveSession(updated);
    }
  };

  const handleUpdateProfile = async (patch: {
    name: string;
    avatarColor: string;
    roleLabel: string;
  }) => {
    if (!session) return;
    const updated = { ...session, ...patch };
    setSession(updated);
    saveSession(updated);
    if (aesKey) {
      await upsertMemberProfile({
        familyId: session.familyId,
        key: aesKey,
        uid: session.uid,
        name: patch.name,
        avatarColor: patch.avatarColor,
        avatarEmoji: session.avatarEmoji,
        roleLabel: patch.roleLabel,
        online: navigator.onLine,
      }).catch(() => {});
    }
  };

  const handleToggleDemo = () => {
    if (!session) return;
    const nextDemo = !session.demoMode;
    const updated = { ...session, demoMode: nextDemo };
    setSession(updated);
    saveSession(updated);
    setDemoMessages(nextDemo ? buildDemoMessages(session.uid) : {});
    if (!nextDemo && activeRoomId.startsWith('demo_')) {
      setActiveRoomId('public');
    }
  };

  const handleSignOut = () => {
    if (session) {
      updateMemberPresence(session.familyId, session.uid, false).catch(() => {});
    }
    clearKeyCache();
    clearSession();
    setSession(null);
    setFirestoreMembers([]);
    setFirestoreGroups([]);
    setRoomMessages({});
    setDemoMessages({});
    setActiveRoomId('public');
    setActiveTab('chats');
  };

  // Messaging actions
  const handleSendText = async (text: string, replyTo?: ReplyPreview | null) => {
    if (!session || !aesKey) return;
    if (activeRoom.isDemo) {
      const msg: Message = {
        id: `local_${Date.now()}`,
        roomId: activeRoom.id,
        senderId: session.uid,
        senderName: session.name,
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
      familyId: session.familyId,
      roomId: activeRoom.id,
      key: aesKey,
      senderId: session.uid,
      senderName: session.name,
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
    if (!session || !aesKey) return;
    if (activeRoom.isDemo) {
      const msg: Message = {
        id: `local_v_${Date.now()}`,
        roomId: activeRoom.id,
        senderId: session.uid,
        senderName: session.name,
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
      familyId: session.familyId,
      roomId: activeRoom.id,
      key: aesKey,
      senderId: session.uid,
      senderName: session.name,
      type: 'voice',
      text: '',
      voiceDataUrl: dataUrl,
      voiceDurationSec: durationSec,
      replyTo,
      isCustomGroup: activeRoom.type === 'group',
    });
  };

  const handleToggleReaction = (
    messageId: string,
    emoji: string,
    currentlyReacted: boolean
  ) => {
    if (!session) return;
    if (activeRoom.isDemo || messageId.startsWith('d_') || messageId.startsWith('local_')) {
      setDemoMessages((prev) => {
        const list = prev[activeRoom.id] || [];
        return {
          ...prev,
          [activeRoom.id]: list.map((m) => {
            if (m.id !== messageId) return m;
            const current = m.reactions[emoji] || [];
            const next = currentlyReacted
              ? current.filter((u) => u !== session.uid)
              : [...current, session.uid];
            return { ...m, reactions: { ...m.reactions, [emoji]: next } };
          }),
        };
      });
      return;
    }

    toggleMessageReaction({
      familyId: session.familyId,
      roomId: activeRoom.id,
      messageId,
      emoji,
      uid: session.uid,
      currentlyReacted,
    });
  };

  const handleCreateGroup = async (params: {
    name: string;
    color: string;
    memberIds: string[];
  }) => {
    if (!session || !aesKey) return;
    const onlyDemo = params.memberIds.every((id) => id.startsWith('demo_'));
    if (session.demoMode && onlyDemo) {
      const id = `demo_grp_${Date.now()}`;
      setDemoMessages((prev) => ({ ...prev, [id]: [] }));
      // Open public note or live group if mixed
    }
    const newId = await createCustomGroup({
      familyId: session.familyId,
      key: aesKey,
      name: params.name,
      color: params.color,
      memberIds: params.memberIds,
      createdBy: session.uid,
    });
    setActiveRoomId(newId);
    setActiveTab('chats');
    setMobileChatOpen(true);
  };

  const openDirectChat = (member: MemberProfile) => {
    if (!session || member.uid === session.uid) return;
    setActiveRoomId(buildDmRoomId(session.uid, member.uid));
    setActiveTab('chats');
    setMobileChatOpen(true);
  };

  // WebRTC 1-on-1 Calls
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
    if (!session) return;
    if (peer.isDemo) {
      setDemoCallActive(true);
      setActiveCall({
        id: 'demo_call',
        type,
        status: 'ringing',
        callerId: session.uid,
        callerName: session.name,
        callerAvatarColor: session.avatarColor,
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

    const tempCall: CallSession = {
      id: 'pending',
      type,
      status: 'ringing',
      callerId: session.uid,
      callerName: session.name,
      callerAvatarColor: session.avatarColor,
      calleeId: peer.uid,
      calleeName: peer.name,
      calleeAvatarColor: peer.avatarColor,
      createdAt: Date.now(),
    };
    setActiveCall(tempCall);

    try {
      const id = await ctrl.startOutgoingCall({
        familyId: session.familyId,
        type,
        caller: { uid: session.uid, name: session.name, avatarColor: session.avatarColor },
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
    if (!session || !incomingCall) return;
    ringtoneRef.current.stop();
    const call = incomingCall;
    setIncomingCall(null);
    setActiveCall({ ...call, status: 'accepted' });

    const ctrl = new WebRTCCallController();
    webrtcRef.current = ctrl;
    try {
      await ctrl.answerIncomingCall({
        familyId: session.familyId,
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
    if (!session || !incomingCall) return;
    const id = incomingCall.id;
    ringtoneRef.current.stop();
    setIncomingCall(null);
    await updateCallStatus(session.familyId, id, 'declined');
  };

  const hangupActiveCall = async () => {
    const id = activeCall?.id || webrtcRef.current?.callId;
    if (session && id && id !== 'demo_call' && id !== 'pending') {
      await updateCallStatus(session.familyId, id, 'ended');
    }
    cleanupCall();
  };

  const handleInviteFamily = async () => {
    if (!session) return;
    const msg = tr.inviteMessage(session.familyCode);
    if (navigator.share) {
      try {
        await navigator.share({ title: tr.appName, text: msg });
        return;
      } catch {
        // fallback to clipboard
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

  // Show onboarding on first launch
  if (!session) {
    return (
      <OnboardingFlow
        initialLanguage={preferredLang}
        onLanguageChange={handleLanguageChange}
        onComplete={handleOnboardingComplete}
      />
    );
  }

  const filteredQuery = searchQuery.trim().toLowerCase();
  const filteredGroups = allGroups.filter((g) => g.name.toLowerCase().includes(filteredQuery));
  const filteredDms = dmRooms.filter((d) => d.name.toLowerCase().includes(filteredQuery));
  const otherMembersCount = allMembers.length;

  const renderChatListSidebar = () => (
    <div className="h-full flex flex-col bg-white dark:bg-slate-900 md:border-r border-slate-200 dark:border-slate-800">
      {/* Top App Bar */}
      <div className="safe-top shrink-0 px-4 pt-3 pb-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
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
          <div className="min-w-0">
            <h1 className="font-extrabold text-lg text-slate-900 dark:text-white leading-tight truncate">
              {tr.appName}
            </h1>
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="w-3 h-3 shrink-0" />
              <span className="truncate">AES-256 · {tr.joinedCount(otherMembersCount)}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => handleLanguageChange(lang === 'rw' ? 'en' : 'rw')}
            className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-[11px] font-extrabold text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition"
            title={tr.languageSetting}
          >
            {lang === 'rw' ? 'RW' : 'EN'}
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
      {session.demoMode && (
        <div className="mx-4 mb-2 px-3 py-2 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 flex items-center justify-between gap-2 text-[11px] text-amber-800 dark:text-amber-200">
          <span className="truncate font-medium">
            <FlaskConical className="w-3.5 h-3.5 inline mr-1 -mt-0.5" />
            {tr.demoBadge}
          </span>
          <button
            type="button"
            onClick={handleToggleDemo}
            className="font-bold underline shrink-0"
          >
            {tr.exitDemoBtn}
          </button>
        </div>
      )}

      {/* Room List */}
      <div className="flex-1 overflow-y-auto custom-scroll px-2.5 pb-20 md:pb-4 space-y-4">
        {/* Pinned Main Family Room */}
        <div>
          <button
            type="button"
            onClick={() => {
              setActiveRoomId('public');
              setMobileChatOpen(true);
            }}
            className={`w-full flex items-center gap-3 p-3 rounded-2xl transition text-left ${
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
                className={`w-full flex items-center gap-3 p-2.5 rounded-2xl transition text-left ${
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
                {tr.joinedCount(otherMembersCount)}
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
                {!session.demoMode && (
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
              const peerUid = dm.memberIds.find((id) => id !== session.uid);
              const peer = allMembers.find((m) => m.uid === peerUid);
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
                  className={`w-full flex items-center gap-3 p-2.5 rounded-2xl transition text-left ${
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
            {tr.joinedCount(allMembers.length)}
          </p>
        </div>
        <button
          type="button"
          onClick={handleInviteFamily}
          className="px-3.5 py-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition"
        >
          {inviteToast ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
          {inviteToast ? tr.inviteCopied : tr.inviteFamily}
        </button>
      </div>

      {/* Group Video Call Banner */}
      <button
        type="button"
        onClick={() => setShowJitsi(true)}
        className="w-full p-4 rounded-3xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-600/20 flex items-center justify-between gap-3 text-left active:scale-[0.99] transition"
      >
        <div>
          <div className="font-extrabold text-base">{tr.familyVideoRoom}</div>
          <div className="text-xs text-emerald-50/90 mt-0.5">{tr.familyVideoSub}</div>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
          <Video className="w-6 h-6" />
        </div>
      </button>

      {session.demoMode && (
        <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-3 text-xs text-amber-800 dark:text-amber-200 flex items-start justify-between gap-2">
          <span>{tr.demoBannerText}</span>
          <button type="button" onClick={handleToggleDemo} className="font-bold underline shrink-0">
            {tr.exitDemoBtn}
          </button>
        </div>
      )}

      {!session.demoMode && allMembers.length < 2 && (
        <button
          type="button"
          onClick={handleToggleDemo}
          className="w-full py-3 rounded-2xl bg-amber-100/80 dark:bg-amber-900/30 border border-amber-300/60 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs font-bold flex items-center justify-center gap-2"
        >
          <FlaskConical className="w-4 h-4" />
          {tr.loadDemoBtn}
        </button>
      )}

      {/* Member Cards — tapping any card opens Member Safety & Location Drawer */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {allMembers.map((m) => (
          <div
            key={m.uid}
            className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 p-4 shadow-sm hover:border-emerald-400 transition flex flex-col gap-3"
          >
            <button
              type="button"
              onClick={() => setInspectedMember(m)}
              className="flex items-center gap-3 text-left w-full"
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
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-sm text-slate-900 dark:text-white truncate">
                    {m.name}
                  </span>
                  {m.isCurrentUser && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300">
                      {tr.you}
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
      {/* Offline banner */}
      {!isOnline && (
        <div className="shrink-0 bg-amber-500 text-white px-4 py-1.5 text-xs font-bold flex items-center justify-center gap-2 z-30">
          <WifiOff className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{tr.offlineBanner}</span>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* Desktop left icon rail */}
        <nav className="hidden md:flex flex-col items-center gap-2 w-20 py-4 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shrink-0">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center font-black text-lg shadow-md mb-4">
            U
          </div>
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
        </nav>

        {/* Active tab view */}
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
                  members={allMembers}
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
                members={allMembers}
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
                session={session}
                locationStatus={locationStatus}
                refreshingLocation={refreshingLoc}
                canInstallPwa={Boolean(installPrompt)}
                onInstallPwa={handleInstallPwa}
                onLanguageChange={handleLanguageChange}
                onThemeChange={handleThemeChange}
                onUpdateProfile={handleUpdateProfile}
                onRefreshLocation={refreshLocationNow}
                onToggleDemo={handleToggleDemo}
                onSignOut={handleSignOut}
              />
            </div>
          )}
        </div>
      </div>

      {/* Mobile Bottom Tab Bar */}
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

      {/* Member Safety & Location Drawer */}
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

      {/* Create Sub-Group Modal */}
      {showCreateGroup && (
        <CreateGroupModal
          lang={lang}
          members={allMembers}
          currentUid={session.uid}
          onClose={() => setShowCreateGroup(false)}
          onCreate={handleCreateGroup}
        />
      )}

      {/* Group Video Call Room (Jitsi Meet) */}
      {showJitsi && (
        <JitsiModal
          lang={lang}
          roomId={session.jitsiRoomId}
          displayName={session.name}
          onClose={() => setShowJitsi(false)}
        />
      )}

      {/* Incoming 1-on-1 Call Popup */}
      {incomingCall && !activeCall && (
        <CallOverlay
          mode="incoming"
          call={incomingCall}
          currentUid={session.uid}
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

      {/* Active 1-on-1 WebRTC Call Screen */}
      {activeCall && (
        <CallOverlay
          mode="active"
          call={activeCall}
          currentUid={session.uid}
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
