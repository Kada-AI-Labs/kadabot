// WAV recording adapted from Kada's MIT legacy-pages/workbench-page.ts (encodeVoiceWav /
// recordVoiceClip), keeping the existing 16kHz mono /voice-transcribe contract.
export interface DictationRecognition {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult:
    | ((event: {
        results: { [index: number]: { [index: number]: { transcript: string } }; length: number };
      }) => void)
    | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
declare global {
  interface Window {
    SpeechRecognition?: new () => DictationRecognition;
    webkitSpeechRecognition?: new () => DictationRecognition;
  }
}
export async function recordWav(
  onStopReady: (stop: () => void) => void,
  signal: AbortSignal,
): Promise<Blob> {
  const context = new AudioContext({ sampleRate: 16000 });
  let stream: MediaStream | undefined;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (signal.aborted) throw new DOMException('录音已结束', 'AbortError');
    const source = context.createMediaStreamSource(stream),
      processor = context.createScriptProcessor(4096, 1, 1),
      chunks: Float32Array[] = [];
    let samples = 0;
    await new Promise<void>((resolve) => {
      const stop = () => {
        clearTimeout(timer);
        processor.disconnect();
        source.disconnect();
        signal.removeEventListener('abort', stop);
        resolve();
      };
      const timer = setTimeout(stop, 60000);
      onStopReady(stop);
      signal.addEventListener('abort', stop, { once: true });
      processor.onaudioprocess = (event) => {
        const chunk = new Float32Array(event.inputBuffer.getChannelData(0));
        chunks.push(chunk);
        samples += chunk.length;
      };
      source.connect(processor);
      processor.connect(context.destination);
    });
    if (signal.aborted) throw new DOMException('录音已结束', 'AbortError');
    const data = new ArrayBuffer(44 + samples * 2),
      view = new DataView(data);
    const ascii = (offset: number, text: string) => {
      for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
    };
    ascii(0, 'RIFF');
    view.setUint32(4, 36 + samples * 2, true);
    ascii(8, 'WAVE');
    ascii(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, context.sampleRate, true);
    view.setUint32(28, context.sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    ascii(36, 'data');
    view.setUint32(40, samples * 2, true);
    let offset = 44;
    for (const chunk of chunks)
      for (const raw of chunk) {
        const sample = Math.max(-1, Math.min(1, raw));
        view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
        offset += 2;
      }
    return new Blob([data], { type: 'audio/wav' });
  } finally {
    stream?.getTracks().forEach((track) => track.stop());
    await context.close();
  }
}
