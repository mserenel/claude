import subprocess,numpy as np,unicodedata
from faster_whisper import WhisperModel
V="/home/user/claude/public/resenas/voz/"
norm=lambda t:unicodedata.normalize("NFD",t.lower()).encode("ascii","ignore").decode().strip(" .,¿?¡!:")
def leer(f):
    return np.frombuffer(subprocess.run(["ffmpeg","-nostdin","-v","error","-i",f,"-f","s16le","-ac","1","-ar","16000","-"],capture_output=True,check=True).stdout,np.int16).astype(np.float32)/32768
m=WhisperModel("small",device="cpu",compute_type="int8")
for vid,ultima in [("v05","segundos"),("v08","enchufe"),("v09","centimetros")]:
    f=V+vid+".wav"
    W=[w for s in m.transcribe(leer(f),language="es",word_timestamps=True)[0] for w in s.words]
    i=[k for k,w in enumerate(W) if norm(w.word).startswith(ultima[:6])][0]
    fin=(W[i].end+W[i+1].start)/2 if i+1<len(W) else W[i].end+0.15
    fin=min(fin,W[i].end+0.2)
    print(vid,"corta en",round(fin,2),"palabras:"," ".join(w.word for w in W[:i+1]))
    subprocess.run(["ffmpeg","-nostdin","-y","-v","error","-i",f,"-t",str(fin),"-af",f"afade=t=out:st={max(0,fin-0.06)}:d=0.06",f+".tmp.wav"],check=True)
    subprocess.run(["mv",f+".tmp.wav",f])
