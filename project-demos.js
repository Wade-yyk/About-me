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
  function timmies(state, t) {
    picture(state.ctx, images.timmies, 20, 20, 600, 320);
  }
  function reconstruction(state, t) {
    const ctx = state.ctx;
    if (!state.points) picture(ctx, images.reconstruction, 28, 20, 584, 320);
    else {
      const yaw = .4 * Math.sin(t / 6), cy = Math.cos(yaw), sy = Math.sin(yaw);
      const pitch = state.pitch ?? -Math.PI/18, cp = Math.cos(pitch), sp = Math.sin(pitch);
      const cameraDistance = state.cameraDistance || 4.6;
      state.points.map(p => {
        const x = cy*p[0]-sy*p[2], z = sy*p[0]+cy*p[2];
        return {x, y:cp*p[1]-sp*z, depth:sp*p[1]+cp*z, c:p[3]};
      }).sort((a,b)=>b.depth-a.depth).forEach(p => {
        const perspective = cameraDistance/(cameraDistance+p.depth);
        const scale = .46*H*perspective;
        ctx.fillStyle=p.c; ctx.beginPath();
        ctx.arc(W/2+p.x*scale,H/2+p.y*scale,Math.max(.7,1.05*perspective),0,Math.PI*2); ctx.fill();
      });
    }
  }
  function panoramas(state, t) {
    picture(state.ctx, images.panoramas, 20, 20, 600, 320);
  }
  function filters(state, t) {
    const ctx=state.ctx, p=(Math.sin(t/2)+1)/2;
    if (images.apple.naturalWidth && images.orange.naturalWidth && images.blend.naturalWidth) {
      box(ctx,28,28,260,304); box(ctx,352,28,260,304);
      picture(ctx,images.apple,36,36,244,288); ctx.save(); ctx.beginPath(); ctx.rect(36+p*244,36,244*(1-p),288); ctx.clip(); picture(ctx,images.orange,36,36,244,288); ctx.restore();
      picture(ctx,images.blend,360,36,244,288);
      ctx.strokeStyle=C.teal; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(36+p*244,36);ctx.lineTo(36+p*244,324);ctx.stroke();
      return;
    }
    // A useful first frame remains available if optional image assets fail.
    for(let panel=0;panel<2;panel++) {
      const x=28+panel*314; ctx.save(); ctx.beginPath();ctx.roundRect(x,24,270,260,12);ctx.clip();ctx.fillStyle="#cfe8ed";ctx.fillRect(x,24,270,260);ctx.filter=panel?`blur(${2+p*5}px)`:"none";
      ctx.fillStyle="#086e70";ctx.fillRect(x+35,58,200,160);ctx.fillStyle="#e9ac47";ctx.beginPath();ctx.arc(x+135,140,65,0,7);ctx.fill();
      ctx.strokeStyle=C.white;ctx.lineWidth=3;for(let j=0;j<10;j++){ctx.beginPath();ctx.moveTo(x+25+j*24,24);ctx.lineTo(x+25+j*24,284);ctx.stroke();}ctx.restore();
    }
  }
  function alignment(state, t) {
    picture(state.ctx, images.alignment, 20, 20, 600, 320);
  }
  function unisyn(state, t) {
    const ctx=state.ctx; box(ctx,28,24,270,65);box(ctx,342,24,270,65);
    label(state,words("Speech", "说话"),163,44,240,23,C.ink,"center",600);label(state,words("Singing", "歌唱"),477,44,240,23,C.ink,"center",600);
    ctx.strokeStyle="#9bbdc6";ctx.lineWidth=2;[[163,89],[477,89]].forEach(p=>{ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(320,137);ctx.stroke();});
    box(ctx,160,130,320,70,C.pale,"#8bb8b4");label(state,words("Share information", "共享信息"),320,151,290,23,C.ink,"center",600);
    ctx.strokeStyle=C.teal;ctx.lineWidth=3;ctx.beginPath();for(let x=40;x<=600;x+=2){const envelope=Math.sin((x-40)/560*Math.PI),y=252+Math.sin(x*.075-t*3)*Math.sin(x*.013+t)*envelope*28;if(x===40)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.stroke();
  }
  function skillguard(state, t) {
    const ctx=state.ctx, active=phase(t,4,6), row=active>2?2:active;
    box(ctx,28,24,350,262);label(state,words("Example tool", "示例工具"),48,43,310,21,C.ink,"left",600);
    const lines=["read(file)","summarise(text)","send(file)"];
    lines.forEach((line,i)=>{if(i===row){ctx.fillStyle=i===2?"#fff0db":C.pale;ctx.fillRect(42,98+i*56,320,46);}label(state,line,57,106+i*56,294,21,i===2&&active>=2?C.amber:C.ink);});
    box(ctx,401,75,211,167,active>=2?"#fff4e4":C.white,active>=2?"#d4b17b":C.line);
    label(state,active>=2?words("Review", "需要检查"):words("Inspect", "逐项检查"),506,96,183,24,active>=2?C.amber:C.teal,"center",600);
    label(state,active>=2?words("External send", "向外发送"):words("Tool actions", "工具行为"),506,155,179,21,C.muted,"center");
  }
  function lunar(state, t) {
    const active=phase(t,3,8),rows=[
      [words("Saved note", "已保存的信息"),words("Keep replies short.", "回答保持简短。")],
      [words("Question", "问题"),words("What does a model learn?", "模型会学习什么？")],
      [words("Example reply", "示例回答"),words("Patterns in examples.", "从示例中学习规律。")]
    ];
    rows.forEach((row,i)=>{const y=20+i*100;box(state.ctx,28,y,584,88,i===active?C.pale:C.white,i===active?"#7badad":C.line);label(state,row[0],46,y+10,548,18,C.teal,"left",600);label(state,row[1],46,y+43,548,22);});
  }
  const comparisonSources = {
    panoramas:{before:"assets/demos/panorama-before.webp",after:"assets/demos/panorama-after.webp",beforeLabel:["Direct join","直接拼接"],afterLabel:["Blended result","融合结果"]},
    alignment:{before:"assets/demos/alignment-before.webp",after:"assets/demos/alignment-after.webp",beforeLabel:["Before alignment","对齐前"],afterLabel:["After alignment","对齐后"]}
  };
  function element(tag,className) {const node=document.createElement(tag);node.className=className;return node;}
  function loadImage(source) {
    return new Promise((resolve,reject)=>{const img=new Image();img.decoding="async";img.onload=()=>resolve(img);img.onerror=reject;img.src=source;});
  }
  function setComparisonPosition(state,value) {
    state.position=Math.max(0,Math.min(100,value));
    state.display.style.setProperty("--compare-position",`${state.position}%`);
    state.range.value=String(state.position);
    state.range.setAttribute("aria-valuetext",words(`${Math.round(state.position)}% before`,`前图显示 ${Math.round(state.position)}%`));
  }
  function syncInteractiveText(state) {
    if(state.mode==="comparison") {
      state.beforeLabel.textContent=words(...state.source.beforeLabel);state.afterLabel.textContent=words(...state.source.afterLabel);
      state.beforeImage.alt=words(...state.source.beforeLabel);state.afterImage.alt=words(...state.source.afterLabel);
      state.range.setAttribute("aria-label",words("Comparison position","对比位置"));
      setComparisonPosition(state,state.position);
    }else if(state.mode==="carousel") {
      state.previous.textContent=words("Previous","上一张");state.next.textContent=words("Next","下一张");
      state.carouselImages.forEach((img,i)=>{img.alt=words(`Recorded detection result ${i+1} of ${state.slides.length}`,`已记录检测结果，第 ${i+1} 张，共 ${state.slides.length} 张`);});
      const slide=state.slides[state.slideIndex];state.caption.textContent=words(slide.caption_en||"Recorded detection result",slide.caption_zh||"已记录的检测结果");
      state.counter.textContent=`${state.slideIndex+1} / ${state.slides.length}`;
      state.counter.setAttribute("aria-label",words(`Image ${state.slideIndex+1} of ${state.slides.length}`,`第 ${state.slideIndex+1} 张，共 ${state.slides.length} 张`));
    }
  }
  function installComparison(state) {
    const source=comparisonSources[state.id];
    Promise.all([loadImage(source.before),loadImage(source.after)]).then(([before,after])=>{
      const display=element("div","comparison-stage"),clipped=element("div","comparison-before"),divider=element("div","comparison-divider"),handle=element("span","comparison-handle"),range=element("input","comparison-range");
      before.className="comparison-image";after.className="comparison-image";
      const beforeLabel=element("span","comparison-label comparison-label-before"),afterLabel=element("span","comparison-label comparison-label-after");
      divider.setAttribute("aria-hidden","true");handle.setAttribute("aria-hidden","true");divider.append(handle);clipped.append(before);
      range.type="range";range.min="0";range.max="100";range.step="0.1";range.value="50";
      const ratio=after.naturalWidth/after.naturalHeight;
      display.style.aspectRatio=`${after.naturalWidth} / ${after.naturalHeight}`;display.style.maxWidth=`${Math.round(440*ratio)}px`;
      display.append(after,clipped,divider,beforeLabel,afterLabel,range);
      state.element.insertBefore(display,state.canvas);state.canvas.hidden=true;
      Object.assign(state,{mode:"comparison",source,display,range,beforeLabel,afterLabel,beforeImage:before,afterImage:after,position:50});
      range.addEventListener("input",()=>{state.paused=true;setComparisonPosition(state,Number(range.value));syncButton(state);});
      syncInteractiveText(state);draw(state);wake();
    }).catch(()=>{/* Keep the recorded image if a comparison image cannot load. */});
  }
  function showSlide(state,index) {
    state.slideIndex=(index+state.slides.length)%state.slides.length;
    state.carouselImages.forEach((img,i)=>{const selected=i===state.slideIndex;img.classList.toggle("is-current",selected);img.setAttribute("aria-hidden",String(!selected));});
    syncInteractiveText(state);
  }
  function installCarousel(state) {
    fetch("assets/demos/cup-detection-slides.json").then(response=>{if(!response.ok)throw Error("No gallery manifest");return response.json();}).then(data=>{
      const entries=Array.isArray(data)?data:data.images;
      const slides=entries.map(item=>typeof item==="string"?{src:item}:item).filter(item=>typeof item.src==="string");
      if(!slides.length)throw Error("No gallery images");
      return Promise.all(slides.map(slide=>loadImage(slide.src))).then(loaded=>({slides,loaded}));
    }).then(({slides,loaded})=>{
      const display=element("div","detection-carousel"),stage=element("div","carousel-stage"),controls=element("div","carousel-controls"),previous=element("button","carousel-button"),next=element("button","carousel-button"),detail=element("div","carousel-detail"),caption=element("p","carousel-caption"),counter=element("span","carousel-counter");
      previous.type="button";next.type="button";counter.setAttribute("aria-live","off");
      loaded.forEach(img=>{img.className="carousel-image";stage.append(img);});detail.append(caption,counter);controls.append(previous,detail,next);display.append(stage,controls);
      state.element.insertBefore(display,state.canvas);state.canvas.hidden=true;
      Object.assign(state,{mode:"carousel",slides,carouselImages:loaded,display,previous,next,caption,counter,slideIndex:0});
      [previous,next].forEach((button,i)=>button.addEventListener("click",()=>{state.paused=true;counter.setAttribute("aria-live","polite");showSlide(state,state.slideIndex+(i?1:-1));state.time=state.slideIndex*3;syncButton(state);}));
      showSlide(state,0);wake();
    }).catch(()=>{/* Keep the recorded example if the gallery cannot load. */});
  }
  const renderers={timmies,reconstruction,panoramas,filters,alignment,unisyn,skillguard,lunar};
  function draw(state) {
    if(state.mode==="comparison") {if(!state.paused)setComparisonPosition(state,50+50*Math.sin(state.time/2));return;}
    if(state.mode==="carousel") {const index=Math.floor(state.time/3)%state.slides.length;if(index!==state.slideIndex)showSlide(state,index);return;}
    if(!state.ctx) return;
    const ctx=state.ctx;ctx.setTransform(state.canvas.width/W,0,0,state.canvas.height/H,0,0);ctx.clearRect(0,0,W,H);ctx.fillStyle=C.bg;ctx.fillRect(0,0,W,H);
    ctx.save();
    if (["timmies","unisyn","skillguard","lunar"].includes(state.id)) ctx.translate(0,state.id==="lunar"?16:20);
    renderers[state.id]?.(state,state.time);
    ctx.restore();
  }
  function syncButton(state) {
    state.button.textContent=state.paused?words("Play demo","播放演示"):words("Pause demo","暂停演示");
    state.button.setAttribute("aria-pressed",String(state.paused));
    syncInteractiveText(state);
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
    button.addEventListener("click",()=>{state.paused=!state.paused;if(!state.paused&&state.mode==="comparison")state.time=2*Math.asin((state.position-50)/50);if(state.mode==="carousel")state.counter.setAttribute("aria-live","off");syncButton(state);draw(state);wake();});
    syncButton(state);draw(state);
    if(comparisonSources[state.id])installComparison(state);
    if(state.id==="timmies")installCarousel(state);
    if(canvas&&typeof ResizeObserver!=="undefined")new ResizeObserver(()=>draw(state)).observe(canvas);
  });
  const neededImages = new Set(states.flatMap(state => state.id === "filters" ? ["apple", "orange", "blend"] : [state.id]));
  Object.entries(imagePaths).filter(([name]) => neededImages.has(name)).forEach(([name,path])=>{const img=images[name];img.onload=()=>states.forEach(draw);img.src=path;});
  if(states.some(s=>s.id==="reconstruction"))fetch("assets/demos/reconstruction-points.json?v=20261204e").then(response=>{if(!response.ok)throw Error("No point asset");return response.json();}).then(data=>{
    const points=Array.isArray(data)?data:data.points;if(!Array.isArray(points)||!points.length)return;
    const good=points.filter(p=>p.length>=3&&p.slice(0,3).every(Number.isFinite));if(!good.length)return;
    const view=data.view||{}, middle=view.center||[0,1,2].map(i=>good.reduce((sum,p)=>sum+p[i],0)/good.length);
    const radius=view.fitRadius||Math.max(...good.map(p=>Math.hypot(...p.slice(0,3).map((v,i)=>v-middle[i]))))||1;
    const signs=view.axisSigns||[-1,-1,1];
    const normal=good.map(p=>[(p[0]-middle[0])*signs[0]/radius,(p[1]-middle[1])*signs[1]/radius,(p[2]-middle[2])*signs[2]/radius,p.length>=6?`rgb(${p[3]},${p[4]},${p[5]})`:C.teal]);
    states.filter(s=>s.id==="reconstruction").forEach(state=>{state.points=normal;state.pitch=view.pitch??-Math.PI/18;state.cameraDistance=view.cameraDistance||4.6;draw(state);});
  }).catch(()=>{/* The recorded reconstruction image remains visible. */});
  if(typeof IntersectionObserver!=="undefined"){
    const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{const state=states.find(s=>s.element===entry.target);if(state)state.visible=entry.isIntersecting;});wake();},{threshold:.08});states.forEach(s=>observer.observe(s.element));
  }else{states.forEach(s=>s.visible=true);wake();}
  document.addEventListener("visibilitychange",wake);
  reduced.addEventListener("change",()=>{states.forEach(state=>{state.paused=reduced.matches;syncButton(state);draw(state);});wake();});
  new MutationObserver(()=>{states.forEach(state=>{syncButton(state);draw(state);});}).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
})();
