"""Spectrogram, PESQ and STOI. Usage: python audio_evidence.py <denoising-repo-dir>
Needs: soundfile matplotlib pesq pystoi"""
import pathlib, sys
import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
import soundfile as sf
from pesq import pesq
from pystoi import stoi

def load(name):
    x, sr = sf.read(pathlib.Path(sys.argv[1]) / f"{name}.wav", always_2d=True)
    if sr != 16000:
        raise ValueError(f"{name}: expected 16 kHz, got {sr}")
    return x.mean(axis=1)

names = ("clean_target_demo", "noisy_input_demo", "cleaned_output_demo")
audio = {n: load(n) for n in names}
fig, axes = plt.subplots(len(names), 1, figsize=(9, 7), sharex=True)
for ax, name in zip(axes, names):
    ax.specgram(audio[name], Fs=16000, NFFT=512, noverlap=384, vmin=-120, vmax=-20)
    ax.set(title=name, ylabel="Hz")
axes[-1].set_xlabel("s")
fig.tight_layout()
fig.savefig("speech-spectrogram.png", dpi=120)
ref = audio[names[0]]
for name in names[1:]:
    n = min(len(ref), len(audio[name]))
    x, y = ref[:n], audio[name][:n]
    print(name, round(pesq(16000, x, y, "wb"), 3), round(stoi(x, y, 16000), 3))
