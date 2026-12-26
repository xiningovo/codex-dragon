// Display a sample in the settings page. Only Apply and Undo may change a live
// outfit, scene or size. The wardrobe clock is separate from the local shelf.
const xiPresetCss=String.raw`
.style-shelf{margin:0 0 9px;border:1px solid var(--line);background:#fff;border-radius:13px;padding:8px}
.style-shelf button{min-height:27px;font-weight:600;font-size:11px;border-radius:8px;line-height:1.4;color:#61478a;
 background:#f4effc;text-align:center;padding:4px 6px;min-width:0}
.style-shelf button:enabled:hover{box-shadow:inset 0 0 0 1px var(--accent)}
.style-shelf button:disabled{cursor:default;opacity:.55}
.style-shelf button[aria-pressed=true],.style-shelf .style-apply{background:var(--accent);color:white}
.style-shelf .style-delete{color:#9f4365;background:#fff1f4}
.style-tabs,.style-saved{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}
.style-caption{display:flex;align-items:center;justify-content:space-between;font-size:11.5px;color:#54436b;margin:0 1px 5px}
.style-caption span{color:var(--quiet);font-size:11px}
.style-personal{margin-top:9px}
.style-saved{grid-template-columns:repeat(3,minmax(0,1fr))}
.style-saved button{background:#f6f5fa;color:#56436e}
.style-saved span,.style-saved small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.style-saved small{font-size:10px;color:inherit;font-weight:400}
.style-saved [data-pinned=true] span:before{content:"↑ ";font-weight:800}
.style-editor{margin-top:6px;padding:7px;border:1px solid var(--line);border-radius:10px}
.style-editor .style-commands+.style-commands{margin-top:5px}
.style-editor input{font:inherit;border:1px solid #d8cdeb;border-radius:7px;color:var(--ink);background:#fff;
 user-select:text;width:0;min-width:70px;flex:4 1 100px;padding:4px 7px;height:28px}
.style-editor small{margin-top:4px}
.style-saved:empty{display:none}
.style-tabs button{padding:5px 1px}
.style-tabs canvas{display:block;width:37px;height:31px;margin:auto}
.style-sample{border-radius:10px;overflow:hidden;background:linear-gradient(125deg,var(--wash),#fff 110%);margin:7px 0}
.style-portrait{display:flex;gap:6px;align-items:center;padding:5px 7px}
.style-sample .rim-window{height:auto;aspect-ratio:6/1;border-radius:0}
.style-sample .style-weather{padding:0 7px 6px;font-weight:600;color:#594979}
.style-capture{display:flex;align-items:center;gap:6px;margin-top:8px;padding-top:7px;border-top:1px solid var(--line)}
.style-capture label{display:flex;align-items:center;gap:4px;cursor:pointer;font-size:11.5px;flex:1}
.style-capture input{margin:0;accent-color:var(--accent);cursor:pointer}
.style-capture .style-save{flex:none;padding-inline:10px}
.style-scene{position:relative;width:42%;flex:none;display:grid;place-items:center;min-height:92px}
.style-scene .look-figure{display:block;aspect-ratio:1;max-width:100%;height:auto;filter:drop-shadow(0 3px 3px #35245322)}
.style-scene .style-pet{position:absolute;width:42%;height:auto;bottom:0;right:-3%;filter:drop-shadow(0 2px 2px #39235540)}
.style-scene .scene-fx{--pet:90px}
.style-info{min-width:0;flex:1}
.style-info strong{display:block;color:var(--tone);font-size:14px;overflow-wrap:anywhere}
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
 .style-scene{width:38%;min-height:74px}
 .style-scene .style-pet{width:50%}
 .style-capture{flex-wrap:wrap}
 .style-capture label{flex:auto}
}
`;
// Optional settings are a single group. A legacy or incomplete record must
// leave all five live preferences alone, including an explicit false.
function xiStyleRim(s){
  const {landscape,rimSeason,rimLight,rimLevel,roam}=s;
  const known=(list,key)=>typeof key==='string'&&Object.hasOwn(list,key);
  return typeof landscape==='boolean'&&typeof roam==='boolean'&&known(xiRimSeasons,rimSeason)&&
    known(xiRimLights,rimLight)&&known(xiRimLevels,rimLevel)?{landscape,rimSeason,rimLight,rimLevel,roam}:{};
}
const xiStyleName=v=>typeof v==='string'?v.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,16).replace(/[\ud800-\udbff]$/,''):'';
const xiSameStyle=(a,b)=>['outfit','pal','scene','size','landscape','rimSeason','rimLight','rimLevel','roam'].every(k=>a[k]===b[k]);
function xiStyleId(rows,seed){
  let id=seed,n=0;
  while(rows.some(r=>r.id===id))id=seed+'-'+(++n);
  return id;
}
function xiStyleRows(initial,valid){
  // Keep the v1 array readable by earlier releases. Assign old rows an id in
  // memory and save it with their first edit, never merely by opening the UI.
  const saved=[];
  for(const s of Array.isArray(initial)?initial:[]){
    if(!valid(s))continue;
    const row={outfit:s.outfit,pal:!!xiPartners[s.outfit]&&s.pal,scene:s.scene,size:s.size,...xiStyleRim(s)};
    if(saved.some(other=>xiSameStyle(row,other)))continue;
    const id=typeof s.id==='string'&&/^[a-z0-9_-]{1,48}$/i.test(s.id)&&!saved.some(r=>r.id===s.id)
      ?s.id:xiStyleId(saved,'legacy-'+saved.length);
    saved.push({...row,id,name:xiStyleName(s.name),pinned:s.pinned===true});
    if(saved.length===6)break;
  }
  return saved.sort((a,b)=>Number(b.pinned)-Number(a.pinned));
}
function xiStyleShelf({parent,action,load,save,cards,scenes,readCurrent,apply,undo}){
  const storage='wear-styles-v1';
  const sceneMap=new Map([['auto','跟随服装'],['daylight','跟随时段'],...scenes,['off','无场景']]);
  const valid=s=>s&&typeof s.outfit==='string'&&Object.hasOwn(xiNewLooks,s.outfit)&&
    sceneMap.has(s.scene)&&typeof s.pal==='boolean'&&Number.isInteger(s.size)&&s.size>=56&&s.size<=240;
  const saved=xiStyleRows(load(storage,[]),valid);
  const samples=Object.keys(xiPartners).map(outfit=>({
    outfit,pal:true,size:110,scene:xiNewLooks[outfit].sky
  }));
  const box=el('section','style-shelf','',parent);
  box.hidden=true;
  box.setAttribute('aria-label','穿搭预设');
  const heading=el('div','style-caption','',box);
  el('b','','内置搭配',heading);el('span','','点选只预览',heading);
  const tabs=el('div','style-tabs','',box);
  const own=el('div','style-caption style-personal','',box);
  el('b','','我的搭配',own);
  const count=el('span','','',own);
  const savedList=el('div','style-saved','',box);
  const sample=el('div','style-sample','',box);
  const portraitRow=el('div','style-portrait','',sample);
  const stage=el('div','style-scene','',portraitRow);
  const figure=el('canvas','look-figure','',stage);
  const companion=el('canvas','style-pet','',stage);
  const fx=el('span','scene-fx','',stage);fx.setAttribute('aria-hidden','true');
  const info=el('div','style-info','',portraitRow);
  const title=el('strong','','',info);
  const look=el('small','','',info);
  const details=el('small','','',info);
  const dimensions=el('small','','',info);
  const weather=el('small','style-weather','',sample);
  const strip=el('div','rim-window style-rim','',sample);
  const panorama=el('canvas','','',strip);
  panorama.setAttribute('aria-hidden','true');
  const buttons=el('div','style-commands','',box);
  const editor=el('div','style-editor','',box);
  editor.id='xi-style-editor';editor.hidden=true;
  const capture=el('div','style-capture','',box);
  const label=el('label','','',capture);
  const withRim=el('input','style-include-rim','',label);
  withRim.type='checkbox';
  el('span','','同时保存风景与散步',label);
  const msg=el('div','style-notice','',box);
  msg.setAttribute('role','status');
  let item=null,before=null,confirm=false;
  const applyButton=action(buttons,'style-apply','应用搭配',()=>{
    if(!item)return;
    const previous=apply(item);
    if(!previous){note('已经是这套搭配。');return}
    before=previous;
    restore.hidden=false;confirm=false;
    note('已应用。手选穿搭保留到下一换装时段。');
  });
  withRim.onchange=()=>note(withRim.checked?'下次保存时会记住当前风景与散步设置。':'下次只保存穿搭、伙伴、场景和大小。');
  action(capture,'style-save','保存当前',()=>{
    const v=readCurrent(withRim.checked);
    if(!valid(v)){note('请重新选择服装和场景后再保存。');return}
    const same=saved.find(p=>xiSameStyle(p,v));
    if(same){preview(same);note('这套搭配已保存。');return}
    if(saved.length>=6){note('已保存 6 套。请先删除一套，再保存。');return}
    Object.assign(v,{id:xiStyleId(saved,'local-'+Date.now().toString(36)),name:'',pinned:false});
    saved.push(v);persist();
    preview(v);note(withRim.checked?'已保存当前穿搭、风景和散步设置。':'已保存当前穿搭，不含风景与散步。');
  });
  const restore=action(buttons,'style-undo','撤销换装',()=>{
    if(!before)return;
    undo(before);before=null;restore.hidden=true;applyButton.focus({preventScroll:true});note('已恢复应用前的设置。');
  });
  const manage=action(buttons,'style-manage','管理',()=>{
    setEditor(editor.hidden);
    note(editor.hidden?'已收起管理选项。':'名称只保存在本机。留空可恢复默认名称。');
    if(!editor.hidden){input.focus();input.select()}
  });
  manage.setAttribute('aria-controls',editor.id);
  const naming=el('div','style-commands','',editor);
  const input=el('input','style-name','',naming);
  input.type='text';input.maxLength=16;input.autocomplete='off';input.spellcheck=false;
  input.setAttribute('aria-label','搭配名称，最多 16 个字');
  function rename(){
    if(!saved.includes(item))return;
    item.name=xiStyleName(input.value);
    input.value=item.name;
    persist();describe();
    note(item.name?'已保存名称。':'已恢复默认名称。');
  }
  action(naming,'style-rename','保存名称',rename);
  input.oninput=()=>note('名称只保存在本机，按回车保存。');
  input.onkeydown=e=>{
    e.stopPropagation();
    if(e.key==='Enter'&&!e.isComposing){e.preventDefault();rename()}
  };
  const ordering=el('div','style-commands','',editor);
  const pin=action(ordering,'style-pin','置顶',()=>{
    const i=saved.indexOf(item);
    if(i<0)return;
    saved.splice(i,1);item.pinned=!item.pinned;
    const dest=item.pinned?0:saved.filter(s=>s.pinned).length;
    saved.splice(dest,0,item);persist();
    note(item.pinned?'已移到置顶区首位。':'已取消置顶。');
  });
  const earlier=action(ordering,'style-earlier','前移',()=>move(-1));
  const later=action(ordering,'style-later','后移',()=>move(1));
  el('small','','置顶搭配排在前面，可在同一组内移动。',editor);
  function move(step){
    const i=saved.indexOf(item),j=i+step;
    if(i<0||saved[j]?.pinned!==item.pinned)return;
    [saved[i],saved[j]]=[saved[j],saved[i]];
    persist();note('已移到第 '+(j+1)+' 位。');
    if((step<0?earlier:later).disabled)(step<0?later:earlier).focus({preventScroll:true});
  }
  function setEditor(visible){
    editor.hidden=!visible;
    manage.setAttribute('aria-expanded',String(visible));
    manage.textContent=visible?'收起':'管理';
    input.value=visible?item.name:'';
    if(visible)input.placeholder=xiNewLooks[item.outfit].name;
  }
  const remove=action(buttons,'style-delete','删除',()=>{
    const i=saved.indexOf(item);
    if(i<0)return;
    if(!confirm){confirm=true;remove.textContent='确认删除';msg.textContent='再次点击仅移除这套预设，身上的穿搭不变。';return}
    saved.splice(i,1);persist();preview(saved[i]||saved.at(-1)||samples[0]);note('已移除这套预设。');
    (savedList.querySelector('[aria-pressed=true]')||tabs.firstChild).focus();
  });
  restore.hidden=true;
  function note(label){
    confirm=false;remove.textContent='删除';msg.textContent=label;
  }
  function persist(){save(storage,saved.map(p=>({...p})));drawSaved();selection()}
  function drawSaved(){
    count.textContent=saved.length+' / 6';
    savedList.replaceChildren();
    for(const [i,s] of saved.entries()){
      const b=action(savedList,'','',()=>preview(s));
      const name=s.name||xiNewLooks[s.outfit].name;
      let summary=sceneMap.get(s.scene);
      if(s.landscape===false)summary='风景关闭';
      if(s.landscape)summary=s.rimSeason==='auto'&&s.rimLight==='auto'?'跟随时间':xiRimSeasons[s.rimSeason]+xiRimLights[s.rimLight];
      const detail=summary+' · '+s.size+'px';
      el('span','',name,b);el('small','',detail,b);
      b.title=(s.pinned?'已置顶 · ':'')+name+' · '+detail;
      b.setAttribute('aria-label',b.title);
      b.dataset.styleId=s.id;
      b.dataset.pinned=String(s.pinned);
      b.dataset.saved=String(i);
    }
  }
  function selection(){
    for(const b of tabs.children)b.setAttribute('aria-pressed',String(samples[+b.dataset.sample]===item));
    for(const b of savedList.children)b.setAttribute('aria-pressed',String(b.dataset.styleId===item?.id));
    const i=saved.indexOf(item);
    remove.hidden=manage.hidden=i<0;
    if(i<0)return;
    pin.textContent=item.pinned?'取消置顶':'置顶';
    pin.setAttribute('aria-pressed',String(item.pinned));
    earlier.disabled=saved[i-1]?.pinned!==item.pinned;
    later.disabled=saved[i+1]?.pinned!==item.pinned;
  }
  function paintLook(canvas,art,i){
    if(!art?.naturalWidth)return;
    const w=art.naturalWidth/4,h=art.naturalHeight/3;
    canvas.getContext('2d')?.drawImage(art,i%4*w,Math.floor(i/4)*h,w,h,0,0,canvas.width,canvas.height);
  }
  function portrait(){
    if(!item||box.closest('[hidden]'))return;
    const i=cards.findIndex(row=>row.key===item.outfit);
    figure.width=figure.height=224;
    figure.style.width=Math.round(53+46*(item.size-56)/184)+'%';
    paintLook(figure,cards[i]?.icon.firstChild,i);
  }
  // Read the validated, pinned order without opening or changing the shelf.
  function thumbnails(parent,loadIcons){
    if(!saved.length)return 0;
    loadIcons(new Set(saved.map(s=>s.outfit)));
    const tray=el('div','peek-looks','',parent);
    for(const s of saved){
      const i=cards.findIndex(row=>row.key===s.outfit),art=cards[i]?.icon.firstChild;
      const tile=el('div','','',tray);
      const icon=el('canvas','','',tile);
      icon.width=icon.height=112;icon.setAttribute('aria-hidden','true');
      const label=el('span','',(s.pinned?'★ ':'')+(s.name||xiNewLooks[s.outfit].name),tile);
      label.title=label.textContent;
      if(art?.naturalWidth)paintLook(icon,art,i);
      else if(art)art.addEventListener('load',()=>{if(icon.isConnected)paintLook(icon,art,i)},{once:true});
      else icon.hidden=true;
    }
    return saved.length;
  }
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const motionChanged=()=>refresh(new Date());
  function refreshScene(s,now,replay){
    const sky=s.scene==='auto'?xiNewLooks[s.outfit].sky:s.scene==='daylight'?xiDaylight(now.getHours()):s.scene;
    const play=sky!=='off'&&!reduced?.matches;
    if(!replay&&fx.dataset.sky===sky&&fx.hasChildNodes()===play)return;
    fx.replaceChildren();fx.dataset.sky=sky;
    if(!play)return;
    const rising=['foxfire','clouds','firefly','pearls','dream','foam'].includes(sky);
    for(let i=0;i<6;i++){
      const n=el('i','',xiSceneGlyph(sky,i),fx);
      n.style.setProperty('--delay',i*85+'ms');n.style.setProperty('--start',i*16+'%');
      n.style.left=[10,78,3,85,14,67][i]+'%';
      n.style.top=((rising?62:0)+i*7%23)+'%';
    }
  }
  let lastTheme='';
  function refresh(now,replay=false){
    if(!item||box.closest('[hidden]')||document.hidden)return;
    const s=item;
    // The character scene also belongs to legacy presets without a landscape.
    refreshScene(s,now,replay);
    strip.hidden=!s.landscape;
    if(s.landscape===undefined){
      weather.textContent='保留当前风景与散步设置';return;
    }
    const theme=xiRimTheme(s,now);
    const name=(list,key,actual)=>list[actual]+(key==='auto'?'（自动）':'');
    const caption=name(xiRimSeasons,s.rimSeason,theme.season)+' · '+name(xiRimLights,s.rimLight,theme.light)+' · '+xiRimLevels[theme.density];
    weather.textContent=(s.landscape?caption:'风景已关')+' · '+(s.roam?'自动散步':'散步已关');
    if(!s.landscape||typeof window.Path2D!=='function')return;
    const key=theme.season+'-'+theme.light+'-'+theme.density;
    if(lastTheme===key)return;
    strip.dataset.light=theme.light;
    strip.dataset.season=theme.season;
    const frame=xiRimPainter(panorama,288,48,theme);
    if(frame){frame(1.9);lastTheme=key}
  }
  function describe(){
    const p=item.pal?xiPartners[item.outfit]:null,costume=xiNewLooks[item.outfit];
    title.textContent=item.name||p?.title||costume.name;
    look.textContent=p?costume.name+' · '+p.name:(item.name?costume.name+' · ':'')+'不带伙伴';
    applyButton.setAttribute('aria-label','应用搭配 · '+(item.name||costume.name));
  }
  function preview(s){
    item=s;
    setEditor(false);describe();selection();
    const p=s.pal?xiPartners[s.outfit]:null;
    sample.style.setProperty('--wash',p?.wash||'#eee7fa');
    sample.style.setProperty('--tone',p?.tone||'#6f5399');
    details.textContent=sceneMap.get(s.scene);
    dimensions.textContent=s.size+' px'+(p?' · '+p.trick:'');
    portrait();refresh(new Date(),true);
    companion.hidden=!p;
    if(p)xiPalPainter(companion,s.outfit)?.('idle',0,'',0);
    note('「保存当前」记录身上的搭配，最多 6 套。');
  }
  function show(yes){
    box.hidden=!yes;
    if(!yes){
      reduced?.removeEventListener?.('change',motionChanged);
      confirm=false;fx.replaceChildren();return;
    }
    reduced?.addEventListener?.('change',motionChanged);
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
  return {show,portrait,refresh,thumbnails};
}
