// Display a sample in the settings page. Only Apply and Undo may change a live
// outfit, scene or size. The wardrobe clock is separate from the local shelf.
const xiPresetCss=String.raw`
.style-shelf{margin:0 0 9px;border:1px solid var(--line);background:#fff;border-radius:13px;padding:8px}
.style-shelf button{min-height:27px;font-weight:600;font-size:11px;border-radius:8px;line-height:1.4;color:#61478a;
 background:#f4effc;text-align:center;padding:4px 6px;min-width:0}
.style-shelf button:hover{box-shadow:inset 0 0 0 1px var(--accent)}
.style-shelf button:disabled{cursor:default;opacity:.55}
.style-shelf button[aria-pressed=true],.style-shelf .style-apply{background:var(--accent);color:white}
.style-shelf .style-delete{color:#9f4365;background:#fff1f4}
.style-tabs,.style-saved{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}
.style-saved{grid-template-columns:repeat(3,minmax(0,1fr));margin-top:6px}
.style-saved:empty{display:none}
.style-tabs button{padding:5px 1px}
.style-tabs canvas{display:block;width:37px;height:31px;margin:auto}
.style-sample{padding:7px;min-height:106px;border-radius:10px;display:flex;gap:6px;align-items:center;
 background:linear-gradient(125deg,var(--wash),#fff 110%);margin:7px 0}
.style-scene{position:relative;width:42%;flex:none;display:grid;place-items:center;min-height:92px}
.style-scene .look-figure{display:block;aspect-ratio:1;max-width:100%;height:auto;filter:drop-shadow(0 3px 3px #35245322)}
.style-scene .style-pet{position:absolute;width:42%;height:auto;bottom:0;right:-3%;filter:drop-shadow(0 2px 2px #39235540)}
.style-scene .scene-fx{--pet:90px}
.style-info{min-width:0;flex:1}
.style-info strong{display:block;color:var(--tone);font-size:14px}
.style-info small{display:block;font-size:11px;color:#564c66;line-height:1.5}
.style-commands{display:flex;gap:5px;flex-wrap:wrap}
.style-commands button{flex:1 1 auto}
.style-notice{color:#665483;font-size:11px;line-height:1.55;margin:6px 1px 0}
@container (max-width:310px){
 .wardrobe-tools{gap:4px}
 .wardrobe-tools button{padding:4px 5px;font-size:11px}
 .style-tabs{grid-template-columns:repeat(2,minmax(0,1fr))}
 .style-tabs canvas{display:inline-block;vertical-align:middle;width:24px;height:20px}
 .style-saved{grid-template-columns:repeat(2,minmax(0,1fr))}
 .style-sample{flex-direction:column;text-align:center}
 .style-scene{width:90px}
}
`;
function xiStyleShelf({parent,action,load,save,cards,scenes,readCurrent,apply,undo}){
  const storage='wear-styles-v1';
  const sceneMap=new Map([['auto','跟随服装'],['daylight','跟随时段'],...scenes,['off','无场景']]);
  const valid=s=>s&&typeof s.outfit==='string'&&Object.hasOwn(xiNewLooks,s.outfit)&&
    sceneMap.has(s.scene)&&typeof s.pal==='boolean'&&Number.isInteger(s.size)&&s.size>=56&&s.size<=240;
  const initial=load(storage,[]);
  const saved=Array.isArray(initial)?initial.filter(valid).slice(0,6):[];
  const samples=Object.keys(xiPartners).map(outfit=>({
    outfit,pal:true,size:110,scene:xiNewLooks[outfit].sky
  }));
  const box=el('section','style-shelf','',parent);
  box.hidden=true;
  box.setAttribute('aria-label','穿搭预设');
  const tabs=el('div','style-tabs','',box);
  const savedList=el('div','style-saved','',box);
  const sample=el('div','style-sample','',box);
  const stage=el('div','style-scene','',sample);
  const figure=el('canvas','look-figure','',stage);
  const companion=el('canvas','style-pet','',stage);
  const fx=el('span','scene-fx','',stage);fx.setAttribute('aria-hidden','true');
  const info=el('div','style-info','',sample);
  const title=el('strong','','',info);
  const look=el('small','','',info);
  const details=el('small','','',info);
  const dimensions=el('small','','',info);
  const buttons=el('div','style-commands','',box);
  const msg=el('div','style-notice','',box);
  msg.setAttribute('role','status');
  let item=null,before=null,confirm=false;
  const applyButton=action(buttons,'style-apply','应用搭配',()=>{
    if(!item)return;
    before=apply(item);
    restore.hidden=false;confirm=false;
    note('已应用。手选穿搭保留到下一换装时段。');
  });
  const keep=action(buttons,'style-save','保存当前',()=>{
    const v=readCurrent();
    if(!valid(v)){note('请重新选择服装和场景后再保存。');return}
    const same=saved.find(p=>Object.keys(v).every(k=>p[k]===v[k]));
    if(same){preview(same);note('这套搭配已保存。');return}
    if(saved.length>=6){note('已保存 6 套。请先删除一套，再保存。');return}
    saved.push(v);persist();
    preview(v);note('已保存当前穿搭，点击「应用搭配」即可恢复。');
  });
  const restore=action(buttons,'style-undo','撤销换装',()=>{
    if(!before)return;
    undo(before);before=null;restore.hidden=true;note('已恢复应用前的穿搭。');
  });
  const remove=action(buttons,'style-delete','删除',()=>{
    const i=saved.indexOf(item);
    if(i<0)return;
    if(!confirm){confirm=true;remove.textContent='确认删除';msg.textContent='再次点击仅移除这套预设，身上的穿搭不变。';return}
    saved.splice(i,1);persist();preview(saved[i]||saved.at(-1)||samples[0]);note('已移除这套预设。');
  });
  restore.hidden=true;
  function note(label){
    confirm=false;remove.textContent='删除';msg.textContent=label;
  }
  function persist(){save(storage,saved.map(p=>({...p})));drawSaved()}
  function drawSaved(){
    savedList.replaceChildren();
    for(const [i,s] of saved.entries()){
      const b=action(savedList,'',String(i+1)+' · '+xiNewLooks[s.outfit].name,()=>preview(s));
      b.dataset.saved=String(i);
    }
  }
  function portrait(){
    if(box.hidden||!item)return;
    const i=cards.findIndex(row=>row.key===item.outfit);
    const art=cards[i]?.icon.firstChild;
    figure.width=figure.height=224;
    figure.style.width=Math.round(53+46*(item.size-56)/184)+'%';
    if(!art?.naturalWidth)return;
    const w=art.naturalWidth/4,h=art.naturalHeight/3;
    figure.getContext('2d')?.drawImage(art,i%4*w,Math.floor(i/4)*h,w,h,0,0,224,224);
  }
  function preview(s){
    item=s;
    const p=s.pal?xiPartners[s.outfit]:null,costume=xiNewLooks[s.outfit];
    const sky=s.scene==='auto'?costume.sky:s.scene==='daylight'?xiDaylight(new Date().getHours()):s.scene;
    sample.style.setProperty('--wash',p?.wash||'#eee7fa');
    sample.style.setProperty('--tone',p?.tone||'#6f5399');
    title.textContent=p?.title||costume.name;
    look.textContent=p?costume.name+' · '+p.name:'不带伙伴';
    details.textContent=sceneMap.get(s.scene);
    dimensions.textContent=s.size+' px'+(p?' · '+p.trick:'');
    portrait();
    companion.hidden=!p;
    if(p)xiPalPainter(companion,s.outfit)?.('idle',0,'',0);
    fx.replaceChildren();fx.dataset.sky=sky;
    if(sky!=='off'&&!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches){
      for(let i=0;i<6;i++){
        const n=el('i','',({rain:'╱',snow:'❄',stars:'✦',osmanthus:'✿',meadow:'❀',sugar:'♡',sunrise:'☀',petals:'❀'})[sky]||'',fx);
        n.style.setProperty('--delay',i*85+'ms');n.style.setProperty('--start',i*16+'%');
        n.style.left=[10,78,3,85,14,67][i]+'%';
        n.style.top=((['foxfire','clouds','firefly','pearls','dream','foam'].includes(sky)?62:0)+i*7%23)+'%';
      }
    }
    for(const b of tabs.children)b.setAttribute('aria-pressed',String(samples[+b.dataset.sample]===item));
    for(const b of savedList.children)b.setAttribute('aria-pressed',String(saved[+b.dataset.saved]===item));
    remove.hidden=!saved.includes(item);
    applyButton.setAttribute('aria-label','应用搭配 · '+costume.name);
    note('点选只预览。「保存当前」记录身上的搭配，最多 6 套。');
  }
  function show(yes){
    box.hidden=!yes;
    if(!yes){confirm=false;fx.replaceChildren();return}
    if(!tabs.childElementCount){
      for(const [i,s] of samples.entries()){
        const p=xiPartners[s.outfit],b=action(tabs,'','',()=>preview(s));
        b.dataset.sample=String(i);b.title='预览'+p.title;
        xiPalPainter(el('canvas','','',b),s.outfit)?.('idle',0,'',0);
        el('span','',p.name,b);
      }
      drawSaved();
    }
    preview(item||samples.find(s=>s.outfit===readCurrent().outfit)||samples[0]);
  }
  return {show,portrait};
}
