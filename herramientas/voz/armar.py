import subprocess,sys,os,re
M="es_AR-daniela-high.onnx"; OUT=sys.argv[1]
def run(*a,**k): subprocess.run(a,check=True,**k)
for line in open("frases.tsv",encoding="utf-8"):
    vid,txt=line.rstrip("\n").split("\t")
    toks=re.split(r"(\|\|?)",txt); parts=[]
    for t in toks:
        if t in("|","||"): parts.append(("sil",0.14 if t=="|" else 0.32))
        elif t.strip():
            n=len([p for p in parts if p[0]=="w"]); f=f"tmp_{vid}_{n}.wav"
            subprocess.run(["piper","-m",M,"--length-scale","0.97","--noise-scale","0.8","--noise-w","0.9","--sentence-silence","0","-f",f],input=t.strip().encode(),check=True,stderr=subprocess.DEVNULL)
            g=f"trim_{vid}_{n}.wav"
            run("ffmpeg","-nostdin","-y","-v","error","-i",f,"-af","silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse","-ar","22050","-ac","1",g)
            parts.append(("w",g))
    lst=f"lst_{vid}.txt"
    with open(lst,"w") as L:
        for k,v in parts:
            if k=="w": L.write(f"file '{v}'\n")
            else:
                s=f"sil_{v}.wav"
                if not os.path.exists(s): run("ffmpeg","-nostdin","-y","-v","error","-f","lavfi","-i",f"anullsrc=r=22050:cl=mono","-t",str(v),s)
                L.write(f"file '{s}'\n")
    run("ffmpeg","-nostdin","-y","-v","error","-f","concat","-safe","0","-i",lst,
        "-af","asetrate=22050*1.04,aresample=44100,atempo=1/1.04*1.03,highpass=f=90,equalizer=f=3000:t=q:w=1:g=3,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-15:TP=-1.5",
        "-ar","44100",f"{OUT}/{vid}.wav")
    d=subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f"{OUT}/{vid}.wav"]).decode().strip()
    print(vid,d)
