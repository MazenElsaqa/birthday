"use strict";
const $ = id => document.getElementById(id);
const gift = $("gift"), cake = $("cake"), cat = $("cat"), video = $("bouquet");
const journey = $("journey"), proceed = $("continue");
const finale = $("finale"), finaleVideo = $("finaleVideo"), playOverlay = $("playOverlay");
const playLabel = $("playLabel"), videoBar = $("videoBar"), muteToggle = $("muteToggle"), rewatch = $("rewatch");
const openLetterBtn = $("openLetterBtn"), letterScene = $("letterScene"), envelope = $("envelope");
const heartLock = $("heartLock"), keyButton = $("keyButton"), heldKey = $("heldKey");
const parchmentStage = $("parchmentStage");
const clamp = x => Math.max(0, Math.min(1,x));
const smooth = x => clamp(x)**2 * (3 - 2*clamp(x));
const delay = ms => new Promise(resolve => setTimeout(resolve,ms));
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const scene = () => gift.dataset.scene;

function reveal(id) {
  $(scene()).hidden = true;
  gift.dataset.scene = id;
  const screen = $(id);
  screen.classList.add("fade");
  screen.hidden = false;
  screen.getBoundingClientRect();
  screen.classList.remove("fade");
}

function lights(host=$("lights")) {
  host.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 12 Q50 130 100 12" stroke="#634124" stroke-width="1.5" vector-effect="non-scaling-stroke" fill="none"/></svg>';
  const elapsed=performance.now()-openingTime;
  const height = host.firstChild.getBoundingClientRect().height;
  const n = host.id==="letterLights" ? 2*Math.max(5,Math.round(innerWidth/130)) : Math.max(9,Math.floor(innerWidth/65));
  for (let i=0; i<n; i++) {
    const x = (i+.5)/n;
    const bulb = document.createElement("i");
    bulb.className = "bulb";
    bulb.style.cssText = 'left:'+x*100+'%;top:'+((.12+2.36*x*(1-x))*height+4)+'px;--delay:'+(1950+4950*i/(n-1)-elapsed)+'ms';
    host.append(bulb);
  }
  for (let i=0; i<64; i++) {
    const mote=document.createElement("i"), size=1+Math.random()**3*3;
    mote.className="mote";
    mote.style.cssText='top:'+Math.random()*100+'%;left:'+Math.random()*100+'%;width:'+size+'px;height:'+size+'px;animation-delay:-'+Math.random()*14+'s';
    host.append(mote);
  }
}

// Position the cat by its paws. An animated arc moves it between moving cards.
let paws = {x:0,y:0}, leap, perched=-1;
function place(x,y) {
  paws={x,y};
  cat.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-96%)';
}
function moveCat() {
  const w=gift.clientWidth,h=gift.clientHeight;
  if(scene()==="cake"){
    const box=$("dessert").getBoundingClientRect();
    place(box.left+box.width*.83,box.top+box.height*.94);
  } else if(scene()==="flowers") place(w/2+Math.min(w*.33,h*.19),h*.885);
  else if(scene()==="heart") place(w/2,h*.92);
}
function hearts(){
  for(let i=0;i<6;i++){
    const kiss=document.createElement("span");
    kiss.className="kiss";
    kiss.textContent=i%3?"♥":"♡";
    kiss.style.left="42%";
    kiss.style.top="5%";
    cat.append(kiss);
    const dx=(i-2.5)*14,dy=-(52+Math.random()*48);
    const burst=kiss.animate([
      {transform:"scale(.2)",opacity:0},
      {transform:'translate('+dx*.6+'px,-28px) scale(1)',opacity:1,offset:.36},
      {transform:'translate('+dx+'px,'+dy+'px) scale(.65)',opacity:0}
    ],{duration:1150,delay:i*75,fill:"both",easing:"ease-out"});
    burst.onfinish=()=>kiss.remove();
  }
}

let catReady=false;
const openingTime=performance.now();
function walkIn(){
  const distance=gift.clientWidth/2+$("dessert").offsetWidth*.33+cat.offsetWidth;
  const duration=reduce?0:Math.min(9300,Math.max(5600,distance*14));
  const startTime=performance.now();
  cat.style.setProperty("--pace",duration/Math.round(distance/52)+"ms");
  cat.classList.add("visible","walking");
  function step(now){
    const t=duration?clamp((now-startTime)/duration):1;
    const rect=$("dessert").getBoundingClientRect();
    const x=rect.left+rect.width*.83;
    place(x*t-cat.offsetWidth*(1-t),rect.top+rect.height*(.94+.027*Math.sin(t*Math.PI)));
    if(t<1)return requestAnimationFrame(step);
    cat.classList.remove("walking");
    catReady=true;
    ignite();
    sleepTimer=setTimeout(nap,1800);
  }
  requestAnimationFrame(step);
}
let target, followFrame, lastStep, sleepTimer;
function nap(){
  if(extinguished || scene()!=="cake")return;
  target=null;
  cancelAnimationFrame(followFrame);
  followFrame=0;
  cat.classList.remove("walking","watch","left","stretch");
  cat.classList.add("sleep");
}
function pet(){
  hearts();
  for(const tail of cat.querySelectorAll(".tail,.trail")){
    tail.animate([{transform:"rotate(0deg)"},{transform:"rotate(-30deg)"},{transform:"rotate(15deg)"},{transform:"rotate(-18deg)"},{transform:"rotate(0deg)"}],{duration:1700,easing:"ease-in-out"});
  }
}
function touchedCat(e){
  const r=cat.getBoundingClientRect();
  return cat.classList.contains("visible") && e.clientX>=r.left-5 && e.clientX<=r.right+5 &&
    e.clientY>=r.top-5 && e.clientY<=r.bottom+5;
}
gift.addEventListener("click",e=>{
  if(scene()!=="cake" && touchedCat(e)){
    e.stopPropagation();
    pet();
  }
},true);
function track(now){
  followFrame=0;
  if(!target || extinguished || scene()!=="cake")return;
  const dt=Math.min(.05,Math.max(0,(now-lastStep)/1000));
  lastStep=now;
  const w=cat.offsetWidth, limit=w*.59;
  const dx=target.x-paws.x,dy=target.y-paws.y+w*.47;
  const gap=Math.max(limit,Math.min(gift.clientWidth-limit,target.x))-paws.x;
  const moving=Math.abs(gap)>w*(cat.classList.contains("walking")?.13:.33);
  cat.classList.toggle("walking",moving);
  cat.classList.toggle("left",moving && gap<0);
  if(moving){
    const speed=Math.min(68,Math.abs(gap)*1.8+16);
    place(paws.x+Math.sign(gap)*dt*speed,paws.y);
  }
  const r=Math.max(25,Math.hypot(dx,dy));
  cat.style.setProperty("--lookX",dx/r*4+"px");
  cat.style.setProperty("--lookY",dy/r*4+"px");
  cat.style.setProperty("--tilt",dx/r*9+"deg");
  cat.style.setProperty("--leanPaws",Math.max(-14,Math.min(14,dx*.4))+"deg");
  cat.classList.toggle("stretch",!moving && Math.abs(dx)<w*.52 && dy<-w*.27);
  if(moving) followFrame=requestAnimationFrame(track);
}
function chase(e){
  if(!catReady || extinguished)return;
  clearTimeout(sleepTimer);
  const waking=cat.classList.contains("sleep");
  cat.classList.remove("sleep");
  cat.classList.add("watch");
  target={x:e.clientX,y:e.clientY};
  if(!followFrame){
    lastStep=performance.now();
    const ready=lastStep+(waking&&!reduce?680:0);
    function rise(t){
      if(t<ready)followFrame=requestAnimationFrame(rise);
      else track(t);
    }
    followFrame=requestAnimationFrame(rise);
  }
  sleepTimer=setTimeout(nap,5200+Math.abs(target.x-paws.x)*15);
}
let lit=false, extinguished=false, wishTimer, start;
function ignite(){
  if(cake.classList.contains("early")) return;
  lit=true;
  cake.classList.add("lit");
  moveCat();
  cat.classList.add("visible");
}
function wish(message){
  if(cake.classList.contains("early")) return;
  clearTimeout(wishTimer);
  cake.classList.remove("wishing");
  if(!lit) cake.classList.add("early");
  $("wish").textContent=message;
  void cake.offsetWidth;
  cake.classList.add("wishing");
  wishTimer=setTimeout(()=>{
    cake.classList.remove("wishing","early");
    if(!lit && catReady) ignite();
  },2100);
}
cake.addEventListener("pointerdown",e=>{
  if(!e.isPrimary || e.button!==0 || extinguished) return;
  chase(e);
  cake.setPointerCapture(e.pointerId);
  start={pet:touchedCat(e),x:e.clientX,y:e.clientY,time:e.timeStamp,lit,id:e.pointerId};
});
cake.addEventListener("pointermove",e=>{
  if(e.isPrimary && (start || e.pointerType==="mouse")) chase(e);
  if(!start?.lit || e.pointerId!==start.id) return;
  const tilt=Math.min(36,Math.max(-36,(start.x-e.clientX)*.32));
  $("fire").style.transform='skewX('+tilt+'deg) scaleY('+(1-Math.abs(tilt)/105)+')';
});
function release(){
  start=null;
  $("fire").style.transform="";
}
cake.addEventListener("pointercancel",release);
cake.addEventListener("pointerup",e=>{
  if(e.pointerId!==start?.id || extinguished) return;
  const dx=e.clientX-start.x,dy=e.clientY-start.y;
  const distance=Math.hypot(dx,dy),time=Math.max(1,e.timeStamp-start.time);
  const ready=start.lit, tappedCat=start.pet;
  release();
  if(tappedCat && distance<12)return pet();
  if(!ready || distance<12) return wish("wish a wish darling ♡");
  if(distance<Math.min(80,innerWidth*.20) || time>370 || distance/time<.64){
    return wish("A little faster, darling ♡");
  }
  blowOut(dx);
});
document.addEventListener("keydown",e=>{
  if(scene()==="cake" && lit && !extinguished && ["ArrowRight","ArrowLeft"].includes(e.key))
    blowOut(e.key==="ArrowRight"?1:-1);
});

let stalled;
function fallback(){
  if(scene()!=="flowers" || !proceed.disabled) return;
  video.pause();
  video.hidden=true;
  $("still").hidden=false;
  setTimeout(()=>proceed.disabled=false,4000);
}
function checkBloom(){
  clearTimeout(stalled);
  if(scene()!=="flowers" || video.hidden) return;
  // The creator's intro lasts 4 seconds. Give the whole bouquet time on screen.
  if(video.currentTime>=6) proceed.disabled=false;
  if(proceed.disabled) stalled=setTimeout(fallback,9000);
}
video.addEventListener("timeupdate",checkBloom);
video.addEventListener("error",fallback);
video.addEventListener("ended",()=>{
  if(scene()==="flowers"){
    video.currentTime=4;
    video.play().catch(()=>{});
  }
});
async function blowOut(dx){
  extinguished=true;
  clearTimeout(sleepTimer);
  cat.classList.remove("walking","left","sleep","watch","stretch");
  clearTimeout(wishTimer);
  cake.style.setProperty("--lean",dx>0?"-62deg":"62deg");
  cake.classList.remove("lit","wishing");
  cake.classList.add("out");
  hearts();
  // Start inside the gesture so Safari can authorize inline playback.
  video.muted=true;
  video.play().then(()=>{if(scene()==="cake") video.pause()}).catch(()=>{});
  await delay(550);
  cake.classList.add("fade");
  cat.classList.remove("visible");
  await delay(820);
  reveal("flowers");
  moveCat();
  if(video.readyState) video.currentTime=0;
  checkBloom();
  video.play().catch(fallback);
  setTimeout(()=>{if(scene()==="flowers")cat.classList.add("visible")},2850);
}

const cards = story.memories.map(({photo,caption,alt})=>{
  const stop=document.createElement("div"),card=document.createElement("figure");
  stop.className="stop";
  const picture=document.createElement("div"), image=new Image();
  picture.className="photo";
  image.src=photo;
  image.alt=alt||"A memory together";
  image.draggable=false;
  picture.append(image);
  card.append(picture);
  if(caption){
    const note=document.createElement("figcaption");
    note.dir="auto";
    note.textContent=caption;
    card.append(note);
  }else card.style.paddingBottom="clamp(22px,4svh,40px)";
  stop.append(card);
  $("memories").append(stop);
  return card;
});
const [guide,line]=$("thread").querySelectorAll("path");
let pathLength,finishTimer,scrollFrame,done=false;
function measureJourney(){
  const w=$("album").clientWidth, h=$("album").offsetHeight;
  const mid=w/2;
  let y=journey.clientHeight*.36, d='M'+mid+' '+y;
  const points=cards.map(card=>card.offsetTop+card.offsetHeight/2);
  points.push(h-document.querySelector("footer").offsetHeight/2-28);
  points.forEach((next,i)=>{
    const side=w*(i%2?.02:.98);
    d+=' C'+side+' '+(y+(next-y)*.27)+' '+side+' '+(y+(next-y)*.73)+' '+mid+' '+next;
    y=next;
  });
  guide.setAttribute("d",d);
  line.setAttribute("d",d);
  pathLength=line.getTotalLength();
  line.style.strokeDasharray=pathLength;
  drawJourney();
}
function perch(i){
  if(i===cards.length){
    const end=document.querySelector("footer").getBoundingClientRect();
    return {x:end.left+end.width/2,y:end.top+end.height/2-26};
  }
  const rect=cards[i].getBoundingClientRect();
  return {x:rect.left+rect.width*(i%2?.16:.84),y:Math.max(cat.clientHeight+15,rect.top+rect.width*.038)};
}
function jump(index){
  if(perched===index) return;
  perched=index;
  cancelAnimationFrame(leap);
  const from=paws, t0=performance.now();
  const kitten=cat.querySelector("svg");
  function arc(t){
    if(scene()!=="journey" || done) return;
    const p=reduce?1:clamp((t-t0)/770), f=smooth(p), to=perch(index);
    const lift=Math.sin(Math.PI*p);
    const y=from.y+(to.y-from.y)*f;
    place(from.x+(to.x-from.x)*f,y-lift*Math.min(95,Math.max(0,y-75)));
    kitten.style.transform='rotate('+(to.x>from.x?1:-1)*12*lift+'deg) scaleY('+(1+.12*lift)+')';
    if(p<1) leap=requestAnimationFrame(arc);
    else {
      leap=0;
      kitten.animate([{transform:"scale(1.15,.8)"},{transform:"scale(1,1)"}],{duration:230});
      hearts();
    }
  }
  leap=requestAnimationFrame(arc);
}
function drawJourney(){
  if(scene()!=="journey" || done) return;
  const h=journey.clientHeight,top=journey.scrollTop,max=journey.scrollHeight-h;
  const progress=clamp(top/max);
  line.style.strokeDashoffset=pathLength*(1-progress);
  let nearest=0,best=Infinity;
  const centers=cards.map(c=>c.offsetTop+c.offsetHeight/2-top);
  centers.forEach((cy,i)=>{
    const distance=Math.abs(cy/h-.50);
    if(distance<best){nearest=i;best=distance}
    const focus=smooth(1-Math.max(0,distance-.095)/.52);
    const intro=i===0?smooth(top/(h*.55)):1;
    const scale=i===0 && intro<1 ? .4+.6*intro : .38+.62*focus;
    const shift=i===0 ? -.35*h*(1-intro) : 0;
    const spin=(i%2?1:-1)*(1.4+6*(1-focus));
    cards[i].style.transform='translateY('+shift+'px) rotate('+spin+'deg) scale('+scale+')';
    cards[i].style.opacity=i===0 ? 1 : .68+.32*focus;
  });
  if(max-top<h*.33) nearest=cards.length;
  if(perched!==nearest) jump(nearest);
  else if(!leap){
    const p=perch(nearest);
    place(p.x,p.y);
  }
  clearTimeout(finishTimer);
  if(max-top<=3) finishTimer=setTimeout(startHeart,1950);
}
journey.addEventListener("scroll",()=>{
  cancelAnimationFrame(scrollFrame);
  scrollFrame=requestAnimationFrame(drawJourney);
},{passive:true});
proceed.addEventListener("click",async()=>{
  if(proceed.disabled || scene()!=="flowers") return;
  proceed.disabled=true;
  $("flowers").classList.add("fade");
  await delay(800);
  video.pause();
  clearTimeout(stalled);
  reveal("journey");
  journey.focus({preventScroll:true});
  measureJourney();
});
new ResizeObserver(()=>{if(scene()==="journey")measureJourney()}).observe($("album"));

// Intersect each line of type with the classic parametric heart curve.
function particles(ctx) {
  const outline=[], pieces=[], names=story.words.length?story.words:["i love you"], languages=story.translations.length?story.translations:names;
  for(let i=0;i<=600;i++){
    const t=Math.PI*2*i/600;
    outline.push({x:168*Math.sin(t)**3,y:-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))*10.5-24});
  }
  const font="500 10px system-ui, sans-serif";
  ctx.font=font;
  const phrases=[...names,...languages];
  let index=0;
  for(let y=-146;y<155;y+=5.7){
    const xs=[];
    for(let k=1;k<outline.length;k++){
      const u=outline[k-1],v=outline[k];
      if((u.y>y)!==(v.y>y)) xs.push(u.x+(v.x-u.x)*(y-u.y)/(v.y-u.y));
    }
    xs.sort((x,z)=>x-z);
    for(let i=0;i+1<xs.length;i+=2){
      const width=xs[i+1]-xs[i], row=[];
      let used=0;
      while(used<width*1.6){
        const text=phrases[index++%phrases.length];
        const len=ctx.measureText(text).width+3;
        row.push({text,len});
        used+=len;
      }
      let left=xs[i];
      for(const item of row){
        const space=item.len*width/used;
        const x=left+space/2;
        // Curve the lines along a gently tilted, uneven surface.
        const warp=8*Math.sin(x/58+y/98)+.058*x+3*Math.sin(y/44);
        pieces.push({...item,x:x+5*Math.sin(y/45),y:y+warp,
          slope:.058+.138*Math.cos(x/58+y/98),
          size:Math.min(5.45,10*width/used),phase:Math.random()*6.28,
          delay:Math.random()*.36});
        left+=space;
      }
    }
  }
  names.forEach((name,j)=>{
    const match=pieces.filter(d=>d.text===name);
    if(match.length)match[Math.floor(match.length/2)].hero=j;
  });
  pieces.forEach((d,i)=>{
    d.radius=22+148*Math.sqrt(Math.random());
    d.angle=i%4*Math.PI/2+d.radius*.033+Math.random()*.34;
  });
  return pieces;
}

// Draw the spiral once, then project the rotating disk at an incline.
function galaxyDust(){
  const disk=document.createElement("canvas");
  disk.width=disk.height=1200;
  const c=disk.getContext("2d");
  c.setTransform(3,0,0,3,600,600);
  const glow=c.createRadialGradient(0,0,0,0,0,190);
  ["#fffaff","#ffc5efcc","#ea76dc55","#804faf33","#18061d00"].forEach((color,i)=>glow.addColorStop([0,.07,.22,.67,1][i],color));
  c.fillStyle=glow;c.fillRect(-200,-200,400,400);
  for(let i=0;i<16500;i++){
    const r=Math.random()*176;
    const a=i%4*Math.PI/2+r*.033+(Math.random()+Math.random()-1)*.78;
    c.globalAlpha=(.15+.85*Math.random())*clamp((180-r)/36);
    c.fillStyle=["#ffc7ec","#fffaff","#d9b1ff","#ff8dcc"][i%4];
    const size=.35+Math.random()**5*1.35;
    c.fillRect(r*Math.cos(a),r*Math.sin(a),size,size);
  }
  return disk;
}
// Each phrase carries one piece of the portrait to its destination.
function portraitTiles(photo,dots){
  const mask=document.createElement("canvas");
  mask.width=1144;
  mask.height=Math.round(mask.width*photo.naturalHeight/photo.naturalWidth);
  const c=mask.getContext("2d");
  c.font="bold 10px system-ui";
  const phrases=story.words.concat(story.translations).join("  ");
  for(let y=9,row=0;y<mask.height;y+=11,row++)
    c.fillText(phrases,-(row*137%900),y);
  c.globalCompositeOperation="source-in";
  c.drawImage(photo,0,0,mask.width,mask.height);
  const rows=Math.round(Math.sqrt(dots.length*mask.height/mask.width));
  for(let r=0;r<rows;r++){
    const start=Math.round(r*dots.length/rows);
    const n=Math.round((r+1)*dots.length/rows)-start;
    for(let i=0;i<n;i++){
      const w=mask.width/n,h=mask.height/rows;
      dots[start+i].tile={x:i*w,y:r*h,w,h};
    }
  }
  return mask;
}
function paintWords(ctx,dots,elapsed,turn,age,disk,stars,mask){
  const galaxy=smooth((elapsed-3950)/2400);
  const merge=smooth((age-950)/4300);
  const angle=turn+(reduce?0:elapsed*.00012)+smooth(age/3100)*3.7*Math.sign(turn||1);
  ctx.save();
  ctx.globalAlpha=galaxy*(1-merge);
  ctx.fillStyle="#ffe3fc";
  for(const star of stars)ctx.fillRect(...star);
  ctx.rotate(-.18);
  ctx.scale(1,.59);
  ctx.rotate(angle);
  ctx.drawImage(disk,-200,-200,400,400);
  ctx.restore();
  ctx.font="500 10px system-ui, sans-serif";
  for(const d of dots){
    const t=mask?smooth((age-11750-d.delay*3200)/4100):0;
    if(t){
      const {x,y,w,h}=d.tile;
      const arc=reduce?0:Math.sin(Math.PI*t);
      const cx=d.x*(1-t)+(x+w/2-mask.width/2)*t/4+arc*22*Math.sin(d.phase);
      const cy=d.y*(1-t)+(y+h/2-mask.height/2)*t/4-arc*20;
      ctx.globalAlpha=smooth(t/.55);
      ctx.drawImage(mask,x,y,w,h,cx-w/8,cy-h/8,w/4+.25,h/4+.25);
      if(t===1)continue;
      ctx.save();
      ctx.globalAlpha=1-t;
      ctx.fillStyle="#ffe4f7";
      ctx.translate(cx,cy);
      ctx.rotate(d.slope*(1-t));
      ctx.scale(d.size/10,d.size/10);
      ctx.fillText(d.text,0,0);
      ctx.restore();
      continue;
    }
    const hero=d.hero!==undefined;
    const intro=hero?smooth((elapsed-d.hero*370)/600):galaxy;
    if(!intro)continue;
    const f=smooth(((age-950)/4300-d.delay)/.64);
    const a=d.angle+angle;
    const u=Math.cos(a)*d.radius,v=Math.sin(a)*d.radius*.59;
    let x=.984*u+.179*v,y=.984*v-.179*u;
    if(hero){
      x=x*galaxy+(1-galaxy)*[0,-48,54,-69,62,-47,19][d.hero%7];
      y=y*galaxy+(1-galaxy)*(d.hero-3)*41;
    }
    const size=(hero?25*(1-galaxy)+6.4*galaxy:6.4)*(1-f)+d.size*f;
    ctx.globalAlpha=intro*(.56+.44*f+(hero?.44*(1-galaxy):0));
    const shine=.5+.5*Math.sin(d.phase+elapsed*.00065);
    ctx.fillStyle=hero && galaxy<1?"#fff0eb":(shine>.65?"#ffe4f7":shine>.24?"#f8b6e1":"#ce93d4");
    ctx.save();
    ctx.translate(x*(1-f)+d.x*f,y*(1-f)+d.y*f);
    ctx.rotate(f*d.slope);
    ctx.scale(size/10,size/10);
    ctx.fillText(d.text,0,0);
    ctx.restore();
  }
}
async function startHeart(){
  if(done || scene()!=="journey") return;
  done=true;
  if(finaleVideo.preload!=="auto"){
    finaleVideo.preload="auto";
    finaleVideo.load();
  }
  journey.classList.add("fade");
  cat.classList.remove("visible");
  await delay(900);
  reveal("heart");
  moveCat();
  cat.classList.add("visible");
  const canvas=document.querySelector("canvas"),ctx=canvas.getContext("2d");
  const dots=particles(ctx);
  const beach=new Image();
  let mask;
  beach.onload=()=>{mask=portraitTiles(beach,dots)};
  beach.src="assets/beach.jpg";
  let elapsed=0,last=performance.now();
  const disk=galaxyDust(), panel=$("heart"), prompt=$("rotate");
  const stars=Array.from({length:400},()=>[Math.random()*760-380,Math.random()*800-400,1,1]);
  let turn=0, drag=null, released=null;
  function spin(){
    if(released!==null || elapsed<6400)return;
    released=elapsed;
    panel.classList.remove("ready");
    prompt.disabled=true;
    drag=null;
  }
  panel.onpointerdown=e=>{
    if(e.isPrimary && released===null && elapsed>=6400){
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,base:turn};
      panel.setPointerCapture(e.pointerId);
    }
  };
  function rotate(e){
    if(drag?.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    turn=drag.base+(Math.abs(dx)>Math.abs(dy)?dx:dy)*.015;
  }
  panel.onpointermove=rotate;
  panel.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return;
    rotate(e);
    if(Math.abs(turn-drag.base)>.52)spin();
    drag=null;
  };
  panel.onpointercancel=()=>drag=null;
  prompt.onclick=e=>{if(e.detail===0)spin()};
  function frame(now){
    const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio,2);
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
      canvas.width=Math.round(w*dpr);
      canvas.height=Math.round(h*dpr);
    }
    elapsed+=Math.min(now-last,80);
    last=now;
    if(elapsed>=6400 && released===null && prompt.disabled){
      panel.classList.add("ready");
      prompt.disabled=false;
      prompt.focus({preventScroll:true});
    }
    const age=released===null?0:elapsed-released;
    const p=smooth((age-950)/4300);
    const breath=1+.038*(1-Math.cos(Math.min(6500,Math.max(0,age-5250))*Math.PI/3250));
    const scale=Math.min(w/395,h/540,1.85)*dpr*(reduce?1:breath);
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.setTransform(scale,0,0,scale,canvas.width/2,canvas.height*.47);
    const halo=ctx.createRadialGradient(0,0,0,0,0,215);
    halo.addColorStop(0,"#c512383f");halo.addColorStop(1,"#ff132700");
    ctx.fillStyle=halo;
    ctx.globalAlpha=p*(1-smooth((age-11750)/5200));
    ctx.fillRect(-215,-215,430,430);
    ctx.textAlign="center";ctx.textBaseline="middle";
    paintWords(ctx,dots,elapsed,turn,age,disk,stars,mask);
    if(mask && age>11750){
      cat.classList.remove("visible");
      ctx.globalAlpha=smooth((age-17100)/2450);
      ctx.drawImage(beach,-mask.width/8,-mask.height/8,mask.width/4,mask.height/4);
    }
    if(age<(mask?24500:18250))requestAnimationFrame(frame);
    else sign();
  }
  requestAnimationFrame(frame);
}
async function sign(){
  $("heart").classList.add("fade");
  cat.classList.remove("visible");
  await delay(1450);
  const paths=document.querySelectorAll("#signature path"),tip=document.querySelector("#signature circle");
  for(const stroke of paths)stroke.style.visibility="hidden";
  reveal("glass");
  await delay(420);
  for(const stroke of paths){
    const length=stroke.getTotalLength();
    stroke.style.strokeDasharray=length+" "+length;
    stroke.style.strokeDashoffset=length;
    stroke.style.visibility="visible";
    tip.setAttribute("visibility","visible");
    await new Promise(resolve=>{
      const startTime=performance.now();
      function write(t){
        const f=clamp((t-startTime)/(length*3.25+80));
        const drawn=length*(.7*f+.3*smooth(f));
        stroke.style.strokeDashoffset=length-drawn;
        const point=stroke.getPointAtLength(drawn);
        tip.setAttribute("cx",point.x);
        tip.setAttribute("cy",point.y);
        if(f<1)requestAnimationFrame(write);
        else resolve();
      }
      requestAnimationFrame(write);
    });
    tip.setAttribute("visibility","hidden");
    await delay(100);
  }
  await delay(2000);
  startFinale();
}

let finaleProgressFrame=0;
function syncMuteUI(){
  const muted=finaleVideo.muted;
  muteToggle.classList.toggle("muted",muted);
  muteToggle.setAttribute("aria-pressed",String(muted));
  muteToggle.setAttribute("aria-label",muted?"Unmute video":"Mute video");
}
function tickFinaleProgress(){
  finaleProgressFrame=0;
  if(scene()!=="finale") return;
  if(finaleVideo.duration>0){
    videoBar.style.transform='scaleX('+clamp(finaleVideo.currentTime/finaleVideo.duration)+')';
  }
  if(!finaleVideo.paused && !finaleVideo.ended){
    finaleProgressFrame=requestAnimationFrame(tickFinaleProgress);
  }
}
function syncFinaleUI(label){
  const playing=!finaleVideo.paused && !finaleVideo.ended;
  finale.classList.toggle("playing",playing);
  if(label) playLabel.textContent=label;
  else if(finaleVideo.ended) playLabel.textContent="Watch again ♡";
  else playLabel.textContent=finaleVideo.currentTime>0?"Resume":"Tap to play";
  syncMuteUI();
  cancelAnimationFrame(finaleProgressFrame);
  if(playing) finaleProgressFrame=requestAnimationFrame(tickFinaleProgress);
}
let finaleEndTimer=0;
async function playFinale(restart=false){
  clearTimeout(finaleEndTimer);
  if(finaleVideo.error) finaleVideo.load();
  if(restart || finaleVideo.ended) finaleVideo.currentTime=0;
  rewatch.hidden=true;
  openLetterBtn.hidden=true;
  try{
    await finaleVideo.play();
    syncFinaleUI();
  }catch{
    syncFinaleUI("Tap to play with sound");
  }
}
async function startFinale(){
  if(scene()!=="glass" && scene()!=="letterScene") return;
  clearTimeout(finaleEndTimer);
  $(scene()).classList.add("fade");
  await delay(850);
  reveal("finale");
  finaleVideo.currentTime=0;
  finaleVideo.muted=false;
  videoBar.style.transform="scaleX(0)";
  rewatch.hidden=true;
  openLetterBtn.hidden=true;
  syncFinaleUI();
  try{
    await finaleVideo.play();
    syncFinaleUI();
  }catch{
    finaleVideo.pause();
    syncFinaleUI("Tap to play with sound");
  }
}
playOverlay.addEventListener("click",()=>{
  if(scene()!=="finale") return;
  if(finaleVideo.ended) finaleVideo.muted=false;
  playFinale(finaleVideo.ended);
});
finaleVideo.addEventListener("click",()=>{
  if(scene()!=="finale") return;
  if(finaleVideo.paused || finaleVideo.ended) playFinale(finaleVideo.ended);
  else {
    finaleVideo.pause();
    openLetterBtn.hidden=false;
    syncFinaleUI("Resume");
  }
});
finaleVideo.addEventListener("play",()=>syncFinaleUI());
finaleVideo.addEventListener("pause",()=>{if(!finaleVideo.ended) syncFinaleUI()});
finaleVideo.addEventListener("ended",()=>{
  videoBar.style.transform="scaleX(1)";
  rewatch.hidden=false;
  openLetterBtn.hidden=false;
  syncFinaleUI("Watch again ♡");
  clearTimeout(finaleEndTimer);
  finaleEndTimer=setTimeout(()=>{
    if(scene()==="finale" && finaleVideo.ended) startLetter();
  },1150);
});
finaleVideo.addEventListener("error",()=>{
  openLetterBtn.hidden=false;
  syncFinaleUI("Tap to retry");
});
openLetterBtn.addEventListener("click",()=>{
  clearTimeout(finaleEndTimer);
  finaleVideo.pause();
  startLetter();
});
muteToggle.addEventListener("click",()=>{
  finaleVideo.muted=!finaleVideo.muted;
  syncMuteUI();
  if(finaleVideo.paused && !finaleVideo.ended) playFinale(false);
});
rewatch.addEventListener("click",()=>{
  finaleVideo.muted=false;
  playFinale(true);
});

let letterUnlocking=false, letterOpened=false;
const letterStorageKey="birthday.letter.v3";
function currentLetter(){
  try{
    const value=JSON.parse(localStorage.getItem(letterStorageKey));
    if(value && ["date","greeting","signature","closing"].every(k=>typeof value[k]==="string") &&
       value.signature.trim() && Array.isArray(value.paragraphs) && value.paragraphs.every(p=>typeof p==="string"))return value;
  }catch{ /* The original letter also works when storage is blocked. */ }
  return story.letter;
}

const signatureButton=$("letterSignature"), pinDialog=$("pinDialog"), editor=$("letterEditor");
let holdTimer;
function stopHold(){
  clearTimeout(holdTimer);
}
function startHold(){
  stopHold();
  holdTimer=setTimeout(()=>{
    if(scene()!=="letterScene" || !letterOpened || !editor.hidden || pinDialog.open)return;
    $("letterPin").value="";
    $("pinError").textContent="";
    pinDialog.showModal();
    $("letterPin").focus();
  },5000);
}
signatureButton.addEventListener("pointerdown",e=>{
  if(!e.isPrimary || e.button!==0)return;
  signatureButton.setPointerCapture(e.pointerId);
  startHold();
});
signatureButton.addEventListener("pointermove",e=>{
  if(!signatureButton.hasPointerCapture(e.pointerId))return;
  const box=signatureButton.getBoundingClientRect();
  if(e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom)stopHold();
});
for(const event of ["pointerup","pointercancel","lostpointercapture","keyup","blur"])
  signatureButton.addEventListener(event,stopHold);
signatureButton.addEventListener("contextmenu",e=>e.preventDefault());
signatureButton.addEventListener("keydown",e=>{
  if(e.key==="Enter" || e.key===" "){
    e.preventDefault();
    if(!e.repeat)startHold();
  }
});
window.addEventListener("blur",stopHold);
document.addEventListener("visibilitychange",stopHold);

$("pinCancel").onclick=()=>pinDialog.close();
pinDialog.onclose=()=>{$("letterPin").value=""};
$("pinForm").onsubmit=e=>{
  e.preventDefault();
  const input=$("letterPin");
  const pin=input.value.replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632));
  if(pin!=="2005"){
    $("pinError").textContent="الرمز مش صحيح، جرّب تاني.";
    input.value="";
    input.focus();
    return;
  }
  pinDialog.close();
  const saved=currentLetter();
  for(const field of ["date","greeting","closing","signature"])
    editor.elements.namedItem(field).value=saved[field];
  editor.elements.namedItem("message").value=saved.paragraphs.join("\n\n");
  $("saveError").textContent="";
  $("letterView").hidden=$("letterActions").hidden=true;
  editor.hidden=false;
  letterScene.scrollTop=0;
};
function finishEditing(){
  editor.hidden=true;
  $("letterView").hidden=$("letterActions").hidden=false;
  populateLetter();
  letterScene.scrollTop=0;
  $("parchmentSheet").focus({preventScroll:true});
}
$("editCancel").onclick=finishEditing;
editor.onsubmit=e=>{
  e.preventDefault();
  const field=name=>editor.elements.namedItem(name).value.trim();
  const updated={
    date:field("date"),greeting:field("greeting"),
    paragraphs:field("message").split(/\n\s*\n/),
    closing:field("closing"),signature:field("signature")
  };
  if(!updated.signature || !field("message")){
    $("saveError").textContent="اكتب الرسالة والتوقيع الأول.";
    return;
  }
  try{
    localStorage.setItem(letterStorageKey,JSON.stringify(updated));
  }catch{
    $("saveError").textContent="الحفظ متاحش. انسخ كلامك قبل ما تقفل الصفحة وراجع إعدادات التخزين.";
    return;
  }
  finishEditing();
};

function populateLetter(){
  const {date,greeting,paragraphs,closing,signature}=currentLetter();
  $("letterDate").textContent=date||"";
  $("letterGreeting").textContent=greeting||"";
  const body=$("letterBody");
  body.innerHTML="";
  for(const text of (paragraphs||[])){
    const p=document.createElement("p");
    p.textContent=text;
    body.append(p);
  }
  $("letterClosing").textContent=closing||"";
  $("letterSignature").textContent=signature||"";
}
async function startLetter(){
  if(scene()==="letterScene") return;
  populateLetter();
  clearTimeout(finaleEndTimer);
  finaleVideo.pause();
  $(scene()).classList.add("fade");
  cat.classList.remove("visible");
  await delay(850);
  if(!letterOpened){
    letterScene.dataset.stage="locked";
    envelope.classList.remove("flap-open","opened");
    parchmentStage.hidden=true;
    letterUnlocking=false;
  } else {
    letterScene.dataset.stage="open";
    parchmentStage.hidden=false;
  }
  reveal("letterScene");
  prepareBottle();
  letterScene.scrollTop=0;
}
// Both halves start on the same parabola. Each bulb follows its point
// on the wire, even when the free ends swing back toward the edges.
let wireStart, wireFrame, wireTimer;
function letterLights(){
  cancelAnimationFrame(wireFrame);
  clearTimeout(wireTimer);
  const host=$("letterLights");
  lights(host);
  const svg=host.firstChild, w=host.clientWidth, h=host.clientHeight;
  const height=svg.getBoundingClientRect().height;
  svg.setAttribute("viewBox","0 0 "+w+" "+height);
  const left=svg.firstChild, right=left.cloneNode();
  svg.append(right);
  const bulbs=Array.from(host.querySelectorAll(".bulb"));
  const half=bulbs.length/2, sag=height*.59;
  const length=Math.hypot(w/2,sag);
  const startAngle=Math.atan2(sag,w/2);
  const reach=Math.min(w*.085,82);
  const endAngle=Math.acos(reach/length);
  const drop=Math.min(length,h*.88);
  function draw(now){
    const t=reduce?5:Math.max(0,(now-wireStart)/1000);
    for(let side=0;side<2;side++){
      const anchor=side?w:0, dir=side?-1:1;
      const time=t*(side ? .94 : 1);
      const fall=smooth(time/.78);
      const swing=Math.max(0,time-.78);
      const wobble=12*swing*Math.exp(-1.95*swing)*Math.sin(7*swing);
      const angle=startAngle+(endAngle-startAngle)*fall;
      const dx=length*Math.cos(angle)-reach*.26*wobble;
      const dy=(length+(drop-length)*fall)*Math.sin(angle);
      const top=.12*height;
      const bend=fall*(Math.min(22,w*.033)+reach*.16*wobble);
      const bow=sag*(1-fall);
      const x=u=>anchor+dir*(dx*u+bend*4*u*(1-u));
      const y=u=>top+dy*u+bow*u*(1-u);
      (side?right:left).setAttribute("d",
        'M'+anchor+' '+top+' Q'+(anchor+dir*(dx/2+2*bend))+' '+(top+(dy+bow)/2)+' '+x(1)+' '+y(1));
      for(let j=0;j<half;j++){
        const u=(j+.5)/half;
        const bulb=bulbs[side*half+j];
        bulb.style.left=x(u)+"px";
        bulb.style.top=(y(u)+4)+"px";
      }
    }
    if(now>=wireStart && t<4.8)wireFrame=requestAnimationFrame(draw);
  }
  const now=performance.now();
  if(!reduce && now<wireStart){
    draw(now);
    wireTimer=setTimeout(()=>{wireFrame=requestAnimationFrame(draw)},wireStart-now+20);
  }else draw(now);
}

function prepareBottle(){
  if(letterOpened)return;
  wireStart=performance.now()+6600;
  letterLights();
  const entrance=keyButton.getAnimations().find(a=>a.animationName==="deliver");
  if(!entrance)return;
  keyButton.disabled=envelope.disabled=true;
  entrance.finished.catch(()=>{}).then(()=>{
    keyButton.disabled=envelope.disabled=false;
  });
}
async function unlockEnvelope(){
  if(letterUnlocking || letterOpened || scene()!=="letterScene") return;
  letterUnlocking=true;
  letterScene.dataset.stage="unlocking";
  if(!reduce){
    // Anchor the teeth to the centre of the keyhole before turning the key.
    const key=heldKey.getBoundingClientRect(), lock=heartLock.getBoundingClientRect();
    const x=lock.left+lock.width*.5-key.left-key.width*.5;
    const y=lock.top+lock.height*.65-key.top-key.height*.5;
    await heldKey.animate([
      {transform:"rotate(80deg)"},
      {transform:"translate("+x*.48+"px,"+y*.46+"px) rotate(33deg) scale(1.15)",offset:.38},
      {transform:"translate("+x+"px,"+y+"px) rotate(0deg) translateY(-35%)",offset:.72},
      {transform:"translate("+x+"px,"+y+"px) rotate(75deg) translateY(-35%)",offset:.88,opacity:1},
      {transform:"translate("+x+"px,"+y+"px) rotate(82deg) translateY(-35%)",opacity:0}
    ],{duration:1650,easing:"ease-in-out"}).finished;
    letterScene.dataset.stage="unlocked";
    await delay(450);
    envelope.classList.add("flap-open");
    await delay(650);
    envelope.classList.add("opened");
    await delay(1050);
  }
  letterOpened=true;
  parchmentStage.hidden=false;
  parchmentStage.getBoundingClientRect();
  letterScene.dataset.stage="open";
  letterScene.scrollTop=0;
  $("parchmentSheet").focus({preventScroll:true});
  letterUnlocking=false;
}
keyButton.addEventListener("click",unlockEnvelope);
envelope.addEventListener("click",unlockEnvelope);
$("watchVideoAgain").addEventListener("click",()=>{
  if(scene()!=="letterScene") return;
  startFinale();
});
$("letterReplay").addEventListener("click",()=>{
  if(location.hash==="#letter") history.replaceState(null,"",location.pathname+location.search);
  location.reload();
});
document.addEventListener("keydown",e=>{
  if(scene()!=="finale") return;
  if(e.key==="m" || e.key==="M"){
    finaleVideo.muted=!finaleVideo.muted;
    syncMuteUI();
  } else if((e.key===" " || e.key==="Enter") && e.target===document.body){
    e.preventDefault();
    if(finaleVideo.paused || finaleVideo.ended) playFinale(finaleVideo.ended);
    else finaleVideo.pause();
  }
});
$("replay").onclick=()=>location.reload();
window.addEventListener("resize",()=>{
  if(scene()==="letterScene" && !letterOpened)letterLights();
  else if(scene()==="journey")measureJourney();
  else {
    if(scene()==="cake") lights();
    moveCat();
  }
});
function openHashLetter(){
  if(location.hash!=="#letter") return false;
  populateLetter();
  letterOpened=false;
  letterUnlocking=false;
  letterScene.dataset.stage="locked";
  envelope.classList.remove("flap-open","opened");
  parchmentStage.hidden=true;
  finaleVideo.pause();
  cat.classList.remove("visible");
  reveal("letterScene");
  prepareBottle();
  letterScene.scrollTop=0;
  return true;
}
window.addEventListener("hashchange",openHashLetter);
if(!openHashLetter()){
  lights();
  setTimeout(walkIn,9550);
}

// Ensemble rendering of Mildred Hill's public-domain birthday tune,
// The Everyday Song Book, 5th edition (1922), No. 16.
function setupMusic(){
  const musicTrack=$("musicTrack"), button=$("musicToggle");
  let enabled=true, context, volume;
  try{ enabled=localStorage.getItem("birthday.piano")!=="off"; }catch{}
  function playing(){
    return !musicTrack.paused && (!context || context.state==="running");
  }
  function sync(){
    const on=playing();
    button.setAttribute("aria-pressed",String(on));
    button.setAttribute("aria-label",on?"كتم الموسيقى":"تشغيل الموسيقى");
  }
  function mix(){
    const duck=!finaleVideo.paused && !finaleVideo.ended && !finaleVideo.muted;
    const level=duck ? .075 : .38;
    if(volume)volume.gain.setTargetAtTime(level,context.currentTime,.25);
    else musicTrack.volume=level;
  }
  // The looping player stays outside the individual scenes.
  if(window.AudioContext && location.protocol!=="file:"){
    try{
      const audio=new AudioContext();
      const gain=audio.createGain();
      gain.gain.value=.38;
      audio.createMediaElementSource(musicTrack).connect(gain).connect(audio.destination);
      context=audio;
      volume=gain;
      context.onstatechange=sync;
    }catch{ /* Native audio also works without Web Audio. */ }
  }
  function startMusic(e){
    if(!enabled || playing() || button.contains(e?.target || null))return;
    if(context && context.state!=="running")context.resume().catch(sync);
    if(musicTrack.paused)musicTrack.play().catch(sync);
  }
  for(const event of ["playing","pause","error"])musicTrack.addEventListener(event,sync);
  for(const event of ["playing","pause","ended","volumechange"])finaleVideo.addEventListener(event,mix);
  for(const event of ["pointerdown","pointerup","touchend","keydown","click"])
    document.addEventListener(event,startMusic,{capture:true,passive:true});
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)startMusic()});
  button.addEventListener("click",()=>{
    enabled=!playing();
    if(enabled)startMusic();
    else musicTrack.pause();
    try{localStorage.setItem("birthday.piano",enabled?"on":"off")}catch{}
    sync();
  });
  mix();
  startMusic();
}
setupMusic();
