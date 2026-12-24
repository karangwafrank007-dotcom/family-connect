import {
  collection,
  doc,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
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
  MemberStatus,
  Message,
  ReplyPreview,
  SpaceMeta,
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

interface DecryptedSpaceName {
  name: string;
}

/**
 * Creates or updates the isolated Space root document with encrypted Space name,
 * admin UID, approval toggle, and encrypted sentinel.
 */
export async function upsertSpaceMeta(params: {
  familyId: string;
  key: CryptoKey;
  spaceName?: string;
  adminUid?: string;
  requireApproval?: boolean;
  isNew?: boolean;
}): Promise<void> {
  const ref = doc(db, 'families', params.familyId);
  const sentinelEnc = await encryptJson({ ok: true, app: 'umuryango-connect', v: 2 }, params.key);
  const payload: Record<string, unknown> = {
    updatedAt: Date.now(),
    sentinelEnc,
  };
  if (params.isNew) payload.createdAt = Date.now();
  if (params.spaceName) {
    payload.spaceNameEnc = await encryptJson<DecryptedSpaceName>({ name: params.spaceName }, params.key);
  }
  if (params.adminUid) payload.adminUid = params.adminUid;
  if (typeof params.requireApproval === 'boolean') {
    payload.requireApproval = params.requireApproval;
  }
  await setDoc(ref, payload, { merge: true });
}

export async function getSpaceMeta(familyId: string, key: CryptoKey): Promise<SpaceMeta | null> {
  try {
    const ref = doc(db, 'families', familyId);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    const data = snap.data() as {
      spaceNameEnc?: EncryptedBlob;
      adminUid?: string;
      requireApproval?: boolean;
      createdAt?: number;
      updatedAt?: number;
    };
    let spaceName: string | undefined;
    if (isEncryptedBlob(data.spaceNameEnc)) {
      const dec = await decryptJson<DecryptedSpaceName>(data.spaceNameEnc, key);
      spaceName = dec?.name;
    }
    return {
      familyId,
      spaceName,
      adminUid: data.adminUid,
      requireApproval: Boolean(data.requireApproval),
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    };
  } catch {
    return null;
  }
}

export function subscribeSpaceMeta(
  familyId: string,
  key: CryptoKey,
  onMeta: (meta: SpaceMeta | null) => void
): () => void {
  const ref = doc(db, 'families', familyId);
  return onSnapshot(
    ref,
    async (snap) => {
      if (!snap.exists()) {
        onMeta(null);
        return;
      }
      const data = snap.data() as {
        spaceNameEnc?: EncryptedBlob;
        adminUid?: string;
        requireApproval?: boolean;
        createdAt?: number;
        updatedAt?: number;
      };
      let spaceName: string | undefined;
      if (isEncryptedBlob(data.spaceNameEnc)) {
        const dec = await decryptJson<DecryptedSpaceName>(data.spaceNameEnc, key);
        spaceName = dec?.name;
      }
      onMeta({
        familyId,
        spaceName,
        adminUid: data.adminUid,
        requireApproval: Boolean(data.requireApproval),
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      });
    },
    () => {}
  );
}

/**
 * Backwards-compatible helper.
 */
export async function touchFamilyRoot(familyId: string, key: CryptoKey): Promise<void> {
  await upsertSpaceMeta({ familyId, key });
}

/**
 * Saves/updates the current member's profile with AES-256 encrypted name, role label,
 * approval status, admin flag, and optional location.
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
  status?: MemberStatus;
  isAdmin?: boolean;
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

  if (params.locationStatus) data.locationStatus = params.locationStatus;
  if (params.status) data.status = params.status;
  if (typeof params.isAdmin === 'boolean') data.isAdmin = params.isAdmin;
  if (params.location) {
    data.locationEnc = await encryptJson(params.location, params.key);
    data.locationUpdatedAt = params.location.updatedAt;
  }

  await setDoc(ref, data, { merge: true });
}

export async function setMemberStatus(
  familyId: string,
  memberUid: string,
  status: MemberStatus
): Promise<void> {
  const ref = doc(db, 'families', familyId, 'members', memberUid);
  await setDoc(ref, { uid: memberUid, status }, { merge: true });
}

export async function removeMemberFromSpace(familyId: string, memberUid: string): Promise<void> {
  const ref = doc(db, 'families', familyId, 'members', memberUid);
  // First mark removed so any active client immediately exits its Space cleanly,
  // and attempt hard delete if updated firestore.rules permits it.
  await setDoc(ref, { uid: memberUid, status: 'removed', online: false }, { merge: true }).catch(() => {});
  await deleteDoc(ref).catch(() => {});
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

          let name = 'Member';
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
          const effectivelyOnline =
            Boolean(data.online) && Date.now() - lastActiveAt < 3 * 60 * 1000;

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
            status: data.status || 'approved',
            isAdmin: Boolean(data.isAdmin),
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
