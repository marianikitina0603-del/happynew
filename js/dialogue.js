// Presentation only: keep the original story.json and host contracts unchanged.
export function parseDialogue(blocks) {
  const turns=[];
  const marker=/(?:^|[ \t]+)(Яга(?: \(в зеркале\))?|Кот Баюн|Баюн(?: предъявляет СМ-01)?|Игрок|Аука|Соловей(?:-разбойник)?|Жар-птица|Кощей(?: \(записка\))?|Все):[ \t]*(?:—[ \t]*)?/gu;
  const add=(speaker,text)=>{text=text.trim();if(text)turns.push({speaker,text})};
  for(const block of blocks){
    for(const line of block.split('\n')){
      const matches=[...line.matchAll(marker)];
      if(!matches.length){add('',line);continue}
      add('',line.slice(0,matches[0].index));
      for(let i=0;i<matches.length;i++){
        const m=matches[i];let speaker=m[1];
        if(speaker==='Баюн предъявляет СМ-01'){add('','Баюн предъявляет СМ-01.');speaker='Баюн'}
        add(speaker,line.slice(m.index+m[0].length,matches[i+1]?.index??line.length));
      }
    }
  }
  return turns;
}
const portraits={
  "Яга": "yaga_vacation",
  "Кот Баюн": "bayun_idle",
  "Баюн": "bayun_idle",
  "Аука": "auka_idle",
  "Соловей": "solovey_idle",
  "Соловей-разбойник": "solovey_idle",
  "Жар-птица": "firebird_idle",
  "Кощей": "koschei_idle"
};
export function portraitFor(speaker){const id=portraits[speaker.replace(/ \([^)]*\)$/u,'')];return id?'assets/characters/'+id+'.webp':null}
