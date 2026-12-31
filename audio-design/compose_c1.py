"""Original instrumental sketches for Tokyo Rain Drive: VIRTUAL C1.
No source recordings, samples, or existing melodies used."""
import numpy as np
from scipy import signal
from scipy.io.wavfile import write
from pathlib import Path
import json, subprocess
SR=44100
TAU=2*np.pi
rng=np.random.default_rng(2712027)
def time(d): return np.arange(int(SR*d),dtype=np.float64)/SR
def freq(m): return 440*2**((m-69)/12)
def band(x,lo,hi):
 return signal.sosfilt(signal.butter(2,[lo,hi],btype='bandpass',fs=SR,output='sos'),x)
def low(x,f):
 return signal.sosfilt(signal.butter(2,f,btype='lowpass',fs=SR,output='sos'),x)
def high(x,f):
 return signal.sosfilt(signal.butter(2,f,btype='highpass',fs=SR,output='sos'),x)
def fade(x,a=.004,r=.04):
 n=len(x); a=min(n//2,max(1,int(SR*a))); r=min(n//2,max(1,int(SR*r)))
 e=np.ones(n);e[:a]=np.linspace(0,1,a);e[-r:]=np.linspace(1,0,r)
 return x*e
def norm(x):return x/max(.00001,np.max(np.abs(x)))
def kick():
 t=time(.5); f=47+107*np.exp(-t/.018)+34*np.exp(-t/.066)
 ph=np.cumsum(f)*TAU/SR
 x=np.sin(ph)*np.exp(-t/.10)+.14*np.sin(2*ph)*np.exp(-t/.033)+.07*band(rng.normal(size=len(t)),1600,6500)*np.exp(-t/.009)
 return norm(fade(np.tanh(x*1.7),.001,.045))
def clap():
 t=time(.29);n=band(rng.normal(size=len(t)),700,10000)
 env=sum(np.exp(-np.maximum(t-i,0)/.017)*(t>=i) for i in [0,.014,.028])+.33*np.exp(-t/.11)
 return norm(fade(n*env,.002,.05))
def hat(open=False):
 d=.22 if open else .067;t=time(d);n=high(rng.normal(size=len(t)),6200)
 for h in [3491,4999,7717,8667]:n+=.12*np.sign(np.sin(TAU*h*t))
 return norm(fade(n*np.exp(-t/(.065 if open else .018)),.001,.02))
def perc(note):
 t=time(.19);f=freq(note)
 x=np.sin(TAU*f*t+2.1*np.sin(TAU*f*2.73*t)*np.exp(-t/.024))*np.exp(-t/.046)
 return norm(fade(x,.001,.015))
def osc(t,f,det=0,saws=9):
 y=np.zeros(len(t))
 for h in range(1,saws+1):
  y+=np.sin(TAU*f*2**(det/1200)*h*t+(.21*h))*((-.82)**(h-1))/h
 return y
def synth(note,dur,kind,color=0):
 t=time(dur); f=freq(note)
 if kind=='bass':
  x=.65*np.sin(TAU*f*t)+.28*osc(t,f,0,6)+.22*np.sin(TAU*f*2*t)
  x=np.tanh(1.4*x);env=(.75+.25*np.exp(-t/.02))*np.exp(-t/(.34+color*.07))
  return fade(x*env,.003,.028)
 if kind=='acid':
  x=.4*np.sin(TAU*f*t)+.85*osc(t,f,0,12)
  bite=band(x,420+color*250,2600+color*550)
  return fade(np.tanh(x*.64+bite*1.3)*np.exp(-t/.12),.003,.035)
 if kind=='pluck':
  x=.44*np.sin(TAU*f*t+1.75*np.sin(TAU*f*2*t)*np.exp(-t/.078))+.23*osc(t,f,-6,8)+.23*osc(t,f,7,8)
  return fade(x*np.exp(-t/(.20+color*.04)),.006,.055)
 if kind=='lead':
  x=sum(osc(t,f,det,10) for det in [-13,-6,0,6,13])/5
  x=.66*x+.25*np.sin(TAU*f*t)+.08*np.sin(TAU*f*2*t)
  e=np.minimum(t/.035,1)*(.83+.17*np.exp(-t/.16))
  return fade(low(x,5000)*e,.012,.08)
 if kind=='pad':
  x=sum(osc(t,f,det,7) for det in [-9,2,11])/3+.22*np.sin(TAU*f*.5*t)
  return fade(low(x,1750+color*250),.3,.45)*(.85+.15*np.sin(TAU*.43*t))
 raise ValueError(kind)
def pan(x,p):
 return np.column_stack((x*np.sqrt((1-p)/2),x*np.sqrt((1+p)/2)))
def track(bpm,key,name,kind,chords):
 global rng
 rng=np.random.default_rng(20270101+key)
 b=60/bpm; bar=4*b; bars=24; T=bars*bar
 size=int(SR*T);drums=np.zeros((size,2)); bass=np.zeros_like(drums); synths=np.zeros_like(drums); ads=np.zeros_like(drums)
 K=kick(); C=clap(); H=hat(); O=hat(True)
 def add(bus,x,beat,vol=1,p=0):
  k=round(beat*b*SR) % size
  y=pan(x,p)*vol
  end=min(size,k+len(y)); bus[k:end]+=y[:end-k]
  if k+len(y)>size:bus[:k+len(y)-size]+=y[end-k:]
 # distinct original chord/motif sequences, selected manually
 if kind=='trance':
  roots=[0,-5,-2,-7]; voicings=[[0,3,7,14],[0,4,7,11],[0,3,7,10],[0,4,7,14]]
  arp=[0,2,1,3,2,1,0,3,1,2,0,1,3,2,1,0]
  leadphr=[[7,10,12,7],[3,7,5,3],[5,8,10,8],[2,5,7,2]]
 elif kind=='techno':
  roots=[0,0,-2,-5];voicings=[[0,3,7,10],[0,3,7,14],[0,4,7,11],[0,3,7,10]]
  arp=[0,1,0,2,0,3,1,0,0,2,0,1,3,0,2,1]
  leadphr=[[0,3,7,10],[3,0,5,3],[2,5,8,5],[0,3,5,7]]
 else:
  roots=[0,3,-4,-2];voicings=[[0,3,7,14],[0,4,7,11],[0,4,7,14],[0,4,7,11]]
  arp=[0,2,1,3,0,1,2,3,2,1,3,0,1,0,2,1]
  leadphr=[[5,7,10,7],[3,5,7,10],[7,8,5,3],[2,5,7,5]]
 for i in range(bars):
  j=(i//2)%4; r=key+roots[j];chord=voicings[j];brk=12<=i<16
  intensity= .61 if i<4 else .83 if i<12 else .34 if brk else 1
  for q in range(4):
   beat=i*4+q
   if not brk or (kind=='techno' and i%2==1):
    add(drums,K,beat,.90 if kind!='techno' else 1.03)
   if q in (1,3) and i>=2 and not brk:
    add(drums,C,beat,.19 if kind=='techno' else .25,.02)
   if not brk or i==15:
    add(drums,O,beat+.5,.12*intensity,-.15)
    for s in [0,.25,.75]:
     if i>=4 or s==.75:add(drums,H,beat+s,.047*intensity*(.65+.35*rng.random()),(-1)**(q+int(s*4))*.36)
  if i in (7,11,15,19,23):
   for k in range(8):
    add(drums,perc(47+(k%3)*5),i*4+3+k/8,.065+.007*k,(-1)**k*.37)
  if not brk:
   if kind=='trance':
    for q in range(4):add(bass,synth(r-24,b*.47,'bass'),i*4+q+.5,.46)
   elif kind=='techno':
    for q in range(16):
     if q%4!=0 and (q%5!=0 or i>=16):
      m=r-24+(12 if q in [7,15] and i%2 else 0)
      add(bass,synth(m,b*.23,'bass',1),i*4+q/4,.35 if q%4==2 else .26)
     if i>=4 and q in (2,5,9,14): add(synths,synth(r-12+(7 if q==14 else 0),b*.28,'acid',1+(i%4)*.4),i*4+q/4,.18,(-1)**q*.27)
   else:
    for q in range(4):
     for k in [1,2,3]:
      m=r-24+(12 if k==3 and q==3 and i%2 else 0)
      add(bass,synth(m,b*.235,'bass',2),i*4+q+k/4,.31 if k==2 else .23)
  if i%2==0:
   for z,m in enumerate(chord):
    add(synths,synth(r+m,2*bar+.25,'pad',1 if kind=='trance' else 0),i*4,.066 if kind!='techno' else .037,(-.55+.36*z))
  # ostinato; musical variations rather than mechanical repetition
  if i>=2 and not (kind=='techno' and brk):
   for q,k in enumerate(arp):
    if kind=='techno' and q%3==0 and i<16: continue
    if brk and q%2: continue
    if i%4==3 and q in (14,15):m=r+12+chord[(k+1)%4]
    else:m=r+12+chord[k]
    if kind=='techno':m-=12
    add(ads,synth(m,b*(.70 if brk else .55),'pluck',2 if kind!='techno' else 0),i*4+q/4,.12*intensity if kind!='trance' else .14*intensity,(-1)**q*.4)
  if i>=8 and not brk and kind!='techno':
   # independent 4-beat melodic response, designed for these chords
   if i%2==0:
    for k,(off,d) in enumerate([(0,.68),(1.5,.38),(2.25,.46),(3,1.0)]):
     m=key+12+leadphr[j][k];add(ads,synth(m,b*d,'lead'),i*4+off,.135 if kind=='trance' else .12,[-.11,.1,-.07,.12][k])
   elif i>=16:
    for k,(off,d) in enumerate([(.5,.62),(1.75,.4),(3,.74)]):
     m=r+12+chord[[1,2,3][k]];add(ads,synth(m,b*d,'lead'),i*4+off,.11,.17)
  if kind=='techno' and i>=8:
   for q in [1.25,2.75,3.25]:
    add(ads,perc(75+(j*2)%7),i*4+q,.13,[-.6,.2,.6][int(q*4)%3])
  if i in [3,7,11,15,19,23]:
   t=time(b*1.9);n=band(rng.normal(size=len(t)),850,10300)
   add(ads,fade(n*np.linspace(.01,1,len(t))**2,.02,.026),i*4+2.1,.05,.12)
 # Stereo tempo delay and short reflections; use circular shifts for loop; mono low end.
 def echo(bus):
  y=bus.copy()
  for dt,v in [(b*.75,.19),(b*1.5,.10),(b*2.25,.065),(.043,.07),(.087,.03)]:
   y+=np.roll(bus[:,::-1],int(dt*SR),axis=0)*v
  return y
 t=np.arange(size)/SR;phase=t/b%1
 duck=1-(.61 if kind!='techno' else .43)*np.exp(-phase*b/.093)
 # relax sidechain in breakdown
 duck[(t>=12*bar)&(t<16*bar)]=.95
 y=drums+bass*duck[:,None]+(synths+echo(ads))*duck[:,None]
 # tiny club room on claps/percussion, controlled low and keep engine frequencies uncluttered
 y+=np.roll(drums[:,::-1],int(.027*SR),axis=0)*.025
 y=signal.sosfilt(signal.butter(2,32,'highpass',fs=SR,output='sos'),y,axis=0)
 # soft saturation and conservative headroom for later game mix
 y=np.tanh(y*1.42);y*=.91/np.max(np.abs(y))
 # audible audition fades only, keep instrumental arrangement
 n=int(.09*SR);y[:n]*=np.linspace(0,1,n)[:,None];n=int(.20*SR);y[-n:]*=np.linspace(1,0,n)[:,None]
 out=Path(name+'.wav');write(out,SR,np.int16(y*32767))
 subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(out),'-codec:a','libmp3lame','-b:a','192k',name+'.mp3'],check=True)
 return {'name':name,'bpm':bpm,'duration':len(y)/SR,'rms_dbfs':float(20*np.log10(np.sqrt(np.mean(y*y)))),'peak_dbfs':float(20*np.log10(np.max(np.abs(y))))}
res=[track(138,62,'A_Night_Acceleration','trance',None),track(132,60,'B_Midnight_Machinery','techno',None),track(142,64,'C_Rainline_Overdrive','hybrid',None)]
Path('AUDITION.json').write_text(json.dumps({'original':True,'status':'audition only - not integrated','tracks':res},indent=2))
print(json.dumps(res,indent=2))
