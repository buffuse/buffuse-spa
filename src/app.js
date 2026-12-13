// Product configuration. Leave empty until a real registration service exists.
const CONFIG = { accessEndpoint: '' };
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let paused = reducedMotion.matches;
let toastTimer, currentPattern = 'pubsub', tick = 0, currentPage = '';
let requestDraft = null;
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const world = new BuffuseWorld($('#world-canvas'), {
  reducedMotion: reducedMotion.matches,
  onHello: () => toast('Buff says: More chunks!')
});
world.night = true;
const blockworks = new BuffBlockworks($('#blockworks-canvas'),{
  reducedMotion:reducedMotion.matches,
  onUpdate:info=>{$('#blocks-placed').textContent=String(info.placed);$('#chunks-shipped').textContent=String(info.shipped);$('#blockworks-status').textContent=info.status;}
});
$('#block-drop').addEventListener('click',()=>blockworks.drop());
$('#block-rotate').addEventListener('click',()=>blockworks.rotate());
$('#block-reset').addEventListener('click',()=>blockworks.reset());
function toast(message, title='A LITTLE MESSAGE FROM BUFF') {
  const element=$('#toast'); element.replaceChildren();
  const strong=document.createElement('strong'); strong.textContent=title;
  element.append(strong,document.createTextNode(message));element.classList.add('visible');
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>element.classList.remove('visible'),3400);
}
function particles(x,y){
  if(paused||reducedMotion.matches)return;
  for(let i=0;i<8;i++){const p=document.createElement('i');p.className='pixel-particle';p.style.left=x+'px';p.style.top=y+'px';p.style.setProperty('--dx',(Math.cos(i*Math.PI/4)*(30+Math.random()*30))+'px');p.style.setProperty('--dy',(Math.sin(i*Math.PI/4)*40-15)+'px');p.style.background=['#f26b5b','#fcdb05','#75ad4f','#4aedd9'][i%4];$('#particle-layer').append(p);setTimeout(()=>p.remove(),750);}
}
function charge(){
  if(paused||reducedMotion.matches){toast('Buff is ready to build.');return;}
  const overlay=$('#charge-overlay');overlay.classList.remove('charging');void overlay.offsetWidth;overlay.classList.add('charging');setTimeout(()=>overlay.classList.remove('charging'),1800);
}
function setPaused(value){
  paused=value;world.setPaused(value);blockworks.setPaused(value);document.body.classList.toggle('motion-paused',value);
  const button=$('#motion-toggle');button.setAttribute('aria-pressed',String(value));button.setAttribute('aria-label',value?'Play animations':'Pause animations');button.textContent=value?'Play motion':'Pause motion';
}
setPaused(paused);
$('#motion-toggle').addEventListener('click',()=>setPaused(!paused));
reducedMotion.addEventListener('change',event=>setPaused(event.matches));
document.addEventListener('click',event=>{
  const control=event.target.closest('[data-buff],.charge-trigger');if(!control)return;const r=control.getBoundingClientRect();particles(event.detail?event.clientX:r.x+r.width/2,event.detail?event.clientY:r.y+r.height/2);
});
const lines=['Ingesting!','More chunks!','Let’s build something.','One little block at a time.','Replicating…','Got a new idea?'];
$$('[data-buff]').forEach(button=>button.addEventListener('click',()=>{
  button.classList.remove('jump');void button.offsetWidth;if(!paused)button.classList.add('jump');
  const existing=button.querySelector('.speech');const speech=existing||document.createElement('span');speech.className='speech pixel-label';speech.textContent=lines[Math.floor(Math.random()*lines.length)];if(!existing)button.append(speech);setTimeout(()=>{if(!existing)speech.remove();else speech.textContent='Let’s build something.';},2500);
}));
$$('.charge-trigger').forEach(button=>button.addEventListener('click',charge));
const konami=['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];let konamiIndex=0;
document.addEventListener('keydown',event=>{
  if(event.target.matches('input,textarea,select')||event.ctrlKey||event.metaKey||event.altKey)return;
  const key=event.key.length===1?event.key.toLowerCase():event.key;
  if(key===konami[konamiIndex]){konamiIndex++;if(konamiIndex===konami.length){charge();toast('Buff unlocked maximum buffalo.','SECRET ACHIEVEMENT');konamiIndex=0;}}else konamiIndex=key===konami[0]?1:0;
});
// A compact top bar becomes an accessible full-screen navigation on mobile.
const menuToggle=$('#menu-toggle');
function setMenu(open){
  document.body.classList.toggle('menu-open',open);
  menuToggle.setAttribute('aria-expanded',String(open));
  menuToggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');
  $('#content').inert=open;$('.night-footer').inert=open;
}
menuToggle.addEventListener('click',()=>setMenu(menuToggle.getAttribute('aria-expanded')!=='true'));
window.addEventListener('resize',()=>{if(innerWidth>760)setMenu(false);});
document.addEventListener('keydown',event=>{
  if(menuToggle.getAttribute('aria-expanded')!=='true')return;
  if(event.key==='Escape'){setMenu(false);menuToggle.focus();}
  if(event.key==='Tab'){
    const items=[menuToggle,...$$('#site-nav a')],i=items.indexOf(document.activeElement);
    if(event.shiftKey&&(i===0||i===-1)){event.preventDefault();items.at(-1).focus();}
    else if(!event.shiftKey&&i===items.length-1){event.preventDefault();menuToggle.focus();}
  }
});
$$('#site-nav a').forEach(link=>link.addEventListener('click',()=>setMenu(false)));
// Accessible hash routing; fragment anchors such as #content remain usable.
const pageTitles={patterns:'Different ways to talk. One shared world.',home:'One backbone for systems and agents.',scale:'From one chunk to the whole world.',agents:'Every way agents talk.',docs:'Your first building block.',pricing:'Choose your mode.',access:'Request Early Access'};
function route(focus=false){
  if(location.hash&&!location.hash.startsWith('#/'))return;
  const requested=(location.hash.slice(2).split('?')[0]||'home');const name=pageTitles[requested]?requested:'home';
  const changed=name!==currentPage;currentPage=name;
  $$('[data-page]').forEach(page=>{const show=page.dataset.page===name;page.hidden=!show;page.classList.toggle('entering',show);});
  $$('[data-route]').forEach(link=>{const active=link.dataset.route===name;link.classList.toggle('active',active);if(active)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');});
  document.title='Buffuse — '+pageTitles[name];
  if(focus&&changed){window.scrollTo({top:0,behavior:'instant'});const heading=$('[data-page="'+name+'"] h1');heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true});}
  setMenu(false);
}
window.addEventListener('hashchange',()=>route(true));route();
$$('[data-scroll]').forEach(link=>link.addEventListener('click',event=>{
  event.preventDefault();const destination=link.getAttribute('href');
  if(location.hash!==destination){history.pushState(null,'',destination);route(false);}
  const target=document.getElementById(link.dataset.scroll);target?.scrollIntoView({behavior:paused?'instant':'smooth',block:'start'});
}));
window.addEventListener('popstate',()=>route(true));
// Pattern demonstrations use pseudocode, not invented API endpoints.
const patterns={
 queue:{kicker:'QUEUES · COMING SOON',title:'One task. One worker at a time.',description:'A competing-consumer queue is planned: a worker claims a task, acknowledges success, or makes it available for retry. This does not promise exactly-once side effects.',code:'# ILLUSTRATIVE · ROADMAP\nclaim(task) → process(task)\nack(task) or retry(task)',pose:'charge'},
 pubsub:{kicker:'PUB/SUB',title:'One event. Everyone in the loop.',description:'Publish an event. Independent subscribers receive it for their own applications and reactions.',code:'# ILLUSTRATIVE · PSEUDOCODE\npublish(topic, event)\nsubscribers.receive(event)',pose:'idle'},
 stream:{kicker:'STREAMING',title:'Query data while it moves.',description:'A continuous flow of events passes through a transformation. Keep the events your application needs.',code:'-- ILLUSTRATIVE · CONFIRM SYNTAX\nSELECT * FROM events\nWHERE useful = true;',pose:'code'},
 batch:{kicker:'BATCHING',title:'A little patience. A useful batch.',description:'Gather events and land a batch in Iceberg. Exactly-once refers to the Iceberg write path, not every possible application side effect.',code:'# ILLUSTRATIVE · PSEUDOCODE\ncollect(events) → batch\ncommit_to_iceberg(batch)',pose:'store'},
 workflow:{kicker:'WORKFLOWS · COMING SOON',title:'A plan that can pick up again.',description:'Durable multi-step orchestration is a roadmap goal: sequence steps, wait for a result, and retry after failures.',code:'# ILLUSTRATIVE · ROADMAP\ningest → transform → wait\nretry → store → complete',pose:'idea'}
};
const node=(label,content='▣',extra='')=>'<div class="flow-box '+extra+'"><div class="flow-node">'+content+'</div><span class="pixel-label">'+label+'</span></div>';
const buffNode=()=>'<div class="flow-box"><div class="flow-node buff-node"><span class="mascot pose-'+patterns[currentPattern].pose+'" aria-hidden="true"></span></div><span class="pixel-label">BUFFUSE</span></div>';
const rail=()=>'<div class="flow-rail" aria-hidden="true"></div>';
function renderPattern(key,focus=false){
  if(!patterns[key])return;currentPattern=key;tick=0;
  $$('[data-pattern]').forEach(button=>{const selected=button.dataset.pattern===key;button.setAttribute('aria-selected',String(selected));button.tabIndex=selected?0:-1;if(selected&&focus)button.focus();});
  const p=patterns[key];$('#pattern-content').setAttribute('aria-labelledby','tab-'+key);$('#pattern-kicker').textContent=p.kicker;$('#pattern-title').textContent=p.title;$('#pattern-description').textContent=p.description;$('#pattern-code').textContent=p.code;$('#pattern-playground').setAttribute('aria-label','Illustrative '+key+' animation');world.setMode(p.pose);
  let visual='';
  if(key==='pubsub'||key==='queue')visual=buffNode()+rail()+'<div class="receiver-group">'+[0,1,2].map(i=>node((key==='queue'?'WORKER ':'SUB ')+(i+1),'♟','receiver')).join('')+'</div>';
  if(key==='stream')visual=node('EVENTS','≋')+rail()+'<div class="flow-box"><div class="flow-node sql-node">SQL</div><span class="pixel-label">FILTER</span></div>'+rail()+node('MATCHES','✓','receiver');
  if(key==='batch')visual='<div class="flow-box"><div class="live-items" aria-hidden="true">'+Array.from({length:12},(_,i)=>'<i style="--i:'+i+'"></i>').join('')+'</div><div class="flow-node">▣</div><span class="pixel-label">COLLECT <span id="batch-size">0</span>/12</span></div>'+rail()+buffNode()+rail()+node('ICEBERG','▥','receiver');
  if(key==='workflow')visual=['INGEST','TRANSFORM','WAIT / RETRY','STORE'].map((name,i)=>node(name,'<span class="step-number">'+(i+1)+'</span>','workflow-step')+(i<3?rail():'')).join('');
  $('#pattern-playground').innerHTML=visual;stepPattern();
}
function stepPattern(){
  const receivers=$$('.receiver');receivers.forEach(r=>{r.classList.remove('lit');r.querySelector('.queue-ack')?.remove();});
  if(currentPattern==='pubsub'){receivers.forEach(r=>r.classList.toggle('lit',tick%2===0));$('#pattern-status').textContent='One event · three independent subscribers';}
  if(currentPattern==='queue'){const index=Math.floor(tick/2)%3;receivers[index]?.classList.add('lit');const ack=document.createElement('span');ack.className='queue-ack';ack.textContent=tick%2?'ACK ✓':'CLAIMED';receivers[index]?.append(ack);$('#pattern-status').textContent='Roadmap illustration · Worker '+(index+1)+(tick%2?' acknowledged the task':' claimed the task');}
  if(currentPattern==='stream'){receivers[0]?.classList.add('lit');$('#pattern-status').textContent='Illustration · events → SQL filter → matching events';}
  if(currentPattern==='batch'){const n=tick%14;$('#batch-size').textContent=String(Math.min(n,12));if(n>=12)receivers[0]?.classList.add('lit');$('#pattern-status').textContent=n>=12?'Illustration · batch committed to Iceberg':'Illustration · collecting '+n+' of 12 events';}
  if(currentPattern==='workflow'){const steps=$$('.workflow-step'),n=tick%7,index=n<2?n:n<5?2:3;steps.forEach((s,i)=>s.classList.toggle('lit',i<=index));$('#pattern-status').textContent='Roadmap illustration · '+['ingest','transform','waiting for a result','step failed; retry pending','retry succeeds','store','complete'][n];}
  tick++;
}
$$('[data-pattern]').forEach(button=>button.addEventListener('click',()=>renderPattern(button.dataset.pattern)));
function keyboardTabs(container,selector,activate){container.addEventListener('keydown',event=>{const buttons=[...container.querySelectorAll(selector)],i=buttons.indexOf(event.target);if(i<0)return;let next;if(event.key==='ArrowRight')next=(i+1)%buttons.length;else if(event.key==='ArrowLeft')next=(i-1+buttons.length)%buttons.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=buttons.length-1;else return;event.preventDefault();activate(buttons[next]);});}
keyboardTabs($('.pattern-tabs'),'[data-pattern]',button=>renderPattern(button.dataset.pattern,true));renderPattern('pubsub');
$$('[data-open-pattern]').forEach(link=>link.addEventListener('click',event=>{
  event.preventDefault();
  if(location.hash!=='#/patterns'){history.pushState(null,'','#/patterns');route(true);}
  renderPattern(link.dataset.openPattern);
  const heading=$('#patterns-title');heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true});
}));
setInterval(()=>{if(!paused&&!document.hidden&&currentPage==='patterns')stepPattern();},850);
let moodIndex=0;const moods=['idle','charge','code','store','cool','sleep','idea'];$('[data-cycle-mood]').addEventListener('click',()=>{const mood=moods[++moodIndex%moods.length];world.setMode(mood);toast('Buff’s mood: '+mood);});
// Short typewriter scenes. Reduced-motion mode shows their complete text.
const typingScenes=[
 {element:$('#hero-terminal'),text:'buffuse dev',position:0,hold:0},
 {element:$('#coding-demo'),text:'$ buffuse dev\n# illustrative pipeline config\nsource → transform → iceberg\n> Pipeline loaded.',position:0,hold:0},
 {element:$('#sql-demo'),text:'-- ILLUSTRATIVE · CONFIRM SYNTAX\nSELECT * FROM events\nWHERE useful = true;\n> example result: 3 items',position:0,hold:0}
];
function finishTyping(){typingScenes.forEach(scene=>{scene.element.textContent=scene.text;scene.position=scene.text.length;});}
if(reducedMotion.matches)finishTyping();
setInterval(()=>{if(paused||document.hidden||currentPage!=='home')return;typingScenes.forEach(scene=>{if(scene.position<scene.text.length){scene.position+=2;scene.element.textContent=scene.text.slice(0,scene.position);}else if(++scene.hold>45){scene.position=0;scene.hold=0;if(scene.alternatives){scene.alternativeIndex=(scene.alternativeIndex+1)%scene.alternatives.length;scene.text=scene.alternatives[scene.alternativeIndex];}}});},90);
reducedMotion.addEventListener('change',event=>{if(event.matches)finishTyping();});
// Building blocks stack as their scene enters view; no scale claims are implied.
const blockNames=['Kafka','MQTT','HTTP','SQL','Iceberg','Replica'];$('#stack-blocks').innerHTML=blockNames.map(name=>'<span class="stack-block">'+name+'</span>').join('');
let stackStarted=false;
const stackObserver=new IntersectionObserver(entries=>{if(!entries.some(entry=>entry.isIntersecting)||stackStarted)return;stackStarted=true;const blocks=$$('.stack-block');if(paused){blocks.forEach(b=>b.classList.add('placed'));$('#stack-count').textContent='6';return;}blocks.forEach((block,i)=>setTimeout(()=>{block.classList.add('placed');$('#stack-count').textContent=String(i+1);},i*350));},{threshold:.2});stackObserver.observe($('.stack-scene'));
// Up to five scroll achievements, stored only for this visit.
const achievementNames=['Found your first pattern','Explored the world','Crafted a pipeline','Met the whole herd','Ready to build'];const unlocked=new Set();
$('#achievement-items').innerHTML=achievementNames.map((name,i)=>'<span title="'+name+' — locked" aria-label="'+name+' — locked" data-achievement="'+i+'">?</span>').join('');
const achievementTargets=[$('#patterns'),$('.world-peek'),$('.recipe'),$('.achievement-gallery'),$('.cta-band')];
const achievementObserver=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;const index=achievementTargets.indexOf(entry.target);if(index<0||unlocked.has(index))continue;unlocked.add(index);const item=$('[data-achievement="'+index+'"]');item.textContent=['▣','✦','⚒','♥','✓'][index];item.classList.add('unlocked');item.title=achievementNames[index]+' — unlocked';item.setAttribute('aria-label',item.title);toast(achievementNames[index],'ACHIEVEMENT UNLOCKED');achievementObserver.unobserve(entry.target);}},{threshold:.3});achievementTargets.forEach(target=>achievementObserver.observe(target));
$('#show-stickers').addEventListener('click',()=>{const gallery=$('#sticker-gallery');gallery.hidden=!gallery.hidden;$('#show-stickers').textContent=gallery.hidden?'View the sticker sheet':'Hide the sticker sheet';$('#show-stickers').setAttribute('aria-expanded',String(!gallery.hidden));});$('#show-stickers').setAttribute('aria-expanded','false');$('#show-stickers').setAttribute('aria-controls','sticker-gallery');
// SCALE: a deliberately non-numeric performance illustration.
function renderScale(){const count=Number($('#node-slider').value);$('#node-count').textContent=count===12?'N nodes · illustrated':count+' node'+(count===1?'':'s');$('#boss-fill').style.width=(count/12*100)+'%';$('#boss-label').textContent=count===1?'LOCAL WORLD':count<5?'WORLD GROWING':'SCALE AMBITION';let html='<span class="region-label">LOCAL WORLD</span><span class="region-label">REGION B · ROADMAP</span><span class="region-label">REGION C · ROADMAP</span>';for(let i=0;i<count;i++){const region=Math.floor(i/4),within=i%4,left=11+region*30+(within%2)*9,top=90+Math.floor(within/2)*85;html+='<span class="map-node replica" style="left:'+left+'%;top:'+top+'px" aria-hidden="true"></span><span class="map-node" style="left:'+left+'%;top:'+top+'px" aria-label="Illustrative node '+(i+1)+'">'+(i+1)+'</span>';}html+='<i class="map-data" aria-hidden="true"></i>';$('#scale-map').innerHTML=html;$('#scale-map').setAttribute('aria-label',count+' illustrative nodes and ghost replicas. Additional regions are roadmap concepts.');}
$('#node-slider').addEventListener('input',renderScale);renderScale();
// AGENTS: explicit API placeholders rather than made-up routes.
const examples={python:'# ILLUSTRATIVE — confirm API and payload contract\nimport os\n\npublish_url = os.environ["BUFFUSE_PUBLISH_URL"]\nsubscribe_url = os.environ["BUFFUSE_SUBSCRIBE_URL"]\n\n# TODO: obtain exact URLs, auth and schema with access.\n# Publish an agent event using the confirmed contract.\n# Subscribe using the confirmed transport and semantics.',typescript:'// ILLUSTRATIVE — confirm API and payload contract\nconst publishUrl = process.env.BUFFUSE_PUBLISH_URL;\nconst subscribeUrl = process.env.BUFFUSE_SUBSCRIBE_URL;\n\n// TODO: obtain exact URLs, auth and schema with access.\n// Publish an agent event using the confirmed contract.\n// Subscribe using the confirmed transport and semantics.',curl:'# ILLUSTRATIVE — confirm API, auth and payload contract\n# Set these to the exact URLs supplied with access.\n: "${BUFFUSE_PUBLISH_URL:?Provide confirmed publish URL}"\n: "${BUFFUSE_SUBSCRIBE_URL:?Provide confirmed subscribe URL}"\n\n# TODO: add the confirmed request method, headers and body.\n# No publish/subscribe endpoint is invented in this example.'};
function setLanguage(language,focus=false){$('#agent-example').textContent=examples[language];$('#agent-example').setAttribute('aria-labelledby','code-'+language);$$('[data-language]').forEach(button=>{const selected=button.dataset.language===language;button.setAttribute('aria-selected',String(selected));button.tabIndex=selected?0:-1;if(selected&&focus)button.focus();});}
$$('[data-language]').forEach(button=>button.addEventListener('click',()=>setLanguage(button.dataset.language)));keyboardTabs($('.code-tabs'),'[data-language]',button=>setLanguage(button.dataset.language,true));setLanguage('python');
// Copy helper also works from file:// when the Clipboard API isn't available.
async function copyText(text){try{await navigator.clipboard.writeText(text);return true;}catch{const area=document.createElement('textarea');area.value=text;area.style.position='fixed';area.style.opacity='0';document.body.append(area);area.select();const success=document.execCommand('copy');area.remove();return success;}}
$('#copy-command').addEventListener('click',async event=>{const button=event.currentTarget;if(await copyText($('#quickstart-code').textContent)){button.textContent='Copied!';toast('Quickstart copied.');setTimeout(()=>button.textContent='Copy',2000);}else toast('Select the quickstart text to copy it.');});
// ACCESS: never display a successful registration without a real successful POST.
if(CONFIG.accessEndpoint){$('#form-notice').textContent='Submit your details to request early access.';$('#submit-access').textContent='Request Early Access';}
$('#access-form').addEventListener('submit',async event=>{
  event.preventDefault();const form=event.currentTarget;if(!form.reportValidity())return;
  const data=Object.fromEntries(new FormData(form));Object.keys(data).forEach(key=>data[key]=String(data[key]).trim());
  if(!data.company){$('#company').setCustomValidity('Enter a company or project name.');$('#company').reportValidity();return;}
  const result=$('#form-result'),button=$('#submit-access');
  if(!CONFIG.accessEndpoint){requestDraft=data;result.textContent='Request draft prepared. Nothing was sent. Download it for now; registration opens when the submission service is connected.';$('#download-request').hidden=false;toast('Draft ready. No registration was sent.','REQUEST PREPARED');return;}
  button.disabled=true;button.textContent='Sending…';result.textContent='';
  try{const response=await fetch(CONFIG.accessEndpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});if(!response.ok)throw new Error('Registration failed');result.textContent='Request received. You’ve joined the early-access waitlist.';toast('Joined the world!','ACHIEVEMENT UNLOCKED');form.reset();$('#download-request').hidden=true;}catch{result.textContent='Your request could not be sent. Please try again later. Your entries are still here.';}finally{button.disabled=false;button.textContent='Request Early Access';}
});
$('#company').addEventListener('input',()=>$('#company').setCustomValidity(''));
$('#download-request').addEventListener('click',()=>{if(!requestDraft)return;const text='BUFFUSE EARLY ACCESS REQUEST DRAFT — NOT SUBMITTED\n\n'+Object.entries(requestDraft).map(([key,value])=>key+': '+value).join('\n\n');const url=URL.createObjectURL(new Blob([text],{type:'text/plain'})),a=document.createElement('a');a.href=url;a.download='buffuse-access-request.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);});
$('#year').textContent=new Date().getFullYear();
