export interface RecordedVoiceNote {
  dataUrl: string;
  durationSec: number;
  mimeType: string;
}

const MAX_BYTES = 280 * 1024; // keeps AES-256 encrypted payload safely inside Firestore 1MB limit

function pickSupportedMimeType(): string {
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/aac',
    'audio/ogg;codecs=opus',
  ];
  for (const mime of candidates) {
    if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(mime)) {
      return mime;
    }
  }
  return '';
}

export class VoiceRecorder {
  private mediaRecorder: MediaRecorder | null = null;
  private stream: MediaStream | null = null;
  private chunks: Blob[] = [];
  private startedAt = 0;
  private mimeType = '';

  async start(): Promise<void> {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error('MediaDevices unavailable');
    }
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    this.mimeType = pickSupportedMimeType();
    const options: MediaRecorderOptions = {
      audioBitsPerSecond: 24000,
    };
    if (this.mimeType) options.mimeType = this.mimeType;

    this.chunks = [];
    this.mediaRecorder = new MediaRecorder(this.stream, options);
    this.mediaRecorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) {
        this.chunks.push(ev.data);
      }
    };
    this.startedAt = Date.now();
    this.mediaRecorder.start(250);
  }

  stop(): Promise<RecordedVoiceNote> {
    return new Promise((resolve, reject) => {
      const mr = this.mediaRecorder;
      if (!mr || mr.state === 'inactive') {
        this.cleanup();
        reject(new Error('Recorder not active'));
        return;
      }

      mr.onstop = () => {
        const durationSec = Math.max(1, Math.round((Date.now() - this.startedAt) / 1000));
        const finalType = this.mimeType || this.chunks[0]?.type || 'audio/webm';
        const blob = new Blob(this.chunks, { type: finalType });
        this.cleanup();

        if (blob.size < 400 || durationSec < 1) {
          reject(new Error('TOO_SHORT'));
          return;
        }
        if (blob.size > MAX_BYTES) {
          reject(new Error('TOO_LARGE'));
          return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
          resolve({
            dataUrl: String(reader.result),
            durationSec,
            mimeType: finalType,
          });
        };
        reader.onerror = () => reject(new Error('READ_FAILED'));
        reader.readAsDataURL(blob);
      };

      mr.stop();
    });
  }

  cancel(): void {
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.onstop = null;
      try {
        this.mediaRecorder.stop();
      } catch {
        // ignore
      }
    }
    this.cleanup();
  }

  private cleanup(): void {
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
    this.mediaRecorder = null;
    this.chunks = [];
  }
}
