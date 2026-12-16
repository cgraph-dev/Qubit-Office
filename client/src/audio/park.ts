// Lantern Pond. Thirty bars in D major, 120 bpm. One short bar is queued at
// a time so leaving the park or muting the street never leaves a loop behind.
const harmony = [
  [50,57,62,66], [47,54,59,62], [43,50,59,62], [45,52,57,61],
  [52,59,64,67], [42,49,57,62],
];
const changes = [0,1,2,3,0,5,4,3,0,1,2,3,1,5,2,0,4,3,5,1,2,3,0,1,2,3,4,3,0,0];
const melody = [
  '246-5-42','1-2-4---','024-2-10','1---0-1-',
  '246-5-46','7-6-4---','542-1-02','1---4---',
  '6-5-4245','6-4-2---','420-2-45','1---0-12',
  '4-6-7-64','2-1-4---','025-4-21','0-------',
  '5-7-9-75','8-7-51--','467-6-42','4---2---',
  '0-2-4575','4-1-0-1-','246-5-42','1-2-4---',
  '024-2-10','1---4-56','754-2-10','1---4-1-','0---4-2-','0-------',
];
const notes = [62,64,66,67,69,71,73,74,76,78];
export function parkBar(index:number,play:(hz:number,offset:number,gain:number,length:number,voice:OscillatorType)=>void){
  const bar=index%changes.length;
  const chord=harmony[changes[bar]];
  const hz=(n:number)=>440*2**((n-69)/12);
  for(const [i,n] of [0,1,2,3,1,2,3,2].entries()){
    const at=i*.25;
    if(bar===29 && i>3) break;
    play(hz(chord[n]),at,n===0?.049:.021,n===0?.92:.36,'sine');
    const degree=melody[bar][i];
    if(degree==='-') continue;
    const pitch=notes[Number(degree)];
    play(hz(pitch),at,.04,i%2?.28:.59,'triangle');
    play(hz(pitch+12),at+.008,.017,.26,'sine');
    if(bar>=16 && bar<22) play(hz(pitch+12),at+.165,.011,.32,'triangle');
  }
}

// Answer the piano on strong beats. Leave two bars per phrase for breath.
export function parkVocal(index: number, sing: (frequency: number, at: number, duration: number) => void) {
  const bar = index % melody.length;
  if (bar < 2 || bar % 8 >= 6) return;
  const line = melody[bar];
  for (let beat = 0; beat < 8; beat += 2) {
    if (line[beat] === '-') continue;
    const midi = notes[Number(line[beat])] - 12;
    const held = beat < 6 && line[beat + 2] === '-';
    sing(440 * 2 ** ((midi - 69) / 12), beat / 4, held ? .85 : .42);
  }
}
