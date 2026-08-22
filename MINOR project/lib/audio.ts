/**
 * RestroMind AI Loud, Clear, Professional Voice & Sound Notification Engine
 */

export function formatTableForSpeech(tableNum: string): string {
  if (!tableNum) return "Table Number 1";
  const match = tableNum.match(/\d+/);
  if (match) {
    const num = parseInt(match[0], 10);
    return `Table Number ${num}`;
  }
  return `Table ${tableNum}`;
}

let activeAudioCtx: AudioContext | null = null;

export function playOrderChimeSound(volume: number = 1.0) {
  try {
    if (typeof window === "undefined") return;
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;

    if (!activeAudioCtx || activeAudioCtx.state === "closed") {
      activeAudioCtx = new AudioCtx();
    }

    if (activeAudioCtx.state === "suspended") {
      activeAudioCtx.resume();
    }

    const ctx = activeAudioCtx;
    const now = ctx.currentTime;

    const playNote = (freq: number, start: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);

      const targetGain = Math.max(0.01, Math.min(1.0, 0.35 * volume));
      gain.gain.setValueAtTime(targetGain, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + duration);
    };

    // Professional double chime (880Hz A5 + 1174.66Hz D6)
    playNote(880, now, 0.25);
    playNote(1174.66, now + 0.18, 0.45);
  } catch (e) {
    console.warn("Audio chime error:", e);
  }
}

/**
 * High quality, clear, natural speech synthesis announcement
 */
export function speakText(text: string, options?: { volume?: number; rate?: number; pitch?: number }) {
  try {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    // Cancel any overlapping utterance
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    const vol = options?.volume !== undefined ? options.volume : 1.0;
    utterance.volume = Math.max(0, Math.min(1, vol));
    utterance.rate = options?.rate !== undefined ? options.rate : 0.9; // Slightly slower for clear restaurant environment
    utterance.pitch = options?.pitch !== undefined ? options.pitch : 1.0;

    // Select crisp English voice
    const voices = window.speechSynthesis.getVoices();
    if (voices && voices.length > 0) {
      const englishVoices = voices.filter((v) => v.lang.startsWith("en"));
      const preferredVoice =
        englishVoices.find(
          (v) =>
            v.name.includes("Google") ||
            v.name.includes("Natural") ||
            v.name.includes("Zira") ||
            v.name.includes("Samantha") ||
            v.name.includes("Karen") ||
            v.name.includes("Daniel")
        ) ||
        englishVoices[0] ||
        voices[0];

      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }
    }

    window.speechSynthesis.speak(utterance);
  } catch (e) {
    console.warn("SpeechSynthesis error:", e);
  }
}

let lastAnnouncementMap = new Map<string, number>();

/**
 * Speaks New Order Announcement:
 * "Table Number X. New order. Please check."
 */
export function speakNewOrderAnnouncement(tableNumber: string, volume: number = 1.0) {
  const key = `new_order_${tableNumber}`;
  const now = Date.now();
  const lastTime = lastAnnouncementMap.get(key) || 0;
  if (now - lastTime < 4000) return; // Prevent duplicate triggers within 4 seconds
  lastAnnouncementMap.set(key, now);

  playOrderChimeSound(volume);
  const speechTable = formatTableForSpeech(tableNumber);
  const text = `${speechTable}. New order. Please check.`;

  // Slight delay after chime starts
  setTimeout(() => {
    speakText(text, { volume, rate: 0.9 });
  }, 250);
}

/**
 * Speaks Payment Received Announcement:
 * "Thank you, Kavy Patel. Payment received. Table Number 5 is now free."
 */
export function speakPaymentCompletedAnnouncement(
  customerName: string,
  tableNumber: string,
  volume: number = 1.0
) {
  const key = `payment_${tableNumber}_${customerName}`;
  const now = Date.now();
  const lastTime = lastAnnouncementMap.get(key) || 0;
  if (now - lastTime < 4000) return; // Prevent duplicate triggers within 4 seconds
  lastAnnouncementMap.set(key, now);

  playOrderChimeSound(volume);
  const cleanName = customerName && customerName.trim() ? customerName.trim() : "Customer";
  const speechTable = formatTableForSpeech(tableNumber);
  const text = `Thank you, ${cleanName}. Payment received. ${speechTable} is now free.`;

  setTimeout(() => {
    speakText(text, { volume, rate: 0.9 });
  }, 250);
}
