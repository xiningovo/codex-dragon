// Placement in CSS pixels. Keep the portrait independent from its floating cards:
// opening a tab must not turn the editor's entire width into a blocked column.
function xiWindowLayout({view,composer,calendar,left,ratio,size,rail=0,quick=0,edge=false,kind,
    explicit=false,touch=false,locked=null,progress=false}){
  const min=Math.min,max=Math.max,round=Math.round;
  const clamp=(v,a,b)=>max(a,min(v,b));
  const {width:w,height:h}=view;
  const gap=8,side=w<320&&!rail?8:12;
  const L=Math.ceil(view.left)+side,R=Math.floor(view.left+w)-side;
  const T=Math.ceil(view.top)+(h<270?32:36),B=Math.floor(view.top+h)-6;
  const width=R-L,near=left?L:R;
  const intersects=(x,z,r)=>r&&r.width>0&&r.height>0&&x<r.right+gap&&z>r.left-gap;
  // Vertical intervals of free space for a given horizontal span. A centred
  // home composer can leave a second usable area below it.
  function bands(x,z,card=calendar,avoid=null){
    let lanes=[[T,B]];
    for(const r of [composer,card,avoid]){
      if(!intersects(x,z,r))continue;
      const high=Math.floor(r.top)-gap,low=Math.ceil(r.bottom)+gap;
      const next=[];
      for(const [a,b] of lanes){
        if(high>a)next.push([a,min(high,b)]);
        if(low<b)next.push([max(low,a),b]);
      }
      lanes=next;
    }
    return lanes;
  }
  const gutter=(r,origin=near)=>r?Math.floor(left?r.left-origin-gap:origin-r.right-gap):0;
  const insetFor=n=>quick||rail?max(0,round((120-n)/2)):0;
  const wish=min(size,width,B-T);
  const row=max(rail,quick);
  function portrait(limit,card=calendar,avoid=null,compact=false){
    const railHeight=compact?quick:row;
    let best=null;
    const desired=max(56,min(wish,limit));
    const preferred=T+ratio*(B-T-desired);
    const sizes=new Set([desired]);
    for(const obstacle of [card,composer,avoid]){
      const space=gutter(obstacle);
      if(space>=56&&space<desired)sizes.add(space<120&&row?2*space-120:space);
    }
    sizes.add(56);
    for(const n of sizes){
      if(n<56)continue;
      const span=n+insetFor(n);
      for(const [low,high] of bands(left?L:R-span,left?L+span:R,card,avoid)){
        const room=high-low;
        if(room<56)continue;
        const pet=min(n,room),inset=insetFor(pet);
        const foot=min(room,max(railHeight,pet));
        const y=round(low+ratio*(room-foot));
        const score=pet*4-min(110,Math.abs(y-preferred)*.18)-max(0,railHeight-foot)*2;
        if(best&&best.score>=score)continue;
        best={x:left?L+inset:R-inset-pet,y,pet,inset,foot,min:low,max:high-foot,score};
      }
    }
    return best;
  }
  let avatar=portrait(wish)||portrait(wish,null);
  if(!avatar){
    // A very long draft can leave less than a normal portrait. Keep the
    // gear available in the last narrow strip and never cover a typed line.
    const lanes=bands(left?L:R-88,left?L+88:R,null);
    const [lo,hi]=lanes.sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]))[0]||[T,T];
    const pet=clamp(hi-lo,32,55),inset=round((88-pet)/2);
    const y=hi-lo<32?T:lo;
    avatar={x:left?L+inset:R-pet-inset,y,pet,foot:pet,inset,min:y,max:y,
      tiny:true,occluded:hi-lo<32};
  }
  if(edge&&!avatar.tiny&&composer&&composer.top>T+avatar.foot+4){
    const x=clamp(round(left?composer.left+10+avatar.inset:composer.right-avatar.pet-10-avatar.inset),L+avatar.inset,R-avatar.pet-avatar.inset);
    const y=round(composer.top-avatar.foot+(avatar.foot===avatar.pet?3:-4));
    if(y+avatar.foot<=B&&(!intersects(x-avatar.inset,x+avatar.pet+avatar.inset,calendar)||
       y>=calendar.bottom+gap||y+avatar.foot<=calendar.top-gap)){
      avatar={...avatar,x,y,perched:true};
    }
  }
  const result=(a,box)=>({...a,box,margin:side,top:T,bottom:B});
  if(!kind)return result(avatar,null);
  // Settings and its history share the opening rectangle across all tabs and
  // slider values. The live preview may shrink, never the user's saved size.
  if(locked){
    const {box,base}=locked;
    const avoid={left:box.x,top:box.y,right:box.x+box.width,bottom:box.y+box.room,width:box.width,height:box.room};
    const adjusted=box.mode==='sheet'?avatar:portrait(wish,calendar,avoid);
    return result(adjusted||base,box);
  }
  const settings=kind==='settings',account=kind==='account',basic=kind==='basic';
  const lift=account||basic?14:10;
  // Width, narrowest usable side column, target height, minimum useful height.
  const metrics={
    settings:[348,286,clamp(round(h*.64),508,612),216],
    account:[296,248,452,touch?220:200],basic:[150,150,124,116],
    detail:[296,248,510,190],quota:[220,206,310,167],update:[336,270,354,192],
    recap:[220,196,221,124],alert:[220,196,235,124],handle:[106,92,32,32]
  };
  const passive=(account||basic)&&!explicit;
  const strip=touch?52:46;
  const shortRow=touch?164:148;
  const shortest=type=>type==='account'?shortRow:type==='settings'?151:type==='basic'?110:type==='detail'?135:126;
  function locate(a,type,card,small=false){
    const [normal,floor,goal,minimum]=metrics[type],full=min(width,normal);
    const handle=type==='handle',pad=handle?8:lift;
    const outer=left?a.x-a.inset:a.x+a.pet+a.inset;
    const inner=left?a.x+a.pet+12:a.x-12;
    const y0=a.y,y1=a.y+a.foot;
    let found=null;
    function consider(mode,x,wide,lo,hi,alignTop=false){
      const sideBySide=mode==='beside';
      const room=hi-lo;
      const reduced=min(minimum,shortest(type));
      const stacked=type==='account'&&progress&&
        (sideBySide?width-a.pet-wide-12<218:width-a.pet<(rail?380:250));
      if(room<(small?reduced:minimum)||stacked&&passive&&room<shortRow+strip)return;
      const size=min(goal,room);
      let top;
      if(sideBySide){
        alignTop=(y0+y1)<(lo+hi);
        top=clamp(alignTop?y0:y1-size,lo,hi-size);
      }else top=alignTop?lo:hi-size;
      let distance=mode==='above'?y0-hi:mode==='below'?lo-y1:0;
      if(sideBySide)distance=max(0,lo-y1,y0-hi);
      // A full-height vertical card is best. Switch to the inside edge when it
      // offers substantially more reading space or removes a long empty gap.
      const extra=stacked?strip:0;
      const score=min(goal,room-extra)-(full-wide)*.9-(sideBySide?(handle?1:54):0)-
        max(0,distance-pad)*1.3-(mode==='below'?2:0);
      if(found&&found.score>=score)return;
      found={mode,x,y:top,width:wide,room:size,alignTop,score,stacked};
    }
    for(const sideBySide of [false,true]){
      const origin=sideBySide?inner:outer;
      const space=sideBySide?(left?R-origin:origin-L):width;
      const wide=min(full,space);
      if(wide<min(floor,full))continue;
      const widths=new Set([wide]);
      for(const barrier of [composer,card]){
        const n=gutter(barrier,origin);
        if(n>=floor&&n<wide)widths.add(n);
      }
      for(const span of widths){
        const x=clamp(left?origin:origin-span,L,R-span);
        for(const [lo,hi] of bands(x,x+span,card)){
          if(sideBySide)consider('beside',x,span,lo,hi);
          else{
            consider('above',x,span,lo,min(hi,y0-pad));
            consider('below',x,span,max(lo,y1+pad),hi,true);
          }
        }
      }
    }
    return found;
  }
  function pick(card,type=kind){
    const direct=locate(avatar,type,card)||locate(avatar,type,card,true);
    if(direct)return result(avatar,direct);
    if(avatar.perched)return null;
    // If the portrait occupies the whole lane, try the largest remaining
    // side column and stack. In a short stack the shortcut rail can fan out.
    const [,floor,,minimum]=metrics[type];
    const column=width-floor-12;
    const laneHeight=avatar.max+avatar.foot-avatar.min;
    const tiny=min(minimum,shortest(type));
    const maxStack=laneHeight-(type==='account'&&progress&&passive?shortRow+strip:tiny)-(type==='handle'?8:lift);
    const stack=min(maxStack,max(98,laneHeight-minimum-lift));
    const sideSize=column<120&&row?column*2-120:column;
    const sizes=[sideSize,stack].sort((a,b)=>b-a);
    for(const n of sizes){
      if(n<56||n>avatar.pet||n===avatar.pet&&avatar.foot===avatar.pet)continue;
      const smaller=portrait(n,card,null,n===stack);
      if(!smaller)continue;
      const candidate=locate(smaller,type,card,true);
      if(candidate)return result(smaller,candidate);
    }
    return null;
  }
  let placed=pick(calendar);
  if(!placed&&passive){
    // A small entry point is preferable to an automatically opened card
    // covering the calendar or a long draft. A click always opens the panel.
    let compact=pick(calendar,'handle');
    if(progress&&compact&&width-compact.pet<235&&compact.box.mode!=='beside'){
      const laneHeight=compact.max+compact.foot-compact.min;
      const reduced=laneHeight-40-strip;
      if(reduced>=quick&&reduced<compact.foot){
        const a=portrait(reduced,calendar,null,true);
        const box=a&&locate(a,'handle',calendar);
        if(box)compact=result(a,box);
      }
    }
    if(compact)compact.box.handle=true;
    return compact||result(avatar,null);
  }
  if(placed)return placed;
  // If the card needs the portrait's space, use the longest clear strip on
  // either side of the editor. Prefer a smaller sheet over a covered calendar.
  const [normal,,goal]=metrics[kind];
  const wide=min(width,normal),x=left?L:R-wide;
  const minimum=account?(touch?110:100):basic?112:settings&&touch?108:100;
  function sheet(lo,hi){
    const room=min(goal,hi-lo);
    const y=clamp(round(avatar.y+avatar.foot/2-room/2),lo,hi-room);
    return result(avatar,{mode:'sheet',x,y,width:wide,room,alignTop:false});
  }
  function freeSheet(card){
    const usable=bands(x,x+wide,card).filter(([lo,hi])=>hi-lo>=minimum);
    usable.sort(([a,b],[c,d])=>(d-c)-(b-a));
    if(usable.length)return sheet(...usable[0]);
  }
  placed=freeSheet(calendar);
  if(!placed&&calendar)placed=pick(null)||freeSheet(null);
  if(!placed){
    // A deliberate open can borrow the top of a very tall inactive editor.
    // Keep the bottom strip containing Send free, even on a short screen.
    const limit=intersects(x,x+wide,composer)?Math.floor(composer.bottom)-74:B;
    const end=min(B,T+minimum,max(T+84,limit));
    placed=sheet(T,end);
  }
  return placed;
}

// Only the currently visible surface uses the free rectangle. The host owns
// the overlay. No editor styles, page dimensions or saved preferences change.
const xiWindowCss=`
.dock[data-placement][data-kind]>:is(.tools:not([data-resizing]),.recap,.quota-detail,.bubble,.bubble-handle){
 left:var(--float-x);right:auto;top:auto;bottom:var(--float-bottom);width:var(--float-width);
 max-height:var(--panel-room);translate:none;z-index:4}
.dock[data-placement][data-kind][data-float-start]>:is(.tools:not([data-resizing]),.recap,.quota-detail,.bubble,.bubble-handle){
 top:var(--float-y);bottom:auto}
.dock[data-placement][data-kind]>.bubble.account-center{max-height:var(--account-room)}
.dock[data-placement=closed]>.bubble,.dock[data-placement=closed]>.bubble-handle{display:none}
.dock[data-placement=above]>.bubble:before{left:calc(var(--float-tail) - 4px)}
.dock[data-placement=above]>.bubble:after{left:calc(var(--float-tail) + 2px)}
.dock[data-placement=below]>.bubble:before{left:calc(var(--float-tail) - 4px);bottom:auto;top:-9px}
.dock[data-placement=below]>.bubble:after{left:calc(var(--float-tail) + 2px);bottom:auto;top:-16px}
.dock[data-placement=beside]>.bubble:before,.dock[data-placement=beside]>.bubble:after,
.dock[data-placement=sheet]>.bubble:before,.dock[data-placement=sheet]>.bubble:after{display:none}
.dock.dragging>:is(.tools,.recap,.bubble,.quota-detail,.bubble-handle){visibility:hidden}
.bubble-handle{position:absolute;display:flex;align-items:center;justify-content:center;gap:7px;background:#faf8ff;color:#5d438b;
 height:32px;border-radius:18px;box-shadow:0 2px 9px #15093730;border:1px solid #c8bced;font-weight:600}
.bubble-handle:after{content:"";border:solid currentColor;border-width:0 1.6px 1.6px 0;transform:rotate(-45deg);
 width:6px;height:6px}
.bubble-handle:hover{background:#f3ecff;color:#51338a}
.bubble .bubble-dismiss{flex:none;min-width:24px;min-height:24px;text-align:center;color:#613a95;
 font-size:17px;font-weight:500;line-height:1;padding:0;background:#f2ecfc}
.bubble>.heading .bubble-dismiss{position:absolute;left:5px;top:4px}
.dock[data-folded-pet]>:is(.portrait,.size,.shortcuts,.restart-quick,.preheat-quick,.pose-name),
.dock[data-short-rail]>:is(.preheat-quick,.restart-quick),
.dock[data-tiny-pet]>:is(.preview,.pose-name,.task-count,.shortcuts){visibility:hidden!important;pointer-events:none!important}
.dock[data-tiny-pet]>.size:not(.preview):not(.task-count){opacity:1;pointer-events:auto}
.dock[data-folded-pet]>.tools,.dock[data-folded-pet]>.bubble,.dock[data-folded-pet]>.quota-detail{
 border-radius:14px;box-shadow:0 8px 28px #1c0e4055}
.dock[data-kind=settings] :is(.settings-fields,.release-log){height:calc(var(--panel-room) - 2px);max-height:none}
.dock[data-kind=settings]>.tools{overflow:hidden;container:dragon-tools / inline-size}
.dock[data-kind=settings]>.tools[data-resizing]{width:var(--hold-width,var(--float-width))}
.dock .settings-head .settings-avatar{flex:none}
.dock[data-low-panel] .settings-head{padding:6px 10px 5px;gap:5px}
.dock[data-low-panel] .settings-avatar{display:none}
.dock[data-low-panel] .settings-nav{margin:0 9px 2px;padding:2px}
.dock[data-low-panel] .settings-nav button{height:26px}
.dock[data-low-panel] .settings-page{padding:4px 11px 9px;scroll-padding-block:5px}
.dock[data-low-panel] .release-nav{padding-block:5px}
.dock[data-low-panel] .whats-new footer{padding:5px 9px}
.dock[data-low-panel] .settings-head h3{font-size:13px}
@container dragon-tools (min-width:246px){
 .dock[data-low-panel] .size-settings{column-gap:5px}
 .dock[data-low-panel] .size-settings .widgetrow{display:contents}
 .dock[data-low-panel] .size-settings .size-choices{grid-area:1/2}
}
.dock[data-low-panel] .settings-head :is(.settings-preheat,.settings-restart,.settings-done){padding-block:4px}
.dock[data-narrow-panel] .settings-head{padding-inline:9px;gap:4px}
.dock[data-narrow-panel] .settings-avatar{display:none}
.dock[data-narrow-panel] .settings-head h3{font-size:13px}
.dock[data-narrow-panel] .settings-head :is(.settings-preheat,.settings-restart,.settings-done){padding-inline:7px}
.dock[data-narrow-panel] .settings-nav{margin-inline:9px}
.dock[data-narrow-panel] .settings-page{padding-inline:10px}
.dock[data-slim-panel] .settings-head h3{display:none}
.dock[data-slim-panel] .settings-head :is(.settings-preheat,.settings-restart,.settings-done,.settings-version){
 padding-inline:4px;font-size:11px}
.dock[data-slim-panel] .settings-head{gap:3px;padding-inline:6px}
.dock[data-slim-panel] .settings-nav{margin-inline:6px;gap:2px}
.dock[data-slim-panel] .settings-page{padding-inline:7px}
.dock[data-slim-panel] .release-nav{padding-inline:7px}
.dock[data-slim-panel] .release-nav h4{font-size:11px}
.dock[data-slim-panel] .release-list{padding-inline:8px}
.dock[data-slim-panel] .release-list .entry-meta{flex-wrap:wrap}
.dock[data-slim-panel] .release-list .entry-bar{gap:3px}
.dock[data-slim-panel] .release-list .entry-bar b{font-size:11px}
.dock[data-slim-panel] .release-nav button{font-size:11px}
.dock[data-slim-panel] .whats-new footer{flex-wrap:wrap;padding:4px 6px}
@container dragon-tools (min-width:210px){
 .dock[data-slim-panel] .settings-head .settings-version{display:block}
}
@container dragon-tools (max-width:209px){
 .settings-head .settings-version{display:none}
 .settings-nav button{font-size:11px}
}
.dock[data-short-panel] .settings-head{padding-block:3px 2px}
.dock[data-short-panel] .settings-nav{padding:1px;margin-bottom:0}
.dock[data-short-panel] .settings-nav button{height:23px}
.dock[data-short-panel] .settings-head :is(.settings-preheat,.settings-restart,.settings-done){padding-block:3px}
.dock[data-short-panel] .size-settings{padding-top:0}
.dock[data-short-panel] .settings-page[data-page=look]{padding-top:2px}
.dock[data-short-panel] .size-settings input[type=range]{height:16px;margin-top:0}
.dock[data-short-panel] .bubble.account-center{padding-block:3px}
.dock[data-short-panel] .account-root{overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;scroll-padding-block:34px}
.dock[data-short-panel] .account-content{flex:none;overflow:visible}
.dock[data-short-panel] .account-heading{position:sticky;top:0;background:#fff;z-index:2}
.dock[data-short-panel] .account-actions{position:sticky;bottom:0;order:2;background:#faf8ff;z-index:3}
.dock[data-short-panel] .account-foot{order:1}
.dock[data-short-panel] .account-center .account-actions button{min-height:26px}
.dock[data-short-panel] .account-heading:before{display:none}
.dock[data-short-panel] .account-heading button{padding-inline:5px}
.dock[data-short-panel] .account-editor{min-height:72px}
.dock[data-short-panel] .account-message{max-height:none}
.dock[data-short-panel] .bubble:not(.account-center){padding-block:4px}
.dock[data-short-panel] .bubble:not(.account-center) .numbers{margin-block:3px}
.dock[data-short-panel] .bubble:not(.account-center) .value{padding-block:0}
.dock[data-short-panel] .bubble:not(.account-center) .today{padding-block:1px}
.dock[data-narrow-panel] .account-heading{gap:4px}
.dock[data-slim-panel] .bubble.account-center{padding-inline:7px}
.dock[data-slim-panel] .account-heading{font-size:12px;gap:3px}
.dock[data-slim-panel] .account-heading :is(.account-asof,.account-count){display:none}
.dock[data-slim-panel] .account-privacy{margin-left:auto}
.dock[data-slim-panel] .account-actions{gap:4px}
.dock[data-slim-panel] .account-actions button{font-size:11px}
.dock[data-slim-panel] .account-check svg{display:none}
.dock[data-slim-panel] .account-meter{grid-template-columns:30px minmax(10px,1fr) 34px 48px;gap:3px}
.dock[data-slim-panel] .account-foot{gap:1px}
.dock[data-slim-panel] .account-footer button{font-size:10.5px}
.dock[data-low-panel] .account-editor .ad-intro{display:none}
.dock[data-low-panel] .account-editor .ad-footer{padding-block:4px}
.dock[data-folded-pet] .account-heading .account-count{margin-right:0}
.dock[data-folded-pet] .account-heading .account-privacy{margin-left:auto}
.dock[data-folded-pet] .account-heading .account-asof{display:none}
.dock[data-kind=quota]>.quota-detail{display:flex;flex-direction:column;overflow:hidden}
.dock[data-kind=quota] .quota-scroll{min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin}
.dock[data-low-panel] .quota-detail{padding-block:6px}
.dock[data-low-panel] .recap{padding-block:7px}
.dock[data-low-panel] .recap>.widgetrow:first-child{position:sticky;top:-7px;background:#faf8ff;z-index:1}
@media(pointer:coarse){
 .dock[data-low-panel] .settings-nav button{height:31px}
 .dock[data-short-panel] .settings-nav button{height:28px}
 .dock[data-short-panel] .settings-head button{min-height:30px}
 .bubble .bubble-dismiss{width:31px;height:31px}
}
`;
