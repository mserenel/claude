import subprocess,numpy as np,unicodedata,wave,scipy.signal as ss
from faster_whisper import WhisperModel
SR=24000; V="/home/user/claude/public/resenas/voz/"
a=np.frombuffer(subprocess.run(["ffmpeg","-nostdin","-v","error","-i","completo.wav","-f","s16le","-ac","1","-ar",str(SR),"-"],capture_output=True,check=True).stdout,np.int16).astype(np.float32)/32768
hop=SR//100
db=20*np.log10(np.array([np.sqrt(np.mean(a[i:i+hop]**2)+1e-12) for i in range(0,len(a),hop)]))
pico=np.percentile(db,95)
m=WhisperModel("small",device="cpu",compute_type="int8")
W=[w for s in m.transcribe(ss.resample_poly(a,2,3),language="es",word_timestamps=True)[0] for w in s.words]
norm=lambda t:unicodedata.normalize("NFD",t.lower()).encode("ascii","ignore").decode().strip(" .,¿?¡!:")
def minimo(t0,t1):
    t0,t1=t0-0.06,t1+0.06
    i0,i1=int(t0*100),max(int(t0*100)+1,int(t1*100))
    seg=db[i0:i1]
    # media móvil de 50 ms para encontrar el silencio más profundo
    k=np.convolve(seg,np.ones(5)/5,mode="same") if len(seg)>5 else seg
    return (i0+int(np.argmin(k)))/100
def fin_real(t, limite):
    # avanza desde el final de la palabra hasta que el sonido cae de verdad
    i=int(t*100)
    while i<int(limite*100) and np.max(db[i:i+6])>pico-38: i+=1
    return i/100+0.05
def inicio_real(t, limite):
    i=int(t*100)
    while i>int(limite*100) and np.max(db[max(0,i-6):i])>pico-38: i-=1
    return max(0,i/100-0.05)
fin=["resena","nuevos","celular","nada","listo","eligen","paga","energia","limpiar","experiencia","vidriera",("meses","misis","mises","meces","misas")]
idx=[];k=0
for i,w in enumerate(W):
    if k<12 and (norm(w.word) in fin[k] if isinstance(fin[k],tuple) else norm(w.word)==fin[k]): idx.append(i);k+=1
assert k==12,k
def silencio(t0,t1):
    # centro del tramo silencioso más largo entre t0 y t1
    i0,i1=int(t0*100),int(t1*100); mejor=(0,None); run=0
    for i in range(i0,i1):
        if db[i]<pico-35: run+=1
        else: run=0
        if run>mejor[0]: mejor=(run,i-run//2)
    return mejor[1]/100 if mejor[1] else minimo(t0,t1)
cortes=[silencio(W[i].end-0.3,W[i+1].start+0.5) if i+1<len(W) else W[i].end+0.3 for i in idx]
print("cortes",cortes)
bordes=[0]+cortes+[len(a)/SR]
# palabras donde se acorta la frase (se queda hasta esa palabra)
hasta={5:"segundos",8:"enchufe",9:"centimetros"}
for j in range(13):
    n=j+1
    if n==11: continue
    t0,t1=bordes[j],bordes[j+1]
    ws=[w for w in W if t0<=(w.start+w.end)/2<t1]
    if n==4 and norm(ws[0].word)=="y":
        sb=inicio_real(ws[0].start,t0)
        i0=int((sb+0.06)*100); i1=int((sb+0.3)*100); t0=(i0+int(np.argmin(db[i0:i1])))/100; ws=ws[1:]
    if n in hasta:
        p=[w for w in ws if norm(w.word).startswith(hasta[n][:6]) or (n==9 and "cm" in norm(w.word))][0]; i=ws.index(p)
        t1=min(fin_real(p.end, ws[i+1].start if i+1<len(ws) else t1), ws[i+1].start if i+1<len(ws) else t1); ws=ws[:i+1]
    s=inicio_real(ws[0].start,t0); e=fin_real(ws[-1].end,t1)
    s=max(s,t0); e=min(e,t1)
    c=a[int(s*SR):int(e*SR)].copy()
    # baja (no corta) las respiraciones largas entre palabras
    g=np.ones(len(c),np.float32)
    for w1,w2 in zip(ws,ws[1:]):
        g0=fin_real(w1.end,w2.start)+0.06-s; g1=inicio_real(w2.start,w1.end)-0.06-s
        if g1-g0>0.12:
            i0,i1=int(g0*SR),int(g1*SR); fd=int(0.04*SR)
            g[i0:i1]=np.minimum(g[i0:i1],0.2)
            g[i0:i0+fd]=np.linspace(1,0.2,fd); g[i1-fd:i1]=np.linspace(0.2,1,fd)
    fd=int(0.03*SR); g[:fd]*=np.linspace(0,1,fd); g[-fd:]*=np.linspace(1,0,fd)
    c=c*g
    tmp=f"/tmp/claude-0/s/420207317757/scratchpad/gem/c{n:02d}.wav"
    with wave.open(tmp,"wb") as o:
        o.setnchannels(1);o.setsampwidth(2);o.setframerate(SR);o.writeframes((c*32767).astype(np.int16).tobytes())
    subprocess.run(["ffmpeg","-nostdin","-y","-v","error","-i",tmp,"-af","atempo=1.12,loudnorm=I=-15:TP=-1.5","-ar","44100",f"{V}v{n:02d}.wav"],check=True)
    print(n,'corte-ini %.0f dB'%(db[int(s*100)]-pico),'corte-fin %.0f dB'%(db[min(len(db)-1,int(e*100))]-pico)," ".join(w.word.strip() for w in ws))
