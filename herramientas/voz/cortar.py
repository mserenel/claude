import subprocess,numpy as np,re,unicodedata
from faster_whisper import WhisperModel
import os; f=os.environ.get("ENTRADA","completo.wav")
a=np.frombuffer(subprocess.run(["ffmpeg","-nostdin","-v","error","-i",f,"-f","s16le","-ac","1","-ar","16000","-"],capture_output=True,check=True).stdout,np.int16).astype(np.float32)/32768
m=WhisperModel("small",device="cpu",compute_type="int8")
segs,_=m.transcribe(a,language="es",word_timestamps=True)
W=[w for s in segs for w in s.words]
norm=lambda t:unicodedata.normalize("NFD",t.lower()).encode("ascii","ignore").decode().strip(" .,¿?¡!:")
fin=["resena","nuevos","celular","nada","listo","eligen","paga","energia","limpiar","experiencia","vidriera",("meses","misis","mises","meces","misas")]
cortes=[];k=0
for i,w in enumerate(W):
    if k<len(fin) and (norm(w.word) in fin[k] if isinstance(fin[k],tuple) else norm(w.word)==fin[k]):
        nxt=W[i+1].start if i+1<len(W) else w.end
        cortes.append(round((w.end+nxt)/2,3)); print(fin[k],w.end,nxt); k+=1
print("CORTES",cortes, "encontrados",k)
assert k==12, [norm(w.word) for w in W][-30:]
dur=len(a)/16000
bordes=[0]+cortes+[dur]
for j in range(13):
    subprocess.run(["ffmpeg","-nostdin","-y","-v","error","-i",f,"-ss",str(bordes[j]),"-to",str(bordes[j+1]),
     "-af","silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,afade=t=in:d=0.02,areverse,afade=t=in:d=0.04,areverse,loudnorm=I=-15:TP=-1.5",
     "-ar","44100",f"/home/user/claude/public/resenas/voz/v{j+1:02d}.wav"],check=True)
