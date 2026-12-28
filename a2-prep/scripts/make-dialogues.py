"""Makes one MP3 per dialogue, with voices that run on this computer.

Man: Piper "de_DE-thorsten-medium", CC0 (public domain).
Women: Pocket TTS "german_24l" by Kyutai (CC BY 4.0) with the ready-made voices anna, mary and jane.
These come from the VCTK recordings (CC BY 4.0). The licences ask us to name both: see src/app/credits.
Only new or changed dialogues are recorded; scripts/dialogue-index.json remembers what was said.

  pip install piper-tts pocket-tts faster-whisper      (and ffmpeg, or set FFMPEG to its path)
  node --experimental-strip-types scripts/dialogue-texts.mjs > dialogues.json
  python scripts/make-dialogues.py dialogues.json path/to/voices
"""
import io, json, os, queue, re, subprocess, sys, wave
from concurrent.futures import ThreadPoolExecutor
from difflib import SequenceMatcher
from pathlib import Path
import numpy as np
from piper_tts import PiperVoice, SynthesisConfig
from pocket_tts import TTSModel
import torch
try:
    from faster_whisper import WhisperModel  # optional: picks the clearest of several takes
except ImportError:
    WhisperModel = None

texts = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
root = Path(__file__).parent
out = root.parent / "public" / "audio"
index = root / "dialogue-index.json"
ffmpeg = os.environ.get("FFMPEG", "ffmpeg")
RATE = 22050
man = PiperVoice.load(str(Path(sys.argv[2]) / "de_DE-thorsten-medium.onnx"))
WOMEN = {"w": "anna", "b": "mary", "l": "jane"}
SAY = {"G, U, R, U, N, G": "Geh, Uh, Err, Uh, Enn, Geh", "Rai": "Rei"}  # how the women's program must read it
SPEED = 0.92  # the women speak a little slower, for beginners
torch.set_num_threads(4)
women = queue.Queue()  # each copy of the program speaks one sentence at a time
for _ in range(4):
    program = TTSModel.load_model(language="german_24l")
    women.put((program, {who: program.get_state_for_audio_prompt(name) for who, name in WOMEN.items()}))
done = json.loads(index.read_text(encoding="utf-8")) if index.exists() else {}


NUM = dict(zip("null ein zwei drei vier fünf sechs sieben acht neun zehn elf zwölf".split(), range(13))) | {
    "fünfzehn": 15, "dreizehn": 13, "vierzehn": 14, "sechzehn": 16, "siebzehn": 17, "achtzehn": 18, "neunzehn": 19, "zwanzig": 20, "fünfundzwanzig": 25, "neunzig": 90}
ears = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=3, num_workers=8) if WhisperModel else None
unclear = []
sentences = ThreadPoolExecutor(8)


def plain(text):
    text = text.lower().replace("€", " euro").replace("ß", "ss")
    return " ".join(str(NUM.get(w, w)) for w in re.sub(r"[^\w ]", " ", text).split())


def take(who, text, slow):
    """One sentence as raw sound, without the silence around it."""
    buf, tempo = io.BytesIO(), ""
    if who == "m":
        with wave.open(buf, "wb") as f:
            man.synthesize_wav(text, f, syn_config=SynthesisConfig(length_scale=1.12 + slow, noise_scale=0.55, noise_w_scale=0.6))
    else:
        for word, sound in SAY.items():
            text = text.replace(word, sound)
        program, states = women.get()
        try:
            x = program.generate_audio(states[who], text).numpy()
        finally:
            women.put((program, states))
        with wave.open(buf, "wb") as f:
            f.setnchannels(1); f.setsampwidth(2); f.setframerate(program.sample_rate)
            f.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
        tempo = f",atempo={SPEED}"
    cut = "silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0.06"
    return subprocess.run([ffmpeg, "-v", "error", "-i", "-", "-af", f"{cut},areverse,{cut},areverse{tempo}", "-ar", str(RATE), "-ac", "1", "-f", "s16le", "-"],
                          input=buf.getvalue(), capture_output=True, check=True).stdout


def heard(sound):
    x = np.frombuffer(sound, np.int16).astype(np.float32) / 32768
    x = np.interp(np.arange(0, len(x), RATE / 16000), np.arange(len(x)), x).astype(np.float32)
    return " ".join(s.text for s in ears.transcribe(x, language="de", beam_size=2, temperature=0, condition_on_previous_text=False, max_new_tokens=60)[0])


def sentence(who, text):
    """Records a sentence up to eight times and keeps the take the speech recogniser understands best."""
    best = (-1, b"", "")
    for n in range(8 if ears else 1):
        sound = take(who, text, 0.05 * (n % 3))
        if not ears:
            return sound
        words = heard(sound)
        score = SequenceMatcher(None, plain(text), plain(words)).ratio()
        best = max(best, (score, sound, words), key=lambda b: b[0])
        if score == 1:
            break
    if best[0] < 1:
        unclear.append(f"{best[0]:.2f} {who} {text} -> {best[2].strip()}")
    return best[1]


def line(who, text):
    """One line: its sentences with short pauses, equally loud for both voices."""
    gap = bytes(2 * int(RATE * 0.25))
    sound = gap.join(sentences.map(lambda s: sentence(who, s), re.split(r"(?<=[.!?]) +", text)))
    return subprocess.run([ffmpeg, "-v", "error", "-f", "s16le", "-ar", str(RATE), "-ac", "1", "-i", "-", "-af", "loudnorm=I=-18:TP=-2", "-ar", str(RATE), "-ac", "1", "-f", "s16le", "-"],
                          input=sound, capture_output=True, check=True).stdout


def record(key, lines):
    parts = ThreadPoolExecutor(8)
    pause = bytes(2 * int(RATE * 0.55))
    sound = bytes(2 * int(RATE * 0.2)) + pause.join(parts.map(lambda x: line(*x), lines)) + bytes(2 * int(RATE * 0.3))
    target = out / f"{key}.mp3"
    target.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run([ffmpeg, "-v", "error", "-y", "-f", "s16le", "-ar", str(RATE), "-ac", "1", "-i", "-", "-b:a", "48k", str(target)], input=sound, check=True)
    done[key] = lines
    print(f"{key}: {len(sound) / 2 / RATE:.0f} s", flush=True)


for key in [k for k in done if k not in texts]:
    (out / f"{key}.mp3").unlink(missing_ok=True)
    del done[key]
todo = [k for k, v in texts.items() if done.get(k) != v or not (out / f"{k}.mp3").exists()]
print(len(todo), "to record", flush=True)
with ThreadPoolExecutor(6) as pool:
    for _ in pool.map(lambda k: record(k, texts[k]), todo):
        index.write_text(json.dumps(dict(done), ensure_ascii=False, indent=0, sort_keys=True), encoding="utf-8")
index.write_text(json.dumps(done, ensure_ascii=False, indent=0, sort_keys=True), encoding="utf-8")
print("done", len(done), "files")
for u in sorted(unclear):
    print("check by ear:", u)
