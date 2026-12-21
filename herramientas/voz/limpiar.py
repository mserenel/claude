import subprocess,numpy as np,unicodedata,wave
from faster_whisper import WhisperModel
SR=24000; f="completo.wav"
a=np.frombuffer(subprocess.run(["ffmpeg","-nostdin","-v","error","-i",f,"-f","s16le","-ac","1","-ar",str(SR),"-"],capture_output=True,check=True).stdout,np.int16).astype(np.float32)/32768
a16=a[::1] ; import scipy.signal as ss
b=ss.resample_poly(a,2,3)
m=WhisperModel("small",device="cpu",compute_type="int8")
segs,_=m.transcribe(b,language="es",word_timestamps=True)
W=[w for s in segs for w in s.words]
# energía en ventanas de 10 ms
hop=SR//100; rms=np.array([np.sqrt(np.mean(a[i:i+hop]**2)+1e-12) for i in range(0,len(a),hop)])
db=20*np.log10(rms); pico=np.percentile(db,95)
voz=db>pico-22  # habla clara
g=np.ones(len(a),np.float32)
def silenciar(t0,t1):
    i0,i1=int(t0*SR),int(t1*SR)
    if i1-i0<int(0.06*SR): return
    fd=int(0.03*SR)
    g[i0:i1]=0
    g[i0:i0+fd]=np.minimum(g[i0:i0+fd],np.linspace(1,0,fd))
    g[i1-fd:i1]=np.minimum(g[i1-fd:i1],np.linspace(0,1,fd))
gaps=0
for w1,w2 in zip(W,W[1:]):
    if w2.start-w1.end<0.12: continue
    # extiende el final de la palabra mientras haya habla clara
    e=int(w1.end*100)
    while e<len(voz) and voz[e] and e<int(w2.start*100): e+=1
    s=int(w2.start*100)
    while s>e and voz[s-1]: s-=1
    t0=e/100+0.07; t1=s/100-0.03
    if t1-t0>0.08: silenciar(t0,t1); gaps+=1
# inicio y final
silenciar(0,max(0,W[0].start-0.05))
silenciar(W[-1].end+0.25,len(a)/SR)
out=(a*g*32767).astype(np.int16)
with wave.open("completo_limpio.wav","wb") as o:
    o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes(out.tobytes())
print("huecos silenciados",gaps,"de",len(W)-1)
