import { MemberProfile, ChatRoom, Message } from '../types';

const now = Date.now();
const mins = (m: number) => now - m * 60 * 1000;

/**
 * Strictly local-only preview dataset representing an 8-member family across
 * Gasabo, Nyarugenge, Kanombe, Ruhango, and Texas. Never written to Firestore.
 */
export function buildDemoMembers(currentUid: string): MemberProfile[] {
  const list: MemberProfile[] = [
    {
      uid: 'demo_papa',
      name: 'Papa (Emmanuel)',
      avatarColor: 'forest',
      avatarEmoji: '👴',
      roleLabel: 'Ruhango',
      online: true,
      lastActiveAt: mins(2),
      locationStatus: 'granted',
      isDemo: true,
      location: {
        lat: -2.2308,
        lng: 29.7764,
        accuracy: 14,
        placeLabel: 'Ruhango, Southern Province',
        updatedAt: mins(4),
      },
    },
    {
      uid: 'demo_mama',
      name: 'Mama (Claudine)',
      avatarColor: 'berry',
      avatarEmoji: '👵',
      roleLabel: 'Ruhango',
      online: true,
      lastActiveAt: mins(1),
      locationStatus: 'granted',
      isDemo: true,
      location: {
        lat: -2.2262,
        lng: 29.7815,
        accuracy: 12,
        placeLabel: 'Ruhango Center, Rwanda',
        updatedAt: mins(3),
      },
    },
    {
      uid: 'demo_jean',
      name: 'Jean-Paul',
      avatarColor: 'ocean',
      avatarEmoji: '👨',
      roleLabel: 'Gasabo',
      online: true,
      lastActiveAt: mins(5),
      locationStatus: 'granted',
      isDemo: true,
      location: {
        lat: -1.9167,
        lng: 30.1045,
        accuracy: 18,
        placeLabel: 'Kimironko, Gasabo, Kigali',
        updatedAt: mins(8),
      },
    },
    {
      uid: 'demo_grace',
      name: 'Grace',
      avatarColor: 'sunset',
      avatarEmoji: '👩',
      roleLabel: 'Gasabo',
      online: false,
      lastActiveAt: mins(42),
      locationStatus: 'granted',
      isDemo: true,
      location: {
        lat: -1.9301,
        lng: 30.0928,
        accuracy: 25,
        placeLabel: 'Remera, Gasabo, Kigali',
        updatedAt: mins(42),
      },
    },
    {
      uid: 'demo_eric',
      name: 'Eric',
      avatarColor: 'amber',
      avatarEmoji: '👦',
      roleLabel: 'Nyarugenge',
      online: true,
      lastActiveAt: mins(3),
      locationStatus: 'granted',
      isDemo: true,
      location: {
        lat: -1.9536,
        lng: 30.0606,
        accuracy: 15,
        placeLabel: 'Nyarugenge, Kigali City',
        updatedAt: mins(6),
      },
    },
    {
      uid: 'demo_diane',
      name: 'Diane',
      avatarColor: 'royal',
      avatarEmoji: '👩',
      roleLabel: 'Kanombe',
      online: false,
      lastActiveAt: mins(115),
      locationStatus: 'granted',
      isDemo: true,
      location: {
        lat: -1.9686,
        lng: 30.1394,
        accuracy: 20,
        placeLabel: 'Kanombe, Kicukiro, Kigali',
        updatedAt: mins(115),
      },
    },
    {
      uid: 'demo_kevin',
      name: 'Kevin',
      avatarColor: 'cyan',
      avatarEmoji: '🌍',
      roleLabel: 'Texas',
      online: true,
      lastActiveAt: mins(1),
      locationStatus: 'granted',
      isDemo: true,
      location: {
        lat: 30.2672,
        lng: -97.7431,
        accuracy: 10,
        placeLabel: 'Austin, Texas, USA',
        updatedAt: mins(2),
      },
    },
  ];
  return list.filter((m) => m.uid !== currentUid);
}

export function buildDemoGroups(currentUid: string): ChatRoom[] {
  return [
    {
      id: 'demo_grp_kigali',
      type: 'group',
      name: 'Kigali Crew (Gasabo · Kanombe)',
      memberIds: [currentUid, 'demo_jean', 'demo_grace', 'demo_eric', 'demo_diane'],
      color: 'ocean',
      createdBy: 'demo_jean',
      createdAt: mins(2400),
      lastMessageText: 'Muraho! Weekend twahurira i Kimironko?',
      lastMessageAt: mins(28),
      lastMessageSenderId: 'demo_jean',
      isDemo: true,
    },
    {
      id: 'demo_grp_ruhango',
      type: 'group',
      name: 'Ruhango Parents',
      memberIds: [currentUid, 'demo_papa', 'demo_mama'],
      color: 'forest',
      createdBy: 'demo_papa',
      createdAt: mins(4800),
      lastMessageText: 'Turi amahoro, turabakunda cyane bana bacu!',
      lastMessageAt: mins(14),
      lastMessageSenderId: 'demo_mama',
      isDemo: true,
    },
  ];
}

export function buildDemoMessages(currentUid: string): Record<string, Message[]> {
  return {
    public: [
      {
        id: 'd_pub_1',
        roomId: 'public',
        senderId: 'demo_papa',
        senderName: 'Papa (Emmanuel)',
        type: 'text',
        text: 'Mwaramutse neza muryango wacu! Twishimye kubabona hano mwese hamwe.',
        reactions: { '❤️': ['demo_mama', 'demo_kevin', 'demo_grace'], '🙏': ['demo_jean'] },
        createdAt: mins(90),
      },
      {
        id: 'd_pub_2',
        roomId: 'public',
        senderId: 'demo_kevin',
        senderName: 'Kevin',
        type: 'text',
        text: 'Good morning from Texas! Missing everyone in Rwanda. Can we do our family video call this Sunday? 🇷🇼🇺🇸',
        reactions: { '👍': ['demo_eric', 'demo_diane', 'demo_papa'], '🎉': ['demo_grace'] },
        createdAt: mins(62),
      },
      {
        id: 'd_pub_3',
        roomId: 'public',
        senderId: 'demo_mama',
        senderName: 'Mama (Claudine)',
        type: 'text',
        text: 'Yego Kevin mwana wanjye! Saa kumi n’ebyiri za Kigali tuzaba twiteguye mu nama y’umuryango.',
        replyTo: {
          messageId: 'd_pub_2',
          senderId: 'demo_kevin',
          senderName: 'Kevin',
          snippet: 'Good morning from Texas! Missing everyone in Rwanda...',
          type: 'text',
        },
        reactions: { '❤️': ['demo_kevin', 'demo_diane'] },
        createdAt: mins(45),
      },
      {
        id: 'd_pub_4',
        roomId: 'public',
        senderId: 'demo_diane',
        senderName: 'Diane',
        type: 'text',
        text: 'Nageze i Kanombe amahoro! Reba ku ikarita mubone aho ndi.',
        reactions: { '👍': ['demo_mama'] },
        createdAt: mins(18),
      },
    ],
    demo_grp_kigali: [
      {
        id: 'd_kgl_1',
        roomId: 'demo_grp_kigali',
        senderId: 'demo_jean',
        senderName: 'Jean-Paul',
        type: 'text',
        text: 'Muraho! Weekend twahurira i Kimironko?',
        reactions: { '👍': ['demo_eric', 'demo_grace'] },
        createdAt: mins(28),
      },
    ],
    demo_grp_ruhango: [
      {
        id: 'd_ruh_1',
        roomId: 'demo_grp_ruhango',
        senderId: 'demo_mama',
        senderName: 'Mama (Claudine)',
        type: 'text',
        text: 'Turi amahoro, turabakunda cyane bana bacu!',
        reactions: { '❤️': [currentUid, 'demo_papa'] },
        createdAt: mins(14),
      },
    ],
  };
}
