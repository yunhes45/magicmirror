import json
import os
import queue
import sys
import threading
from collections import deque
from pathlib import Path

import numpy as np
import sounddevice as sd
from faster_whisper import WhisperModel
from vosk import KaldiRecognizer, Model, SetLogLevel

SetLogLevel(-1)
sys.stdout.reconfigure(encoding="utf-8")

BASE = Path(__file__).parent
SAMPLE_RATE = 16000
BLOCK = 4000                 # 0.25초 단위로 처리
WAKE = ["헤이", "미러"]
WAKE_CONF = 0.8              # 이보다 낮으면 호출로 안 침
SILENCE_RMS = 500            # 이보다 작은 소리는 무음 (마이크마다 조절)
MAX_SEC = 6                  # 질문 최대 길이
END_SILENCE_SEC = 1.0        # 이만큼 조용하면 질문이 끝
START_TIMEOUT_SEC = 5        # 호출 후 이만큼 말이 없으면 포기

WAKE_WORDS = ["헤이", "미러", "야"]   # 호출어는 코드에 고정
WORDS_FILE = BASE / ".words"
EXTRA = []
if WORDS_FILE.exists():
    EXTRA = [w.strip() for w in WORDS_FILE.read_text(encoding="utf-8").splitlines()
             if w.strip() and not w.startswith("#")]
else:
    print(".words 파일이 없어요. 호출어만으로는 오작동이 심해요.", file=sys.stderr, flush=True)

WORDS = WAKE_WORDS + EXTRA   # Vosk(깨우기)용
HINT = " ".join(EXTRA)       # Whisper(듣기) 힌트용

q = queue.Queue()
paused = threading.Event()


def emit(**data):
    print(json.dumps(data, ensure_ascii=False), flush=True)


def read_commands():
    for line in sys.stdin:
        try:
            cmd = json.loads(line).get("cmd")
        except ValueError:
            continue
        if cmd == "pause":
            paused.set()
        elif cmd == "resume":
            paused.clear()


def callback(indata, frames, time, status):
    if not paused.is_set():
        q.put(bytes(indata))


def drain():
    while not q.empty():
        q.get_nowait()


def rms(pcm):
    return float(np.sqrt(np.mean(pcm.astype(np.float32) ** 2)))


def listen_command():
    blocks, started, silent, elapsed = [], False, 0.0, 0.0
    step = BLOCK / SAMPLE_RATE
    while True:
        pcm = np.frombuffer(q.get(), dtype=np.int16)
        blocks.append(pcm)
        elapsed += step
        if rms(pcm) > SILENCE_RMS:
            started, silent = True, 0.0
        elif started:
            silent += step
        if started and silent >= END_SILENCE_SEC:
            break
        if elapsed >= MAX_SEC and started:
            break
        if not started and elapsed >= START_TIMEOUT_SEC:
            return None
    return np.concatenate(blocks)


def main():
    threading.Thread(target=read_commands, daemon=True).start()

    vosk = Model(str(BASE / "models" / "vosk-model-small-ko-0.22"))
    rec = KaldiRecognizer(vosk, SAMPLE_RATE, json.dumps(WORDS, ensure_ascii=False))
    rec.SetWords(True)
    whisper = WhisperModel("base", device="cpu", compute_type="int8",
                           download_root=str(BASE / "models" / "whisper"))

    def transcribe(pcm):
        audio = pcm.astype(np.float32) / 32768.0
        segs, _ = whisper.transcribe(audio, language="ko", beam_size=5,
                                     vad_filter=True, hotwords=HINT or None)
        return "".join(s.text for s in segs).strip()

    recent = deque(maxlen=40)

    with sd.RawInputStream(samplerate=SAMPLE_RATE, blocksize=BLOCK, dtype="int16",
                           channels=1, callback=callback):
        emit(type="ready")
        while True:
            data = q.get()
            recent.append(np.frombuffer(data, dtype=np.int16))
            if not rec.AcceptWaveform(data):
                continue

            words = json.loads(rec.Result()).get("result", [])
            print("vosk:", " ".join(f"{w['word']}({w['conf']:.2f})" for w in words), file=sys.stderr, flush=True)
            utterance = np.concatenate(recent)
            recent.clear()
            head = words[:2]
            if [w["word"] for w in head] != WAKE or min(w["conf"] for w in head) < WAKE_CONF:
                continue

            rest = [w for w in words[2:] if w["word"] != "야"]
            emit(type="wake", oneshot=bool(rest))
            pcm = utterance if rest else listen_command()
            text = transcribe(pcm) if pcm is not None else ""
            if text:
                emit(type="text", text=text)
            else:
                emit(type="timeout")

            rec.Reset()
            recent.clear()
            drain()


main()