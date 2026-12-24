export type Language = 'rw' | 'en' | 'fr' | 'sw' | 'es' | 'ar';
export type ThemeMode = 'light' | 'dark';
export type AppTab = 'chats' | 'map' | 'family' | 'settings';
export type ChatType = 'public' | 'dm' | 'group';
export type CallType = 'voice' | 'video';
export type CallStatus = 'ringing' | 'accepted' | 'declined' | 'ended' | 'missed';
export type MemberStatus = 'approved' | 'pending' | 'rejected' | 'removed';

export interface EncryptedBlob {
  v: 1;
  iv: string; // base64
  ct: string; // base64
}

export interface LocationData {
  lat: number;
  lng: number;
  accuracy: number;
  placeLabel: string;
  updatedAt: number; // ms epoch
}

export interface MemberProfile {
  uid: string;
  name: string;
  avatarColor: string; // gradient key
  avatarEmoji?: string;
  roleLabel?: string; // e.g., "Gasabo", "Ruhango", "Texas"
  online: boolean;
  lastActiveAt: number;
  location: LocationData | null;
  locationStatus?: 'granted' | 'denied' | 'pending';
  status?: MemberStatus;
  isAdmin?: boolean;
  isCurrentUser?: boolean;
  isDemo?: boolean;
}

export interface FirestoreMemberDoc {
  uid: string;
  nameEnc: EncryptedBlob;
  avatarColor: string;
  avatarEmoji?: string;
  roleLabelEnc?: EncryptedBlob | null;
  online: boolean;
  lastActiveAt: number;
  locationEnc?: EncryptedBlob | null;
  locationUpdatedAt?: number | null;
  locationStatus?: 'granted' | 'denied' | 'pending';
  status?: MemberStatus;
  isAdmin?: boolean;
}

export interface SpaceMeta {
  familyId: string;
  spaceName?: string;
  adminUid?: string;
  requireApproval: boolean;
  createdAt?: number;
  updatedAt?: number;
}

export interface ChatRoom {
  id: string;
  type: ChatType;
  name: string; // decrypted or static key
  description?: string;
  memberIds: string[]; // [] or all for public
  color?: string;
  icon?: string;
  createdBy: string;
  createdAt: number;
  lastMessageText?: string;
  lastMessageAt?: number;
  lastMessageSenderId?: string;
  isDemo?: boolean;
}

export interface ReplyPreview {
  messageId: string;
  senderId: string;
  senderName: string;
  snippet: string;
  type: 'text' | 'voice';
}

export interface Message {
  id: string;
  roomId: string;
  senderId: string;
  senderName: string;
  type: 'text' | 'voice';
  text: string;
  voiceDataUrl?: string;
  voiceDurationSec?: number;
  replyTo?: ReplyPreview | null;
  reactions: Record<string, string[]>; // emoji -> array of uids
  createdAt: number;
  pending?: boolean; // local optimistic/offline write
  decryptionFailed?: boolean;
}

export interface FirestoreMessageDoc {
  senderId: string;
  type: 'text' | 'voice';
  payloadEnc: EncryptedBlob;
  replyToEnc?: EncryptedBlob | null;
  reactions?: Record<string, string[]>;
  createdAt: number;
}

export interface CallSession {
  id: string;
  type: CallType;
  status: CallStatus;
  callerId: string;
  callerName: string;
  callerAvatarColor: string;
  calleeId: string;
  calleeName: string;
  calleeAvatarColor: string;
  createdAt: number;
  answeredAt?: number;
  endedAt?: number;
  offer?: RTCSessionDescriptionInit;
  answer?: RTCSessionDescriptionInit;
}

export interface SavedSpace {
  familyId: string;
  spaceName: string;
  spacePassword: string;
  jitsiRoomId: string;
  uid: string;
  name: string;
  avatarColor: string;
  avatarEmoji?: string;
  roleLabel: string;
  isCreator: boolean;
  requireApproval: boolean;
  approvalStatus: MemberStatus;
  demoMode: boolean;
  joinedAt: number;
}

export interface LocalSession extends SavedSpace {
  language: Language;
  theme: ThemeMode;
  locationPermissionAsked: boolean;
}

export interface FamilyHubPreset {
  id: string;
  labelRw: string;
  labelEn: string;
  lat: number;
  lng: number;
}
