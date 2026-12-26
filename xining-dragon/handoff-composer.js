// Only invoked by the handoff sheet's explicit continuation button. Keep the
// draft in memory for the duration of this click. Never simulate Enter, paste
// from the clipboard, submit a form, or try a second editor after a write.
const xiHandoffPending=new WeakSet();
async function xiHandoffCompose(ctx,text,signal){
  const fail=reason=>({ok:false,reason});
  if(typeof text!=='string'||!text.trim())return fail('请先填写交接单。');
  if(xiHandoffPending.has(ctx))return fail('正在打开新对话，请稍候。');
  const omitted='[hidden],[inert],[aria-hidden="true"],[data-codex-plus-ext],[data-floating-chat-surface],[data-artifact-chat-pane]';
  const rootSelector='[data-codex-composer-root]';
  const changed='页面已切换，已停止填入。可复制交接单。';
  const occupied='已有草稿或附件，未填入。可复制交接单。';
  const unsupported='无法确认空白的新对话输入框，请复制交接单。';
  const verify='请检查新对话的草稿，未完整填入时可手动复制。';
  const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  let interrupted=false;
  const stop=()=>{interrupted=true};
  const stopped=()=>signal?.aborted||ctx.disposed||document.hidden||interrupted;
  const visible=node=>{
    if(!node?.isConnected||node.closest(omitted)||
        node.checkVisibility&&!node.checkVisibility({opacityProperty:true,visibilityProperty:true}))return false;
    const b=node.getBoundingClientRect();
    return b.width>0&&b.height>0&&b.bottom>0&&b.right>0&&b.top<innerHeight&&b.left<innerWidth;
  };
  function current(){
    const roots=Array.from(document.querySelectorAll(rootSelector)).filter(visible);
    if(roots.length!==1||ctx.currentComposer&&ctx.currentComposer()!==roots[0])return;
    return roots[0];
  }
  // Match the same native navigation controls as the usage dashboard. A
  // sidebar conversation called “新对话” is never a navigation control.
  function navigation(){
    const matches=Array.from(document.querySelectorAll('button,[role="button"]')).filter(n=>{
      if(!n.closest('aside.app-shell-left-panel,nav[data-app-navigation-rail]')||
         n.closest('[data-app-action-sidebar-thread-id],[data-app-action-sidebar-thread-title],[aria-disabled="true"],a,form')||
         n.matches(':disabled')||n.form||!visible(n))return false;
      const label=(n.getAttribute('aria-label')||n.title||n.textContent||'').trim();
      return label.length<=65&&/^(?:新聊天|新对话|新會話|新對話|新会话|New chat|New thread|New conversation)(?:\s*[（(]?(?:Ctrl|⌘|Command)(?:\s|\+|Shift|Alt)*N[）)]?)?$/i.test(label);
    });
    if(matches.length===1)return matches[0];
  }
  function editor(root){
    const choices=Array.from(root.querySelectorAll('textarea,[contenteditable="true"]')).filter(visible);
    if(choices.length!==1)return;
    const n=choices[0];
    if(n.closest(rootSelector)!==root||n.closest('[aria-disabled="true"],[aria-readonly="true"]')||
       n.matches(':disabled,[readonly]')||!n.matches('textarea,.ProseMirror[contenteditable="true"]'))return;
    return n;
  }
  function occupiedDraft(root,n){
    // Test emptiness only. Do not copy any pre-existing text into the sheet.
    if(n.matches('textarea')?n.value.length:n.textContent.length||n.querySelector(':not(p,br,div),[contenteditable="false"]'))return true;
    if(Array.from(root.querySelectorAll('input[type="file"]')).some(f=>f.files?.length))return true;
    return !!root.querySelector('[data-attachment],[data-attachment-id],[data-file-attachment],[data-image-attachment],[data-composer-attachment],'+
      '[data-testid*="attachment" i]:not(input,button,[aria-haspopup]),[data-testid*="file-chip" i],img[src^="blob:"],img[src^="data:image"],'+
      '[aria-label^="Remove " i],[aria-label^="移除"],[aria-label^="删除附件"],[title^="移除附件"],[title^="Remove attachment" i]');
  }
  function homeKey(root){
    if(root?.dataset.composerPlacement!=='home')return;
    const ids=Array.from(root.querySelectorAll('[data-above-composer-conversation-id]'),n=>n.dataset.aboveComposerConversationId);
    if(root.dataset.aboveComposerConversationId)ids.push(root.dataset.aboveComposerConversationId);
    if(ids.some(id=>id&&!/^(?:local:)?client-new-thread:[\w-]+$/i.test(id)))return;
    return ids.join('|');
  }
  function matchesText(n){
    if(n.matches('textarea'))return n.value===text;
    if(n.innerText===text)return true;
    // Chromium can represent plain multiline text as adjacent paragraphs.
    return Array.from(n.childNodes,node=>node.textContent).join('\n')===text;
  }
  const events=['pointerdown','keydown','compositionstart','drop','paste','visibilitychange'];
  xiHandoffPending.add(ctx);
  try{
    if(stopped())return fail(changed);
    text=text.replace(/\r\n?/g,'\n');
    const source=current();
    if(!['conversation','thread','home'].includes(source?.dataset.composerPlacement))return fail(unsupported);
    const old=editor(source);
    if(!old)return fail(unsupported);
    if(occupiedDraft(source,old))return fail(occupied);
    const id=ctx.currentSessionId?.();
    for(const event of events)document.addEventListener(event,stop,true);
    const initial=homeKey(source);
    if(source.dataset.composerPlacement!=='home'){
      const button=navigation();
      if(!button)return fail('找不到唯一的新对话入口，请展开侧栏或复制交接单。');
      button.click();
    }else if(initial===undefined)return fail(unsupported);
    const until=performance.now()+5000;
    let target,input,key,since;
    while(performance.now()<until){
      if(stopped())return fail(changed);
      const root=current();
      if(root&&root.dataset.composerPlacement!=='home'){
        if(target||root!==source||ctx.currentSessionId?.()!==id)return fail(changed);
      }
      const next=homeKey(root);
      if(target&&(root!==target||next!==key))return fail(changed);
      if(next!==undefined){
        if(initial!==undefined&&(root!==source||next!==initial))return fail(changed);
        target=root;key=next;
        const n=editor(root);
        if(n&&occupiedDraft(root,n))return fail(occupied);
        if(n!==input){input=n;since=performance.now()}
        // Give the host time to restore its own draft after routing.
        if(input&&performance.now()-since>=250){
          if(input.matches('textarea')&&input.maxLength>=0&&input.maxLength<text.length)return fail(unsupported);
          const valid=()=>!stopped()&&current()===target&&homeKey(target)===key&&editor(target)===input;
          input.focus({preventScroll:true});
          if(!valid()||document.activeElement!==input)return fail(changed);
          if(occupiedDraft(target,input))return fail(occupied);
          if(input.matches('textarea'))input.setSelectionRange(0,0);
          else document.getSelection().collapse(input.firstElementChild||input,0);
          // A native plain-text edit gives ProseMirror and controlled textareas
          // their normal input event and preserves Undo. No HTML or keystrokes.
          document.execCommand('insertText',false,text);
          await pause(100);
          return valid()&&matchesText(input)?{ok:true}:fail(verify);
        }
      }
      await pause(45);
    }
    return fail(unsupported);
  }catch{return fail(verify)}
  finally{
    for(const event of events)document.removeEventListener(event,stop,true);
    xiHandoffPending.delete(ctx);
  }
}
