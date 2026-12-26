# 把 MakeHuman（CC0）素材轉成遊戲用的人物包：共用拓樸 + 每人一組頂點 + 表情變形 + 簡化骨架
import numpy as np,json,os,glob,sys
from PIL import Image
A='../barber-shop-assets/'; D=A+'mh/makehuman/data/'; S=A+'sys/'; TX=len(sys.argv)<2
def obj(p,grp=None):
    v=[];vt=[];f=[];on=grp is None
    for l in open(p,encoding='utf8'):
        w=l.split()
        if not w: continue
        if w[0]=='v': v.append([float(q) for q in w[1:4]])
        elif w[0]=='vt': vt.append([float(q) for q in w[1:3]])
        elif w[0]=='g' and grp: on=w[1]==grp
        elif w[0]=='f' and on: f.append([tuple(int(q)-1 for q in c.split('/')[:2]) for c in w[1:]])
    return np.array(v),np.array(vt),f
def topo(f,vt):
    m={};vm=[];uv=[];idx=[];tf=[]
    for q in f:
        k=[]
        for c in q:
            if c not in m: m[c]=len(vm);vm.append(c[0]);uv.append(vt[c[1]])
            k.append(m[c])
        for i in range(1,len(k)-1): idx+=[k[0],k[i],k[i+1]]
    return np.array(vm,np.uint16),np.array(uv,np.float32),np.array(idx,np.uint16)
BV,BT,BF=obj(D+'3dobjs/base.obj','body'); NB=13380; NV=len(BV)
_c={}
def tgt(n):
    if n not in _c:
        d=np.zeros((NV,3))
        for l in open(D+'targets/'+n+'.target',encoding='utf8'):
            if l[0]!='#' and l.strip(): w=l.split(); d[int(w[0])]=[float(q) for q in w[1:4]]
        _c[n]=d
    return _c[n]
def macro(g,age,wt=.5,mu=.5,ht=None):  # age: 1..90
    if age<12: a={'baby':(12-age)/11,'child':(age-1)/11}
    elif age<25: a={'child':(25-age)/13,'young':(age-12)/13}
    else: a={'young':(90-age)/65,'old':(age-25)/65}
    W={'minweight':max(0,1-2*wt),'averageweight':1-abs(2*wt-1),'maxweight':max(0,2*wt-1)}; M={'minmuscle':max(0,1-2*mu),'averagemuscle':1-abs(2*mu-1),'maxmuscle':max(0,2*mu-1)}
    d=np.zeros((NV,3))
    for k,x in a.items():
        if x<=0: continue
        d+=x*tgt(f'macrodetails/asian-{g}-{k}')
        for w,y in W.items():
            for m,z in M.items():
                if x*y*z>0:
                    d+=x*y*z*tgt(f'macrodetails/universal-{g}-{k}-{m}-{w}')
                    if ht: 
                        n='maxheight' if ht>0 else 'minheight'; d+=abs(ht)*x*y*z*tgt(f'macrodetails/height/{g}-{k}-{m}-{w}-{n}')
    return d
class Cloth:
    def __init__(s,p,o):
        s.v,s.vt,s.f=obj(o); s.vm,s.uv,s.idx=topo(s.f,s.vt); R=[];s.sc={};mode=0;s.dele=[]
        for l in open(p,encoding='utf8'):
            w=l.split()
            if not w or l[0]=='#': continue
            if w[0] in('x_scale','y_scale','z_scale'): s.sc[w[0][0]]=(int(w[1]),int(w[2]),float(w[3])); continue
            if w[0]=='verts': mode=1; continue
            if w[0]=='delete_verts': mode=2; continue
            if mode==1:
                if not w[0].lstrip('-').replace('.','').isdigit(): continue
                if len(w)==1 and w[0].isdigit(): R.append([int(w[0])]*3+[1,0,0,0,0,0])
                elif len(w)>=9: R.append([int(q) for q in w[:3]]+[float(q) for q in w[3:9]])
                else: mode=0
            elif mode==2:
                i=0
                while i<len(w):
                    if i+1<len(w) and w[i+1]=='-': s.dele+=range(int(w[i]),int(w[i+2])+1); i+=3
                    else: s.dele.append(int(w[i])); i+=1
        R=np.array(R); s.r=R[:,:3].astype(int); s.w=R[:,3:6]; s.o=R[:,6:9]; assert len(s.r)==len(s.v),(p,len(s.r),len(s.v))
    def blend(s,x): return (x[s.r]*s.w[:,:,None]).sum(1)
    def fit(s,x):
        k=np.ones(3)
        for i,a in enumerate('xyz'):
            if a in s.sc: p,q,d=s.sc[a]; k[i]=abs(x[p,i]-x[q,i])/d
        return s.blend(x)+s.o*k
def cl(n,k='clothes'):
    d=f'{S}{k}/{n}/'; m=[f for f in glob.glob(d+'*.mhclo')][0]; o=[l.split()[1] for l in open(m,encoding='utf8') if l.startswith('obj_file')][0]; return Cloth(m,d+o)
parts={'eyes':Cloth(D+'eyes/high-poly/high-poly.mhclo',D+'eyes/high-poly/high-poly.obj'),'teeth':cl('teeth_base','teeth'),'tongue':cl('tongue01','tongue'),'lash1':cl('eyelashes01','eyelashes'),'lash2':cl('eyelashes02','eyelashes')}
CL=['male_casualsuit01','male_casualsuit02','male_casualsuit03','male_casualsuit04','male_casualsuit05','male_casualsuit06','female_casualsuit01','female_elegantsuit01','shoes01','shoes02','shoes03','shoes04','shoes06']
for c in CL: parts[c]=cl(c)
# 角色
def h(**k): return k
P={
'chen':h(g='male',age=72,wt=.55,mu=.4,ht=-.25,skin='old_asian_male',cl=['male_casualsuit02','shoes02'],t={'head/head-oval':.4,'nose/nose-scale-horiz-incr':.4,'cheek/l-cheek-volume-decr':.4,'cheek/r-cheek-volume-decr':.4,'chin/chin-width-incr':.2}),
'yu':h(g='male',age=8.5,wt=.55,mu=.5,skin='young_asian_male',cl=['male_casualsuit04','shoes04'],t={'head/head-round':.5}),
'hao':h(g='male',age=27,wt=.42,mu=.4,ht=.15,skin='young_asian_male',cl=['male_casualsuit03','shoes01'],t={'head/head-rectangular':.35,'nose/nose-scale-vert-incr':.25,'chin/chin-prominent-decr':.2}),
'feng':h(g='female',age=58,wt=.72,mu=.45,ht=-.3,skin='middleage_asian_female',cl=['female_casualsuit01','shoes06'],t={'head/head-round':.6,'cheek/l-cheek-volume-incr':.5,'cheek/r-cheek-volume-incr':.5,'nose/nose-scale-horiz-incr':.3}),
'kai':h(g='male',age=20,wt=.35,mu=.5,ht=.25,skin='young_asian_male',cl=['male_casualsuit06','shoes04'],t={'head/head-invertedtriangular':.6,'cheek/l-cheek-bones-incr':.5,'cheek/r-cheek-bones-incr':.5,'nose/nose-scale-horiz-decr':.3}),
'qiang':h(g='male',age=52,wt=.68,mu=.7,ht=.2,skin='middleage_asian_male',cl=['male_casualsuit01','shoes02'],t={'head/head-square':.7,'chin/chin-width-incr':.5,'nose/nose-volume-incr':.4}),
'ting':h(g='female',age=23,wt=.42,mu=.45,skin='young_asian_female',cl=['female_casualsuit01','shoes03'],t={'head/head-oval':.6,'nose/nose-scale-horiz-decr':.4,'chin/chin-width-decr':.4,'nose/nose-volume-decr':.3}),
'lin':h(g='female',age=40,wt=.5,mu=.45,ht=.05,skin='middleage_asian_female',cl=['female_elegantsuit01','shoes06'],t={'head/head-oval':.4,'chin/chin-height-incr':.25,'cheek/l-cheek-bones-incr':.3,'cheek/r-cheek-bones-incr':.3}),
'afu':h(g='male',age=86,wt=.4,mu=.3,ht=-.35,skin='old_asian_male',cl=['male_casualsuit05','shoes02'],t={'head/head-rectangular':.4,'cheek/l-cheek-volume-decr':.7,'cheek/r-cheek-volume-decr':.7,'nose/nose-scale-vert-incr':.3}),
'gm0':h(g='male',age=30,wt=.6,mu=.6,skin='young_asian_male',cl=['male_casualsuit02','shoes04'],t={'head/head-square':.5,'nose/nose-scale-horiz-incr':.4}),
'gm1':h(g='male',age=24,wt=.4,mu=.55,ht=.3,skin='young_asian_male',cl=['male_casualsuit01','shoes01'],t={'head/head-oval':.7,'nose/nose-point-up':.4}),
'gm2':h(g='male',age=46,wt=.75,mu=.5,skin='middleage_asian_male',cl=['male_casualsuit03','shoes02'],t={'head/head-round':.7,'chin/chin-prominent-decr':.4}),
'gm3':h(g='male',age=35,wt=.45,mu=.6,ht=.1,skin='middleage_asian_male',cl=['male_casualsuit06','shoes01'],t={'head/head-diamond':.6,'nose/nose-hump-incr':.4}),
'gf0':h(g='female',age=26,wt=.5,mu=.5,skin='young_asian_female',cl=['female_casualsuit01','shoes03'],t={'head/head-round':.5,'nose/nose-point-up':.4}),
'gf1':h(g='female',age=33,wt=.45,mu=.55,ht=.2,skin='young_asian_female',cl=['female_elegantsuit01','shoes06'],t={'head/head-diamond':.5,'chin/chin-width-decr':.3}),
'gf2':h(g='female',age=20,wt=.4,mu=.45,ht=-.2,skin='young_asian_female',cl=['female_casualsuit01','shoes04'],t={'head/head-triangular':.35,'nose/nose-scale-vert-decr':.4}),
'gf3':h(g='female',age=48,wt=.6,mu=.45,skin='middleage_asian_female',cl=['female_casualsuit01','shoes03'],t={'head/head-square':.4,'cheek/l-cheek-volume-decr':.3,'cheek/r-cheek-volume-decr':.3}),
}
sk=json.load(open(D+'rigs/default.mhskel',encoding='utf8')); wts=json.load(open(D+'rigs/default_weights.mhw',encoding='utf8'))['weights']
BN=['root','spine','chest','neck','head','shL','shR','uaL','uaR','laL','laR','haL','haR','ulL','ulR','llL','llR','ftL','ftR']; PA=[-1,0,1,2,3,2,2,5,6,7,8,9,10,0,0,13,14,15,16]
JH=['root','spine04','spine02','neck01','head','clavicle.L','clavicle.R','upperarm01.L','upperarm01.R','lowerarm01.L','lowerarm01.R','wrist.L','wrist.R','upperleg01.L','upperleg01.R','lowerleg01.L','lowerleg01.R','foot.L','foot.R']
own={n:i for i,n in enumerate(JH)}
def bid(b):
    while b not in own: b=sk['bones'][b]['parent']
    return own[b]
W=np.zeros((NV,len(BN)))
for b,l in wts.items():
    i=bid(b)
    for q in l: W[int(q[0]),i]+=q[1]
# 沒有權重的輔助頂點：取最近的身體頂點
from scipy.spatial import cKDTree
z=W.sum(1)<1e-4; tr=cKDTree(BV[:NB][~z[:NB]]); W[z]=W[:NB][~z[:NB]][tr.query(BV[z])[1]]; W/=W.sum(1,keepdims=True)
def w4(w):
    i=np.argsort(-w,1)[:,:4]; q=np.take_along_axis(w,i,1); q=q/q.sum(1,keepdims=True); return i.astype(np.uint8),np.round(q*255).astype(np.uint8)
U='expression/units/asian/'
EX={'open':{U+'mouth-open':1},'smile':{U+'mouth-corner-puller':.8,U+'mouth-part-later':0.0},'blinkL':{U+'eye-left-closure':1},'blinkR':{U+'eye-right-closure':1},'brow':{U+'eyebrows-left-up':1,U+'eyebrows-right-up':1},'purse':{U+'mouth-pursing':.6,U+'mouth-protusion':.4},'sad':{U+'mouth-depression':.7,U+'eyebrows-left-inner-up':.8,U+'eyebrows-right-inner-up':.8},'wide':{U+'mouth-retraction':.7}}
EXD={k:sum(tgt(n)*x for n,x in v.items()) for k,v in EX.items()}
out=bytearray(); hd={'q':1500,'parts':{},'people':{},'bones':BN,'parent':PA,'morphs':list(EX)}
def put(a):
    while len(out)%4: out.append(0)
    o=len(out); b=a.tobytes(); out.extend(b); return [o,a.size,a.dtype.name]
def q16(a): assert np.abs(a).max()<21.8,np.abs(a).max(); return np.round(a*1500).astype(np.int16)
ear=np.zeros(NV,bool)
for f in glob.glob(D+'targets/ears/*.target'): ear|=np.abs(tgt('ears/'+os.path.basename(f)[:-7])).sum(1)>.004
vm,uv,idx=topo(BF,BT); used=set()
def addpart(n,vm,uv,idx,nv,w,ex,dele=None):
    i,q=w4(w); p={'nv':nv,'vm':put(vm),'uv':put(uv.astype(np.float32)),'idx':put(idx),'si':put(i),'sw':put(q),'ex':{}}
    for k,d in ex.items():
        s=np.where(np.abs(d).sum(1)>.0015)[0]
        if len(s): p['ex'][k]=[put(s.astype(np.uint16)),put(np.round(d[s]*4000).clip(-32767,32767).astype(np.int16))]
    if dele is not None: p['del']=put(np.array([x for x in dele if x<NB],np.uint16))
    hd['parts'][n]=p
addpart('body',vm,uv,idx,NB,W[:NB],{k:d[:NB] for k,d in EXD.items()}); hd['ear']=put(np.where(ear[:NB])[0].astype(np.uint16))
for n,c in parts.items(): addpart(n,c.vm,c.uv,c.idx,len(c.v),c.blend(W),{} if n in CL else {k:c.blend(d) for k,d in EXD.items()},c.dele if n in CL else None)
for n,p in P.items():
    x=BV+macro(p['g'],p['age'],p['wt'],p['mu'],p.get('ht'))
    for t,k in p['t'].items(): x=x+tgt(t)*k
    J=np.array([x[sk['joints'][sk['bones'][b]['head']]].mean(0) for b in JH]); eL,eR=[x[sk['joints'][sk['bones'][b]['head']]].mean(0) for b in('eye.L','eye.R')]
    lash='lash2' if p['g']=='female' else 'lash1'; lst=['eyes','teeth','tongue',lash]+p['cl']; fl=min(parts[c].fit(x)[:,1].min() for c in p['cl']); off=np.array([0,-fl,0]); x=x+off; J+=off
    r={'pos':{'body':put(q16(x[:NB]))},'parts':lst,'joints':np.round(J,4).tolist(),'eye':[np.round(e+off,4).tolist() for e in(eL,eR)],'skin':p['skin'],'cl':p['cl']}
    for c in lst: r['pos'][c]=put(q16(parts[c].fit(x)))
    hd['people'][n]=r; print(n,'高',round(x[:NB,1].max(),2),'眼',np.round(eL+off,2))
js=json.dumps(hd,separators=(',',':')).encode(); 
while len(js)%4: js+=b' '
open('assets/people.bin','wb').write(np.uint32(len(js)).tobytes()+js+bytes(out)); print(len(out)/1e6,'MB')
if TX:
    def tex(src,dst,n,q):
        im=Image.open(src).convert('RGBA' if dst.endswith('webp') else 'RGB'); logo(im,dst); im.thumbnail((n,n),Image.LANCZOS); im.save('assets/'+dst,quality=q); print(dst,os.path.getsize('assets/'+dst)//1024,'KB')
    def logo(im,d):
        for k,(c,b,r) in {'cl_male_casualsuit02':((279,83),(84,112),36),'cl_male_casualsuit04':((279,83),(85,112),36),'cl_female_casualsuit01':((396,115),(120,115),42)}.items():
            if d.startswith(k):
                from PIL import ImageDraw,ImageFilter
                z=im.width/500; q=lambda t:im.crop([int((t[0]-r)*z),int((t[1]-r)*z),int((t[0]+r)*z),int((t[1]+r)*z)]); a=q(b); m=Image.new('L',a.size,0); ImageDraw.Draw(m).ellipse([8,8,a.width-8,a.height-8],fill=255); im.paste(a,(int((c[0]-r)*z),int((c[1]-r)*z)),m.filter(ImageFilter.GaussianBlur(5)))
    for s in sorted({p['skin'] for p in P.values()}): tex(glob.glob(f'{S}skins/{s}/*diffuse*.png')[0],f'skin_{s}.jpg',2048,84)
    for c in CL: tex(glob.glob(f'{S}clothes/{c}/*diffuse*.png')[0],f'cl_{c}.webp',1024,80)
    tex(S+'teeth/teeth_base/teeth.png','teeth.jpg',512,82); tex(S+'tongue/tongue01/tongue01_diffuse.png','tongue.jpg',256,80); tex(D+'eyes/materials/brown_eye.png','eye.webp',512,88)
    for i in(1,2): tex(f'{S}eyelashes/eyelashes0{i}/eyelashes0{i}.png',f'lash{i}.webp',512,85)
