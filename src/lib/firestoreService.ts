import {
  collection,
  doc,
  setDoc,
  addDoc,
  updateDoc,
  onSnapshot,
  query,
  orderBy,
  limit,
  arrayUnion,
  arrayRemove,
} from 'firebase/firestore';
import { db } from './firebase';
import { encryptJson, decryptJson, isEncryptedBlob } from './crypto';
import {
  ChatRoom,
  EncryptedBlob,
  FirestoreMemberDoc,
  FirestoreMessageDoc,
  LocationData,
  MemberProfile,
  Message,
  ReplyPreview,
} from '../types';

export function buildDmRoomId(uidA: string, uidB: string): string {
  const sorted = [uidA, uidB].sort();
  return `dm_${sorted[0]}__${sorted[1]}`;
}

interface DecryptedMessagePayload {
  text: string;
  senderName: string;
  voiceDataUrl?: string;
  voiceDurationSec?: number;
}

interface DecryptedGroupMeta {
  name: string;
}

/**
 * Ensures the family root document exists with an encrypted sentinel.
 */
export async function touchFamilyRoot(familyId: string, key: CryptoKey): Promise<void> {
  const ref = doc(db, 'families', familyId);
  const sentinelEnc = await encryptJson({ ok: true, app: 'umuryango-connect' }, key);
  await setDoc(
    ref,
    {
      updatedAt: Date.now(),
      sentinelEnc,
    },
    { merge: true }
  );
}

/**
 * Saves/updates the current member's profile with AES-256 encrypted name, role label, and optional location.
 */
export async function upsertMemberProfile(params: {
  familyId: string;
  key: CryptoKey;
  uid: string;
  name: string;
  avatarColor: string;
  avatarEmoji?: string;
  roleLabel?: string;
  online: boolean;
  locationStatus?: 'granted' | 'denied' | 'pending';
  location?: LocationData | null;
}): Promise<void> {
  const ref = doc(db, 'families', params.familyId, 'members', params.uid);
  const nameEnc = await encryptJson({ name: params.name }, params.key);
  const roleLabelEnc = params.roleLabel
    ? await encryptJson({ label: params.roleLabel }, params.key)
    : null;

  const data: Partial<FirestoreMemberDoc> = {
    uid: params.uid,
    nameEnc,
    avatarColor: params.avatarColor,
    avatarEmoji: params.avatarEmoji || '',
    roleLabelEnc,
    online: params.online,
    lastActiveAt: Date.now(),
  };

  if (params.locationStatus) {
    data.locationStatus = params.locationStatus;
  }
  if (params.location) {
    data.locationEnc = await encryptJson(params.location, params.key);
    data.locationUpdatedAt = params.location.updatedAt;
  }

  await setDoc(ref, data, { merge: true });
}

export async function updateMemberLocation(
  familyId: string,
  key: CryptoKey,
  uid: string,
  location: LocationData
): Promise<void> {
  const ref = doc(db, 'families', familyId, 'members', uid);
  const locationEnc = await encryptJson(location, key);
  await setDoc(
    ref,
    {
      uid,
      locationEnc,
      locationUpdatedAt: location.updatedAt,
      locationStatus: 'granted',
      online: true,
      lastActiveAt: Date.now(),
    },
    { merge: true }
  );
}

export async function updateMemberPresence(
  familyId: string,
  uid: string,
  online: boolean
): Promise<void> {
  const ref = doc(db, 'families', familyId, 'members', uid);
  await setDoc(
    ref,
    {
      online,
      lastActiveAt: Date.now(),
    },
    { merge: true }
  ).catch(() => {});
}

export function subscribeMembers(
  familyId: string,
  key: CryptoKey,
  currentUid: string,
  onMembers: (members: MemberProfile[]) => void
): () => void {
  const colRef = collection(db, 'families', familyId, 'members');
  return onSnapshot(
    colRef,
    { includeMetadataChanges: true },
    async (snap) => {
      const results = await Promise.all(
        snap.docs.map(async (d): Promise<MemberProfile | null> => {
          const data = d.data() as Partial<FirestoreMemberDoc>;
          if (!data.uid) return null;

          let name = 'Family Member';
          if (isEncryptedBlob(data.nameEnc)) {
            const dec = await decryptJson<{ name: string }>(data.nameEnc, key);
            if (dec?.name) name = dec.name;
          }

          let roleLabel = '';
          if (isEncryptedBlob(data.roleLabelEnc)) {
            const dec = await decryptJson<{ label: string }>(data.roleLabelEnc, key);
            if (dec?.label) roleLabel = dec.label;
          }

          let location: LocationData | null = null;
          if (isEncryptedBlob(data.locationEnc)) {
            const dec = await decryptJson<LocationData>(data.locationEnc, key);
            if (dec && typeof dec.lat === 'number' && typeof dec.lng === 'number') {
              location = dec;
            }
          }

          const lastActiveAt = data.lastActiveAt || 0;
          // Treat as offline if stale > 3 minutes even if tab closed abruptly
          const effectivelyOnline = Boolean(data.online) && Date.now() - lastActiveAt < 3 * 60 * 1000;

          return {
            uid: data.uid,
            name,
            avatarColor: data.avatarColor || 'emerald',
            avatarEmoji: data.avatarEmoji || '',
            roleLabel,
            online: data.uid === currentUid ? navigator.onLine : effectivelyOnline,
            lastActiveAt,
            location,
            locationStatus: data.locationStatus,
            isCurrentUser: data.uid === currentUid,
          };
        })
      );

      onMembers(results.filter((m): m is MemberProfile => Boolean(m)));
    },
    (err) => console.warn('[Firestore] subscribeMembers error:', err)
  );
}

export async function createCustomGroup(params: {
  familyId: string;
  key: CryptoKey;
  name: string;
  color: string;
  memberIds: string[];
  createdBy: string;
}): Promise<string> {
  const groupsCol = collection(db, 'families', params.familyId, 'rooms');
  const metaEnc = await encryptJson<DecryptedGroupMeta>({ name: params.name }, params.key);
  const uniqueMembers = Array.from(new Set([...params.memberIds, params.createdBy]));

  const ref = await addDoc(groupsCol, {
    type: 'group',
    metaEnc,
    color: params.color,
    memberIds: uniqueMembers,
    createdBy: params.createdBy,
    createdAt: Date.now(),
    lastMessageAt: Date.now(),
  });
  return ref.id;
}

export function subscribeCustomGroups(
  familyId: string,
  key: CryptoKey,
  currentUid: string,
  onGroups: (groups: ChatRoom[]) => void
): () => void {
  const colRef = collection(db, 'families', familyId, 'rooms');
  return onSnapshot(
    colRef,
    { includeMetadataChanges: true },
    async (snap) => {
      const list = await Promise.all(
        snap.docs.map(async (d): Promise<ChatRoom | null> => {
          const data = d.data() as {
            type?: string;
            metaEnc?: EncryptedBlob;
            color?: string;
            memberIds?: string[];
            createdBy?: string;
            createdAt?: number;
            lastMessageAt?: number;
            lastMessageEnc?: EncryptedBlob;
            lastMessageSenderId?: string;
          };
          const members = data.memberIds || [];
          if (!members.includes(currentUid)) return null;

          let name = 'Group';
          if (isEncryptedBlob(data.metaEnc)) {
            const dec = await decryptJson<DecryptedGroupMeta>(data.metaEnc, key);
            if (dec?.name) name = dec.name;
          }

          let lastMessageText: string | undefined;
          if (isEncryptedBlob(data.lastMessageEnc)) {
            const dec = await decryptJson<{ text: string }>(data.lastMessageEnc, key);
            lastMessageText = dec?.text;
          }

          return {
            id: d.id,
            type: 'group',
            name,
            color: data.color || 'ocean',
            memberIds: members,
            createdBy: data.createdBy || '',
            createdAt: data.createdAt || Date.now(),
            lastMessageAt: data.lastMessageAt,
            lastMessageText,
            lastMessageSenderId: data.lastMessageSenderId,
          };
        })
      );

      onGroups(
        list
          .filter((g): g is ChatRoom => Boolean(g))
          .sort((a, b) => (b.lastMessageAt || b.createdAt) - (a.lastMessageAt || a.createdAt))
      );
    },
    (err) => console.warn('[Firestore] subscribeCustomGroups error:', err)
  );
}

export function subscribeRoomMessages(
  familyId: string,
  roomId: string,
  key: CryptoKey,
  onMessages: (messages: Message[]) => void
): () => void {
  const colRef = collection(db, 'families', familyId, 'rooms', roomId, 'messages');
  const q = query(colRef, orderBy('createdAt', 'asc'), limit(200));

  return onSnapshot(
    q,
    { includeMetadataChanges: true },
    async (snap) => {
      const msgs = await Promise.all(
        snap.docs.map(async (d): Promise<Message> => {
          const data = d.data() as FirestoreMessageDoc;
          const decrypted = isEncryptedBlob(data.payloadEnc)
            ? await decryptJson<DecryptedMessagePayload>(data.payloadEnc, key)
            : null;

          const replyTo = isEncryptedBlob(data.replyToEnc)
            ? await decryptJson<ReplyPreview>(data.replyToEnc, key)
            : null;

          return {
            id: d.id,
            roomId,
            senderId: data.senderId,
            senderName: decrypted?.senderName || 'Member',
            type: data.type || 'text',
            text: decrypted?.text || '',
            voiceDataUrl: decrypted?.voiceDataUrl,
            voiceDurationSec: decrypted?.voiceDurationSec,
            replyTo,
            reactions: data.reactions || {},
            createdAt: data.createdAt || Date.now(),
            pending: d.metadata.hasPendingWrites,
            decryptionFailed: !decrypted,
          };
        })
      );
      onMessages(msgs);
    },
    (err) => console.warn('[Firestore] subscribeRoomMessages error:', err)
  );
}

export async function sendEncryptedMessage(params: {
  familyId: string;
  roomId: string;
  key: CryptoKey;
  senderId: string;
  senderName: string;
  type: 'text' | 'voice';
  text: string;
  voiceDataUrl?: string;
  voiceDurationSec?: number;
  replyTo?: ReplyPreview | null;
  isCustomGroup?: boolean;
}): Promise<void> {
  const colRef = collection(db, 'families', params.familyId, 'rooms', params.roomId, 'messages');
  const payload: DecryptedMessagePayload = {
    text: params.text,
    senderName: params.senderName,
  };
  if (params.voiceDataUrl) payload.voiceDataUrl = params.voiceDataUrl;
  if (params.voiceDurationSec) payload.voiceDurationSec = params.voiceDurationSec;

  const payloadEnc = await encryptJson(payload, params.key);
  const replyToEnc = params.replyTo
    ? await encryptJson<ReplyPreview>(params.replyTo, params.key)
    : null;

  const createdAt = Date.now();
  await addDoc(colRef, {
    senderId: params.senderId,
    type: params.type,
    payloadEnc,
    replyToEnc,
    reactions: {},
    createdAt,
  });

  // Update room preview metadata (encrypted)
  const roomRef = doc(db, 'families', params.familyId, 'rooms', params.roomId);
  const previewText = params.type === 'voice' ? '🎤 Voice note' : params.text.slice(0, 80);
  const lastMessageEnc = await encryptJson({ text: previewText }, params.key);
  await setDoc(
    roomRef,
    {
      lastMessageAt: createdAt,
      lastMessageEnc,
      lastMessageSenderId: params.senderId,
    },
    { merge: true }
  ).catch(() => {});
}

export async function toggleMessageReaction(params: {
  familyId: string;
  roomId: string;
  messageId: string;
  emoji: string;
  uid: string;
  currentlyReacted: boolean;
}): Promise<void> {
  const msgRef = doc(db, 'families', params.familyId, 'rooms', params.roomId, 'messages', params.messageId);
  const fieldPath = `reactions.${params.emoji}`;
  await updateDoc(msgRef, {
    [fieldPath]: params.currentlyReacted ? arrayRemove(params.uid) : arrayUnion(params.uid),
  }).catch(() => {});
}
