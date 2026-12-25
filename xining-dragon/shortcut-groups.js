const xiGroupCss=`
.shortcut-config .group-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center}
.shortcut-config .group-select{width:100%;min-width:0;max-width:none;min-height:32px;padding:4px 6px;font:600 12px/1.4 "Microsoft YaHei UI",sans-serif;
 border:1px solid #dfd6f1;border-radius:8px;background:#faf8ff;color:#473468;text-overflow:ellipsis}
.shortcut-config .group-manage{color:#5a3b96;background:#eae2fc}
.shortcut-config .group-name{max-width:100%;overflow-wrap:anywhere;font-weight:600;color:#6744a5;margin-bottom:3px}
.shortcut-editor .group-tabs{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:3px;padding:4px;background:#eee9f9;border-radius:12px}
.shortcut-editor .group-tabs button{background:none;color:#6d5d88;border:0;padding:4px 1px;border-radius:8px;font-size:12px}
.shortcut-editor .group-tabs button[aria-pressed=true]{background:white;box-shadow:0 1px 4px #2f146222;color:#5e3e9e}
.shortcut-editor .group-tabs button:disabled{opacity:.42;cursor:default}
.shortcut-editor .group-current{color:#715397;font-size:12px;overflow-wrap:anywhere}
.shortcut-editor .group-form{display:grid;gap:12px;min-width:0}
.shortcut-editor .group-form>*{min-width:0;overflow-wrap:anywhere}
.shortcut-editor .group-sample{display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:12px;border-radius:12px;background:#f4f0fb}
.shortcut-editor .group-sample span{display:grid;place-items:center;padding:4px 8px;min-height:29px;font-size:12px;font-weight:600;border-radius:9px;background:#64518b;color:white}
.shortcut-editor .group-danger{color:white;background:#ab3457;border-color:#ab3457}
.shortcut-editor .group-danger:hover{background:#8d2545}
.shortcut-editor .group-list{display:grid;gap:8px}
.shortcut-editor .group-list button{display:grid;gap:3px;text-align:left;overflow-wrap:anywhere;padding:9px 12px}
.shortcut-editor .group-list button[aria-current=true]{background:#f3eefc;border-color:#9270ce}
.shortcut-editor .group-list small{font-size:12px}
.shortcuts .group-pager{display:grid;grid-template-columns:1fr minmax(32px,auto) 1fr;align-items:stretch;
 pointer-events:auto;touch-action:none;width:var(--pager-width,88px);height:var(--pager-height,25px);
 margin:5px auto 0;background:#eee9fc;border-radius:10px}
.shortcuts .group-pager button{display:grid;place-items:center;min-width:0;width:auto;height:100%;border:0;
 line-height:1;font-size:19px;touch-action:none;box-shadow:none;background:transparent}
.shortcuts .group-pager .group-index{font:600 11.5px/1 "Segoe UI",sans-serif;font-variant-numeric:tabular-nums;overflow:hidden;padding:0 2px}
.shortcuts[data-stack] .group-pager{background:#50406f;box-shadow:0 1px 5px #170e3844,inset 0 1px #ffffff30}
.shortcuts .group-pager button:is(:hover,:focus-visible){background:#7950be;color:white}
.shortcuts[data-stack][data-groups]{pointer-events:none}
.shortcuts[data-stack][data-groups] .shortcut-grid{pointer-events:auto;width:max-content;margin-left:auto}
.left .shortcuts[data-stack][data-groups] .shortcut-grid{margin-left:0;margin-right:auto}
.shortcuts[data-groups]:not([data-stack]) .shortcut-grid{justify-content:center}
.shortcuts .group-pager:only-child,.shortcuts .shortcut-grid[hidden]+.group-pager{margin-top:0}
@container shortcut (width < 215px){.shortcut-config .group-row{grid-template-columns:1fr;gap:6px}}
@container editor (width < 255px){.shortcut-editor .group-tabs{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(pointer:coarse){.shortcut-config .group-select{min-height:42px;font-size:14px}}
@media(forced-colors:active){.shortcut-editor .group-tabs button[aria-pressed=true],.shortcut-editor .group-list button[aria-current=true]{outline:2px solid Highlight}}
`;

// Keep the original four-slot stores usable on rollback. No migration writes
// until a user explicitly manages groups.
function xiShortcutGroups(ctx,editor,names,button,initial,recommended,changed){
  const store='shortcut-groups-v1';
  const templates=[
    {name:'桌宠互动',items:['shuffle','season','partner','styles']},
    {name:'工作助手',items:['tasks','yesterday','today','log']},
    {name:'日常使用',items:['status','history','recent','today']},
    {name:'空白分组',items:[]}
  ];
  const clean=s=>typeof s==='string'?s.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g,'').trim():'';
  const valid=s=>!!s&&Array.from(s).length<=12;
  const actions=a=>[...new Set(a.filter(k=>typeof k==='string'&&Object.hasOwn(names,k)))].slice(0,4);
  let groups=[{name:'日常使用',items:initial,style:editor.style()}],active=0,managed=false;
  try{
    const saved=ctx.storage?.get(store),seen=new Set(),list=[];
    let selected=0;
    if(Array.isArray(saved?.groups))saved.groups.forEach((g,i)=>{
      const name=clean(g?.name);
      if(!valid(name)||seen.has(name)||!Array.isArray(g.items))return;
      if(i===saved.active)selected=list.length;
      seen.add(name);list.push({name,items:actions(g.items),style:editor.normalize(g.style)});
    });
    if(list.length){groups=list;active=selected;managed=true;editor.apply(groups[active].style)}
  }catch{}
  const current=()=>groups[active];
  const many=()=>groups.length>1;
  const items=g=>g.items||recommended();
  function record(next){
    current().items=next.slice();current().style=editor.normalize(editor.style());
    if(managed)ctx.storage?.set(store,{active,groups});
  }
  function select(index,rail=false){
    if(!groups[index])return;
    if(!managed&&!groups[0].items)groups[0].items=recommended();
    active=index;managed=true;
    editor.apply(current().style);changed(current().items,rail);
  }
  function step(by){if(many())select((active+by+groups.length)%groups.length,true)}
  function choices(input,exclude=false){
    input.replaceChildren();
    groups.forEach((g,i)=>{
      if(exclude&&i===active)return;
      const opt=el('option','',g.name,input);opt.value=String(i);
    });
    if(!exclude)input.value=String(active);
  }
  function unique(base){
    if(!groups.some(g=>g.name===base))return base;
    for(let n=2;;n++){
      const suffix=' '+n,name=Array.from(base).slice(0,12-suffix.length).join('')+suffix;
      if(!groups.some(g=>g.name===name))return name;
    }
  }
  function colorsFrom(source){
    const from=source.style,to=editor.normalize(current().style);
    to.mode=from.mode;to.gap=from.gap;to.opacity=from.opacity;
    items(current()).forEach((k,i)=>{
      const key=items(source)[i];
      if(key)to.items[k]={label:to.items[k]?.label||'',color:from.items[key]?.color||'紫藤'};
    });
    return to;
  }
  function manage(trigger){
    if(editor.open())return;
    const restore=()=>trigger.focus({preventScroll:true});
    const panel=editor.create('管理快捷分组',trigger,restore);
    const {body,foot}=panel;
    const group=current();
    el('div','group-current','当前分组 · '+group.name,body);
    const tabs=el('div','group-tabs','',body);
    tabs.setAttribute('role','group');tabs.setAttribute('aria-label','分组操作');
    const form=el('div','group-form','',body);
    const error=el('small','error','',body);error.hidden=true;error.setAttribute('role','alert');
    button(foot,'cancel','取消',()=>editor.close());
    const apply=button(foot,'save','新建',()=>commit());
    let commit=()=>{};
    function field(tag,title,cls){
      const label=el('label','',title,form);
      return el(tag,cls,'',label);
    }
    function mode(which){
      for(const b of tabs.children)b.setAttribute('aria-pressed',String(which===b.dataset.mode));
      error.hidden=true;form.replaceChildren();
      const remove=which==='delete',copy=which==='copy',rename=which==='rename',look=which==='look';
      apply.textContent=remove?'确认删除':look?'应用外观':copy?'复制分组':rename?'保存':'新建分组';
      apply.className=remove?'group-danger':'save';
      let source,input,sample;
      function preview(list,style){
        sample.replaceChildren();
        if(!list.length)el('small','','此组还没有快捷按钮',sample);
        for(const k of list){
          const chip=el('span','','',sample);chip.title=names[k];chip.setAttribute('aria-label',names[k]);
          editor.render(chip,k,false,style);
        }
        sample.style.gap=style.gap+'px';
        panel.position();
      }
      if(remove){
        el('div','','删除「'+group.name+'」及其按钮和外观设置？其他分组会保留。',form);
        commit=()=>{
          if(!many())return;
          groups.splice(active,1);finish(Math.min(active,groups.length-1));
        };
      }else if(look){
        source=field('select','从哪个分组复制外观','group-source');
        choices(source,true);
        sample=el('div','group-sample','',form);
        el('small','','按位置复制按钮颜色，同时应用显示方式、间距和不透明度。功能、名称和顺序保持不变。',form);
        const copied=()=>colorsFrom(groups[+source.value]);
        source.onchange=()=>preview(items(group),copied());source.onchange();
        commit=()=>{group.style=copied();finish(active)};
      }else{
        if(!rename&&!copy){
          source=field('select','起始模板','group-template');
          templates.forEach(({name},i)=>{el('option','',name,source).value=String(i)});
          const available=templates.findIndex(t=>!groups.some(g=>g.name===t.name));
          source.value=String(available<0?templates.length-1:available);
        }
        input=field('input','分组名称（1～12 字）','group-input');
        input.type='text';input.autocomplete='off';input.spellcheck=false;
        input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();commit()}};
        input.oninput=()=>{error.hidden=true;input.removeAttribute('aria-invalid');panel.position()};
        sample=el('div','group-sample','',form);
        if(source){
          let suggestion='';
          source.onchange=()=>{
            const t=templates[+source.value];
            if(!input.value||input.value===suggestion)input.value=suggestion=unique(t.name);
            preview(t.items,editor.normalize());
          };
          source.onchange();
        }else{
          input.value=rename?group.name:unique(group.name);
          preview(items(group),group.style);
        }
        commit=()=>{
          const name=clean(input.value);
          const problem=!valid(name)?'请输入 1～12 个字。':groups.some(g=>g.name===name&&(!rename||g!==group))?'已有同名分组，请换一个名称。':'';
          if(problem){
            error.hidden=false;error.textContent=problem;input.setAttribute('aria-invalid','true');
            input.focus();panel.position();return;
          }
          if(rename){group.name=name;finish(active);return}
          const chosen=copy?group:templates[+source.value];
          groups.push({name,items:items(chosen).slice(),style:editor.normalize(chosen.style)});
          finish(groups.length-1);
        };
      }
      if(body.closest('dialog').open)panel.position();
    }
    function finish(index){
      editor.close(false);select(index);
      restore();
    }
    for(const [key,name] of [['new','新建'],['rename','改名'],['copy','复制'],['look','外观'],['delete','删除']]){
      const tab=button(tabs,'',name,()=>mode(key));tab.dataset.mode=key;
      tab.disabled=(key==='look'||key==='delete')&&!many();
      if(tab.disabled)tab.title='至少有两个分组后可用';
    }
    mode('new');panel.show(tabs.firstElementChild);
  }
  function chooser(trigger,restore){
    const panel=editor.create('切换快捷分组',trigger,restore);
    el('small','','在快捷栏上滚动滚轮、按左右方向键或横滑，即可换组。',panel.body);
    const list=el('div','group-list','',panel.body);
    groups.forEach((g,i)=>{
      const tab=button(list,'',g.name,()=>{editor.close(false);select(i,true);restore()});
      tab.setAttribute('aria-current',String(i===active));
      el('small','',items(g).map(k=>g.style.items[k]?.label||names[k]).join(' · ')||'还没有快捷按钮',tab);
    });
    button(panel.foot,'cancel','取消',()=>editor.close());
    panel.show(list.children[active]);
  }
  return {current,many,select,record,manage,choices,step,chooser,
    index:()=>active,count:()=>groups.length};
}
