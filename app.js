'use strict';
const file=key=>key;
const q = x=>document.querySelector(x), qa=x=>Array.from(document.querySelectorAll(x));
const html=document.documentElement, motion=q('.motion'), mq=matchMedia('(prefers-reduced-motion: reduce)');
let paused=mq.matches;
const demos=[[2,97,'Listen In'],[5,94,'Sounds'],[4,95,'Sticker Book'],[3,151,'The O’s']];
let demo=0, outfit=0;
const looks=[[72,'Detectives'],[73,'Astronauts'],[74,'Superheroes'],[76,'Pirates'],[85,'Top hats'],[88,'Royalty'],[89,'Sunglasses'],[96,'Party hats']];
q('.wardrobe').onclick=()=>{
 outfit=(outfit+1)%looks.length;const [id,name]=looks[outfit];
 const img=q('.demoPair');img.src=file('assets/pair'+id+'.webp');img.alt='O brothers dressed up • '+name;
 if(!paused)img.animate([{scale:'.86'},{scale:'1.06'},{scale:'1'}],{duration:320});
 q('#look').textContent=name
};
const shortList=[['The Controller Truce',43],['Blanket Tug of War',41],['The Last Pancake',42]];
const sounds=[[35,"boing","Boing!"],[56,"sad_trombone","Sad trombone"],[58,"bonk","Bonk!"],[97,"ref_whistle","Ref whistle"],[27,"clown_horn","Clown horn"],[10,"drumroll","Drumroll"],[34,"airhorn","Air horn"],[51,"tiny_violin","Tiny violin"],[49,"buzzer","Buzzer"],[50,"slip","Banana slip"],[53,"record_scratch","Record scratch"],[6,"rimshot","Ba dum tss"],[90,"quack","Quack"],[11,"meow","Meow"],[24,"owl","Night owl"],[2,"chicken","Chicken"],[82,"mosquito","Mozzie"],[31,"cuckoo","Cuckoo"],[13,"zap","Zap!"],[1,"ding","Ding!"],[55,"kaboom","Kaboom!"],[21,"laser","Lasers"],[0,"kaching","Ka-ching"],[8,"squeaky_toy","Squeaky toy"],[39,"cough","Ahem!"],[46,"wow","Wow!"],[4,"evil_laugh","Evil laugh"],[38,"gasp","Big gasp"],[59,"crickets","Crickets"],[86,"snore","Snore"],[9,"tada","Ta-da!"],[47,"applause","Applause"],[98,"gong","Gong"],[14,"fireworks","Fireworks"],[44,"kids_yay","Hooray!"],[99,"level_up","Level up"]];
const colours=[['#ff7767','#ae4132'],['#ffda6d','#b68823'],['#a6d5ff','#618cba'],['#b6dc94','#6b9a4c'],['#ffb3c6','#be6689'],['#bfb6ff','#7569bd']];
const dances=[['Floss',151],['Disco',81],['Charleston',77],['Chicken',84],['Hype hop',78],['Backslide',79],['Arm wave',80],['Heel taps',82],['Robot',66]];
const choose=(a,i)=>a[(i%a.length+a.length)%a.length];
function menu(open){q('nav').classList.toggle('open',open);q('.menu').setAttribute('aria-expanded',open);q('.menu').setAttribute('aria-label',open?'Close menu':'Open menu')}
q('.menu').onclick=()=>menu(!q('nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('.menu'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(q('nav').classList.contains('open'))q('.menu').focus();menu(false)}});
q('.logo').onclick=e=>{e.preventDefault();window.scrollTo({top:0})};q('footer .logo').onclick=q('.logo').onclick;
let audio, song, selected=-1,track=0;
function stopFX(){if(audio){audio.pause();audio=null}qa('.pad.playing').forEach(b=>b.classList.remove('playing'))}
function stopMusic(){if(song){song.pause();song=null}q('.music span').textContent='Play the beat';q('.music use').setAttribute('href','#music')}
function playFX(i){
 const b=qa('.pad')[i],current=b.classList.contains('playing');
 stopFX();stopMusic(); if(current)return;
 selected=i; const [id,key,name]=sounds[i];const s=audio=new Audio(file('fx/'+key+'.mp3'));
 s.volume=.75; b.classList.add('playing');q('#soundStatus').textContent='Playing '+name;bounceAt(b);
 s.onended=()=>{if(s===audio)stopFX()};s.play().catch(()=>{if(s===audio){stopFX();q('#soundStatus').textContent='Sound unavailable'}});
}
sounds.forEach(([id,key,name],i)=>{
 const b=document.createElement('button');b.className='pad';b.setAttribute('aria-label','Play '+name);b.style.setProperty('--p',choose(colours,i)[0]);b.style.setProperty('--d',choose(colours,i)[1]);
 b.innerHTML='<i><img loading="lazy" alt="" src="'+file('assets/s'+id+'.webp')+'"></i><span>'+name+'</span>';b.onclick=()=>playFX(i);
 if(i===6)q('#allSounds').innerHTML='<div class="soundGroup"></div>';
 q(i<6?'.pads':'.soundGroup').append(b);
});
function expandSounds(show){
 q('#allSounds').hidden=!show;q('.more').setAttribute('aria-expanded',show);q('.more').textContent=show?'Fewer sounds':'More sounds';
 if(!show&&selected>=6)stopFX();
}
q('.more').onclick=()=>expandSounds(q('#allSounds').hidden);
q('#surprise').onclick=()=>{let n=q('#allSounds').hidden?6:sounds.length;let i=Math.floor(Math.random()*n);if(i===selected)i=(i+1)%n;playFX(i)};
function refreshDemo(){
 q('.wardrobe').hidden=demo!==2;q('#look').textContent='';outfit=-1;q('.demoPair').alt='';
 const [n,p,title]=demos[demo];let im=q('.phone img');im.src=file('assets/phone'+n+'.webp');im.alt='Oohkay app showing '+title;
 q('.demoPair').src=file('assets/'+(!paused&&demo<3?'gag':'pair')+p+'.webp');
 if(!paused)im.animate([{opacity:.6,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:230});
}
qa('.steps button').forEach((b,i)=>b.onclick=()=>{
 demo=i;qa('.steps button').forEach(el=>el.setAttribute('aria-expanded',el===b));refreshDemo();bounceAt(b);
});
function setDance(i){
 track=i;const [name,n]=dances[i];const im=q('.discoArt img');
 im.src=file('assets/'+(paused?'still'+n:'dance'+n)+'.webp');im.classList.toggle('still',paused);im.alt='The O brothers • '+name;
 qa('.moves button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
}
function playMusic(){
 stopMusic();stopFX();
 const s=song=new Audio(file('assets/b'+track+'.mp3'));s.volume=.66;s.loop=true;q('.music span').textContent='Stop the beat';q('.music use').setAttribute('href','#pause');s.play().catch(()=>{if(song===s)stopMusic()})
}
dances.forEach(([name,n],i)=>{let b=document.createElement('button');b.textContent=name;b.onclick=()=>{const on=!!song;setDance(i);if(on)playMusic();bounceAt(b)};q('.moves').append(b)});
q('.music').onclick=()=>song?stopMusic():playMusic();
const film=q('#player'), video=q('video'), note=q('#alert');let currentFilm=0;
function showFilm(i){
 currentFilm=i;const [name,n]=shortList[i];stopFX();stopMusic();
 video.pause();video.src=file('assets/c'+n+'.mp4');video.poster=file('assets/p'+n+'.jpg');video.setAttribute('aria-label',name+' • music and cartoon sound effects, no dialogue');
 q('#filmName').textContent=name;if(!film.open)film.showModal();video.play().catch(()=>{});
}
qa('[data-short]').forEach(b=>b.onclick=()=>showFilm(+b.dataset.short));
q('#nextFilm').onclick=()=>showFilm((currentFilm+1)%shortList.length);
film.onclose=()=>{video.pause();video.removeAttribute('src');video.load()};
qa('.notify').forEach(b=>b.onclick=()=>{stopFX();stopMusic();note.showModal()});
qa('dialog').forEach(d=>{d.querySelector('.close').onclick=()=>d.close();d.addEventListener('click',e=>{const r=d.getBoundingClientRect();if(e.target===d&&(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom))d.close()})});
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopFX();stopMusic();video.pause()}});
// The brothers occupy two separate depth planes around the live type.
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const pair=qa('.runner').map((el,i)=>{
 const imgs=['pose'+(103-i),'run'+i,'pose'+(100+i)].map(key=>{let img=new Image;img.alt='';img.src=file('assets/'+key+'.webp');el.append(img);return img});
 return {el,i,imgs,x:0,y:0,dir:1,mode:-1,step:0,depth:!i,air:null}
});
let dest=null,lastTime=0,frame=0,postpone,hot=false,scrollTimer;
const ch=()=>innerWidth<741?44:clamp(innerWidth*.049,55,80);
function pose(o,k,h){
 if(o.mode===k&&o.h===h)return;o.mode=k;o.h=h;
 const img=o.imgs[k];
 o.imgs.forEach((a,j)=>a.style.display=j===k?'block':'none');
 const sz=k===1?h*1.32:k===2?h*.92:h;
 const w=k===0?sz*(o.i ? .5 : .527):k===2?sz*(o.i ? .79 : .856):sz;
 Object.assign(img.style,{width:w+'px',height:sz+'px',left:(-w/2)+'px',top:(k===1?-sz*.89:-sz)+'px'});
}
function show(o,h,k){
 pose(o,k,h);o.el.style.display='block';o.el.classList.toggle('front',o.depth);o.el.classList.toggle('air',!!o.air);
 o.el.style.transform='translate3d('+o.x.toFixed(2)+'px,'+o.y.toFixed(2)+'px,0) scaleX('+o.dir+')';
}
function hide(){cancelAnimationFrame(frame);clearTimeout(postpone);frame=0;lastTime=0;dest=null;pair.forEach(o=>{o.el.style.display='none';o.air=null;o.mode=-1})}
function go(x,y,rest=false,hop=false){
 if(paused||film.open||note.open||q('nav').classList.contains('open'))return;
 const h=ch();
 if(!dest)pair.forEach((o,i)=>{o.x=clamp(x+(x<innerWidth/2?1:-1)*h*3.5,h*1.25,innerWidth-h*1.25)+(i?1:-1)*h*.56;o.y=clamp(y+h*1.7,h*1.35,innerHeight-10);o.step=0;o.depth=!i});
 dest={x,y,rest,hop};
 if(!frame){lastTime=performance.now();frame=requestAnimationFrame(tick)}
}
function tick(t){
 const dt=Math.max(.001,Math.min(.037,(t-lastTime)/1000));lastTime=t;frame=0;
 if(!dest||paused)return;
 const h=ch(),spread=h*.57;let moving=false;
 pair.forEach(o=>{
  const x=clamp(dest.x,spread+h*.63,innerWidth-spread-h*.63)+(o.i?spread:-spread);
  const y=clamp(dest.y,h+8,innerHeight-10);
  const dx=x-o.x,dy=y-o.y,speed=(o.i?690:920)*clamp(innerWidth/1250,.77,1.35);
  if(Math.abs(dx)>3)o.dir=Math.sign(dx);
  o.step+=dt;
  if(!o.air&&(Math.abs(dy)>h*.43||dest.hop||dest.rest&&Math.abs(dy)>2)){
   o.air={x:o.x,y:o.y,tx:x,ty:y,elapsed:0,duration:clamp(.23+Math.hypot(dx,dy)/speed*.26,.24,.55)+(o.i?.036:0),height:Math.min(Math.max(4,Math.min(o.y,y)-h-4),h*1.03+Math.abs(dy)*.12)};
  }
  if(o.air){
   const a=o.air;a.elapsed+=dt;const u=Math.min(1,a.elapsed/a.duration);
   a.tx+=(x-a.tx)*Math.min(1,9*dt);a.ty+=(y-a.ty)*Math.min(1,7*dt);
   o.x=a.x+(a.tx-a.x)*u;o.y=a.y+(a.ty-a.y)*u-4*u*(1-u)*a.height;
   if(u>=1)o.air=null;moving=true;
  }else{
   o.x+=Math.sign(dx)*Math.min(Math.abs(dx),dt*speed,Math.abs(dx)*Math.min(1,dt*(o.i?12:18))+.48);o.y+=Math.sign(dy)*Math.min(Math.abs(dy),speed*.7*dt);
   if(Math.abs(dx)>1||Math.abs(dy)>1)moving=true;
  }
  if(Math.abs(dx)>3||o.air)o.depth=(Math.floor(t/590)+o.i)%2===0;
  else if(dest.rest)o.depth=true;
  if(!o.air&&Math.abs(x-o.x)<1.5&&Math.abs(o.y-y)<2){o.dir=o.i?-1:1;o.x=x;o.y=y}
  o.k=o.air?2:Math.abs(x-o.x)>2?1:0;
 });
 const [l,r]=pair;
 if(r.x-l.x<h*1.05&&Math.abs(r.y-l.y)<h*.8){
  const centre=clamp((l.x+r.x)/2,h*1.12,innerWidth-h*1.12);
  l.x=centre-h*.525;r.x=centre+h*.525;
 }
 pair.forEach(o=>show(o,h,o.k));
 dest.hop=false;if(moving)frame=requestAnimationFrame(tick)
}
function settle(x,y){
 const h=ch(),width=innerWidth,margin=h*1.18;
 const clips=qa('header a,header button,.intro p,.soon,.heroActions button,.heroActions a,h1 span,h2,.steps button,.pad,.soundTools,.kicker,.boardTitle p,.reels button,.moves,.music,.cinema p,.disco p,.finish p,.finish button,.base,.hint,.wardrobe').map(el=>{
   const r=el.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};
 }).filter(r=>r.right>r.left&&r.bottom>0&&r.top<innerHeight);
 let best=Infinity,bx=x,by=innerHeight-10;
 const candidates=[clamp(x,margin,width-margin)];
 for(let i=1;i<8;i++)candidates.push(...[x-h*i*.62,x+h*i*.62].filter(u=>u>=margin&&u<=width-margin));
 const floors=clips.map(r=>r.top-3).concat(qa('.scene,.hero,.base,.discoArt,.demo').map(el=>el.getBoundingClientRect().bottom-6),innerHeight-9);
 for(const px of candidates)for(const py of floors){
  if(py<h+6||py>innerHeight-3)continue;
  let cost=Math.abs(px-x)*1.35+Math.abs(py-y);
  if(cost>=best)continue;
  if(clips.some(r=>r.bottom>py-h+2&&r.top<py-1&&r.left<px+h*.89&&r.right>px-h*.89))cost+=innerHeight*.78;
  if(cost<best){by=py;bx=px;best=cost}
 }
 go(bx,by,true)
}
function chase(x,y,poke=false){
 if(paused)return;clearTimeout(postpone);
 const h=ch();go(x,y+h*.55,false,poke);postpone=setTimeout(()=>settle(x,y),285);
 const scene=q('.scene').getBoundingClientRect();
 if(scene.bottom>0){html.style.setProperty('--dx',((x/innerWidth-.5)*15).toFixed(2)+'px');html.style.setProperty('--dy',((y/innerHeight-.5)*12).toFixed(2)+'px')}
}
function bounceAt(b){if(paused)return;clearTimeout(postpone);const r=b.getBoundingClientRect();if(r.width&&r.top>0&&r.bottom<innerHeight+12){go(r.x+r.width/2,r.y-4,true,true);postpone=setTimeout(()=>settle(r.x+r.width/2,r.y-4),545)}}
let prev=null;
document.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch'||paused)return;
 if(!prev){prev=[e.clientX,e.clientY];return}
 if(Math.hypot(prev[0]-e.clientX,prev[1]-e.clientY)<3)return;
 prev=[e.clientX,e.clientY];hot=true;chase(e.clientX,e.clientY)
},{passive:true});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('dialog,button,a')){hot=true;chase(e.clientX,e.clientY,true)}},{passive:true});
window.addEventListener('scroll',()=>{if(!hot||paused)return;clearTimeout(scrollTimer);clearTimeout(postpone);scrollTimer=setTimeout(()=>settle(prev?.[0]??innerWidth*.53,prev?.[1]??innerHeight*.58),95)},{passive:true});
window.addEventListener('resize',()=>{hide();hot=false;prev=null});
function syncMotion(){
 html.classList.toggle('paused',paused);motion.title=paused?'Resume animations':'Pause animations';motion.setAttribute('aria-label',motion.title);motion.querySelector('use').setAttribute('href',paused?'#play':'#pause');
 if(paused)hide();setDance(track);refreshDemo()
}
motion.onclick=()=>{paused=!paused;syncMotion()};
mq.addEventListener('change',e=>{paused=e.matches;syncMotion()});syncMotion();
