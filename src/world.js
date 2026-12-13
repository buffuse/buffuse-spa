// Original procedural pixel artwork. Buffuse mascot poses are prepared from the user-supplied artwork.
export class BuffuseWorld {
  constructor(canvas, { reducedMotion = false, onHello = () => {} } = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.width = 1200; this.height = 575;
    canvas.width = this.width; canvas.height = this.height;
    this.ctx.imageSmoothingEnabled = false;
    this.mode = 'idle'; this.paused = reducedMotion; this.time = 0;
    this.last = 0; this.visible = true; this.bursts = []; this.onHello = onHello;
    this.atlas = null;
    if (typeof Image !== 'undefined') {
      const image = new Image();
      image.onload = () => { this.atlas = image; this.draw(); };
      image.src = 'assets/buffuse-mascot-atlas.png';
    }
    this.palette = { grass: '#73854f', grassLight: '#87965f', grassDark: '#657744', soil: '#7f6a4e', dirt: '#95805b', rock: '#829e8c', stone: '#ced3b2', water: '#a4d6ce' };
    this.tiles = [];
    for (let x = -6; x <= 6; x++) for (let y = -5; y <= 5; y++) {
      const inside = (x*x/40 + y*y/27 < 1) && !(x > 3 && y > 2) && !(x < -3 && y < -2);
      if (inside) this.tiles.push({ x, y, z: 0 });
    }
    for (let x = -9; x <= -7; x++) for (let y = 0; y <= 2; y++) if (!(x === -9 && y === 0)) this.tiles.push({x,y,z:0});
    this.tiles.sort((a,b) => a.x+a.y-b.x-b.y);
    this.tileSet = new Set(this.tiles.map(t => `${t.x},${t.y}`));
    this.observer = new IntersectionObserver(([entry]) => { this.visible = entry.isIntersecting; }, { rootMargin: '100px' });
    this.observer.observe(canvas);
    canvas.addEventListener('pointerdown', e => {
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX-rect.left)/rect.width*this.width;
      const y = (e.clientY-rect.top)/rect.height*this.height;
      this.bursts.push({ x, y, born: this.time, variant: this.bursts.length % 3 });
      this.bursts = this.bursts.slice(-10);
      this.onHello();
      this.draw();
    });
    this.frame = this.frame.bind(this); requestAnimationFrame(this.frame);
  }
  project(x,y,z=0) { return {x: 625+(x-y)*35, y: 244+(x+y)*17.5-z}; }
  poly(points,fill,stroke) {
    const c=this.ctx;c.beginPath(); points.forEach((p,i)=> i ? c.lineTo(Math.round(p.x),Math.round(p.y)) : c.moveTo(Math.round(p.x),Math.round(p.y)));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke();}
  }
  rect(x,y,w,h,color){this.ctx.fillStyle=color;this.ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
  line(x,y,x2,y2,color,width=2){const c=this.ctx;c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(Math.round(x),Math.round(y));c.lineTo(Math.round(x2),Math.round(y2));c.stroke();}
  hash(x,y){return Math.abs(Math.sin(x*127.1+y*311.7)*43758.5453)%1;}
  cube(x,y,w,d,h,top,left,right,z=0){
    const a=this.project(x,y,z+h),b=this.project(x+w,y,z+h),c=this.project(x+w,y+d,z+h),e=this.project(x,y+d,z+h);
    const bottomC=this.project(x+w,y+d,z),bottomB=this.project(x+w,y,z),bottomE=this.project(x,y+d,z);
    this.poly([e,c,bottomC,bottomE],left);
    this.poly([b,c,bottomC,bottomB],right);
    this.poly([a,b,c,e],top);
  }
  shadow(x,y,rx=22,ry=9){const p=this.project(x,y);const c=this.ctx;c.fillStyle='#54764d27';c.beginPath();c.ellipse(p.x,p.y+5,rx,ry,0,0,Math.PI*2);c.fill();}
  tile(t){
    const {x,y}=t,p=this.project(x,y);const hasY=this.tileSet.has(`${x},${y+1}`),hasX=this.tileSet.has(`${x+1},${y}`);
    const a=this.project(x-.5,y-.5),b=this.project(x+.5,y-.5),c=this.project(x+.5,y+.5),d=this.project(x-.5,y+.5);
    const depth=41+Math.floor(this.hash(x,y)*3)*6;
    if(!hasY){this.poly([d,c,{x:c.x,y:c.y+depth},{x:d.x,y:d.y+depth}],this.palette.dirt);this.poly([{x:d.x,y:d.y+depth},{x:c.x,y:c.y+depth},{x:c.x-7,y:c.y+depth+20},{x:d.x+7,y:d.y+depth+20}],'#a2b29a');this.poly([d,c,{x:c.x,y:c.y+7},{x:d.x,y:d.y+7}],'#7fa751');for(let i=0;i<3;i++){const u=(i+.3)/3;this.rect(d.x+(c.x-d.x)*u,d.y+(c.y-d.y)*u+15,6,4,'#a28b64');}}
    if(!hasX){this.poly([b,c,{x:c.x,y:c.y+depth},{x:b.x,y:b.y+depth}],'#9c8866');this.poly([{x:b.x,y:b.y+depth},{x:c.x,y:c.y+depth},{x:c.x-7,y:c.y+depth+20},{x:b.x-7,y:b.y+depth+20}],'#7f9989');this.poly([b,c,{x:c.x,y:c.y+7},{x:b.x,y:b.y+7}],'#638d45');}
    this.poly([a,b,c,d],this.hash(x,y)>.4?this.palette.grass:this.palette.grassLight);
    if(this.hash(x,y+20)>.48){for(let i=0;i<3;i++)this.rect(p.x-16+i*13,p.y-2+(i%2)*5,3,2,'#83af54');}
    const path=(y===2&&x>=-5&&x<=2)||(x===2&&y>=-2&&y<=2);
    if(path){const a2=this.project(x-.38,y-.36,1),b2=this.project(x+.38,y-.36,1),c2=this.project(x+.38,y+.36,1),d2=this.project(x-.38,y+.36,1);this.poly([a2,b2,c2,d2],this.hash(x,y)>.5?'#dfd9ad':'#d0ce9f');this.line(p.x-8,p.y,p.x+2,p.y+4,'#b7bb8e',1);}
  }
  cloud(x,y,s=1){const c=this.ctx;c.save();c.translate(Math.round(x),Math.round(y));c.scale(s,s);this.rect(0,8,56,14,(this.night?'#68685b':'#f3f8ea'));this.rect(10,0,28,30,(this.night?'#68685b':'#f3f8ea'));this.rect(36,5,26,21,(this.night?'#68685b':'#f3f8ea'));this.rect(-10,16,76,8,(this.night?'#68685b':'#f3f8ea'));this.rect(0,24,56,4,(this.night?'#494c40':'#d0e3d3'));c.restore();}
  tree(x,y,scale=1){this.shadow(x,y,30*scale,11*scale);this.cube(x-.09,y-.09,.18,.18,43*scale,'#ae9063','#a18458','#816d4c');this.cube(x-.6,y-.6,1.2,1.2,28*scale,'#89b864','#689750','#507f48',35*scale);this.cube(x-.45,y-.45,.9,.9,25*scale,'#a8cd79','#7aa957','#64944e',59*scale);this.cube(x-.25,y-.25,.5,.5,14*scale,'#bad78b','#8fba65','#7da556',83*scale);const p=this.project(x-.4,y-.6,75*scale);this.rect(p.x,p.y,5,5,'#c1df92');}
  shrub(x,y){this.cube(x-.24,y-.24,.48,.48,12,'#8eb667','#6c9a50','#5d8949');this.cube(x-.1,y-.1,.4,.4,8,'#acd07d','#7da85b','#6c984f',8);}
  flowers(x,y){const p=this.project(x,y);for(let n=0;n<3;n++){const dx=n*9-9,dy=(n%2)*4;this.rect(p.x+dx,p.y-8+dy,2,9,'#709a4e');this.rect(p.x+dx-2,p.y-10+dy,6,3,n===1?'#eee9ad':'#f5f2d4');this.rect(p.x+dx,p.y-12+dy,2,7,n===1?'#eee9ad':'#f5f2d4');this.rect(p.x+dx,p.y-10+dy,2,2,'#d7ad58');}}
  portal(x,y){
    this.shadow(x,y,62,18);
    this.cube(x-.9,y-.65,1.8,1.3,9,'#d4dbbd','#a9b79b','#889f8b');
    this.cube(x-.72,y-.25,.25,.5,91,'#b3c2b0','#8caa96','#71947f',9);
    this.cube(x+.47,y-.25,.25,.5,91,'#b3c2b0','#8caa96','#71947f',9);
    this.cube(x-.72,y-.25,1.44,.5,18,'#d1ddc2','#a3b8a2','#86a68f',100);
    const p=this.project(x,y,17);const c=this.ctx;c.save();c.globalAlpha=.35+Math.sin(this.time*2)*.08;
    this.poly([{x:p.x-30,y:p.y-87},{x:p.x+29,y:p.y-59},{x:p.x+29,y:p.y+1},{x:p.x-30,y:p.y-27}],'#68d3e2');c.restore();
    for(let i=0;i<5;i++){const q=(this.time*.25+i*.23)%1;this.rect(p.x-17+(i%3)*13,p.y-15-q*65,3,5,'#b7f4e3');}
    const sign=this.project(x,y,133);this.label(sign.x,sign.y,'BUFFUSE',true);
    this.cube(x-.9,y+.8,.35,.35,17,'#cee2aa','#a0bd79','#89a767');
    const q=this.project(x-.74,y+.98,19);this.rect(q.x-3,q.y-2,6,4,'#ddf69b');
  }
  server(x,y){this.shadow(x,y,29,10);this.cube(x-.45,y-.4,.9,.8,53,'#d9e3ce','#bacbb0','#9cb69d');const p=this.project(x,y+.4,0);this.rect(p.x-20,p.y-40,25,11,'#627e6c');this.rect(p.x-20,p.y-23,25,11,'#627e6c');this.rect(p.x-16,p.y-37,4,4,'#b9e889');this.rect(p.x-16,p.y-20,4,4,'#83dce2');this.rect(p.x-8,p.y-36,10,2,'#91aa96');this.rect(p.x-8,p.y-19,10,2,'#91aa96');}
  sign(x,y,text){const p=this.project(x,y);this.rect(p.x-2,p.y-25,4,28,'#a18c65');this.rect(p.x-32,p.y-42,64,22,'#d9d8b0');this.rect(p.x-32,p.y-23,64,4,'#a99f79');this.ctx.font='8px monospace';this.ctx.textAlign='center';this.ctx.fillStyle='#627752';this.ctx.fillText(text,p.x,p.y-28);}
  label(x,y,text,dark=false){const c=this.ctx;c.font='bold 9px monospace';c.textAlign='center';const w=c.measureText(text).width+18;this.rect(x-w/2,y-13,w,22,dark?'#385b49':'#f2f6e5');this.rect(x-w/2+3,y+9,w-6,2,dark?'#294b3c':'#bdcfb2');c.fillStyle=dark?'#e4f0cd':'#5f7b5b';c.fillText(text,Math.round(x),Math.round(y+1));}
  mascot(x,y,pose='idle',size=112,phase=0){
    const p=this.project(x,y),c=this.ctx,t=this.time;
    this.shadow(x,y,size*.24,size*.06);
    if(!this.atlas)return;
    const frames={idle:0,charge:1,code:2,store:3,cool:4,sleep:5,idea:6,greet:7};
    const frame=frames[pose]??0,sw=this.atlas.width/4,sh=this.atlas.height/2;
    let bob=0,rotation=0,sx=1,sy=1;
    if(pose==='charge'){bob=Math.abs(Math.sin(t*15+phase))*7;rotation=Math.sin(t*15)*.055;}
    else if(pose==='sleep'){sx=1+Math.sin(t*2)*.018;sy=1+Math.sin(t*2)*.035;}
    else if(pose==='code'){bob=Math.round(Math.sin(t*10+phase))*1.5;}
    else if(pose==='cool'){rotation=Math.sin(t*4+phase)*.07;bob=Math.abs(Math.sin(t*4))*3;}
    else bob=Math.sin(t*3+phase)*3;
    c.save();c.translate(Math.round(p.x),Math.round(p.y-bob));c.rotate(rotation);c.scale(sx,sy);c.imageSmoothingEnabled=false;
    c.drawImage(this.atlas,(frame%4)*sw,Math.floor(frame/4)*sh,sw,sh,-size/2,-size*.87,size,size);
    if(pose==='code'){for(let i=0;i<3;i++){const a=(t*2+i*.33)%1;this.rect(size*.15+i*4,-size*.46-a*16,2,2,'#a770d6');}}
    if(pose==='idea'){const pulse=.45+Math.sin(t*5)*.3;c.globalAlpha=pulse;this.rect(size*.29,-size*.76,5,5,'#fff2a1');}
    if(pose==='charge'){for(let i=0;i<3;i++){this.rect(-size*.5-((t*42+i*9)%30),-8+i*4,5,2,'#d7c58c');}}
    c.restore();
  }
  trailPacket(x,y,z=0,size=5){const p=this.project(x,y,z);this.rect(p.x-size,p.y-size,size*2,size*2,'#4fb7d2');this.rect(p.x-size,p.y-size,size*2,3,'#8cdeeb');this.rect(p.x+size-3,p.y-size,3,size*2,'#2595b9');}
  pathAt(path,t){const n=path.length-1,progress=t*n,k=Math.min(n-1,Math.floor(progress)),f=progress-k;return {x:path[k][0]+(path[k+1][0]-path[k][0])*f,y:path[k][1]+(path[k+1][1]-path[k][1])*f};}
  draw(){
    const c=this.ctx,t=this.time;c.fillStyle=this.night?'#22231f':'#dfecdc';c.fillRect(0,0,this.width,this.height);
    // Pixel sky, water and floating ground are deliberately drawn without bitmap assets.
    this.cloud(140+(t*3)%1400,116,.8);this.cloud(910-(t*2)%1300,78,1.2);this.cloud(1080+(t*2)%400,220,.6);
    for(let i=0;i<16;i++){const x=90+this.hash(i,1)*1030,y=350+this.hash(i,2)*150;this.rect(x+Math.sin(t*.4+i)*7,y,16+this.hash(i,3)*35,2,(this.night?'#353b2e':'#c8dfcc'));}
    // A soft, stepped reflection gives the island depth.
    this.poly([{x:325,y:371},{x:665,y:225},{x:1000,y:391},{x:663,y:535}],this.night?'#2b3027':'#c4dcc5');
    this.poly([{x:370,y:391},{x:665,y:267},{x:952,y:409},{x:663,y:531}],this.night?'#303b2b':'#bbd5bf');
    this.tiles.forEach(tile=>this.tile(tile));
    // A tiny timber bridge to the outpost.
    for(let i=0;i<5;i++) this.cube(-6.9+i*.27,1,.25,.75,5,'#d6be89','#ad996e','#9e8a61',2);
    this.line(this.project(-7,1,17).x,this.project(-7,1,17).y,this.project(-5.6,1,17).x,this.project(-5.6,1,17).y,'#927c59',3);
    // Waterfall: animated pixel strips, not a video.
    const falls=this.project(-1,4.55);this.rect(falls.x-17,falls.y,28,69,'#7fcbd0');this.rect(falls.x-12,falls.y,6,68,'#b1e6dd');this.rect(falls.x+3,falls.y,5,71,'#a3e0d9');
    for(let i=0;i<5;i++)this.rect(falls.x-14+(i%3)*8,falls.y+(t*26+i*15)%68,3,7,'#d2f0e2');
    this.rect(falls.x-20,falls.y+67,38,4,'#d1e9d4');
    // Trees and props are sorted by depth along with the couriers.
    const props=[{x:-3,y:-1,draw:()=>this.tree(-3,-1)},{x:-1.5,y:-3,draw:()=>this.tree(-1.5,-3,.85)},{x:4,y:0,draw:()=>this.tree(4,0,.8)},{x:1,y:4,draw:()=>this.tree(1,4,.65)},{x:-5,y:0,draw:()=>this.shrub(-5,0)},{x:4,y:-2,draw:()=>this.shrub(4,-2)},{x:-2,y:3,draw:()=>this.flowers(-2,3)},{x:3,y:1,draw:()=>this.flowers(3,1)},{x:-4,y:-1,draw:()=>this.flowers(-4,-1)},{x:2,y:-2,draw:()=>this.portal(2,-2)},{x:-8,y:1,draw:()=>this.server(-8,1)},{x:-3,y:1,draw:()=>this.sign(-3,1,'YOUR FILES')}];
    const route=[[-5,2],[-1,2],[2,2],[2,-1]];
    const moving=this.mode==='idle'||this.mode==='charge';
    const progress=(t*(this.mode==='charge'?.18:.055))%1;
    const main=moving?this.pathAt(route,progress):{x:-.5,y:1.6};
    props.push({...main,draw:()=>this.mascot(main.x,main.y,this.mode,132)});
    props.push({x:-4,y:.4,draw:()=>this.mascot(-4,.4,'code',98,2)});
    props.push({x:3.3,y:.3,draw:()=>this.mascot(3.3,.3,'store',100,4)});
    props.push({x:0,y:3.5,draw:()=>this.mascot(0,3.5,'sleep',88,1)});
    props.sort((a,b)=>a.x+a.y-b.x-b.y);props.forEach(p=>p.draw());
    if(this.mode==='store'||this.mode==='charge')for(let i=0;i<4;i++){const q=(t*.14+i*.25)%1,p=this.pathAt(route,q);this.trailPacket(p.x,p.y,22+Math.sin(q*Math.PI)*24,3);}
    const marker=this.project(-8,1,82);this.label(marker.x,marker.y,this.mode==='store'?'DATA OUTPOST':'THE OUTPOST');
    // Ambient butterflies.
    for(let i=0;i<3;i++){const p=this.project(-4+i*3,3-i,32+Math.sin(t*2+i)*6);const dx=Math.sin(t+i)*12;this.rect(p.x+dx,p.y,3,3,'#f3df9e');this.rect(p.x+dx+4,p.y+(Math.sin(t*10)>0?-2:2),4,3,'#f3df9e');}
    this.bursts=this.bursts.filter(b=>t-b.born<3||this.paused);
    this.bursts.forEach(b=>{const age=Math.min(t-b.born,2.9);for(let i=0;i<8;i++){const angle=i/8*Math.PI*2,dist=12+age*35;this.rect(b.x+Math.cos(angle)*dist,b.y+Math.sin(angle)*dist-age*8,4,4,i%2?'#f7f5bd':'#65cce0');}c.save();c.translate(b.x,b.y-age*10);this.rect(-31,-38,62,24,'#fbfcef');this.rect(-4,-14,8,5,'#fbfcef');c.fillStyle='#5e8055';c.font='bold 10px monospace';c.textAlign='center';c.fillText(['HELLO!','NICE FILES.','LET’S BUILD!'][b.variant],0,-22);c.restore();});
  }
  frame(now){const dt=this.last?Math.min((now-this.last)/1000,.05):0;this.last=now;if(!this.paused&&this.visible&&!document.hidden){this.time+=dt;this.draw();}else if(this.time===0)this.draw();requestAnimationFrame(this.frame);}
  setMode(mode){if(!['idle','charge','code','store','cool','sleep','idea'].includes(mode))return;this.mode=mode;this.time=0;this.bursts=[];this.draw();}
  setPaused(paused){this.paused=paused;this.draw();}
}
