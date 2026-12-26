"""Makes one small MP3 per word and per sentence with a German voice that runs on this computer.

Voice: Piper "de_DE-thorsten-medium", trained on the Thorsten-Voice recordings (CC0, public domain).
Only new or changed texts are recorded again; scripts/audio-index.json remembers what was said.

  pip install piper-tts      (and ffmpeg)
  node --experimental-strip-types scripts/audio-texts.mjs > texts.json
  python scripts/make-audio.py texts.json path/to/de_DE-thorsten-medium.onnx

For a big batch, run parts side by side ("0/3", "1/3", "2/3" as a last argument),
then once more without it to join them.
Afterwards move new class-*.mp3 files to class-audio/, so they are never on a public site.
"""
import io, json, subprocess, sys, wave
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import onnxruntime
from piper_tts import PiperVoice, SynthesisConfig

# One core per process: short texts don't get faster with more, and parts can run side by side.
_session = onnxruntime.InferenceSession
def one_core(path, sess_options=None, **kw):
    sess_options = sess_options or onnxruntime.SessionOptions()
    sess_options.intra_op_num_threads = 1
    return _session(path, sess_options=sess_options, **kw)
onnxruntime.InferenceSession = one_core

texts = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
out = Path(__file__).parent.parent / "public" / "audio"
index = Path(__file__).parent / "audio-index.json"
part, parts = map(int, sys.argv[3].split("/")) if len(sys.argv) > 3 else (0, 1)
done = {}
for f in [index, *sorted(out.glob("part-*.json"))]:
    if f.exists():
        done.update(json.loads(f.read_text(encoding="utf-8")))
voice = PiperVoice.load(sys.argv[2])
# a little slower than normal speech, and steady rather than lively, for learners
config = SynthesisConfig(length_scale=1.15, noise_scale=0.5, noise_w_scale=0.6)


def encode(key, wav):
    target = out / f"{key}.mp3"
    target.parent.mkdir(parents=True, exist_ok=True)
    # cut silence at both ends, same loudness everywhere, a short pause at the end
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", "-", "-af",
         "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
         "loudnorm=I=-18:TP=-2,adelay=40,apad=pad_dur=0.12", "-ar", "22050", "-ac", "1", "-b:a", "40k", str(target)],
        input=wav, check=True)


for key in [k for k in done if k not in texts] if parts == 1 else []:
    (out / f"{key}.mp3").unlink(missing_ok=True)
    del done[key]
todo = [(k, t) for k, t in texts.items() if done.get(k) != t or not (out / f"{k}.mp3").exists()][part::parts]
print(len(todo), "to record", flush=True)
with ThreadPoolExecutor(1) as pool:
    jobs = []
    for n, (key, text) in enumerate(todo, 1):
        buf = io.BytesIO()
        with wave.open(buf, "wb") as f:
            voice.synthesize_wav(text if text[-1] in ".!?" else text + ".", f, syn_config=config)
        jobs.append((key, text, pool.submit(encode, key, buf.getvalue())))
        if n % 200 == 0:
            print(n, flush=True)
    for key, text, job in jobs:
        job.result()
        done[key] = text
index.parent.mkdir(parents=True, exist_ok=True)
if parts > 1:
    done = {k: t for k, t in todo}
    index = out / f"part-{part}.json"
index.write_text(json.dumps(done, ensure_ascii=False, indent=0, sort_keys=True), encoding="utf-8")
if parts == 1:
    for f in out.glob("part-*.json"):
        f.unlink()
print("done", len(done), "files")
