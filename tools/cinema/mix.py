"""Printmaster for the Station 79 trailer. The gameplay's cue list is
sampled before browser scheduling, so slowed footage retains sync.
"""
import sys, json, subprocess
from chapters import BASE, WORK, SECONDS, FRAMES, FPS, edit
import numpy as np
import soundfile as sf
from scipy import ndimage
from soundstage import FF, HZ, at, air, thump, foley, room, decode, meter, db, smooth

def main():
    folder=WORK/(sys.argv[1] if len(sys.argv)>1 else 'raw')
    shots=[json.loads((folder/(s['key']+'.json')).read_text()) for s in edit['shots']]
    end=0
    source=subprocess.check_output(['node','--input-type=module','-e',
        'import {verifiedCaptureHash} from "./tools/pack.mjs"; console.log(verifiedCaptureHash())'],
        text=True,cwd=BASE).strip()
    for s in shots:
        assert s['lo']==end and s['hash']==source,s['key']
        end=s['hi']
    assert end==FRAMES
    music,f=sf.read(str(BASE/'film/midnight-score.wav'),dtype='float32')
    assert f==HZ and len(music)==at(SECONDS) and music.shape[1]==2
    cues=[c for s in shots for c in s['cues']]
    count=len(cues)
    # Every entry before this point was emitted by the live UI, tabletop or
    # fight director. Accent the camera choreography with the game's palette.
    for t,k,pan,gain,speed in [
        (.06,'rain',-.11,-8,.9),(.14,'arrive',.2,-6,1.02),
        (2.76,'splitflap',-.46,-3,.76),(3.53,'watch',-.14,0,.88),(4.01,'watch',.18,-1,.81),
        (4.54,'watch',.33,-3,.77),(5.85,'deep',.21,-6,.89),(8.08,'mech',-.1,-4,.8),
        (9.32,'rail',.23,-3,.81),(10.48,'focus',.27,-2,.95),
        (10.94,'deal',.52,-4,1.04),(11.13,'deal',.11,-5,1.16),(11.31,'deal',-.35,-6,1.28),
        (12.5,'sign',-.4,-8,1.08),(15.68,'ready',.09,-6,1.04),(17.81,'punch',.06,-7,1.23),
        (23.32,'focus',.4,-2,1.12),(25.14,'lantern',-.3,-4,1.36),(28.42,'rail',.18,-1,.77),
        (29.59,'deploy',0,-4,.94),(31.24,'select',.1,-5,1.24),
        (31.82,'battle',.11,-5,.87),(33.8,'fire',.35,-7,1.23),
        (37.94,'swarm',-.4,-2,.73),(38.12,'swarm',.37,-5,.95),
        (40.62,'dragon',.24,-4,.79),(42.61,'mech',-.22,-3,.74),(44.38,'ice',.12,-5,.79),
        (46.48,'glass',.44,-6,.73),(47.54,'rain',-.3,-8,.76),
        (47.89,'splitflap',-.28,-4,.81),(48.1,'deal',-.34,-3,1.21),(48.26,'deal',.06,-2,1.13),
        (48.42,'deal',.29,-1,1.05),(50.49,'sign',.13,-4,.93),(51.26,'beast',.49,-7,.79),
        (54.93,'tear',-.18,-3,.88),(55.19,'depart',.27,-4,1.25),(57.92,'oar',-.2,-6,1.31),
        (58.62,'deep',.35,-6,.81),(59.46,'open',-.33,-6,.9),
        (64.92,'slam',.22,-8,1.12),(67.49,'ice',-.42,-5,.74),
        (68.94,'battle',.08,-6,1.14),(71.36,'slip',.09,-4,.82),(71.89,'combo',-.19,-4,.85),
        (76.68,'focus',-.15,-3,.84),(79.36,'anomaly',0,-4,.76),
        (80.51,'slam',-.04,-4,.68),(82.17,'watch',0,-3,.82),(86.36,'gold',.27,-7,.78),
        (87.5,'splitflap',-.31,-5,.91),(90,'sign',-.22,-7,.91)]:
        cues.append(dict(t=t,name=k,pan=pan,trim=gain,vol=1,rate=speed))
    # Render the counter from its pre-encode stereo instruments. The times
    # come from actual sliding fingers, arms and armor in the recorded UI.
    sys.path.insert(0,str(BASE))
    from tools.music.foyer import render as counter_stem
    counter=[]
    for event in cues:
        if event.get('bank')!='foyer':
            continue
        t,name=event['t'],event['name']
        trim={'purr':2.6,'part':1.8,'unfurl':1.1,'snare':2.7,'strain':1.2,
              'fold':1.9,'guard':2.6,'foil':-4.1,'tick':-3.5,'ticket':-4.}[name]
        # The final credit is quiet enough for the still and the logo.
        if t>90:
            trim-=2.9
        if name=='guard':
            t+=.141
        if name=='purr' and 8<t<9:
            trim-=4.8
        side={'strain':-.16,'snare':-.19,'guard':.38,'fold':.29}.get(name,event['pan'])
        counter.append((t,name,event['vol']*db(trim),side))
    fx=foley([e for e in cues if e.get('bank')!='foyer'],edit,SECONDS)
    effects=counter_stem(counter,SECONDS,rate=HZ)
    assert effects.shape==fx.shape and np.isfinite(effects).all() and abs(effects).max()>.045
    fx+=effects
    print('Counter',len(counter),'events',meter(effects))
    # Start the whoosh before the cut. Its peak crosses with the punched strip.
    passes=[(3,.68,-32),(5,.51,-34),(5.96,.72,-33),(8,.67,-31),(11,.84,-30),
        (13.5,.46,-31),(16,.68,-31),(18,.51,-30),(21,.41,-34),
        (22.5,.55,-31.5),(25,.58,-32),(27,.69,-32),(28.56,.42,-35),
        (30,.44,-34),(31.5,.7,-29),(33,.44,-32.5),(34,.48,-33),(35.5,.78,-32),
        (38,.61,-30),(39.5,.64,-31),(40.83,1.02,-33),(42,.53,-30),
        (44,.67,-33),(45.5,.58,-33),(47.5,.73,-32),(50.5,.57,-34),(52.5,.6,-34),
        (55.5,1.12,-31),(58,.69,-33),(60,.74,-31),(61,.37,-35),(62,.36,-34),
        (62.5,.34,-33),(63,.36,-33),(63.5,.43,-32),(64,.61,-30),
        (66.5,.81,-31),(69,.69,-31),(71,.44,-33.5),(72.5,.71,-31),
        (74.5,.66,-31),(76,.58,-32),(78.5,.64,-33),(79.81,.99,-29),
        (80.51,.49,-30.5),(81.5,.78,-30),(87.5,.77,-32)]
    for i,(t,d,gain) in enumerate(passes):air(fx,t-d*.54,d,gain,1 if i%2 else -1)
    for t,level,base in [(2.99,-25,46),(5.93,-20,48),(8,-21,52),(11.03,-22,56),
            (13.52,-23,43),(16,-21,42),(21.48,-22,48),(27.73,-21,49),
            (32,-21,42),(33,-20,48),(36,-19,51),(38.53,-21,47),(40,-18.4,44),
            (42.5,-22,49),(44.41,-17.5,44),(46,-19,51),(47.48,-24,40),
            (54.34,-23,56),(55.5,-21,51),(60,-21,48),(63.52,-20,53),
            (64.91,-18,46),(67.78,-20,48),(69,-22,44),(70.25,-18,50),
            (71.97,-20,49),(73,-19,45),(75.5,-20,47),(76,-18.8,39),
            (77,-20,42),(78,-19,47),(79,-18.8,52),(80.5,-15.9,41),(81.99,-18,49),
            (84,-18.5,46),(87.5,-20,44),(90,-24,45)]:
        thump(fx,t,level,base)
    room(fx)
    # Exactly one beat pair with no score or foley. The clock is silent.
    fx[at(82.76):at(83)]*=smooth(np.linspace(1,0,at(.24),endpoint=False))[:,None]
    fx[at(83):at(84)]=0
    fx[-at(.55):]*=smooth(np.linspace(1,0,at(.55)))[:,None]
    # A limited amount of linked sidechain reduction keeps the bell motif clear.
    energy=(np.mean(fx.reshape(-1,480*2)**2,axis=1))**.5
    envelope=ndimage.gaussian_filter1d(ndimage.maximum_filter1d(energy,14),11)
    duck=np.interp(np.arange(len(fx)),np.arange(len(energy))*480,1.-np.minimum(.29,1.83*envelope))
    pre=music*duck[:,None]+fx*.87
    print('Score and effects',meter(music),meter(fx))
    # Look-ahead limiter with a linked stereo detector, no extra song compression.
    total=pre*db(-14.8-meter(pre)[0])
    peak=ndimage.maximum_filter1d(np.max(np.abs(total),axis=1),at(.042))
    coeff=ndimage.gaussian_filter1d(np.minimum(1.,.783/np.maximum(.01,peak[::32])),11)
    output=total*np.interp(np.arange(len(total)),np.arange(len(coeff))*32,coeff)[:,None]
    output=np.clip(output,-.801,.801)
    assert np.abs(output[at(83):at(84)]).max()<1e-6
    print('Final mix (LUFS-I / LU / dBTP)',meter(output),'Stereo correlation',round(np.corrcoef(output.T)[1,0],3))
    print(count,'runtime events,',len(cues)-count,'editorial cues,',len(passes),'camera swells')
    sf.write(str(folder.parent/('trailer.wav' if folder.name=='raw' else 'monitor.wav')),output,HZ,subtype='PCM_24')
    (WORK/('mix.json' if folder.name=='raw' else 'monitor.json')).write_text(json.dumps(cues,indent=2)+'\n')

if __name__=='__main__': main()


