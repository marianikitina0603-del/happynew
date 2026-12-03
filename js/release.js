// Production manifest gate. No module is mounted before all five manifests pass.
import {ROOMS,REWARDS} from './host.js';
const same=(a,b)=>Array.isArray(a)&&a.length===b.length&&a.every((x,i)=>x===b[i]);
const safe=p=>typeof p==='string'&&/^[A-Za-z0-9_./-]+$/.test(p)&&!p.startsWith('/')&&!p.split('/').some(s=>s==='..'||s==='');
export async function verifyRelease(story,registry,bank,get){
 if(!same(story.enabledModules,ROOMS)||!same(story.rooms.map(r=>r.id),ROOMS))throw Error('Production: требуется ровно пять комнат в установленном порядке');
 if(bank.lessonId==='foundation-preview')throw Error('Технический банк не допускается в production');
 const manifests=new Map();
 for(const [i,id] of ROOMS.entries()){
  const m=await get(`./modules/${id}/manifest.json`),a=registry.actions.filter(x=>x.roomId===id);
  if(m.id!==id||m.version!=='1.4'||m.entry!=='module.js'||m.stylesheet!=='module.css'||m.rewardId!==REWARDS[i]||!same(m.tasks,a.map(x=>x.taskId))||!same(m.actions,a.map(x=>x.actionId))||a.length!==5)throw Error('Неверный manifest: '+id);
  const paths=[...(m.assets??[]),...(m.dependencies??[]),...(m.derivedAssets?.geometry?[m.derivedAssets.geometry]:[])];
  if(!Array.isArray(m.assets)||!m.assets.length||paths.some(p=>!safe(p)))throw Error('Неверные пути manifest: '+id);
  if(id==='solovey'&&m.musicPresetId!==story.musicPresetId)throw Error('Несовместимая партитура');
  if(id==='firebird'&&m.starMasterAsset!==story.starMasterAsset)throw Error('Несовместимый мастер звезды');
  manifests.set(id,m);
 }
 return manifests;
}
