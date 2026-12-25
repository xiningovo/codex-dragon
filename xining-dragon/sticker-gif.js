// Local GIF89a writer for the sticker canvas. A shared palette keeps shades
// stable between poses. Repaint the timeline on demand rather than retaining
// a full-resolution RGBA copy of every frame.
async function xiStickerGif(size,timeline,read,progress){
  const hist=new Uint32Array(32768);
  const rs=new Uint32Array(32768),gs=new Uint32Array(32768),bs=new Uint32Array(32768);
  const bin=(r,g,b)=>((r&248)<<7)|((g&248)<<2)|(b>>3);
  let yieldAt=performance.now()+16;
  async function checkpoint(n){
    if(!progress(n,timeline.length*2))return false;
    if(performance.now()>=yieldAt){
      await new Promise(done=>setTimeout(done,0));
      yieldAt=performance.now()+16;
      return progress(n,timeline.length*2);
    }
    return true;
  }
  for(let i=0;i<timeline.length;i++){
    if(!await checkpoint(i))return null;
    const pixels=read(timeline[i]);
    const step=size<128?1:3;
    for(let p=(i%step)*4;p<pixels.length;p+=step*4){
      if(pixels[p+3]<128)continue;
      const r=pixels[p],g=pixels[p+1],b=pixels[p+2],k=bin(r,g,b);
      hist[k]++;rs[k]+=r;gs[k]+=g;bs[k]+=b;
    }
  }
  const colors=[];
  for(let k=0;k<hist.length;k++){
    const n=hist[k];if(n)colors.push([rs[k]/n,gs[k]/n,bs[k]/n,Math.sqrt(n),k]);
  }
  if(!colors.length)throw Error('Empty sticker');
  // Split by weighted variance, limiting the influence of a flat sky/solid fill.
  function box(rows){
    let weight=0;
    const sum=[0,0,0],square=[0,0,0];
    for(const v of rows){
      weight+=v[3];
      for(let a=0;a<3;a++){sum[a]+=v[a]*v[3];square[a]+=v[a]*v[a]*v[3]}
    }
    const center=sum.map(v=>v/weight);
    const err=square.map((v,a)=>(v-sum[a]*center[a])*[.9,1.25,.85][a]);
    const score=rows.length>1?Math.max(...err):0;
    return {rows,center,axis:err.indexOf(score),score,weight};
  }
  const boxes=[box(colors)];
  while(boxes.length<255){
    let best=0;
    for(let j=1;j<boxes.length;j++)if(boxes[j].score>boxes[best].score)best=j;
    const {rows,weight,axis,score}=boxes[best];if(score<=0)break;
    rows.sort((a,b)=>a[axis]-b[axis]);
    let split=1,n=rows[0][3];
    while(n<weight/2&&split<rows.length-1)n+=rows[split++][3];
    boxes[best]=box(rows.slice(0,split));boxes.push(box(rows.slice(split)));
  }
  const palette=new Uint8Array(768),index=new Uint8Array(hist.length);
  boxes.forEach(({center},i)=>palette.set(center.map(Math.round),3*(i+1)));
  function nearest(r,g,b){
    let best=Infinity,id=1;
    for(let a=3;a<=boxes.length*3;a+=3){
      const dr=r-palette[a],dg=g-palette[a+1],db=b-palette[a+2];
      const d=dr*dr*.9+dg*dg*1.25+db*db*.85;
      if(d<best){best=d;id=a/3}
    }
    return id;
  }
  for(const [r,g,b,,k] of colors)index[k]=nearest(r,g,b);
  const chunks=[];
  const push=(...values)=>chunks.push(Uint8Array.from(values));
  const text=value=>push(...Array.from(value,s=>s.charCodeAt(0)));
  const word=n=>[n&255,n>>8];
  text('GIF89a');push(...word(size),...word(size),247,0,0);chunks.push(palette);
  push(33,255,11);text('NETSCAPE2.0');push(3,1,0,0,0);
  // Store prefix + byte pairs in an open-addressed dictionary. Each image
  // starts with a clear code and carries its own byte-aligned sub-blocks.
  const keys=new Int32Array(8192),codes=new Uint16Array(8192);
  function compress(data){
    let bits=9,next=258,acc=0,used=0,at=1,start=0;
    const out=new Uint8Array(data.length*2+64);
    function emit(code){
      acc|=code<<used;used+=bits;
      while(used>=8){
        out[at++]=acc&255;acc>>>=8;used-=8;
        if(at-start===256){out[start]=255;start=at++}
      }
    }
    keys.fill(-1);emit(256);
    let prefix=data[0];
    for(let p=1;p<data.length;p++){
      const k=(prefix<<8)|data[p];
      let slot=(Math.imul(k,0x9e3779b1)>>>19);
      while(keys[slot]!==-1&&keys[slot]!==k)slot=(slot+1)&8191;
      if(keys[slot]===k){prefix=codes[slot];continue}
      emit(prefix);
      if(next===(1<<bits)&&bits<12)bits++;
      if(next===4096){emit(256);keys.fill(-1);bits=9;next=258}
      else{keys[slot]=k;codes[slot]=next++}
      prefix=data[p];
    }
    emit(prefix);
    if(next===(1<<bits)&&bits<12)bits++;
    emit(257);if(used){bits=8-used;emit(0)}
    out[start]=at-start-1;
    if(out[start])out[at++]=0;
    chunks.push(out.slice(0,at));
  }
  let pending=null,retained=null;
  function flush(next){
    if(!pending)return;
    const {pixels,centis}=pending;
    // A transparent pixel cannot erase a previously painted pixel. Look
    // ahead one frame and clear the canvas only when a silhouette recedes.
    let clear=!next;
    if(next)for(let j=0;j<pixels.length;j++){
      if(pixels[j]&&!next[j]){clear=true;break}
    }
    const paint=retained?new Uint8Array(pixels.length):pixels;
    if(retained)for(let j=0;j<pixels.length;j++){
      if(pixels[j]!==retained[j])paint[j]=pixels[j];
    }
    // Full-size descriptors allow disposal 2 to erase all prior deltas.
    push(33,249,4,clear?9:5,...word(centis),0,0);
    push(44,0,0,0,0,...word(size),...word(size),0,8);
    compress(paint);
    retained=clear?null:pixels;
  }
  for(let i=0;i<timeline.length;i++){
    if(!await checkpoint(timeline.length+i))return null;
    const {delay}=timeline[i],data=read(timeline[i]);
    const ids=new Uint8Array(size*size);
    let identical=!!pending;
    for(let p=0,j=0;j<ids.length;p+=4,j++){
      if(data[p+3]>=128){
        const r=data[p],g=data[p+1],b=data[p+2],k=bin(r,g,b);
        ids[j]=index[k]||(index[k]=nearest(r,g,b));
      }
      if(identical&&ids[j]!==pending.pixels[j])identical=false;
    }
    if(identical)pending.centis+=delay;
    else{flush(ids);pending={pixels:ids,centis:delay}}
  }
  flush();push(59);
  if(!progress(timeline.length*2,timeline.length*2))return null;
  return new Blob(chunks,{type:'image/gif'});
}
