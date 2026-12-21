import subprocess,numpy as np
from faster_whisper import WhisperModel
V="/home/user/claude/public/resenas/voz/"
def leer(f):
    return np.frombuffer(subprocess.run(["ffmpeg","-nostdin","-v","error","-i",f,"-f","s16le","-ac","1","-ar","16000","-"],capture_output=True,check=True).stdout,np.int16).astype(np.float32)/32768
m=WhisperModel("small",device="cpu",compute_type="int8")
segs,_=m.transcribe(leer(V+"v04.wav"),language="es",word_timestamps=True)
W=[w for s in segs for w in s.words]
print("v04 empieza:",[w.word for w in W[:3]])
inicio=0
if W[0].word.strip().lower().strip(",.")=="y": inicio=max(0,W[1].start-0.04)
print("recorte v04 desde",inicio)
for i in range(1,14):
    f=f"{V}v{i:02d}.wav"; tmp=f+".tmp.wav"
    ss=["-ss",str(inicio)] if i==4 else []
    subprocess.run(["ffmpeg","-nostdin","-y","-v","error",*ss,"-i",f,"-af","afade=t=in:d=0.03,atempo=1.12","-ar","44100",tmp],check=True)
    subprocess.run(["mv",tmp,f])
