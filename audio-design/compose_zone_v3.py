"""ZONE / original music interpreted from Rivage's poem, no external samples."""
from pathlib import Path
exec(Path('compose_c1.py').read_text().split('res=[track(')[0])
BPM=138; B=60/BPM; BAR=4*B; NBAR=48; N=int(SR*BAR*NBAR)
rng=np.random.default_rng(272017)
kickbus=np.zeros((N,2),dtype=np.float32)
rhythm=np.zeros_like(kickbus); bass=np.zeros_like(kickbus)
space=np.zeros_like(kickbus); focus=np.zeros_like(kickbus); motion=np.zeros_like(kickbus)
def add(bus,x,beat,vol=1,p=0):
    j=round(beat*B*SR); k=max(j,0); e=min(N,j+len(x))
    if e>k:bus[k:e]+=pan(x[k-j:e-j],p).astype('float32')*vol
K=kick();CL=clap();H=hat();OH=hat(True)
def pulse(m,d=.6):
    t=time(d); f=freq(m)
    x=.73*np.sin(TAU*f*t)+.21*np.sin(TAU*f*2*t+1.7*np.sin(TAU*f*t*.5)*np.exp(-t/.15))
    return fade(x*np.exp(-t/.19),.01,.09)
def shimmer(m,d=1):
    t=time(d);f=freq(m)
    x=np.sin(TAU*f*t+.85*np.sin(TAU*f*1.998*t)*np.exp(-t/.095))*.64
    x+=.09*np.sin(TAU*f*2.005*t)*np.exp(-t/.09)+.23*np.sin(TAU*f*.999*t)*np.exp(-t/.48)
    return fade(low(x,2900)*np.exp(-t/.42),.016,.12)
def glass(m,d=2.2):
    t=time(d);f=freq(m)
    x=.64*np.sin(TAU*f*t)+.18*np.sin(TAU*f*2*t+.15*np.sin(TAU*.37*t))+.065*np.sin(TAU*f*3.003*t)
    return fade(low(x,2600)*np.exp(-t/.9),.025,.2)
# different layers of consciousness: stable F#-minor pedal; upper harmony changes slowly.
root=[54,50,57,52]
voicings=[[0,3,7,14],[0,4,7,14],[0,4,7,11],[0,4,7,14]]
# The repeating point: a tiny, original five-note cell with long gaps.
motive=[(0,73),(.75,76),(1.5,69),(2.75,73),(3.5,78)]
for i in range(NBAR):
    section=(i//4)%4
    r=root[section];ch=voicings[section]
    # 0-8 night and increasing clarity; 8-16 acceleration; 16-18 first contraction;
    # 18-24 return; 24-32 high arousal; 32-34 near-silent zone; 34-44 return;
    # 44-48 recede, keep the focal note.
    silent=i in (16,17,32,33)
    full=8<=i<16 or 20<=i<32 or 36<=i<44
    active=(4<=i<16) or (18<=i<32) or (34<=i<46)
    level=1 if full else .72 if active else .37
    if i%2==0 and not silent:
        for z,mi in enumerate(ch):
            add(space,synth(r+mi,2*BAR+.45,'pad',0),i*4,.064*(1 if full else .74),[-.67,-.27,.29,.65][z])
    if i<4:
        # far away pulse and points of light
        add(focus,glass(73,1.75),i*4+(i%2)*1.5,.12,.04*(-1)**i)
        if i>=2:
            for q in [0,2]:add(bass,pulse(30,.7),i*4+q,.29)
    if active:
        for q in range(4):
            if (i!=18 or q>=2) and (i!=34 or q>=2):
                add(kickbus,K,i*4+q,.95 if full else .60)
            if full or i>=6 and i not in (18,34,45):
                add(rhythm,low(OH,10000),i*4+q+.5,.097*level,-.22)
                for s in [.25,.75]:add(rhythm,low(H,10000),i*4+q+s,.045*level,(-1)**q*.43)
            if q%2 and (full or 6<=i<16):
                add(rhythm,low(CL,4800),i*4+q,.17*level,.05)
            if q in (0,2) and full and (i%2):
                add(rhythm,perc(64+(q%3)*3),i*4+q+.75,.07,.52*(-1)**q)
            if i not in (18,34):
                for k in (1,2,3):
                    if (not full and k!=2):continue
                    # rhythmic low sequence: no quoted melody
                    n=r-24+(12 if (k==3 and q==3 and i%2==1) else 0)
                    add(bass,synth(n,B*.225,'bass',2),i*4+q+k/4,(.25 if k==2 else .195)*level)
        if i>=6:
            ar=[0,2,1,0,3,2,0,1,2,3,1,2,0,1,3,2]
            for j,k in enumerate(ar):
                if not full and j%4!=2:continue
                if full and (j in [3,11] and i%2==0):continue
                n=r+ch[k] + (12 if k==0 else 0)
                add(motion,low(synth(n,B*.65,'pluck',1),3250),i*4+j/4,.13*level,(-1)**j*.44)
        if 24<=i<32 or 36<=i<44:
            for j in [2,5,9,14]:
                add(motion,low(synth(r-12+(7 if j==14 else 0),B*.25,'acid',.3+(i%4)*.2),1600),i*4+j/4,.055*level,(-1)**j*.35)
        if (i%4==0 or i%4==2) and (full or i in (20,34)):
            # motif remains a single central point while external rhythm grows
            for p,(off,m) in enumerate(motive):
                add(focus,shimmer(m+(0 if section in (0,2) else -2),B*1.30),i*4+off,.145 if full else .115,(-1)**p*.12)
        if full and i%4 in (1,3):
            # Warmer answering melody with longer notes, close to the first audition's trance shape.
            melody = [r+7, r+ch[1]+12, r+ch[2], r+ch[0]+12]
            for j,(off,dur) in enumerate([(0,.8),(1.0,1.0),(2.25,.54),(3,1.0)]):
                m=melody[j]
                add(focus,low(synth(m,B*dur,'lead'),2450),i*4+off,.118,.04*(-1)**j)
        if i in (7,11,15,23,27,31,35,39,43):
            for k in range(8):add(rhythm,perc(53+(k%3)*7),i*4+3+k/8,(.055+.004*k)*level,(-1)**k*.36)
            t=time(B*2);x=band(rng.normal(size=len(t)),650,4500)*np.linspace(0,.7,len(t))**2
            add(motion,fade(x,.01,.018),i*4+2,.038*level,.05)
    if silent:
        if i==17:
            add(focus,glass(73,1.08),i*4+2.5,.145,0)
        if i==33:
            # the isolated heartbeat is quieter than surrounding music
            add(bass,pulse(30,.9),i*4+1.7,.24)
            add(focus,glass(73,1.30),i*4+3,.125,0)
    if i>=46:
        add(focus,glass(73 if i==46 else 78,1.7),i*4,.085 if i==46 else .058,0)
    # high rain-like droplets are purely musical and don't compete with game sound
    if i not in (16,32) and i<46:
        for q in [1.5,3.25] if i%2 else [.75]:
            add(space,shimmer(81+(5 if i%3==0 else 0),.37),i*4+q,.012 if full else .018,-.67 if q<2 else .65)
def delay(bus,settings):
    out=bus.copy()
    for d,v in settings:
        k=int(SR*d);out[k:]+=bus[:-k,::-1]*v
    return out
# Soft widening and timed reflections. All synth/music, no engine/rain recordings.
focus=delay(focus,[(B*.75,.21),(B*1.5,.105),(B*2.25,.065),(.053,.045)])
motion=delay(motion,[(B*.75,.17),(B*1.5,.075),(.07,.05)])
t=np.arange(N)/SR
phase=t/B%1
d=1-.62*np.exp(-phase*B/.083)
gate=np.ones(N,dtype=np.float32)
def envelope(t0,t1,v):
    if t1<=t0:return
    k0=int(t0*SR);k1=int(t1*SR)
    gate[k0:k1]=v
# Deliberate sudden absence, then carry quiet focus tones in their own bus.
for i in (16,32):
    k=int(i*BAR*SR);n=int(.023*SR)
    gate[k-n:k]*=np.linspace(1,0,n)
    gate[k:int((i+2)*BAR*SR)]=0
    k2=int((i+2)*BAR*SR);n2=int(.12*SR)
    gate[k2:k2+n2]*=np.linspace(0,1,n2)
# leave first streak of room tone before second window nearly silent; then point light
focgate=np.ones(N,dtype=np.float32)
for i in (16,32):
    k=int(i*BAR*SR);n=int(.028*SR)
    focgate[k-n:k]=np.linspace(1,0,n)
    focgate[k:int((i+1)*BAR*SR)]=0
    k2=int((i+1)*BAR*SR);n2=int(.04*SR)
    focgate[k2:k2+n2]=np.linspace(0,1,n2)
# Heartbeat during silence separated, not washed by echo.
heart=np.zeros_like(bass);add(heart,pulse(30,.9),33*4+1.7,.13)
y=(kickbus+rhythm+(bass+space+motion)*d[:,None])*gate[:,None]+focus*focgate[:,None]*np.where(gate>.2,d,1)[:,None]+heart
# stable transients, no clipping and room for car audio
y=signal.sosfilt(signal.butter(2,30,'highpass',fs=SR,output='sos'),y,axis=0)
y=np.tanh(y*1.12)
# gentle broad upper shelf by blending a low-passed version, then final roll-off
warm=signal.sosfilt(signal.butter(2,3100,'lowpass',fs=SR,output='sos'),y,axis=0)
y=.83*y+.17*warm
y=signal.sosfilt(signal.butter(2,10500,'lowpass',fs=SR,output='sos'),y,axis=0)
y*=.79/np.max(np.abs(y))
end=int(SR*.65);y[-end:]*=np.linspace(1,0,end)[:,None]
write('ZONE_雨の残響_Warm_Trance_v3.wav',SR,np.int16(y*32767))
subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i','ZONE_雨の残響_Warm_Trance_v3.wav','-codec:a','libmp3lame','-b:a','256k','ZONE_雨の残響_Warm_Trance_v3.mp3'],check=True)
def rms(a,b):return 20*np.log10(max(np.sqrt(np.mean(y[int(a*BAR*SR):int(b*BAR*SR)]**2)),1e-9))
print(json.dumps({'name':'ZONE - 雨の残響','tempo':BPM,'duration':N/SR,'rms_dbfs':float(20*np.log10(np.sqrt(np.mean(y*y)))),'peak_dbfs':float(20*np.log10(np.max(np.abs(y)))),'zone_1_rms':rms(16,17),'zone_2_rms':rms(32,33),'drive_rms':rms(24,31)},ensure_ascii=False))
