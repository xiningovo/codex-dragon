// A turn is only revealed inside the selected conversation. Titles, displayed
// list positions and virtual row numbers are deliberately not lookup keys.
function xiReadingPosition(ctx,current){
  const omitted='[hidden],[inert],[aria-hidden="true"],[data-codex-plus-ext],[data-floating-chat-surface],[data-artifact-chat-pane]';
  const keyPattern=/^[-a-zA-Z0-9_]{1,100}$/;
  let previous=null,operation=null,highlight=null;
  function valid(id){
    return !!id&&id===current()&&(!ctx.currentSessionId||id===ctx.currentSessionId());
  }
  function surface(id){
    if(!valid(id))return;
    const find=selector=>Array.from(document.querySelectorAll(selector)).filter(n=>
      !n.closest(omitted)&&n.clientHeight>0&&n.clientWidth>0);
    const hosts=find('.thread-scroll-container');
    if(!hosts.length)hosts.push(...find('[data-app-action-timeline-scroll]'));
    const selected=hosts.filter(n=>{
      const owner=n.closest('[data-conversation-id],[data-thread-id]');
      if(!owner)return hosts.length===1;
      const thread=owner.getAttribute('data-conversation-id')||owner.getAttribute('data-thread-id');
      return thread===id||thread?.endsWith(':'+id);
    });
    return selected.length===1?selected[0]:null;
  }
  function findTurn(host,key){
    if(!key||!keyPattern.test(key))return null;
    const exact=host.querySelectorAll('[data-content-search-turn-key="'+key+'"]');
    const matches=Array.from(exact.length?exact:host.querySelectorAll(
      '[data-turn-key="'+key+'"],[data-turn-key="history-content:turn:'+key+'"]')).filter(n=>!n.closest(omitted));
    if(matches.length>1)throw Error('任务标识重复');
    return matches[0];
  }
  function content(turn,reply){
    const selector=reply?'[data-markdown-text-style="assistant-message"],[data-message-author-role="assistant"]':
      '[data-user-message-bubble],[data-local-conversation-user-anchor],[data-message-author-role="user"]';
    const choices=Array.from(turn.querySelectorAll(selector)).filter(n=>!n.closest(omitted)&&n.getClientRects().length);
    return reply?choices.at(-1):choices[0];
  }
  function box(turn){
    if(!turn)return;
    if(turn.getBoundingClientRect().height)return turn;
    return content(turn,false)||turn.closest('[data-turn-key]')||content(turn,true);
  }
  // Some desktop builds virtualize off-screen turns. The native scroll helper
  // is optional. Use only the ancestor associated with this exact conversation.
  function navigatorFor(host,id){
    const seen=new Set();
    for(const seed of [host,host.querySelector('[data-content-search-turn-key],[data-turn-key]')]){
      if(!seed)continue;
      const key=Object.keys(seed).find(k=>k.startsWith('__reactFiber$'));
      let node=key&&seed[key];
      for(let depth=0;node&&depth<96&&!seen.has(node);depth++,node=node.return){
        seen.add(node);
        if(node.memoizedProps?.conversationId!==id)continue;
        let hook=node.memoizedState;
        for(let i=0;hook&&i<256;i++,hook=hook.next){
          const memo=hook.memoizedState,nav=Array.isArray(memo)&&memo[0];
          if(typeof nav?.scrollToTurn==='function'&&typeof nav.getTurnContainer==='function')return nav;
        }
      }
    }
  }
  function capture(host,id){
    const bounds=host.getBoundingClientRect();
    const saved={id,host,top:host.scrollTop};
    for(const turn of host.querySelectorAll('[data-content-search-turn-key],[data-turn-key]')){
      if(turn.closest(omitted))continue;
      const item=box(turn);
      if(!item)continue;
      const r=item.getBoundingClientRect();
      if(r.bottom<=bounds.top||r.top>=bounds.bottom||!r.height)continue;
      const key=turn.getAttribute('data-content-search-turn-key')||
        turn.querySelector('[data-content-search-turn-key]')?.getAttribute('data-content-search-turn-key')||
        turn.getAttribute('data-turn-key')?.replace(/^history-content:turn:/,'');
      const exact=turn.querySelector('[data-content-search-turn-key]')||turn;
      const anchor=box(exact)||item;
      return {...saved,key,turn:exact,item:anchor,offset:anchor.getBoundingClientRect().top-bounds.top};
    }
    return saved;
  }
  function shift(host,node,offset){
    host.scrollTop+=node.getBoundingClientRect().top-host.getBoundingClientRect().top-offset;
  }
  function cancel(){
    operation?.abort();operation=null;
    highlight?.cancel();highlight=null;
  }
  async function reveal(host,id,key,signal){
    const turn=findTurn(host,key);
    if(turn)return turn;
    const api=navigatorFor(host,id);
    if(!api)return;
    let timeout;
    try{
      const stop=new Promise(resolve=>{
        timeout=setTimeout(resolve,3500);
        signal.addEventListener('abort',resolve,{once:true});
      });
      await Promise.race([api.scrollToTurn(key,{signal}),stop]);
      if(signal.aborted||!valid(id)||surface(id)!==host)return;
      const node=api.getTurnContainer(key);
      const match=findTurn(host,key);
      if(node&&match!==node)return;
      return match;
    }finally{clearTimeout(timeout)}
  }
  function restore(host,saved){
    let target;
    try{target=findTurn(host,saved.key)}catch{}
    const anchor=saved.item&&host.contains(saved.item)&&
       (!saved.key||target===saved.turn)?saved.item:box(target);
    if(anchor)shift(host,anchor,saved.offset);
    else if(saved.host===host)host.scrollTop=saved.top;
    else return false;
    return true;
  }
  async function go(id,key,reply=false){
    cancel();
    if(!key||!keyPattern.test(key))return '本轮没有可用的任务标识，无法准确定位。';
    const host=surface(id);
    if(!host)return '未找到当前对话的阅读区域。';
    const saved=capture(host,id);
    const job=operation=new AbortController();
    try{
      const turn=await reveal(host,id,key,job.signal);
      if(job.signal.aborted||surface(id)!==host)return '已切换对话，定位已取消。';
      const target=turn&&content(turn,reply);
      if(!target){
        restore(host,saved);
        return reply?'未找到对应回复，可能尚未加载。':'未找到任务原文，请先加载较早的对话。';
      }
      shift(host,target,Math.min(72,host.clientHeight*.15));
      await new Promise(resolve=>requestAnimationFrame(resolve));
      if(job.signal.aborted||surface(id)!==host)return '已取消定位。';
      const bounds=host.getBoundingClientRect(),rect=target.getBoundingClientRect();
      if(!host.contains(target)||rect.bottom<=bounds.top||rect.top>=bounds.bottom){
        restore(host,saved);return '该轮尚未显示，请先加载较早的对话。';
      }
      if(!previous||previous.id!==id)previous=saved;
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
        highlight=target.animate?.([{boxShadow:'0 0 0 3px #a68aeeba'},{boxShadow:'0 0 0 3px transparent'}],{duration:1550});
      }
      return '';
    }catch{
      if(!job.signal.aborted&&surface(id)===host)restore(host,saved);
      return '暂时无法定位这条消息。';
    }finally{job.abort();if(operation===job)operation=null}
  }
  async function back(id){
    cancel();
    const host=surface(id),saved=previous;
    if(!host||saved?.id!==id)return '找不到之前的阅读位置。';
    const job=operation=new AbortController();
    try{
      if(saved.key&&!host.contains(saved.item)&&keyPattern.test(saved.key)){
        await reveal(host,id,saved.key,job.signal).catch(()=>{});
      }
      if(job.signal.aborted||host!==surface(id)||!restore(host,saved))return '之前的消息尚未加载。';
      previous=null;return '';
    }finally{job.abort();if(operation===job)operation=null}
  }
  function latest(id){
    cancel();
    const host=surface(id);
    if(!host)return '未找到当前对话的阅读区域。';
    if(!previous||previous.id!==id)previous=capture(host,id);
    host.scrollTop=getComputedStyle(host).flexDirection==='column-reverse'?0:host.scrollHeight;
    return '';
  }
  return {go,back,latest,cancel,has:id=>previous?.id===id,reset(){cancel();previous=null}};
}
