"""夜班搭档 / Night Partners. A twelve-bar picture cue for the vertical cut."""
import subprocess

import numpy as np
from scipy import signal
import soundfile as sf

from band import TAU, norm, seconds, pluck
from ensemble import Session, notes
from nightline import drum, answer, blow
from studio import FFMPEG, ROOT, SR, filt, frames, hz, master, pitch, shape


# The cat takes the same rhythm into the major mode, F to F# and C to B.
CALL = 'D5:3! A4:2. -:1 E5:4! F5:1 E5:1 C5:2 D5:2'
PAWS = 'D5:3! A4:2 -:1 E5:4 F#5:1 E5:1 B4:2 D5:2'
CUT = 'd d7 G x D G Eb C Bb X d7 D'


def relay(m, b, step, note, gain):
    """The tubular bell excites a pair of slightly detuned electric tines."""
    t = seconds(1.17)
    z = TAU*hz(note)*t
    ring = np.sin(z+.84*np.sin(3.01*z)*np.exp(-t*17))
    ring += .25*np.sin(z*2.004+.5)+.12*np.sin(z*5.17)*np.exp(-t*9)
    y = shape(norm(ring*np.exp(-t*4)), .002, .12)
    at = m.at(b, step)
    m.tone('bell', at, note, 1.21, gain*.65, -.18, .7, tight=True)
    m.put(at, y, gain, .14, .55)
    m.put(at+.375, y, gain*.18, -.58, .83)


def motor(m, b, line, kicks, snare, *, stop=16, power=1):
    """Bass chart in sixteenths. A > gives the pickup a short slide."""
    for token in line.split():
        s, key, d = token.strip('>').split('/')
        s, n, d = int(s), pitch(key), float(d)*m.unit
        gain = power*(.55 if s == 0 else .45 if s in kicks else .34)
        x = pluck(n, 1, -.25 if token.endswith('>') else 0)[:frames(d+.037)].copy()
        # Accelerating motor above the dry direct signal. The two upper
        # harmonics feed a parallel, overdriven amp that opens on each pick.
        t = np.arange(len(x))/SR
        z = TAU*hz(n)*(t+.0011*(1-np.exp(-t/.032)))
        rotor = np.sin(z*2+.8*np.sin(3*z)*np.exp(-t*18))+.43*np.sin(3*z)
        amp = filt(np.tanh(2.8*(rotor+.38*x)), 92, 1990)
        y = x+.62*amp*np.exp(-t*3.1)+.47*np.sin(z)*np.exp(-t*1.34)
        if s in kicks:
            y *= 1-.64*np.exp(-t*21)
        m.put(m.at(b, s)+.005, shape(y, .002, .062), gain, 0, .064)
    for s in kicks:
        drum(m, b, s, 'K', power*(.91 if not s else .76))
    for s in snare:
        drum(m, b, s, 'S', power*.58, .04)
        m.hit('slapstick_quiet1', m.at(b,s)+.025, power*.14, -.3, .35, 1.1, .2)
    for s in range(stop):
        if s % 2:
            drum(m, b, s, 'm', power*(.064 if s%4 == 3 else .042), .53)
        else:
            k = 'o' if s == 14 or (b%2 and s == 6) else 'H' if s%4 else 'h'
            drum(m, b, s, k, power*{'h':.069, 'H':.109, 'o':.113}[k], -.4)
    for s in (3, 9, 15):
        if s < stop and s not in kicks:
            drum(m, b, s, 'g', .126*power, -.19)


def chops(m, b, pattern, gain):
    root, _, lo, mid, hi, top = m.voices[b]
    for s in pattern:
        m.play('cshort', b, s, root+12, 2.3, gain*1.28, .33, wet=.32)
        m.play('vshort', b, s, hi, 1.78, gain, -.53, wet=.37)
        m.play('hornstab', b, s, mid, 2.48, gain*.82, -.27, wet=.48)
        m.play('blast', b, s, lo, 2.43, gain*.81, .29, wet=.47)
        m.play('keys', b, s, top, 1.14, gain*.76, .44, v=2)


def wings(m):
    for s, n, g in [(0,'D5',.385), (3,'A4',.321), (6,'E5',.39)]:
        relay(m, 0, s, n, g)
        m.play('piano', 0, s, pitch(n)-12, 5, .257, -.08, v=2)
    m.boom(0, .78, 1.77, 'D2', .78)
    m.hit('BrakeDrum1_Hammer', 0, .123, .32, .77, .71, 1.05)
    m.play('trem', 0, 1, 'A4', 13, .122, -.43, attack=.68, swell=.64)
    for j, key in enumerate(['F4','E4','C4','D4']):
        s = [10,11,12,14][j]
        answer(m, 0, key, s, 1.3, .184+.026*j, .29)
        drum(m, 0, s, 'g' if j<2 else '2', .19+.061*j, -.32+j*.19)
    m.rise(1, .83, .176)
    blow(m, 1, g=.72)
    m.crash(1, 0, .145)
    line = CALL+''' |
        B4:2. D5:1 E5:3! -:1 D5:1 G5:3 F5:1 E5:2 D5:2 |
        C#5:3! Bb4:1 A4:2 E5:2 G5:1 E5:1 C#5:1 Bb4:1 A4:2 -:2
    '''
    m.phrase(1, 'violin', line, [.363,.342,.366], -.16, v=2)
    m.phrase(1, 'mute', line, [.172,.202,.15], .23, -12)
    for j, key in enumerate(['D5','A4','E5']):
        m.play('vshort', 1, 3*j, key, 2, .209, -.42)
    motor(m, 1, '0/D2/3 3/D3/1 5/A2/1 6/D2/3 10/C3/1 11/D3/2 14/F2/2>',
          (0,3,6,10,14), (4,12))
    motor(m, 2, '0/G1/4 5/G2/1 6/G1/2 8/D2/2 11/G2/1 12/G1/2 15/Ab1/1>',
          (0,6,8,11,15), (4,12))
    motor(m, 3, '0/A1/3 3/A2/1 6/E2/2 8/A1/3 12/A2/1',
          (0,3,6,8,12), (4,12), stop=13)
    for b, pattern in [(1,(0,3,6)), (2,(0,3,6)), (3,(0,6,12))]:
        chops(m, b, pattern, .184)
        for i, s in enumerate(pattern):
            m.hit('Ratchet1', m.at(b,s), .079+.016*i, (-1)**b*.41, .21, 1.21+.18*i, .129)
    m.hit('Anvil_Hit1', 4, .156, -.26, .43, .88, .65, hi=5700)
    m.boom(4, .52, .98, 'G1', .91)
    m.chord('keys', 1, 11, 2, .137, v=2)
    m.chord('keys', 2, 10, 3, .156, v=2)
    # The harp runs contrary to the falling fiddle on the fan of cards.
    for i, key in enumerate('A3 C#4 E4 G4 Bb4 C#5 E5 G5'.split()):
        m.play('harp', 3, 8+i*.59, key, 2.9, .168, -.64+i*.18)
    m.hit('wood_click_mp', 7.57, .18, .28, .32, .8, .17)


def whiskers(m):
    line = PAWS+' | G5:2! -:1 D5:2 B4:1 D5:3 -:1 E5:1 D5:1 B4:2 Bb4:2'
    m.phrase(4, 'vpizz', line, .376, -.25, v=2)
    m.phrase(4, 'clarinet', line, .185, .15, -12)
    for b in (4,5):
        root, fifth = m.voices[b][:2]
        for s, n, d in [(0,root,4), (6,fifth,2), (8,root,2), (11,root+12,2)]:
            m.tone('bpizz', m.at(b,s), n, m.unit*d, .362, -.06, .26, v=3)
            m.play('cpizz', b, s, n+12, d, .21, .38)
            if s in (0,8):
                drum(m, b, s, 'k', .43)
        for s in ((3,9,14) if b == 4 else (3,9)):
            m.chord('keys', b, s, 1.44, .147, roll=.008)
        for s in (4,12):
            drum(m, b, s, 'r', .206, .37)
        for s in range(2,16,4):
            drum(m, b, s, 'm', .091, -.52)
    for s, n in [(6,'E5'), (10,'F#5'), (11,'E5')]:
        m.play('box', 4, s, n, 3, .204, .29)
    m.play('box', 5, 0, 'G5', 4, .22, .29)
    # The blink closes on G minor, two sixteenths ahead of the iris.
    for n in ['G3','Bb3','D4']:
        m.play('keys', 5, 14, n, 1.35, .126)
    for s, rate in [(12,1.31), (14,.97)]:
        m.hit('wood_click_pp', m.at(5,s), .117, -.31, .23, rate, .154)
    m.rise(6, .76, .229)
    m.hit('Snare2-rollSN_v5', 11.36, .22, -.26, .44, 1.18, .604, attack=.58, release=.029)


def iris(m):
    # Side-slip to Eb. Eight unevenly spaced entrances fan out in stereo.
    for j, n in enumerate('Eb3 Bb3 D4 F4 G4 A4 Bb4 D5'.split()):
        s = [0,3,5,7,9,10,11,12][j]
        pan = (-1)**j*(.21+.061*j)
        m.play('trem' if j>2 else 'cello', 6, s, n, 16-s, .139, pan, swell=.47)
        m.play('vshort' if j>2 else 'cshort', 6, s, n, 2.2, .207, pan)
    for b, g in [(6,.94), (7,.69), (8,.87), (9,.74)]:
        blow(m, b, g=g)
        m.crash(b, 0, .172*g)
    m.hit('gongHit_f', 12.013, .215, -.26, .62, .72, 1.79)
    m.play('sub', 6, 0, 'Eb1', 13, .43)
    m.phrase(6, 'brass', 'Eb3:6! Bb2:3 F3:7 | G3:6 E3:2 C3:6 -:2', .282, .18, v=3)
    m.phrase(6, 'horn', 'Eb4:6! Bb3:3 F4:7 | G4:6 E4:2 C4:6 -:2', .233, -.24, v=3)
    motor(m, 6, '0/Eb2/6 6/Bb1/3 9/Eb2/4 14/D2/2>', (0,6,9,14), (8,), power=.86)
    motor(m, 7, '0/C2/3 3/C3/2 5/G2/1 6/C2/2 8/C2/2 11/C3/2 14/G2/2',
          (0,3,6,8,11,14), (4,12))
    motor(m, 8, '0/Bb1/4 4/Bb2/1 6/F2/2 8/Bb1/3 11/Bb2/2 14/Bb1/2',
          (0,4,6,8,11,14), (4,12))
    motor(m, 9, '0/A1/3 3/E2/2 6/A2/2 8/A1/2 10/A2/1 11/A1/2 14/C#2/2>',
          (0,3,6,8,11,14), (4,12))
    line = '''
        E5:3! G5:1 E5:2 D5:2 Bb4:2 C5:1 D5:1 E5:2 G5:2 |
        A5:3! F5:2 -:1 C6:4 D6:1 C6:1 A5:2 F5:2 |
        E5:3! C#5:1 A4:2 G5:3 F5:1 E5:2 C#5:2 A4:2
    '''
    m.phrase(7, 'violin', line, [.328,.296,.324], -.32, v=2)
    m.phrase(7, 'trumpet', line, [.217,.26,.231], .14, -12, v=2)
    for b, pattern in [(7,(0,3,6,11)), (8,(0,3,6,11)), (9,(0,6,8,12))]:
        chops(m, b, pattern, .201)
    for i, s in enumerate([10,11,12,13,13.5,14,15]):
        drum(m, 9, s, 'g1S1223'[i], .186+.044*i, -.47+i*.15)
    m.rise(8, 1.21, .169)


def partners(m):
    # Pizzicato interrupts the engineer's answer. Both arrive on D together.
    m.phrase(10, 'violin', 'D5:3! A4:2. -:1 E5:4 -:6', .369, -.21, v=2)
    m.phrase(10, 'vpizz', '-:6 E5:4 F5:1 E5:1 C5:2 -:2', .356, .24, v=2)
    m.phrase(10, 'mute', '-:10 F4:1 E4:1 C4:2 -:2', .226, .08)
    motor(m, 10, '0/D2/3 3/A2/2 6/D2/4 12/C2/1', (0,3,6,12), (4,12), stop=13)
    chops(m, 10, (0,3,6), .18)
    m.chord('keys', 10, 6, 4, .17, v=2)
    m.rise(11, .45, .154)
    blow(m, 11, g=1.09)
    m.boom(22, .92, .78, 'D1', 1.32)
    m.hit('susCymb1-hit_mp', 22, .19, .42, .31, 1.34, .611)
    chops(m, 11, (0,), .31)
    m.chord('piano', 11, 0, 5, .245, roll=.005, v=2)
    relay(m, 11, 0, 'D5', .289)
    for i, n, g, p in [('horn','D4',.261,-.33), ('trumpet','A4',.197,.16),
                       ('violin','D5',.251,-.41), ('cpizz','D3',.276,.39)]:
        m.play(i, 11, 0, n, 4.22, g, p, v=2)


def render():
    m = Session(CUT, 120, 7912, False)
    m.voices[2] = notes('G1 D2 F3 B3 D4 E4')
    m.voices[4] = m.voices[11] = notes('D2 A2 F#3 A3 B3 E4')
    m.voices[7] = notes('C2 G2 E3 G3 Bb3 D4')
    wings(m)
    whiskers(m)
    iris(m)
    partners(m)
    rides = [(0,1), (1.46,.74), (2,.15), (7.5,.17), (7.72,-7),
             (7.98,-7), (8,.88), (11.72,.66), (11.95,-3), (12,1.47),
             (13.8,.29), (14,.52), (16,.74), (19.95,.81), (20,.06),
             (21.52,.19), (21.84,-6), (21.98,-6), (22,1.64), (22.53,.4),
             (22.94,-7), (23.6,-16)]
    y = np.tanh(m.finish(.46, 2.37)*.224)/.224
    mix = master(shape(y, .0016, .56), -16, rides=rides)
    out = signal.resample_poly(mix, 160, 147, axis=0)
    assert out.shape == (1_152_000, 2)
    dest = ROOT/'film/partners-score.wav'
    sf.write(dest, shape(out, .0004, .136), 48000, subtype='PCM_24')
    result = subprocess.run([FFMPEG, '-hide_banner', '-nostats', '-i', str(dest),
        '-af', 'ebur128=peak=true:framelog=verbose', '-f', 'null', '-'],
        check=True, capture_output=True, text=True)
    print(sf.info(dest))
    print(result.stderr.split('Summary:')[-1])


if __name__ == '__main__':
    render()
