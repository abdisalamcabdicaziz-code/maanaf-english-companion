import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import recording from "@/assets/maanaf-recorder.aac.asset.json";
import { assignDeviceVoices, playMaanafIntro, speak, speakWithOptions, stopSpeaking, storeVoice } from "@/lib/speech";

vi.mock("sonner", () => ({ toast: { error: vi.fn(), info: vi.fn() } }));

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
    expect(synth.speak).not.toHaveBeenCalled();
  });

  it("does not use a default female voice when MAANAF has no compatible male voice", () => {
    synth.getVoices.mockReturnValue([{ name: "Samantha", lang: "en-US" }]);
    storeVoice("maanaf");
    const done = vi.fn();
    speakWithOptions("What did you learn today?", { onUnavailable: done });
    vi.advanceTimersByTime(40);
    expect(synth.speak).not.toHaveBeenCalled();
    expect(done).toHaveBeenCalledOnce();
  });

  it.each(["clara", "maya", "liam", "noah"] as const)("%s reads the actual prompt without a greeting", (voice) => {
    synth.getVoices.mockReturnValue([
      { name: "Samantha", lang: "en-US", voiceURI: "samantha" },
      { name: "Libby", lang: "en-GB", voiceURI: "libby" },
      { name: "David", lang: "en-US", voiceURI: "david" },
      { name: "Daniel", lang: "en-GB", voiceURI: "daniel" },
    ]);
    speak("The bus arrives at eight o'clock.", 1, undefined, voice);
    vi.advanceTimersByTime(40);
    expect(synth.speak).toHaveBeenCalledWith(expect.objectContaining({ text: "The bus arrives at eight o'clock." }));
  });


  it("assigns four distinct gender-compatible voices when installed", () => {
    const voices = [
      { name: "Samantha", lang: "en-US", voiceURI: "samantha" },
      { name: "Libby", lang: "en-GB", voiceURI: "libby" },
      { name: "David", lang: "en-US", voiceURI: "david" },
      { name: "Daniel", lang: "en-GB", voiceURI: "daniel" },
    ];
    const assigned = assignDeviceVoices(voices);
    expect(assigned.clara?.name).toBe("Samantha");
    expect(assigned.maya?.name).toBe("Libby");
    expect(assigned.liam?.name).toBe("David");
    expect(assigned.noah?.name).toBe("Daniel");
    expect(assigned.maanaf?.name).not.toBe("Samantha");
  });

  it.each(["maya", "liam", "noah"] as const)("%s never substitutes Clara on a one-voice device", (id) => {
    synth.getVoices.mockReturnValue([{ name: "Samantha", lang: "en-US", voiceURI: "samantha" }]);
    speak("Read this actual lesson.", 1, undefined, id);
    vi.advanceTimersByTime(40);
    expect(synth.speak).not.toHaveBeenCalled();
  });

  it("MAANAF reads new reply text in a non-Clara voice instead of dead-ending", () => {
    speak("A new reply", 1, undefined, "maanaf");
    vi.advanceTimersByTime(40);
    expect(synth.speak).toHaveBeenCalledWith(expect.objectContaining({ text: "A new reply", voice: expect.objectContaining({ name: "David" }) }));
    expect(play).not.toHaveBeenCalled();
  });

  it("MAANAF gets a spare voice of its own when the device has one", () => {
    const assigned = assignDeviceVoices([
      { name: "Samantha", lang: "en-US", voiceURI: "samantha" },
      { name: "Libby", lang: "en-GB", voiceURI: "libby" },
      { name: "David", lang: "en-US", voiceURI: "david" },
      { name: "Daniel", lang: "en-GB", voiceURI: "daniel" },
      { name: "Mark", lang: "en-US", voiceURI: "mark" },
    ]);
    expect(assigned.maanaf?.name).toBe("Mark");
    expect(assigned.liam?.name).toBe("David");
    expect(assigned.noah?.name).toBe("Daniel");
  });

  it("MAANAF continues with the conversation text after its welcome recording ends", () => {
    playMaanafIntro(() => speak("What time do you wake up?", 1, undefined, "maanaf"));
    expect(synth.speak).not.toHaveBeenCalled();
    audio.onended?.();
    vi.advanceTimersByTime(40);
    expect(synth.speak).toHaveBeenCalledWith(expect.objectContaining({ text: "What time do you wake up?" }));
  });

  it("keeps pitch and pacing distinct for the four device profiles", () => {
    synth.getVoices.mockReturnValue([
      { name: "Samantha", lang: "en-US", voiceURI: "samantha" },
      { name: "Libby", lang: "en-GB", voiceURI: "libby" },
      { name: "David", lang: "en-US", voiceURI: "david" },
      { name: "Daniel", lang: "en-GB", voiceURI: "daniel" },
    ]);
    for (const id of ["clara", "maya", "liam", "noah"] as const) {
      speak("Practice", 1, undefined, id);
      vi.advanceTimersByTime(40);
    }
    const calls = synth.speak.mock.calls.map(([u]) => u as TestUtterance);
    expect(calls.map((u) => u.pitch)).toEqual([1.08, 0.98, 0.88, 0.82]);
    expect(calls.map((u) => u.rate)).toEqual([1, 0.94, 0.96, 0.9]);
  });

  it("cancels a pending utterance when playback stops", () => {
    speak("A sentence that should not play.");
    stopSpeaking();
    vi.advanceTimersByTime(40);
    expect(synth.speak).not.toHaveBeenCalled();
  });
});