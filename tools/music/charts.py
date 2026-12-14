"""Original charts. D is home. Left column is bass, right column is the keyboard."""
from studio import pitch

def chord(s):
    notes=[pitch(n) for n in s.split()]
    return notes[0],notes[1:]

VOICES={k:chord(s) for k,s in {
    'd':'D2 F3 A3 C4 E4',
    'dc':'C2 F3 A3 D4 E4',
    'g':'G1 F3 A3 Bb3 D4',
    'a':'A1 G3 C4 E4 B4',
    'b':'Bb1 F3 A3 C4 D4',
    'f':'F1 E3 G3 A3 C4',
    'e':'E2 G3 Bb3 D4 F4',
    'x':'A1 G3 Bb3 C#4 F4',
    'as':'A1 G3 B3 D4 E4',
    'A':'A1 G3 B3 C#4 F#4',
    'C':'C2 E3 A3 Bb3 D4',
    'F':'F1 A3 C4 Eb4 G4',
    'D':'D2 F#3 A3 C4 Eb4',
    'G':'G1 F3 A3 B3 E4',
    'E':'E2 G#3 B3 D4 F4',
    'eb':'Eb2 G3 Bb3 D4 F4',
    'ab':'Ab1 G3 Bb3 C4 Eb4',
    'db':'Db2 F3 Ab3 C4 Eb4',
    'em':'E2 G3 B3 D4 F#4',
    'dm6':'D2 F3 A3 B3 E4',
    'dm7':'D2 F#3 A3 C#4 E4',
    'B':'B1 A3 C4 D#4 G4',
}.items()}

# note[:length in sixteenths] / ~ for a scoop / ! for a sharper accent.
# A space in the melody is as important as an attack. The bar grid is 0–15.
CHARTS={
'H':('d b g x d C b as',[
'0:D5:3! 3:A4:2 6:C5:2 8:E5:3~ 11:D5:4',
'2:A4:2 4:F4:3 8:D4:2 11:F4 12:A4:3',
'0:Bb4:3~ 4:G4:2 7:D5:4! 12:C5:2 14:Bb4:2',
'0:A4:6 8:G4:2 10:F4 11:E4:2 14:C#4:2',
'0:D4:2 3:A4:2 6:C5:2 8:E5:4~ 13:D5:2',
'0:G5:3! 3:E5 4:D5:4 10:Bb4:2 12:A4:2 14:G4:2',
'0:F4:4 5:A4:2 7:C5:3~ 10:D5:2 12:F5:3',
'0:E5:6 8:D5:2 10:C#5:2 13:A4 14:C#5:2']),
'V':('g C f b e x d D',[
'2:D4:2 4:F4:2 7:A4:5~ 14:G4:2',
'0:E4:5 7:G4:2 9:Bb4 10:D5:3 14:C5:2',
'0:A4:4! 4:G4:2 7:E4:5 14:F4 15:G4',
'0:A4:6 8:F4:2 10:D4:3',
'0:G4:3 4:Bb4:2 7:D5:3 10:F5:4~',
'0:E5:2 2:C#5:2 5:Bb4:3 8:A4:6',
'0:F4:2 3:E4 4:D4:4 10:A4:2 12:C5:3',
'0:D5:5~ 7:C5:2 10:A4 11:F#4:3']),
'B':('eb F g as b g e x',[
'0:G4:7~ 8:F4:2 11:Bb4:3',
'0:A4:6 7:C5:3 10:Eb5:2 12:F5:3',
'0:D5:6! 8:Bb4:2 10:G4:4',
'0:A4:4 6:B4:2 8:D5:2 10:E5:5~',
'0:F5:4 6:D5:2 8:C5:3 12:A4:3',
'0:Bb4:6 6:A4:2 8:G4:3 11:D4:4',
'0:E4:2 3:G4:2 6:Bb4:2 8:D5:4 12:F5:3',
'0:E5:8! 10:C#5:2 12:A4:3']),
'C':('d d G G b x d x',[
'0:D5:2! 3:A4:2 6:C5:2 8:E5:2 10:D5:2 14:D5',
'0:C5:3 4:A4:2 7:F4:2 10:G4:2 12:A4:3',
'0:B4:2! 3:G4:2 6:A4:2 8:D5:3~ 12:E5:3',
'0:F5:2 3:D5:2 6:B4:2 8:A4:5',
'0:F5:3! 4:D5:2 7:C5:3 10:A4:2 12:Bb4:3',
'0:E5:4 6:C#5:2 8:Bb4:2 11:A4:4',
'0:D5:3 3:A4:2 6:C5:2 8:E5:2 10:F5:2 12:A5:3!',
'0:G5:3~ 4:E5:2 7:C#5:3 10:A4:2 12:C#5:3']),
'J':('dm6 G em A d G g x',[
'0:D4:2 3:F4 4:A4:2 7:E5:3 10:D5:3 14:B4:2',
'0:A4:4 6:G4 7:E4:3 11:D4 12:B3:2',
'0:E4:2 2:F#4 3:G4 4:B4:3 7:D5:2 10:F#5:4~',
'0:E5:2 2:C#5:2 5:B4 6:A4:3 11:G4:2 13:E4',
'0:F4:4 6:A4:2 8:C5:2 10:D5:3 14:E5 15:F5',
'0:G5:3~ 4:F5 5:E5:2 7:D5:3 10:B4:2 12:G4:2 14:F4:2',
'0:D4:2 2:F4 3:G4 4:Bb4:2 6:A4:2 8:G4:4 13:F4:2',
'0:E4:5 8:C#4:2 10:E4:2 12:A4:2 14:C#5:2']),
'L':('b a ab g eb db e x',[
'0:F5:6~ 8:E5:2 10:D5:4',
'0:C5:4 6:E5:2 8:A4:6',
'0:G4:6 7:Ab4:2 9:C5:2 11:Eb5:4',
'0:D5:6 8:Bb4:4 12:G4:2',
'0:F4:4 6:G4:2 8:Bb4:6',
'0:Ab4:4 6:C5:2 8:Db5:5',
'0:D5:6 8:E5:3 12:F5:3',
'0:E5:8 9:C#5:2 12:A4:2']),
}
for key,(chords,mel) in list(CHARTS.items()):
    assert len(chords.split())==len(mel)==8
    CHARTS[key]=list(zip(chords.split(),mel))

def parse(s):
    for item in s.split():
        at,n,*d=item.rstrip('!~').split(':')
        yield int(at),pitch(n),int(d[0]) if d else 1,item[-1] if item[-1] in '!~' else ''
