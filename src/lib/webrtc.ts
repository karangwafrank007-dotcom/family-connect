import {
  collection,
  doc,
  addDoc,
  setDoc,
  updateDoc,
  onSnapshot,
  query,
  where,
  getDoc,
} from 'firebase/firestore';
import { db } from './firebase';
import { CallSession, CallType, CallStatus } from '../types';

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
  ],
};

function callsCollection(familyId: string) {
  return collection(db, 'families', familyId, 'calls');
}

function callDocRef(familyId: string, callId: string) {
  return doc(db, 'families', familyId, 'calls', callId);
}

/**
 * Simple synthesized ringtone using Web Audio API (no external audio assets needed).
 */
export class RingtonePlayer {
  private ctx: AudioContext | null = null;
  private timer: number | null = null;

  start(kind: 'incoming' | 'outgoing' = 'incoming'): void {
    this.stop();
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      const playBurst = () => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = kind === 'incoming' ? 520 : 440;
        gain.gain.setValueAtTime(0.001, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(kind === 'incoming' ? 0.14 : 0.06, this.ctx.currentTime + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + (kind === 'incoming' ? 0.65 : 0.45));
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.7);
      };
      playBurst();
      this.timer = window.setInterval(playBurst, kind === 'incoming' ? 1800 : 2500);
    } catch {
      // autoplay blocked on some devices until user gesture
    }
  }

  stop(): void {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

export function subscribeIncomingCalls(
  familyId: string,
  myUid: string,
  onIncoming: (call: CallSession | null) => void
): () => void {
  const q = query(
    callsCollection(familyId),
    where('calleeId', '==', myUid),
    where('status', '==', 'ringing')
  );
  return onSnapshot(
    q,
    (snap) => {
      const cutoff = Date.now() - 90 * 1000; // ignore stale ringing calls
      const valid = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<CallSession, 'id'>) }))
        .filter((c) => c.createdAt > cutoff)
        .sort((a, b) => b.createdAt - a.createdAt);
      onIncoming(valid[0] || null);
    },
    (err) => console.warn('[Calls] listen error:', err)
  );
}

export async function updateCallStatus(
  familyId: string,
  callId: string,
  status: CallStatus
): Promise<void> {
  const ref = callDocRef(familyId, callId);
  const patch: Partial<CallSession> = { status };
  if (status === 'accepted') patch.answeredAt = Date.now();
  if (status === 'ended' || status === 'declined' || status === 'missed') {
    patch.endedAt = Date.now();
  }
  await updateDoc(ref, patch).catch(() => {});
}

export class WebRTCCallController {
  pc: RTCPeerConnection | null = null;
  localStream: MediaStream | null = null;
  remoteStream: MediaStream = new MediaStream();
  private unsubscribers: Array<() => void> = [];
  private facingMode: 'user' | 'environment' = 'user';
  public callId: string | null = null;

  async getMedia(type: CallType, facing: 'user' | 'environment' = 'user'): Promise<MediaStream> {
    this.facingMode = facing;
    const constraints: MediaStreamConstraints = {
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
      video: type === 'video' ? { facingMode: facing, width: { ideal: 640 }, height: { ideal: 480 } } : false,
    };
    this.localStream = await navigator.mediaDevices.getUserMedia(constraints);
    return this.localStream;
  }

  private createPeerConnection(
    familyId: string,
    callId: string,
    role: 'caller' | 'callee',
    onRemoteStream: (stream: MediaStream) => void,
    onConnectionState: (state: RTCPeerConnectionState) => void
  ): RTCPeerConnection {
    const pc = new RTCPeerConnection(RTC_CONFIG);
    this.pc = pc;

    if (this.localStream) {
      this.localStream.getTracks().forEach((track) => {
        pc.addTrack(track, this.localStream!);
      });
    }

    pc.ontrack = (event) => {
      event.streams[0]?.getTracks().forEach((track) => {
        if (!this.remoteStream.getTracks().find((t) => t.id === track.id)) {
          this.remoteStream.addTrack(track);
        }
      });
      onRemoteStream(this.remoteStream);
    };

    const localCandidatesCol = collection(
      db,
      'families',
      familyId,
      'calls',
      callId,
      role === 'caller' ? 'offerCandidates' : 'answerCandidates'
    );
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        addDoc(localCandidatesCol, event.candidate.toJSON()).catch(() => {});
      }
    };

    pc.onconnectionstatechange = () => {
      onConnectionState(pc.connectionState);
    };

    return pc;
  }

  async startOutgoingCall(params: {
    familyId: string;
    type: CallType;
    caller: { uid: string; name: string; avatarColor: string };
    callee: { uid: string; name: string; avatarColor: string };
    onRemoteStream: (stream: MediaStream) => void;
    onStatusChange: (status: CallStatus) => void;
    onConnectionState: (state: RTCPeerConnectionState) => void;
  }): Promise<string> {
    await this.getMedia(params.type, 'user');

    const callRef = doc(callsCollection(params.familyId));
    this.callId = callRef.id;

    const pc = this.createPeerConnection(
      params.familyId,
      callRef.id,
      'caller',
      params.onRemoteStream,
      params.onConnectionState
    );

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);

    const session: Omit<CallSession, 'id'> = {
      type: params.type,
      status: 'ringing',
      callerId: params.caller.uid,
      callerName: params.caller.name,
      callerAvatarColor: params.caller.avatarColor,
      calleeId: params.callee.uid,
      calleeName: params.callee.name,
      calleeAvatarColor: params.callee.avatarColor,
      createdAt: Date.now(),
      offer: { sdp: offer.sdp, type: offer.type },
    };

    await setDoc(callRef, session);

    // Watch call doc for answer / end / decline
    const unsubDoc = onSnapshot(callRef, async (snap) => {
      const data = snap.data() as CallSession | undefined;
      if (!data) return;
      if (data.status) params.onStatusChange(data.status);
      if (!pc.currentRemoteDescription && data.answer) {
        try {
          await pc.setRemoteDescription(new RTCSessionDescription(data.answer));
        } catch (err) {
          console.warn('[WebRTC] setRemoteDescription answer failed:', err);
        }
      }
    });
    this.unsubscribers.push(unsubDoc);

    // Watch callee ICE candidates
    const answerCandidatesCol = collection(db, 'families', params.familyId, 'calls', callRef.id, 'answerCandidates');
    const unsubCand = onSnapshot(answerCandidatesCol, (snap) => {
      snap.docChanges().forEach((change) => {
        if (change.type === 'added') {
          pc.addIceCandidate(new RTCIceCandidate(change.doc.data())).catch(() => {});
        }
      });
    });
    this.unsubscribers.push(unsubCand);

    return callRef.id;
  }

  async answerIncomingCall(params: {
    familyId: string;
    call: CallSession;
    onRemoteStream: (stream: MediaStream) => void;
    onStatusChange: (status: CallStatus) => void;
    onConnectionState: (state: RTCPeerConnectionState) => void;
  }): Promise<void> {
    this.callId = params.call.id;
    await this.getMedia(params.call.type, 'user');

    const callRef = callDocRef(params.familyId, params.call.id);
    const snap = await getDoc(callRef);
    const data = snap.data() as CallSession | undefined;
    if (!data?.offer) throw new Error('Offer missing');

    const pc = this.createPeerConnection(
      params.familyId,
      params.call.id,
      'callee',
      params.onRemoteStream,
      params.onConnectionState
    );

    await pc.setRemoteDescription(new RTCSessionDescription(data.offer));
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);

    await updateDoc(callRef, {
      status: 'accepted',
      answeredAt: Date.now(),
      answer: { sdp: answer.sdp, type: answer.type },
    });

    const unsubDoc = onSnapshot(callRef, (s) => {
      const d = s.data() as CallSession | undefined;
      if (d?.status) params.onStatusChange(d.status);
    });
    this.unsubscribers.push(unsubDoc);

    const offerCandidatesCol = collection(db, 'families', params.familyId, 'calls', params.call.id, 'offerCandidates');
    const unsubCand = onSnapshot(offerCandidatesCol, (s) => {
      s.docChanges().forEach((change) => {
        if (change.type === 'added') {
          pc.addIceCandidate(new RTCIceCandidate(change.doc.data())).catch(() => {});
        }
      });
    });
    this.unsubscribers.push(unsubCand);
  }

  setMuted(muted: boolean): void {
    this.localStream?.getAudioTracks().forEach((t) => {
      t.enabled = !muted;
    });
  }

  setCameraOff(off: boolean): void {
    this.localStream?.getVideoTracks().forEach((t) => {
      t.enabled = !off;
    });
  }

  async flipCamera(): Promise<void> {
    if (!this.pc || !this.localStream) return;
    const nextFacing = this.facingMode === 'user' ? 'environment' : 'user';
    try {
      const newStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: nextFacing, width: { ideal: 640 }, height: { ideal: 480 } },
      });
      const newTrack = newStream.getVideoTracks()[0];
      const sender = this.pc.getSenders().find((s) => s.track?.kind === 'video');
      if (sender && newTrack) {
        await sender.replaceTrack(newTrack);
      }
      this.localStream.getVideoTracks().forEach((t) => {
        t.stop();
        this.localStream?.removeTrack(t);
      });
      if (newTrack) this.localStream.addTrack(newTrack);
      this.facingMode = nextFacing;
    } catch (err) {
      console.warn('[WebRTC] flipCamera failed:', err);
    }
  }

  cleanup(): void {
    this.unsubscribers.forEach((u) => u());
    this.unsubscribers = [];
    if (this.localStream) {
      this.localStream.getTracks().forEach((t) => t.stop());
      this.localStream = null;
    }
    if (this.pc) {
      this.pc.onicecandidate = null;
      this.pc.ontrack = null;
      this.pc.close();
      this.pc = null;
    }
    this.remoteStream = new MediaStream();
    this.callId = null;
  }
}
