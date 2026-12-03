// Read-only presentation of inventory derived by the host. No writes or new rewards.
const prop=name=>'assets/props/'+name+'.webp';
const rewardArt={
 bayun:{asset:prop('bayun_folder'),badge:prop('bayun_seal')},
 auka:{asset:prop('bayun_paper'),badge:prop('auka_diorama')},
 solovey:{asset:prop('bayun_paper'),badge:prop('solovey_smallbells')},
 firebird:{asset:prop('firebird_certificate')},
 koschei:{asset:prop('bayun_paper'),badge:prop('koschei_gifts_decor')}
};
const gifts={
 gift_apple:'Молодильное яблоко',
 gift_mirror:'Волшебное зеркало',
 gift_tablecloth:'Скатерть-самобранка',
 gift_boots:'Сапоги-скороходы',
 gift_yarn:'Клубок-путеводитель'
};
export function inventoryEntries(story,derived){
 const entries=[
  {id:'key',title:'Ключ',asset:prop('hut_key')},
  {id:'rulebook',title:'Лесной устав',asset:prop('rulebook')}
 ];
 for(const room of story.rooms){
  if(derived.complete.includes(room.id)&&Object.hasOwn(rewardArt,room.id)){
   entries.push({id:room.id,title:room.reward,...rewardArt[room.id]});
  }
 }
 for(const id of new Set(derived.results.koschei.placedGiftIds)){
  if(Object.hasOwn(gifts,id))entries.push({id,title:gifts[id],asset:prop(id)});
 }
 return entries;
}
