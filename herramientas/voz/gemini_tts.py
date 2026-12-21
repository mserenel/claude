import urllib.error,re,json,sys,base64,subprocess,urllib.request,os
modelo,voz,texto,salida=sys.argv[1:5]
ESTILO=os.environ.get("ESTILO","Hablá como locutora argentina de Buenos Aires, con acento rioplatense, voz alegre, cálida y con energía, como un aviso de radio. Leé solo el texto, sin agregar nada.")
estilo=("Leé con voz de mujer argentina de Buenos Aires, acento rioplatense bien marcado "
"(voseo, la LL y la Y suenan como SH), tono alegre, cercano y con energía, como una publicidad "
"para dueños de comercios. Ritmo natural, ni rápido ni lento: ")
body={"contents":[{"parts":[{"text":os.environ.get("PRE","")+texto}]}],
"generationConfig":{"responseModalities":["AUDIO"],"speechConfig":{"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":voz}}}}}
req=urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{modelo}:generateContent",
 data=json.dumps(body).encode(),headers={"Content-Type":"application/json"})
try:
    r=json.load(urllib.request.urlopen(req,timeout=180))
except urllib.error.HTTPError as e:
    print(e.code,e.read().decode()[:600]); sys.exit(1)
p=r["candidates"][0]["content"]["parts"][0]["inlineData"]
raw=base64.b64decode(p["data"]); m=p["mimeType"]
if "wav" in m: open(salida,"wb").write(raw)
else:
    rate=re.search(r"rate=(\d+)",m); rate=rate.group(1) if rate else "24000"
    open(salida+".pcm","wb").write(raw)
    subprocess.run(["ffmpeg","-nostdin","-y","-v","error","-f","s16le","-ar",rate,"-ac","1","-i",salida+".pcm",salida],check=True); os.remove(salida+".pcm")
print(m)
