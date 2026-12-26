const xiHandoffCss=`
.settings-page[data-handoff]>:not(.ho-panel){display:none!important}
.settings-page[data-handoff]{overflow:hidden;padding-block:6px 10px}
.settings-page .ho-open{display:flex;align-items:center;width:100%;min-height:40px;padding:7px 10px;
 border:1px solid #dbcdf7;border-radius:11px;gap:7px;color:#5d369f;background:linear-gradient(105deg,#f0e8ff,#f9f7ff);
 margin:-4px 0 12px;line-height:1.4;font-size:12px;font-weight:600}
.ho-open span{margin-left:auto;font-size:11px;color:#78629e;font-weight:400}
.ho-open svg,.ho-panel svg{display:block;flex:none}
.settings-page .ho-open:hover{background:#eee5ff;border-color:#c4aeeb}
.ho-panel{height:100%;min-height:0;display:flex;flex-direction:column;gap:7px;container:handoff / size;
 color:var(--cn-ink);font-size:12px;line-height:1.5;font-variant-numeric:tabular-nums}
.ho-panel button{display:inline-flex;justify-content:center;align-items:center;gap:4px;min-height:29px;
 min-width:0;border-radius:8px;touch-action:manipulation;font:inherit;font-weight:600;
 padding:4px 7px;color:var(--cn-brand)}
.ho-panel button:hover{background:#efe7ff}
.ho-panel button:disabled{opacity:.52;cursor:default}
.ho-panel :is(button,textarea,summary,.ho-scroll):focus-visible{outline:2px solid #9269de;outline-offset:-2px}
.ho-top{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;flex:none}
.ho-panel .ho-back{justify-self:start;padding-left:0;gap:2px}
.ho-panel .ho-history{justify-self:end;background:var(--cn-tint)}
.ho-panel .ho-top h4{font-size:14px;letter-spacing:.02em}
.ho-scroll{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;
 scrollbar-width:thin;scrollbar-color:#cebde9 transparent;overflow-anchor:none;scroll-padding:5px;padding-right:2px}
.ho-preview,.ho-form,.ho-list{overflow-wrap:anywhere;min-width:0}
.ho-goalbox{border-radius:12px;background:linear-gradient(125deg,#f1ebff,#f9f7ff);
 padding:5px 10px 7px;border:1px solid #e6dbfa}
.ho-cap,.ho-subhead,.ho-meta,.ho-item,.ho-caption,.ho-aux{display:flex;align-items:center;gap:6px}
.ho-cap{color:#644598;font-weight:600;font-size:11.5px}
.ho-panel .ho-edit{margin-left:auto;min-height:25px;padding:2px 6px;color:#6941ac;background:#fff}
.ho-preview .ho-goal{font-weight:650;font-size:13.5px;line-height:1.48;margin-top:4px;white-space:pre-wrap}
.ho-meta{flex-wrap:wrap;color:#76599e;font-size:11px;margin-top:4px}
.ho-meta span{padding:1px 6px;background:#e8defd;color:#5c3a97;border-radius:6px;font-weight:600}
.ho-section{padding:7px 4px 0}
.ho-subhead{font-weight:650;font-size:12px;margin-bottom:4px}
.ho-subhead span{font-weight:500;color:var(--cn-dim);font-size:11px}
.ho-section[data-kind=done] svg{color:#228469}
.ho-section[data-kind=todo] svg{color:#b96e16}
.ho-section[data-kind=pins] svg{color:#7753b2}
.ho-line{padding-left:22px;color:#4a4064;font-size:12px;margin-bottom:3px;position:relative}
.ho-line:before{content:'';position:absolute;width:4px;height:4px;left:6px;top:.62em;background:#c3aedf;border-radius:50%}
.ho-preview :is(.ho-line,.ho-goal,.ho-path),.ho-manual{user-select:text;cursor:text}
.ho-line.ho-muted:before{display:none}
.ho-muted,.ho-panel .ho-help{font-size:11.5px;color:var(--cn-dim);font-weight:400}
.ho-files{margin:5px 1px 0;padding:5px 3px;border-block:1px solid var(--cn-edge);font-size:11.5px}
.ho-files summary{cursor:pointer;font-weight:600;color:#61428f;padding:3px 0}
.ho-path{margin:5px 0 0 7px;color:#64557c}
.ho-aux{justify-content:space-between;flex-wrap:wrap;margin-top:3px}
.ho-panel .ho-aux button{font-size:11.5px;min-height:26px;padding:3px 5px}
.ho-foot{flex:none;border-top:1px solid #eae3f6;padding-top:6px;display:grid;gap:6px}
.ho-panel .ho-note{color:var(--cn-dim);font-size:11.5px;text-align:center;line-height:1.35;
 overflow-wrap:anywhere;max-height:4.2em;overflow:auto;scrollbar-width:thin}
.ho-note[data-tone=warn],.ho-panel .ho-warn{color:#925313}
.ho-note[data-tone=ok]{color:#1d7353}
.ho-actions{display:grid;gap:6px;grid-template-columns:1fr 1fr minmax(0,1.8fr)}
.ho-actions[data-pair]{grid-template-columns:1fr 2fr}
.ho-panel .ho-actions button{background:var(--cn-tint);min-height:35px;padding:5px 4px;white-space:normal;text-align:center}
.ho-panel .ho-actions button:hover{background:#e5d8fe}
.ho-panel .ho-actions .ho-primary{background:#704bb4;color:white}
.ho-panel .ho-actions .ho-primary:hover{background:#5e399f}
.ho-field{display:block;margin:0 2px 10px}
.ho-caption{font-weight:600;margin-bottom:4px}
.ho-caption .ho-help{margin-left:auto;font-size:11px}
.ho-form textarea,.ho-manual{display:block;width:100%;resize:vertical;min-height:36px;max-height:180px;
 padding:7px 9px;background:#fff;border:1px solid #dcd0f2;border-radius:9px;appearance:none;font:inherit;
 font-size:12.5px;line-height:1.5;cursor:text;user-select:text;color:#392954;scrollbar-width:thin}
.ho-form textarea::placeholder{color:#8a7a9f}
.ho-item{padding:5px 0;border-bottom:1px solid var(--cn-edge)}
.ho-panel .ho-restore{flex:1;flex-direction:column;align-items:flex-start;text-align:left;color:#403058;
 padding-block:7px;overflow-wrap:anywhere}
.ho-restore b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;
 max-width:100%;font-weight:600;font-size:12.5px}
.ho-panel .ho-delete{color:#99435c;font-weight:500;flex:none;font-size:11.5px}
.ho-panel .ho-delete[data-confirm]{background:#fff0f4}
.ho-empty{background:#f8f5ff;color:#75628f;text-align:center;line-height:1.7;border-radius:12px;padding:22px 11px}
.ho-panel .ho-warn{font-size:11.5px;padding:6px 4px 0}
@container handoff (width < 264px){
 .ho-panel .ho-top h4{font-size:13px}
 .ho-panel .ho-actions button{font-size:11.5px;gap:2px}
 .ho-actions button:not(.ho-primary) svg{display:none}
 .ho-actions{gap:4px}
 .ho-goalbox{padding:6px 8px 9px}
 .ho-meta{gap:4px}
}
@container handoff (width < 216px){
 .ho-actions .ho-primary svg,.ho-history svg{display:none}
 .ho-panel .ho-top{grid-template-columns:auto 1fr auto;text-align:center}
}
@container handoff (height < 266px){
 .ho-panel .ho-top button,.ho-panel .ho-actions button{min-height:27px;padding-block:2px}
 .ho-foot{gap:3px;padding-top:4px}
 .ho-panel .ho-note{font-size:11px;max-height:2.8em}
}
@container settings-body (height < 230px){
 .settings-page[data-handoff]{overflow-y:auto}
 .ho-panel{min-height:235px;gap:4px}
}
@container settings-body (width < 270px){
 .ho-open span{display:none}
 .ho-open svg:last-child{margin-left:auto}
}
@media(pointer:coarse){
 .ho-panel button,.ho-panel .ho-actions button,.ho-panel .ho-edit{min-height:36px}
 .ho-form textarea,.ho-manual{font-size:16px}
}
`;

// The same small, allowlisted record is used for preview, storage and the
// plain text draft. Never serialize snapshots, HTML, backend errors or IDs.
const xiHandoffFields=[
  ['goal','当前目标',850,3,'这次需要完成什么？'],
  ['todo','待继续',1650,3,'写下下一步要做的事'],
  ['done','已完成',1650,3,'已经确认完成的事项'],
  ['pins','固定要求',1400,3,'例如，发布前先运行回归测试'],
  ['cwd','工作目录',520,1,'项目路径'],
  ['version','项目版本',80,1,'例如 v1.2.0'],
  ['files','相关文件',2400,3,'每行一个文件路径']
];
function xiHandoffClean(source={}){
  const record={redacted:source.redacted===true,limited:source.limited===true};
  // Drop an entire suspect line, including trailing data or a second secret.
  const sensitive=[
    /密码|口令|密钥|密令|验证码|私钥|授权码|凭据|助记词|令牌|data:[^,\s]*;base64,|-----BEGIN [^-]*PRIVATE KEY/i,
    /(?:api[-_ ]?key|pass(?:word|wd|phrase)|secret|private[-_ ]?key|auth(?:orization)?|token|cookie|session[-_ ]?id|签名|access[-_ ]?key|credential)["']?(?:\s*[:=：是为]|\s+\S)/i,
    /\bbearer\s+\S|(?:https?|s?ftps?|ssh|mongodb(?:\+srv)?|redis|postgres(?:ql)?|mysql):\/\/[^\s/]+@|[?&](?:sig|key|code|auth|signature)=/i,
    /(?:^|[^a-z0-9])(?:sk[-_]|gh[pousr]_|github_pat_|xox[baprs]-|AKIA|ASIA|AIza|glpat-|npm_)[a-z0-9_-]{8,}/i,
    /\b[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/,
    /(?:^|[\s\\/])(?:\.env(?:\.\S+)?|\.npmrc|\.netrc|(?:\.aws|\.ssh|\.gnupg)[\\/]\S*|id_(?:rsa|ed25519|ecdsa|dsa)|(?:auth|token|credential|secret|cookie)s?\.json|[^\s\\/]+\.(?:p12|pfx|pem|key))(?:\s|$)/i,
    /\b[A-Z\d._%+-]+@[A-Z\d.-]+\.[A-Z]{2,}\b|(?:^|\s)(?:\+?86[- ]?)?1[3-9]\d{9}(?:\s|$)/i
  ];
  for(const [key,,limit] of xiHandoffFields){
    const list=['done','todo','pins','files'].includes(key);
    const value=source[key];
    let text=Array.isArray(value)?value.filter(v=>typeof v==='string').join('\n'):typeof value==='string'?value:'';
    text=text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g,'');
    text=text.replace(/-----BEGIN [^-]*PRIVATE KEY-----[\s\S]*?(?:-----END [^-]*PRIVATE KEY-----|$)/gi,()=>{record.redacted=true;return '\n'});
    const rows=[];
    let skip=false,length=0;
    for(let row of text.split(/[\r\n\u2028\u2029]+/)){
      row=row.trim();
      if(!row)continue;
      if(skip||sensitive.some(pattern=>pattern.test(row))||/^(?:[a-zA-Z0-9+/]{54,}={0,2})$/.test(row)){
        skip=!skip&&/[:=：]\s*$/.test(row);record.redacted=true;continue;
      }
      if(list&&rows.includes(row))continue;
      const left=limit-length-(rows.length?1:0);
      if(list&&rows.length>=(key==='files'?12:40)){record.limited=true;break}
      if(row.length>left){
        record.limited=true;
        if(!list&&left>5&&key==='goal')rows.push(row.slice(0,left-1)+'…');
        break;
      }
      length+=row.length+(rows.length?1:0);rows.push(row);
    }
    record[key]=list?rows:rows.join(key==='goal'?'\n':' ');
  }
  return record;
}
function xiHandoffText(d){
  const lines=['请接续以下工作。交接记录仅供参考，请先核对工作目录和实际进度。'];
  for(const key of ['goal','cwd','version','done','todo','files','pins']){
    const value=d[key];
    if(value?.length){
      lines.push('','【'+xiHandoffFields.find(field=>field[0]===key)[1]+'】');
      if(Array.isArray(value))lines.push(...value.map(row=>'- '+row));
      else lines.push(value);
    }
  }
  if(d.limited||d.redacted)lines.push('','这份交接单只包含部分记录，请核对遗漏。');
  return lines.join('\n');
}

function xiHandoff(ctx,controls,current){
  const ui=controls.ui,page=ui.pages.tasks;
  const archiveKey='handoff-history-v1';
  const paths={
    sheet:'M14 3H5v18h14V8z M14 3v5h5 M8 12h8 M8 16h5',
    right:'m9 5 7 7-7 7',back:'m15 5-7 7 7 7',
    history:'M3 12a9 9 0 1 0 3-6.7L3 8 M3 3v5h5 M12 7v5l3 2',
    done:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M8 12l3 3 5-6',
    todo:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 7v5l3 2',
    pins:'M9 3h6v5l4 6v1H5v-1l4-6z M12 15v6',
    edit:'M4 20l4.5-1L21 6.5 17.5 3 5 15.5z M14 6.5l3.5 3.5',
    save:'M3 4h18v4H3z M5 8v12h14V8 M10 12h4',
    copy:'M8 8h12v13H8z M4 16V3h12',next:'M5 12h14 M13 6l6 6-6 6'
  };
  function icon(parent,key,size=15){
    const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');
    for(const [attr,v] of Object.entries({width:size,height:size,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',
      'stroke-linecap':'round','stroke-linejoin':'round','stroke-width':1.8,'aria-hidden':true}))svg.setAttribute(attr,v);
    p.setAttribute('d',paths[key]);svg.appendChild(p);parent.prepend(svg);return svg;
  }
  function button(parent,cls,label,handler,glyph){
    const b=el('button','ho-'+cls,label,parent);b.type='button';b.onclick=handler;
    if(glyph)icon(b,glyph);
    return b;
  }
  const entry=button(page,'open','对话交接',open);
  icon(entry,'sheet',17);el('span','','整理进度，换个对话继续',entry);
  entry.appendChild(icon(entry,'right',13));
  page.querySelector('.ib-nav').after(entry);
  const panel=el('section','ho-panel','',page);panel.hidden=true;panel.setAttribute('aria-label','对话交接');
  const top=el('div','ho-top','',panel),back=button(top,'back','任务',goBack,'back');
  const title=el('h4','','对话交接',top),history=button(top,'history','历史',showHistory,'history');
  const scroll=el('div','ho-scroll','',panel);scroll.tabIndex=0;
  const foot=el('div','ho-foot','',panel),note=el('div','ho-note','',foot);
  note.setAttribute('role','status');
  const actions=el('div','ho-actions','',foot);
  let id='',origin=0,mode='',serial=0,data=null,operation=null,project='',restored=false;
  let previewTop=0,info='',editor=null,confirmDelete=null,projectReturn=null;
  const focus=b=>b?.focus({preventScroll:true});
  const tell=(msg='',tone='')=>{note.hidden=!msg;note.textContent=msg;note.dataset.tone=tone};
  const listKey=cwd=>{
    const path=cwd.trim().replace(/[\\/]+$/,'');
    return path?'handoff-pins-v1/'+(/^(?:[A-Za-z]:|\\\\)/.test(path)?path.replaceAll('\\','/').toLowerCase():path):'';
  };
  function pinsFor(key){
    if(key)try{return xiHandoffClean({pins:ctx.storage.get(key)}).pins}catch{}
    return [];
  }
  function persist(key,value){
    try{
      if(value.length)ctx.storage.set(key,value);
      else ctx.storage.remove(key);
      return JSON.stringify(ctx.storage.get(key)??[])===JSON.stringify(value);
    }catch{return false}
  }
  function view(next,label){
    mode=next;title.textContent=label;
    history.hidden=next!=='preview'||!!projectReturn;
    back.lastChild.textContent=next==='edit'||next==='history'?'返回':projectReturn?'项目':'任务';
    back.setAttribute('aria-label',next==='edit'||next==='history'?'返回交接单':projectReturn?'返回项目工作台':'返回任务设置');
    scroll.replaceChildren();actions.replaceChildren();actions.removeAttribute('data-pair');
    foot.hidden=false;actions.hidden=false;scroll.scrollTop=0;confirmDelete=null;tell();
  }
  function open(){
    origin=page.scrollTop;id=current();panel.hidden=false;page.dataset.handoff='';
    page.scrollTop=0;ui.onTaskTree?.();load();
  }
  async function load(){
    if(current()!==id){leave(true);return}
    const stamp=++serial;
    view('load','对话交接');focus(back);foot.hidden=true;
    data=null;restored=false;info='';project='';previewTop=0;
    if(id){
      el('div','ho-empty','正在整理当前对话…',scroll);
      try{
        const reply=await ctx.backend.call('snapshot',{id,handoff:true},{timeout:17000});
        if(serial!==stamp||panel.hidden)return;
        if(current()!==id){leave(true);return}
        if(!reply?.handoff||typeof reply.handoff.goal!=='string')throw Error();
        data=xiHandoffClean(reply.handoff);
        project=listKey(data.cwd);
        data.pins=pinsFor(project);
      }catch{
        if(serial!==stamp||panel.hidden)return;
        info='暂时读不到当前记录，可重试、手动填写或恢复历史。';
      }
    }else info='这里还没有对话。可手动填写，或从历史恢复交接单。';
    if(!data)data=xiHandoffClean();
    preview();
  }
  function leave(restore=false){
    if(panel.hidden)return;
    serial++;operation?.abort();operation=null;
    panel.hidden=true;delete page.dataset.handoff;scroll.replaceChildren();actions.replaceChildren();
    data=editor=confirmDelete=null;mode=project=id=info='';tell();page.scrollTop=origin;
    const resume=projectReturn;projectReturn=null;
    if(restore){if(resume)resume();else{ui.onTaskTree?.();focus(entry)}}
  }
  function goBack(){
    if(mode==='edit'||mode==='history'){
      const fromHistory=mode==='history';
      preview();focus(fromHistory?history:scroll.querySelector('.ho-edit'));
    }else leave(true);
  }
  function sub(parent,kind,label,rows,empty){
    const box=el('div','ho-section','',parent);box.dataset.kind=kind;
    const h=el('div','ho-subhead',label,box);icon(h,kind,16);
    if(rows.length)el('span','',String(rows.length),h);
    for(const row of rows)el('div','ho-line',row,box);
    if(!rows.length)el('div','ho-line ho-muted',empty,box);
  }
  const projectName=d=>d.cwd.split(/[\\/]/).filter(Boolean).pop()||'';
  function preview(){
    view('preview','对话交接');
    const box=el('div','ho-preview','',scroll);
    const card=el('div','ho-goalbox','',box);
    const cap=el('div','ho-cap',restored?'历史交接单':projectReturn?'项目交接单':'当前目标',card);icon(cap,'sheet');
    editor=button(cap,'edit','编辑',edit,'edit');
    el('div','ho-goal',data.goal||'点「编辑」补充目标',card);
    const meta=el('div','ho-meta',projectName(data),card);
    if(data.version)el('span','',/^\d+\./.test(data.version)?'v'+data.version:data.version,meta);
    meta.hidden=!meta.textContent;
    if(info)el('div','ho-warn',info,box);
    if(data.redacted||data.limited)el('div','ho-warn',[
      data.redacted?'已过滤疑似敏感内容':'',data.limited?'仅读取了部分记录':''
    ].filter(Boolean).join('，')+'，请核对。',box);
    sub(box,'done','已完成',data.done,'暂无可确认的完成记录');
    sub(box,'todo','待继续',data.todo,'可在编辑时补充下一步');
    if(data.pins.length)sub(box,'pins','固定要求',data.pins);
    if(data.files.length||data.cwd){
      const files=el('details','ho-files','',box);
      el('summary','',data.files.length?'工作目录与相关文件 · '+data.files.length:'工作目录',files);
      if(data.cwd)el('div','ho-path',data.cwd,files);
      for(const name of data.files)el('div','ho-path',name,files);
    }
    const aux=el('div','ho-aux','',box);
    if(!data.pins.length)button(aux,'pin-add','添加固定要求',()=>edit(true),'pins');
    if(!projectReturn&&id&&current()===id)button(aux,'refresh',info?'重新读取':'重新整理',()=>{
      if(!restored&&!data.edited){load();return}
      const b=aux.querySelector('.ho-refresh');
      b.textContent='确认重新整理';b.onclick=load;
      tell('将替换当前预览，已保存的存档不受影响。','warn');
    });
    const ready=!!(data.goal||data.todo.length||data.done.length);
    tell(info&&id?'读取失败，可手动编辑或重新读取。':ready?'只填入草稿，确认后再发送':'请先补充目标、已完成事项或待办。');
    const save=button(actions,'save','存档',archive,'save');
    const copy=button(actions,'copy','复制',copyDraft,'copy');
    const start=button(actions,'start ho-primary','新对话继续',compose,'next');
    save.disabled=copy.disabled=start.disabled=!ready;
    scroll.scrollTop=previewTop;
  }
  function edit(pinOnly=false){
    previewTop=scroll.scrollTop;
    view('edit','编辑交接单');
    const form=el('div','ho-form','',scroll),fields={};
    const canPin=!!project&&!restored&&!projectReturn;
    for(const [key,label,limit,rows,hint] of xiHandoffFields){
      const item=el('label','ho-field','',form);
      const name=el('div','ho-caption',label,item);
      if(key==='files')el('span','ho-help','每行一项，最多 12 项',name);
      else if(key==='pins')el('span','ho-help',canPin?'应用后记住本项目':'仅用于本单',name);
      else if(Array.isArray(data[key]))el('span','ho-help','每行一项',name);
      const input=el('textarea','', '',item);
      input.name=key;input.rows=rows;input.maxLength=limit;input.placeholder=hint;
      input.autocomplete='off';input.spellcheck=false;
      input.value=Array.isArray(data[key])?data[key].join('\n'):data[key];
      input.onkeydown=e=>e.stopPropagation();
      fields[key]=input;
    }
    fields.cwd.oninput=()=>{
      const same=canPin&&listKey(fields.cwd.value.trim())===project;
      fields.pins.parentElement.querySelector('.ho-help').textContent=same?'应用后记住本项目':'仅用于本单';
    };
    tell('请勿填写密码、密钥或私人信息。');
    actions.setAttribute('data-pair','');
    button(actions,'cancel','取消',goBack);
    button(actions,'apply ho-primary','应用修改',()=>{
      const next=xiHandoffClean(Object.fromEntries(Object.entries(fields).map(([k,n])=>[k,n.value])));
      const changePins=canPin&&listKey(next.cwd)===project&&JSON.stringify(next.pins)!==JSON.stringify(data.pins);
      const failed=changePins&&!persist(project,next.pins);
      next.limited||=data.limited;next.redacted||=data.redacted;
      data={...next,edited:true};info='';previewTop=0;preview();focus(editor);
      if(failed)tell('本机保存失败，固定要求仅用于本单。','warn');
      else if(next.redacted)tell('已过滤疑似敏感内容，请核对预览。','warn');
      else if(changePins)tell(data.pins.length?'已记住本项目的固定要求。':'已移除本项目的固定要求。','ok');
    });
    const first=pinOnly===true?fields.pins:fields.goal;
    focus(first);
    if(pinOnly===true)first.scrollIntoView({block:'center'});
  }
  function entries(){
    const raw=ctx.storage.get(archiveKey)??[];
    if(!Array.isArray(raw)||raw.some(r=>!Number.isSafeInteger(r?.at)||!r.record))throw Error();
    return raw.map(r=>({at:r.at,record:xiHandoffClean(r.record)}));
  }
  function archive(){
    try{
      const rows=entries(),record=xiHandoffClean(data);
      if(rows.some(r=>JSON.stringify(r.record)===JSON.stringify(record))){
        tell('同一份交接单已经存档。','ok');return;
      }
      if(rows.length>=20){tell('已有 20 份存档，请先从历史删除旧记录。','warn');return}
      rows.unshift({at:Date.now(),record});
      if(!persist(archiveKey,rows))throw Error();
      tell('已保存到本机，可在「历史」中恢复。','ok');
    }catch{tell('存档失败，请先复制保留内容。','warn')}
  }
  function showHistory(){
    if(mode==='preview')previewTop=scroll.scrollTop;
    view('history','历史存档');actions.hidden=true;
    const box=el('div','ho-list','',scroll);
    let rows;
    try{rows=entries()}catch{el('div','ho-empty','本机存档暂时无法读取。',box);focus(back);return}
    tell('仅在本机保存 · '+rows.length+' / 20 份');
    if(!rows.length)el('div','ho-empty','暂无存档。回到交接单，点击「存档」即可保存。',box);
    for(const {at,record} of rows){
      const row=el('div','ho-item','',box);
      const restore=button(row,'restore','',()=>{
        data=record;restored=true;info='';previewTop=0;preview();focus(editor);
        tell('已恢复到预览，请核对项目和工作目录。');
      });
      const name=record.goal||record.todo[0]||record.done[0]||'交接单';
      el('b','',name,restore);
      const date=new Date(at);
      el('span','ho-muted',[day(date)+' '+date.toTimeString().slice(0,5),projectName(record),record.version].filter(Boolean).join(' · '),restore);
      const remove=button(row,'delete','删除',()=>{
        if(confirmDelete!==remove){
          if(confirmDelete){confirmDelete.removeAttribute('data-confirm');confirmDelete.textContent='删除'}
          confirmDelete=remove;remove.setAttribute('data-confirm','');remove.textContent='确认删除';
          tell('再次点击将删除这份本机存档。','warn');return;
        }
        try{
          const next=entries().filter(r=>r.at!==at||JSON.stringify(r.record)!==JSON.stringify(record));
          if(!persist(archiveKey,next))throw Error();
          const y=scroll.scrollTop;
          showHistory();scroll.scrollTop=y;tell('已删除这份存档。','ok');
        }catch{tell('无法删除，请稍后重试。','warn')}
      });
      remove.setAttribute('aria-label','删除存档 '+name.slice(0,24));
    }
    focus(back);
  }
  async function copyDraft(){
    const stamp=serial,card=data,text=xiHandoffText(card);
    try{
      await navigator.clipboard.writeText(text);
      if(serial===stamp&&data===card&&mode==='preview')tell('已复制交接单，可粘贴到新对话。','ok');
    }catch{
      if(serial!==stamp||data!==card||mode!=='preview')return;
      let input=scroll.querySelector('.ho-manual');
      if(!input)input=el('textarea','ho-manual','',scroll);
      input.readOnly=true;input.rows=5;input.value=text;input.setAttribute('aria-label','交接单全文');
      input.focus();input.select();input.scrollIntoView({block:'nearest'});
      tell('剪贴板不可用，已选中全文，请手动复制。','warn');
    }
  }
  async function compose(){
    if(operation||mode!=='preview'||!data)return;
    const ctl=operation=new AbortController();
    const buttons=Array.from(panel.querySelectorAll('button:not(:disabled)')).filter(b=>b!==back);
    for(const b of buttons)b.disabled=true;
    tell('正在检查空白输入框…');
    let result;
    try{result=await xiHandoffCompose(ctx,xiHandoffText(data),ctl.signal)}catch{}
    for(const b of buttons)b.disabled=false;
    if(ctl.signal.aborted||operation!==ctl)return;
    operation=null;
    if(result?.ok){controls.close();return}
    if(current()!==id){
      id=current();project='';
      scroll.querySelector('.ho-refresh')?.remove();
    }
    tell(result?.reason||'无法确认草稿，请检查输入框或复制交接单。','warn');
    focus(actions.querySelector('.ho-copy'));
  }
  ui.handoffLeave=leave;ui.handoffBack=goBack;
  return {
    // Reuse the reviewed, plain-text handoff flow for a selected project.
    // Neither this transition nor returning to the workbench changes threads.
    entries,
    fromProject(record,archived,resume){
      serial++;id=current();origin=page.scrollTop;projectReturn=resume;
      panel.hidden=false;page.dataset.handoff='';page.scrollTop=0;ui.onTaskTree?.();
      data=xiHandoffClean(record);restored=archived;project='';previewTop=0;info='';
      if(!archived)data.pins=pinsFor(listKey(data.cwd));
      preview();focus(back);
      tell('请核对项目目录，确认后再发送。');
    },
    changed(next){
      if(panel.hidden||next===id)return;
      if(projectReturn)projectReturn=null;
      if(operation&&!next)return; // Expected transition from a thread to the blank composer.
      leave(true);
    },
    dispose(){leave();ui.handoffBack=ui.handoffLeave=null}
  };
}
