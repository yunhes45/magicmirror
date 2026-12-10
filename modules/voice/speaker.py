import hashlib
import json
import os
import sys
from pathlib import Path

import sounddevice as sd
import soundfile as sf
from supertonic import TTS

sys.stdout.reconfigure(encoding="utf-8")
sys.stdin.reconfigure(encoding="utf-8")

BASE = Path(__file__).parent
CACHE = BASE / "cache"
CACHE.mkdir(exist_ok=True)
VOICE = os.environ.get("VOICE_NAME", "F3")
SPEED = float(os.environ.get("VOICE_SPEED", "1.05"))


def emit(**data):
    print(json.dumps(data, ensure_ascii=False), flush=True)


tts = TTS(auto_download=True)
style = tts.get_voice_style(voice_name=VOICE)


def speak(text):
    key = hashlib.sha1(f"{VOICE}|{SPEED}|{text}".encode()).hexdigest()[:16]
    path = CACHE / f"{key}.wav"
    if not path.exists():
        wav, _ = tts.synthesize(text, voice_style=style, lang="ko", speed=SPEED)
        tts.save_audio(wav, str(path))
    data, sr = sf.read(str(path))
    sd.play(data, sr)
    sd.wait()


emit(type="ready")
for line in sys.stdin:
    try:
        text = json.loads(line).get("text", "").strip()
    except ValueError:
        continue
    if not text:
        continue
    emit(type="speaking")
    speak(text)
    emit(type="done")