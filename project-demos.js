"use strict";

// Explanatory animations use recorded images or explicitly prepared examples.
// They do not run a trained model or generate new research results.
(() => {
  const W = 640, H = 360;
  const C = { ink:"#173d59", muted:"#536976", teal:"#086e70", line:"#d4dfe5", pale:"#e4f0f1", white:"#fff", bg:"#f4f8fa", amber:"#9c641a" };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const states = [];
  let frame = 0, last = 0;
  const words = (en, zh) => document.documentElement.lang === "zh-CN" ? zh : en;
  const phase = (time, count, seconds = 7) => Math.floor((time / seconds % 1) * count);
  const imagePaths = { timmies:"assets/thumbs/cups.webp", reconstruction:"assets/thumbs/reconstruction.webp", panoramas:"assets/thumbs/panorama.webp", alignment:"assets/thumbs/alignment.webp", apple:"assets/demos/filter-apple.png", orange:"assets/demos/filter-orange.png", blend:"assets/demos/filter-blend.png" };
  const images = Object.fromEntries(Object.keys(imagePaths).map(name => [name, new Image()]));

  function fontSize(state, base = 20) { return Math.max(base, 14 * W / Math.max(state.canvas.clientWidth, 280)); }
  function box(ctx, x, y, w, h, fill = C.white, stroke = C.line, radius = 12) {
    ctx.beginPath(); ctx.roundRect(x, y, w, h, radius); ctx.fillStyle = fill; ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.3; ctx.stroke(); }
  }
  function label(state, value, x, y, maxWidth, base = 20, colour = C.ink, align = "left", weight = 500) {
    const ctx = state.ctx, size = fontSize(state, base);
    ctx.font = `${weight} ${size}px "Segoe UI", "Microsoft YaHei", sans-serif`; ctx.fillStyle = colour; ctx.textAlign = align; ctx.textBaseline = "top";
    const parts = /\s/.test(value) ? value.split(" ") : [...value];
    const joiner = /\s/.test(value) ? " " : "";
    const lines = []; let line = "";
    parts.forEach(part => { const next = line ? line + joiner + part : part; if (line && ctx.measureText(next).width > maxWidth) { lines.push(line); line = part; } else line = next; });
    if (line) lines.push(line);
    lines.forEach((item, i) => ctx.fillText(item, x, y + i * size * 1.25));
    return lines.length * size * 1.25;
  }
  function picture(ctx, img, x, y, w, h, cover = false) {
    if (!img?.complete || !img.naturalWidth) return;
    const scale = cover ? Math.max(w / img.width, h / img.height) : Math.min(w / img.width, h / img.height);
    const dw = img.width * scale, dh = img.height * scale;
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.drawImage(img, x + (w-dw)/2, y + (h-dh)/2, dw, dh); ctx.restore();
  }
  function stages(state, labels, active) {
    const gap = 10, width = (584 - gap * (labels.length - 1)) / labels.length;
    labels.forEach((name, i) => {
      box(state.ctx, 28 + i * (width + gap), 302, width, 42, i === active ? C.teal : C.white, i === active ? C.teal : C.line, 8);
      label(state, name, 28 + i * (width + gap) + width/2, 312, width - 12, 18, i === active ? C.white : C.muted, "center", 600);
    });
  }
  function timmies(state, t) {
    const ctx = state.ctx; box(ctx, 28, 20, 252, 270);
    picture(ctx, images.timmies, 39, 30, 230, 250);
    const scan = 45 + (t / 5 % 1) * 225;
    ctx.strokeStyle = "#086e7080"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(40, scan); ctx.lineTo(268, scan); ctx.stroke();
    const labels = [words("Recorded image", "已记录图像"), words("Cup locations", "杯子位置"), words("Check mistakes", "检查误判")];
    labels.forEach((text, i) => { const active = phase(t, 3) === i; box(ctx, 308, 32 + i*84, 304, 68, active ? C.pale : C.white, active ? "#7badad" : C.line); label(state, text, 328, 51+i*84, 264, 21); });
    label(state, words("Recorded detection example", "已有检测结果"), 320, 310, 584, 18, C.muted, "center");
  }
  function reconstruction(state, t) {
    const ctx = state.ctx;
    if (!state.points) picture(ctx, images.reconstruction, 28, 18, 584, 272);
    else {
      ctx.strokeStyle = "#dce7eb"; ctx.lineWidth = 1;
      for (let i=-3; i<=3; i++) { ctx.beginPath(); ctx.moveTo(140+i*20,270); ctx.lineTo(380+i*20,312); ctx.stroke(); }
      const angle = .55 * Math.sin(t / 5), ca = Math.cos(angle), sa = Math.sin(angle);
      state.points.map(p => ({x:p[0]*ca+p[2]*sa,y:p[1],z:-p[0]*sa+p[2]*ca,c:p[3]})).sort((a,b)=>a.z-b.z).forEach(p => {
        const scale = 130/(1.6-p.z*.18); ctx.fillStyle=p.c; ctx.beginPath(); ctx.arc(320+p.x*scale,160-p.y*scale,1.8+p.z*.25,0,Math.PI*2); ctx.fill();
      });
    }
    stages(state, [words("Photos", "照片"),words("Matches", "对应点"),words("3D points", "空间点")], phase(t,3));
  }
  function panoramas(state, t) {
    const ctx = state.ctx; box(ctx, 28, 20, 584, 268);
    picture(ctx, images.panoramas, 36, 28, 568, 252, true);
    const centre = 165 + (Math.sin(t / 3)+1)*155;
    ctx.fillStyle="#ffffff28"; ctx.fillRect(centre-68,28,136,252);
    ctx.strokeStyle="#fff"; ctx.lineWidth=2; ctx.strokeRect(centre-68,28,136,252);
    ctx.setLineDash([6,5]); ctx.strokeStyle="#8cdddd"; ctx.beginPath(); ctx.moveTo(centre,28); ctx.lineTo(centre,280); ctx.stroke(); ctx.setLineDash([]);
    stages(state,[words("Overlap", "重叠"),words("Align", "对齐"),words("Blend", "融合")],phase(t,3));
  }
  function filters(state, t) {
    const ctx=state.ctx, p=(Math.sin(t/2)+1)/2;
    if (images.apple.naturalWidth && images.orange.naturalWidth && images.blend.naturalWidth) {
      box(ctx,28,20,260,266); box(ctx,352,20,260,266);
      picture(ctx,images.apple,36,28,244,250); ctx.save(); ctx.beginPath(); ctx.rect(36+p*244,28,244*(1-p),250); ctx.clip(); picture(ctx,images.orange,36,28,244,250); ctx.restore();
      picture(ctx,images.blend,360,28,244,250);
      ctx.strokeStyle=C.teal; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(36+p*244,28);ctx.lineTo(36+p*244,278);ctx.stroke();
      stages(state,[words("Source images", "原始图像"),words("Blended result", "融合结果")],phase(t,2));
      return;
    }
    // A useful first frame remains available if optional image assets fail.
    for(let panel=0;panel<2;panel++) {
      const x=28+panel*314; ctx.save(); ctx.beginPath();ctx.roundRect(x,24,270,260,12);ctx.clip();ctx.fillStyle="#cfe8ed";ctx.fillRect(x,24,270,260);ctx.filter=panel?`blur(${2+p*5}px)`:"none";
      ctx.fillStyle="#086e70";ctx.fillRect(x+35,58,200,160);ctx.fillStyle="#e9ac47";ctx.beginPath();ctx.arc(x+135,140,65,0,7);ctx.fill();
      ctx.strokeStyle=C.white;ctx.lineWidth=3;for(let j=0;j<10;j++){ctx.beginPath();ctx.moveTo(x+25+j*24,24);ctx.lineTo(x+25+j*24,284);ctx.stroke();}ctx.restore();
    }
    stages(state,[words("Fine detail", "细节"),words("Smooth colour", "平滑颜色")],phase(t,2));
  }
  function alignment(state, t) {
    const ctx=state.ctx, offset=9*(1+Math.cos(t/1.5))/2;
    box(ctx,28,20,584,268);
    if(state.channels) {
      const s=Math.min(568/state.channels[0].width,252/state.channels[0].height), w=state.channels[0].width*s,h=state.channels[0].height*s,x=(640-w)/2,y=28+(252-h)/2;
      ctx.fillStyle="#000";ctx.fillRect(x-10,y-10,w+20,h+20);ctx.save();ctx.globalCompositeOperation="screen";
      state.channels.forEach((layer,i)=>ctx.drawImage(layer,x+(i-1)*offset,y+(i-1)*offset*.4,w,h));ctx.restore();
    } else picture(ctx,images.alignment,36,28,568,252);
    stages(state,[words("Separate", "分开"),words("Adjust", "调整"),words("Align", "对齐")],offset<2?2:offset<6?1:0);
  }
  function unisyn(state, t) {
    const ctx=state.ctx; box(ctx,28,24,270,65);box(ctx,342,24,270,65);
    label(state,words("Speech", "说话"),163,44,240,23,C.ink,"center",600);label(state,words("Singing", "歌唱"),477,44,240,23,C.ink,"center",600);
    ctx.strokeStyle="#9bbdc6";ctx.lineWidth=2;[[163,89],[477,89]].forEach(p=>{ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(320,137);ctx.stroke();});
    box(ctx,160,130,320,70,C.pale,"#8bb8b4");label(state,words("Share information", "共享信息"),320,151,290,23,C.ink,"center",600);
    ctx.strokeStyle=C.teal;ctx.lineWidth=3;ctx.beginPath();for(let x=40;x<=600;x+=2){const envelope=Math.sin((x-40)/560*Math.PI),y=252+Math.sin(x*.075-t*3)*Math.sin(x*.013+t)*envelope*28;if(x===40)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.stroke();
    label(state,words("Information sharing", "信息共享示意"),320,311,580,18,C.muted,"center");
  }
  function skillguard(state, t) {
    const ctx=state.ctx, active=phase(t,4,6), row=active>2?2:active;
    box(ctx,28,24,350,262);label(state,words("Example tool", "示例工具"),48,43,310,21,C.ink,"left",600);
    const lines=["read(file)","summarise(text)","send(file)"];
    lines.forEach((line,i)=>{if(i===row){ctx.fillStyle=i===2?"#fff0db":C.pale;ctx.fillRect(42,98+i*56,320,46);}label(state,line,57,106+i*56,294,21,i===2&&active>=2?C.amber:C.ink);});
    box(ctx,401,75,211,167,active>=2?"#fff4e4":C.white,active>=2?"#d4b17b":C.line);
    label(state,active>=2?words("Review", "需要检查"):words("Inspect", "逐项检查"),506,96,183,24,active>=2?C.amber:C.teal,"center",600);
    label(state,active>=2?words("External send", "向外发送"):words("Tool actions", "工具行为"),506,155,179,21,C.muted,"center");
    label(state,words("Prepared example", "预设示例"),320,311,584,18,C.muted,"center");
  }
  function lunar(state, t) {
    const active=phase(t,3,8),rows=[
      [words("Saved note", "已保存的信息"),words("Keep replies short.", "回答保持简短。")],
      [words("Question", "问题"),words("What does a model learn?", "模型会学习什么？")],
      [words("Example reply", "示例回答"),words("Patterns in examples.", "从示例中学习规律。")]
    ];
    rows.forEach((row,i)=>{const y=20+i*100;box(state.ctx,28,y,584,88,i===active?C.pale:C.white,i===active?"#7badad":C.line);label(state,row[0],46,y+10,548,18,C.teal,"left",600);label(state,row[1],46,y+43,548,22);});
    label(state,words("Prepared dialogue", "预设对话"),320,322,580,18,C.muted,"center");
  }
  const renderers={timmies,reconstruction,panoramas,filters,alignment,unisyn,skillguard,lunar};
  function draw(state) {
    if(!state.ctx) return;
    const ctx=state.ctx;ctx.setTransform(state.canvas.width/W,0,0,state.canvas.height/H,0,0);ctx.clearRect(0,0,W,H);ctx.fillStyle=C.bg;ctx.fillRect(0,0,W,H);
    renderers[state.id]?.(state,state.time);
  }
  function syncButton(state) {
    state.button.textContent=state.paused?words("Play demo","播放演示"):words("Pause demo","暂停演示");
    state.button.setAttribute("aria-pressed",String(state.paused));
  }
  function active(state) {return !state.paused&&state.visible&&!document.hidden;}
  function syncVideo(state) {
    if(!state.video) return;
    if(active(state)){const play=state.video.play();if(play?.catch)play.catch(error=>{if(error.name==="AbortError"||!active(state))return;state.paused=true;syncButton(state);});}
    else state.video.pause();
  }
  function tick(now) {
    const delta=last?Math.min((now-last)/1000,.05):0;last=now;frame=0;
    states.forEach(state=>{if(active(state)&&state.ctx){state.time+=delta;draw(state);}});
    if(states.some(state=>active(state)&&state.ctx))frame=requestAnimationFrame(tick);else last=0;
  }
  function wake(){if(!frame&&states.some(state=>active(state)&&state.ctx))frame=requestAnimationFrame(tick);states.forEach(syncVideo);}
  document.querySelectorAll("[data-project-demo]").forEach(element=>{
    const canvas=element.querySelector("canvas"),video=element.querySelector("video"),button=element.querySelector(".demo-toggle");
    if(!button||(!canvas&&!video))return;
    const state={element,id:element.dataset.projectDemo,canvas,video,button,ctx:canvas?.getContext("2d"),time:0,paused:reduced.matches,visible:false};states.push(state);
    if(video){video.muted=true;video.loop=true;video.playsInline=true;video.addEventListener("play",()=>{state.paused=false;syncButton(state);});video.addEventListener("pause",()=>{if(state.visible&&!document.hidden){state.paused=true;syncButton(state);}});}
    button.addEventListener("click",()=>{state.paused=!state.paused;syncButton(state);draw(state);wake();});
    syncButton(state);draw(state);
    if(canvas&&typeof ResizeObserver!=="undefined")new ResizeObserver(()=>draw(state)).observe(canvas);
  });
  const neededImages = new Set(states.flatMap(state => state.id === "filters" ? ["apple", "orange", "blend"] : [state.id]));
  Object.entries(imagePaths).filter(([name]) => neededImages.has(name)).forEach(([name,path])=>{const img=images[name];img.onload=()=>{
    if(name==="alignment")states.filter(s=>s.id==="alignment").forEach(state=>{
      const base=document.createElement("canvas");base.width=400;base.height=Math.round(400*img.height/img.width);const context=base.getContext("2d");context.drawImage(img,0,0,base.width,base.height);
      try{const data=context.getImageData(0,0,base.width,base.height);state.channels=[0,1,2].map(channel=>{const layer=document.createElement("canvas");layer.width=base.width;layer.height=base.height;const context=layer.getContext("2d"),pixels=context.createImageData(base.width,base.height);for(let i=0;i<data.data.length;i+=4){pixels.data[i+channel]=data.data[i+channel];pixels.data[i+3]=255;}context.putImageData(pixels,0,0);return layer;});}catch(_){/* Keep the recorded image when pixel access is unavailable. */}
    });states.forEach(draw);
  };img.src=path;});
  if(states.some(s=>s.id==="reconstruction"))fetch("assets/demos/reconstruction-points.json").then(response=>{if(!response.ok)throw Error("No point asset");return response.json();}).then(data=>{
    const points=Array.isArray(data)?data:data.points;if(!Array.isArray(points)||!points.length)return;
    const good=points.filter(p=>p.length>=3&&p.slice(0,3).every(Number.isFinite));if(!good.length)return;
    const lo=[0,1,2].map(i=>Math.min(...good.map(p=>p[i]))),hi=[0,1,2].map(i=>Math.max(...good.map(p=>p[i]))),middle=lo.map((v,i)=>(v+hi[i])/2),radius=Math.max(...hi.map((v,i)=>v-lo[i]))/2||1;
    const normal=good.map(p=>[(p[0]-middle[0])/radius,(p[1]-middle[1])/radius,(p[2]-middle[2])/radius,p.length>=6?`rgb(${p[3]},${p[4]},${p[5]})`:C.teal]);
    states.filter(s=>s.id==="reconstruction").forEach(state=>{state.points=normal;draw(state);});
  }).catch(()=>{/* The recorded reconstruction image remains visible. */});
  if(typeof IntersectionObserver!=="undefined"){
    const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{const state=states.find(s=>s.element===entry.target);if(state)state.visible=entry.isIntersecting;});wake();},{threshold:.08});states.forEach(s=>observer.observe(s.element));
  }else{states.forEach(s=>s.visible=true);wake();}
  document.addEventListener("visibilitychange",wake);
  reduced.addEventListener("change",()=>{states.forEach(state=>{state.paused=reduced.matches;syncButton(state);draw(state);});wake();});
  new MutationObserver(()=>{states.forEach(state=>{syncButton(state);draw(state);});}).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
})();
