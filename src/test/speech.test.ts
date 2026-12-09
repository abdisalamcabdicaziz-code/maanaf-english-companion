import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import recording from "@/assets/maanaf-recorder.aac.asset.json";
import { playMaanafIntro, speak, stopSpeaking, storeVoice } from "@/lib/speech";

vi.mock("sonner", () => ({ toast: { error: vi.fn() } }));

class TestUtterance {
  voice: { name: string; lang: string } | null = null;
  lang = "";
  rate = 1;
  pitch = 1;
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;
  constructor(public text: string) {}
}

describe("voice playback", () => {
  const synth = { getVoices: vi.fn(), cancel: vi.fn(), speak: vi.fn() };
  const play = vi.fn(() => Promise.resolve());
  const pause = vi.fn();
  let audio: { src: string; onerror: (() => void) | null; onended: (() => void) | null };

  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    vi.clearAllMocks();
    synth.getVoices.mockReturnValue([{ name: "Samantha", lang: "en-US" }, { name: "David", lang: "en-US" }]);
    vi.stubGlobal("speechSynthesis", synth);
    vi.stubGlobal("SpeechSynthesisUtterance", TestUtterance);
    vi.stubGlobal("Audio", class {
      onerror = null;
      onended = null;
      currentTime = 0;
      preload = "";
      play = play;
      pause = pause;
      constructor(public src: string) { audio = this; }
    });
    storeVoice("clara");
  });

  afterEach(() => { stopSpeaking(); vi.useRealTimers(); vi.unstubAllGlobals(); });

  it("plays the requested MAANAF RECODER.aac recording", () => {
    storeVoice("maanaf");
    playMaanafIntro();
    expect(recording.original_filename).toBe("MAANAF RECODER.aac");
    expect(audio.src).toBe(recording.url);
    expect(play).toHaveBeenCalledOnce();
    expect(synth.speak).not.toHaveBeenCalled();
  });

  it("never falls back to Clara when MAANAF audio fails", () => {
    storeVoice("maanaf");
    playMaanafIntro();
    audio.onerror?.();
    vi.advanceTimersByTime(40);
    expect(synth.speak).toHaveBeenCalledWith(expect.objectContaining({ voice: { name: "David", lang: "en-US" } }));
  });

  it("does not use a default female voice when MAANAF has no compatible male voice", () => {
    synth.getVoices.mockReturnValue([{ name: "Samantha", lang: "en-US" }]);
    storeVoice("maanaf");
    const done = vi.fn();
    speak("What did you learn today?", 1, done);
    vi.advanceTimersByTime(40);
    expect(synth.speak).not.toHaveBeenCalled();
    expect(done).toHaveBeenCalledOnce();
  });

  it.each(["clara", "maya", "liam", "noah"] as const)("%s reads the actual prompt without a greeting", (voice) => {
    speak("The bus arrives at eight o'clock.", 1, undefined, voice);
    vi.advanceTimersByTime(40);
    expect(synth.speak).toHaveBeenCalledWith(expect.objectContaining({ text: "The bus arrives at eight o'clock." }));
  });

  it("cancels a pending utterance when playback stops", () => {
    speak("A sentence that should not play.");
    stopSpeaking();
    vi.advanceTimersByTime(40);
    expect(synth.speak).not.toHaveBeenCalled();
  });
});