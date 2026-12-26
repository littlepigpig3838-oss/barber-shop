import sherpa_onnx,json,sys,numpy as np,soundfile as sf,opencc
m='../barber-shop-tts/model/kokoro-multi-lang-v1_1/'; i,n=int(sys.argv[1]),int(sys.argv[2]); jobs=json.load(open('voice/jobs.json',encoding='utf8'))[i::n]; cc=opencc.OpenCC('t2s')
t=sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(model=m+'model.onnx',voices=m+'voices.bin',tokens=m+'tokens.txt',data_dir=m+'espeak-ng-data',lexicon=m+'lexicon-us-en.txt,'+m+'lexicon-zh.txt'),num_threads=2),rule_fsts=m+'phone-zh.fst,'+m+'date-zh.fst'))
for j in jobs:
    a=t.generate(cc.convert(j['t']).replace('齁','吼').replace('欸','诶').replace('、','，'),sid=j['sid'],speed=j['sp']); x=np.array(a.samples,dtype=np.float32)
    k=np.where(np.abs(x)>.012)[0]; x=x[max(0,k[0]-1200):k[-1]+3600]; r=np.sqrt((x[np.abs(x)>.02]**2).mean()); x=np.clip(x*min(.11/r,.95/np.abs(x).max()*1.3),-.97,.97)
    sf.write(f"voice/{j['id']}.mp3",x,a.sample_rate,format='MP3',subtype='MPEG_LAYER_III',compression_level=.75)
