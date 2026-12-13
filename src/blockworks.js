// Buff's Blockworks: an original product illustration with falling data blocks.
export class BuffBlockworks {
  constructor(canvas,{reducedMotion=false,onUpdate=()=>{}}={}){
    this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});
    canvas.width=1100;canvas.height=500;this.ctx.imageSmoothingEnabled=false;
    this.cols=10;this.rows=9;this.cell=34;this.gx=388;this.gy=70;
    this.time=0;this.last=0;this.visible=true;this.paused=reducedMotion;this.reducedMotion=reducedMotion;this.onUpdate=onUpdate;this.atlas=null;
    this.kinds=[{name:'Pub/Sub',color:'#e69571'},{name:'Streaming',color:'#77b7ac'},{name:'Batching',color:'#b3ca75'},{name:'Queues · coming soon',color:'#b29ac9'},{name:'Workflows · coming soon',color:'#d0b779'}];
    this.shapes=[[[0,0],[1,0],[2,0],[3,0]],[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[2,0],[1,1]],[[0,0],[0,1],[1,1],[2,1]],[[0,0],[1,0],[1,1],[2,1]]];
    this.observer=new IntersectionObserver(([entry])=>{this.visible=entry.isIntersecting;},{rootMargin:'100px'});this.observer.observe(canvas);
    if(typeof Image!=='undefined'){const image=new Image();image.onload=()=>{this.atlas=image;this.draw();};image.src='assets/buffuse-mascot-atlas.png';}
    canvas.addEventListener('keydown',event=>{if(['ArrowLeft','ArrowRight','ArrowUp',' '].includes(event.key))event.preventDefault();if(event.key==='ArrowLeft')this.move(-1);if(event.key==='ArrowRight')this.move(1);if(event.key==='ArrowUp')this.rotate();if(event.key===' ')this.drop();});
    canvas.addEventListener('pointerdown',event=>{const r=canvas.getBoundingClientRect(),x=(event.clientX-r.left)/r.width*canvas.width;if(x<330){this.helloUntil=this.time+2.5;this.draw();}});
    this.resize=()=>{const width=canvas.getBoundingClientRect().width;if(!width)return;this.mobile=width<650;canvas.width=this.mobile?700:1100;canvas.height=this.mobile?620:500;this.gx=this.mobile?330:388;this.ctx.imageSmoothingEnabled=false;if(this.board)this.draw();};
    if(typeof window!=='undefined')window.addEventListener('resize',this.resize);
    this.resize();
    this.reset();this.frame=this.frame.bind(this);requestAnimationFrame(this.frame);
  }
  shade(hex,amount){return '#'+[1,3,5].map(i=>Math.max(0,Math.min(255,parseInt(hex.slice(i,i+2),16)+amount)).toString(16).padStart(2,'0')).join('');}
  rect(x,y,w,h,color){this.ctx.fillStyle=color;this.ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
  poly(points,color){const c=this.ctx;c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(Math.round(x),Math.round(y)):c.moveTo(Math.round(x),Math.round(y)));c.closePath();c.fill();}
  text(text,x,y,color='#b5c8a9',size=10,align='left'){const c=this.ctx;c.fillStyle=color;c.font=`${size}px monospace`;c.textAlign=align;c.fillText(text,Math.round(x),Math.round(y));}
  tile(x,y,size,color,alpha=1){const c=this.ctx;c.save();c.globalAlpha=alpha;this.rect(x+1,y+1,size-2,size-2,this.shade(color,-38));this.rect(x+2,y+2,size-5,size-5,color);this.rect(x+2,y+2,size-5,4,this.shade(color,28));this.rect(x+2,y+2,4,size-5,this.shade(color,15));this.rect(x+size-7,y+6,3,size-10,this.shade(color,-18));this.rect(x+8,y+9,4,3,this.shade(color,10));c.restore();}
  fits(cells,x,y,board=this.board){return cells.every(([cx,cy])=>{const px=x+cx,py=y+cy;return px>=0&&px<this.cols&&py<this.rows&&(py<0||board[py][px]===null);});}
  rotated(cells){const result=cells.map(([x,y])=>[-y,x]),mx=Math.min(...result.map(p=>p[0])),my=Math.min(...result.map(p=>p[1]));return result.map(([x,y])=>[x-mx,y-my]);}
  landing(cells,x){let y=-4;while(this.fits(cells,x,y+1))y++;return y;}
  bestPlacement(shape){let best=null,cells=shape;for(let r=0;r<4;r++){const width=Math.max(...cells.map(p=>p[0]))+1;for(let x=0;x<=this.cols-width;x++){const y=this.landing(cells,x);if(y<0)continue;const trial=this.board.map(row=>row.slice());cells.forEach(([cx,cy])=>trial[y+cy][x+cx]=0);const complete=trial.filter(row=>row.every(v=>v!==null)).length;let holes=0,heights=[];for(let col=0;col<this.cols;col++){let top=this.rows;for(let row=0;row<this.rows;row++){if(trial[row][col]!==null)top=Math.min(top,row);else if(top<this.rows)holes++;}heights.push(this.rows-top);}let bump=0;for(let i=1;i<heights.length;i++)bump+=Math.abs(heights[i]-heights[i-1]);const score=complete*140-holes*24-heights.reduce((a,b)=>a+b,0)-bump*2;if(!best||score>best.score)best={score,x,cells:cells.map(p=>p.slice())};}cells=this.rotated(cells);}return best||{x:3,cells:shape.map(p=>p.slice())};}
  reset(){this.board=Array.from({length:this.rows},()=>Array(this.cols).fill(null));for(let x=0;x<this.cols;x++)if(x<3||x>6)this.board[8][x]=x%3;this.placed=0;this.shipped=0;this.sequence=0;this.clearing=null;this.particles=[];this.helloUntil=0;this.shipUntil=0;this.spawn();this.draw();}
  spawn(){const kind=this.sequence%5,shape=this.shapes[this.sequence%this.shapes.length];const best=this.bestPlacement(shape);this.current={kind,cells:best.cells,x:best.x,y:-2};this.sequence++;this.fallClock=0;this.carryStart=this.time;this.status='Buff is bringing a '+this.kinds[kind].name+' block.';this.update();}
  update(){this.onUpdate({placed:this.placed,shipped:this.shipped,status:this.status});}
  move(direction){if(this.clearing)return false;const p=this.current;if(this.fits(p.cells,p.x+direction,p.y)){p.x+=direction;this.status='Your placement. Buff’s next building block.';this.update();this.draw();return true;}return false;}
  rotate(){if(this.clearing)return false;const p=this.current,cells=this.rotated(p.cells);for(const kick of [0,-1,1,-2,2])if(this.fits(cells,p.x+kick,p.y)){p.cells=cells;p.x+=kick;this.draw();return true;}return false;}
  drop(){if(this.clearing){this.finishClear();return;}const p=this.current;while(this.fits(p.cells,p.x,p.y+1))p.y++;this.lock();this.draw();}
  lock(){const p=this.current;if(p.cells.some(([,y])=>p.y+y<0)){this.board=Array.from({length:this.rows},()=>Array(this.cols).fill(null));this.status='A fresh chunk. A new world to build.';this.spawn();return;}
    for(const [x,y]of p.cells){this.board[p.y+y][p.x+x]=p.kind;const px=this.gx+(p.x+x+.5)*this.cell,py=this.gy+(p.y+y+.5)*this.cell;for(let i=0;i<5;i++)this.particles.push({x:px,y:py,vx:Math.cos(i*1.3)*20,vy:-15-Math.sin(i)*10,born:this.time,color:this.kinds[p.kind].color});}
    this.placed++;const rows=[];this.board.forEach((row,i)=>{if(row.every(v=>v!==null))rows.push(i);});
    if(rows.length){this.clearing={rows,until:this.time+.55};this.status='A complete row! Buff is shipping an Iceberg chunk.';this.update();if(this.paused)this.finishClear();}else this.spawn();
  }
  finishClear(){if(!this.clearing)return;const cleared=this.clearing.rows.length;this.board=this.board.filter((_,i)=>!this.clearing.rows.includes(i));while(this.board.length<this.rows)this.board.unshift(Array(this.cols).fill(null));this.shipped+=cleared;this.shipUntil=this.time+2.5;this.clearing=null;this.spawn();this.status='Chunk shipped to Iceberg — illustrative, not live data.';this.update();}
  step(dt){this.time+=dt;if(this.clearing){if(this.time>=this.clearing.until)this.finishClear();return;}this.fallClock+=dt;if(this.fallClock>.27&&this.time-this.carryStart>.65){this.fallClock=0;const p=this.current;if(this.fits(p.cells,p.x,p.y+1))p.y++;else this.lock();}}
  drawTerrain(){
    for(let i=0;i<30;i++){const x=(i*173+37)%1100,y=28+(i*53)%180;this.rect(x,y,2,2,i%3?'#5c6e4a':'#9a9562');}
    // Hand-built voxel islands, grass caps and a timber conveyor.
    this.poly([[35,379],[195,315],[365,383],[205,450]],'#5a7142');this.poly([[35,379],[205,450],[205,472],[35,402]],'#745d40');this.poly([[205,450],[365,383],[365,408],[205,472]],'#514e35');
    for(let x=0;x<5;x++)for(let y=0;y<4;y++){const px=190+(x-y)*32,py=329+(x+y)*13;this.poly([[px,py],[px+32,py+13],[px,py+26],[px-32,py+13]],(x+y)%2?'#7b8b51':'#6c7f47');if((x+y)%3===0)this.rect(px-3,py+10,3,2,'#9baf66');}
    this.rect(77,262,12,82,'#715438');this.poly([[39,260],[90,238],[137,258],[87,281]],'#7c9657');this.poly([[39,260],[87,281],[87,306],[39,284]],'#4d6839');this.poly([[87,281],[137,258],[137,284],[87,306]],'#3c592f');this.poly([[50,236],[90,219],[127,235],[87,253]],'#8da86a');this.poly([[50,236],[87,253],[87,276],[50,258]],'#638247');this.poly([[87,253],[127,235],[127,258],[87,276]],'#4d6e38');
    this.ctx.save();if(this.mobile)this.ctx.translate(-570,130);
    this.poly([[795,379],[910,333],[1055,390],[937,441]],'#6b7c48');this.poly([[795,379],[937,441],[937,465],[795,405]],'#705b40');this.poly([[937,441],[1055,390],[1055,415],[937,465]],'#4c5036');this.ctx.restore();
    for(let i=0;i<7;i++){const x=277+i*17,y=392-i*1.7;this.rect(x,y,14,7,'#90764c');this.rect(x,y+7,14,4,'#58482e');}
    if(!this.mobile)for(let i=0;i<6;i++)this.rect(750+i*14,386,10,5,'#8f794b');
    this.text('BUFF’S BUILD SITE',195,463,'#a4b082',9,'center');this.text('ICEBERG OUTPOST',this.mobile?358:928,this.mobile?593:463,'#a4b082',9,'center');
  }
  drawBuff(){const c=this.ctx,carry=Math.min(1,(this.time-this.carryStart)/.65),x=181+carry*35,bob=this.paused?0:Math.sin(this.time*9)*3;this.rect(x-37,385,75,5,'#253623');if(this.atlas){const sw=this.atlas.width/4,sh=this.atlas.height/2,frame=this.time<this.helloUntil?6:this.time<this.shipUntil?4:0;c.imageSmoothingEnabled=false;c.drawImage(this.atlas,(frame%4)*sw,Math.floor(frame/4)*sh,sw,sh,x-82,247+bob,164,164);}const kind=this.kinds[this.current.kind];this.tile(x+30,337+bob,24,kind.color);if(this.time<this.helloUntil){this.rect(x-56,214,124,27,'#273e2b');this.text('LET’S BUILD!',x+6,232,'#e1e9c2',10,'center');}else{this.text('Buff carries.',181,201,'#c8d6ac',12,'center');this.text('You make it fit.',181,222,'#839c79',10,'center');}}
  drawOutpost(){const c=this.ctx;c.save();if(this.mobile)c.translate(-570,130);for(let i=0;i<3;i++){const x=891,y=341-i*29;this.rect(x,y,81,24,'#64798b');this.rect(x,y,81,5,'#a5bac4');this.rect(x+72,y+5,9,19,'#40586a');this.rect(x+9,y+10,5,5,i===2?'#c5ed83':'#a2c9bc');}const n=this.shipped;this.text(n?String(n)+' CHUNK'+(n===1?'':'S'):'READY FOR DATA',this.mobile?1120:931,this.mobile?360:234,'#b4ceaa',11,'center');
    if(this.time<this.shipUntil){const p=Math.min(1,1-(this.shipUntil-this.time)/2.5);this.tile(759+p*102,338-Math.sin(p*Math.PI)*45,22,'#b3ca75');this.text('CHUNK SHIPPED',this.mobile?1120:931,this.mobile?382:211,'#d0e7a5',9,'center');}
    if(this.atlas){const sw=this.atlas.width/4,sh=this.atlas.height/2;c.drawImage(this.atlas,3*sw,0,sw,sh,965,309,89,89);}c.restore();
  }
  draw(){const c=this.ctx;c.fillStyle='#14241b';c.fillRect(0,0,this.canvas.width,this.canvas.height);this.drawTerrain();this.rect(this.gx-10,this.gy-10,this.cols*this.cell+20,this.rows*this.cell+24,'#344630');this.rect(this.gx-6,this.gy-6,this.cols*this.cell+12,this.rows*this.cell+16,'#1b2c1e');this.rect(this.gx,this.gy,this.cols*this.cell,this.rows*this.cell,'#101d14');
    for(let y=0;y<this.rows;y++)for(let x=0;x<this.cols;x++){this.rect(this.gx+x*this.cell,this.gy+y*this.cell,this.cell-1,this.cell-1,'#18291b');const v=this.board[y][x];if(v!==null)this.tile(this.gx+x*this.cell,this.gy+y*this.cell,this.cell,this.kinds[v].color);}
    const p=this.current;if(!this.clearing){let landing=p.y;while(this.fits(p.cells,p.x,landing+1))landing++;for(const[x,y]of p.cells){if(landing+y>=0)this.tile(this.gx+(p.x+x)*this.cell,this.gy+(landing+y)*this.cell,this.cell,this.kinds[p.kind].color,.15);if(p.y+y>=0)this.tile(this.gx+(p.x+x)*this.cell,this.gy+(p.y+y)*this.cell,this.cell,this.kinds[p.kind].color);}}
    if(this.clearing){for(const row of this.clearing.rows){c.save();c.globalAlpha=.35+Math.sin(this.time*25)*.2;this.rect(this.gx,this.gy+row*this.cell,this.cols*this.cell,this.cell,'#e0f6b2');c.restore();}}
    this.text('THE NEXT BUILDING BLOCK',this.gx,31,'#8ba07b',9);this.text(this.kinds[p.kind].name.toUpperCase(),this.gx,49,'#cbd7b8',10);
    this.drawBuff();this.drawOutpost();
    this.particles=this.particles.filter(p=>this.time-p.born<.7);for(const part of this.particles){const age=this.time-part.born;c.save();c.globalAlpha=1-age/.7;this.rect(part.x+part.vx*age,part.y+part.vy*age+50*age*age,3,3,part.color);c.restore();}
    this.text('GHOST BLOCKS SHOW WHERE YOUR PIECE WILL LAND',this.gx+this.cols*this.cell/2,411,'#7c9271',7,'center');
  }
  setPaused(value){this.paused=value;this.draw();}
  frame(now){const dt=this.last?Math.min((now-this.last)/1000,.05):0;this.last=now;if(!this.paused&&this.visible&&!document.hidden){this.step(dt);this.draw();}requestAnimationFrame(this.frame);}
}
