'use strict';
const $=id=>document.getElementById(id), svg=$('map'), NS='http://www.w3.org/2000/svg';
const node=(n,a={},s)=>{const el=document.createElementNS(NS,n);for(const [k,v] of Object.entries(a))el.setAttribute(k,v);if(s!=null)el.textContent=s;return el};
const outline='M130 16H1180V199H1424V1068H130V559H255V330H130Z';
const points=[[255,315,675,332],[255,315,312,465],[255,530,278,570],[255,788,312,916],[600,16,675,225],[850,16,878,219],[972,16,980,221],[1125,129,1180,217],[850,208,977,221],[674,208,850,221],[480,405,494,569],[273,559,488,577],[600,485,622,916],[609,485,838,506],[775,316,849,570],[775,785,850,916],[1304,199,1424,935]];
svg.append(node('path',{d:outline,fill:'#fcfcf6',stroke:'#203d36','stroke-width':11,'stroke-linejoin':'round'}));
svg.append(node('path',{d:'M134 22H251V315H134ZM134 562H254V914H312V875H600V916H620V875H775V916H850V875H1305V1062H134Z',fill:'#cedfcd'}));
for(const [x1,y1,x2,y2] of points)svg.append(node('rect',{x:x1,y:y1,width:x2-x1,height:y2-y1,fill:'#2a4b42'}));
for(const [x,y,w,h] of [[1181,329,65,218],[1310,347,90,445],[716,66,119,114],[312,350,82,103],[577,427,199,57]])svg.append(node('rect',{x,y,width:w,height:h,rx:5,fill:'#d8d4c8',stroke:'#665f54','stroke-width':2}));
for(const [x1,y1,x2,y2] of [[255,49,255,229],[255,599,255,765],[319,879,590,879],[621,879,771,879],[854,879,1300,879]])svg.append(node('path',{d:`M${x1} ${y1}L${x2} ${y2}`,stroke:'#40918c','stroke-width':10,'stroke-linecap':'round'}));
for(const [x,y,name] of [[421,269,'BEDROOM 2'],[745,52,'BATH 2'],[925,46,'LAUNDRY'],[1066,103,'ENTRY'],[1110,280,'KITCHEN'],[985,525,'DINING'],[1065,813,'LIVING'],[723,762,'FLEX'],[426,623,'PRIMARY'],[419,364,'BATH 1'],[633,1030,'MAIN TERRACE']])svg.append(node('text',{x,y,'text-anchor':'middle',fill:'#27473d','font-family':'system-ui','font-size':33,'font-weight':700,'pointer-events':'none'},name));
svg.append(node('path',{d:'M170 1016v16m0-8h104m0-8v16',stroke:'#163933','stroke-width':4}),node('text',{x:222,y:993,'text-anchor':'middle',fill:'#163933','font-size':28,'font-family':'system-ui'},'1 m'));
const layer=node('g');svg.append(layer);
const templates={sofa:['Sofa',210,90,1010,645],dining:['Dining table',145,85,988,408],chair:['Chair',70,70,1160,733],bed:['Queen bed',155,205,455,746],console:['Console',125,36,708,545],outdoor:['Bistro table',58,58,1025,980]};
const id=()=>crypto.randomUUID?.()||Date.now()+'-'+Math.random().toString(16).slice(2);
const newItem=(key,updates={})=>{const [label,w,d,x,y]=templates[key];return {id:id(),label,w,d,x,y,r:0,...updates}};
const preset=name=>name==='empty'?[]:[newItem('sofa',name==='hosting'?{x:1090,y:704,w:228,r:90}:{}),newItem('dining',name==='hosting'?{w:172,d:92,x:995,r:90,y:397}:{}),newItem('bed'),newItem('bed',{label:'Guest bed',x:436,y:151,w:140,d:190}),newItem('outdoor'),newItem(name==='hosting'?'chair':'console',name==='hosting'?{x:955,y:674}:{} )];
const key='ciye204-layout-v1'; let layout='everyday', items=preset(layout), selected=null, drag=null;
const limit=(x,a,b)=>Math.min(b,Math.max(a,x));const fields=['w','d','x','y','r'];
function clean(input){if(!Array.isArray(input)||input.length>40)throw Error('Choose a valid layout with up to 40 pieces.');return input.map(o=>{if(!o||typeof o.label!=='string'||!fields.every(f=>typeof o[f]==='number'&&Number.isFinite(o[f]))||o.w<15||o.w>450||o.d<15||o.d>450||![0,90,180,270].includes(o.r))throw Error('That layout contains an invalid furniture item.');return {id:id(),label:o.label.trim().slice(0,50)||'Furniture',w:o.w,d:o.d,x:limit(o.x,145,1405),y:limit(o.y,34,1045),r:o.r}})}
try{const v=JSON.parse(localStorage.getItem(key));if(v){items=clean(v.items);layout=['everyday','hosting','empty','custom'].includes(v.layout)?v.layout:'custom'}}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify({layout,items}))}catch{}}
const status=message=>{$('planStatus').textContent=message};
function graphic(i){const g=node('g',{class:'item',tabindex:0,role:'button','aria-label':`${i.label}, ${i.w} by ${i.d} centimeters`,'aria-pressed':String(selected===i.id),'data-id':i.id});const w=i.w*1.04,d=i.d*1.04;g.append(node('rect',{x:-w/2,y:-d/2,width:w,height:d,rx:Math.min(13,w/3,d/3),fill:'#d8a282',stroke:'#784c37','stroke-width':2.8}));g.append(node('text',{'font-size':Math.min(27,Math.max(13,w/(i.label.length*.55))),transform:`rotate(${i.r===180?180:i.r===270?180:0})`},i.label));position(g,i);return g}
function position(g,i){g.setAttribute('transform',`translate(${i.x} ${i.y}) rotate(${i.r})`)}
function form(){const i=items.find(v=>v.id===selected);$('items').value=selected||'';$('edit').hidden=!i;if(i){$('label').value=i.label;$('width').value=i.w;$('depth').value=i.d}}
function buttons(){document.querySelectorAll('[data-preset]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.preset===layout)))}
function select(i,announce=true){selected=i?.id||null;for(const g of layer.children)g.setAttribute('aria-pressed',String(g.dataset.id===selected));form();if(announce)status(i?`${i.label}: ${i.w} × ${i.d} cm. Drag or use the arrow keys to move it.`:'Select a piece on the plan or in the list.')}
function render(){layer.replaceChildren(...items.map(graphic));$('items').replaceChildren(new Option('Select a piece',''),...items.map(i=>new Option(i.label,i.id)));buttons();form()}
function modified(){layout='custom';buttons();save()}
function assign(name){if(layout==='custom'&&items.length&&!confirm('Replace your edited layout? Export it first if you want to keep it.'))return;layout=name;items=preset(name);selected=null;render();save();select(null)}
document.querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=>assign(b.dataset.preset));
$('items').onchange=e=>select(items.find(i=>i.id===e.target.value));
function coords(e){const p=new DOMPoint(e.clientX,e.clientY);return p.matrixTransform(svg.getScreenCTM().inverse())}
layer.onpointerdown=e=>{const g=e.target.closest('.item');const i=items.find(i=>i.id===g?.dataset.id);if(!i||drag)return;const p=coords(e);select(i);drag={g,i,p,x:i.x,y:i.y,pointer:e.pointerId,moved:false};g.setPointerCapture(e.pointerId);e.preventDefault()};
layer.onpointermove=e=>{if(!drag||drag.pointer!==e.pointerId)return;const p=coords(e),dx=p.x-drag.p.x,dy=p.y-drag.p.y;if(Math.hypot(dx,dy)<6&&!drag.moved)return;drag.moved=true;drag.i.x=limit(drag.x+dx,145,1405);drag.i.y=limit(drag.y+dy,34,1045);position(drag.g,drag.i)};
for(const ev of ['pointerup','pointercancel','lostpointercapture'])layer.addEventListener(ev,e=>{if(!drag||drag.pointer!==e.pointerId)return;if(drag.moved)modified();drag=null});
layer.onkeydown=e=>{const g=e.target.closest('.item'),i=items.find(i=>i.id===g?.dataset.id);if(!i)return;const move={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(e.key==='Enter'||e.key===' '){e.preventDefault();select(i)}else if(move){e.preventDefault();select(i,false);i.x=limit(i.x+move[0]*10.4,145,1405);i.y=limit(i.y+move[1]*10.4,34,1045);position(g,i);modified();status(i.label+' moved 10 cm.')}};
$('edit').onsubmit=e=>{e.preventDefault();const i=items.find(v=>v.id===selected);if(!i)return;i.label=$('label').value.trim()||'Furniture';i.w=+$('width').value;i.d=+$('depth').value;modified();render();select(i)};
$('rotate').onclick=()=>{const i=items.find(v=>v.id===selected);if(!i)return;i.r=(i.r+90)%360;modified();render();status(i.label+' rotated 90°.');};
$('remove').onclick=()=>{items=items.filter(i=>i.id!==selected);selected=null;modified();render();$('items').focus();status('Piece removed.');};
$('add').onclick=()=>{if(items.length>=40){status('This layout already has 40 pieces.');return}const i=newItem($('template').value);items.push(i);modified();render();select(i)};
$('export').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify({version:1,unit:'Ciyé 204',items},null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='Ciye-204-layout.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status('Layout exported.');};
$('import').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>100000)throw Error('Choose a small Ciyé 204 layout JSON file.');const v=JSON.parse(await f.text());if(v.version!==1||v.unit!=='Ciyé 204')throw Error('Choose a Ciyé 204 layout export.');const next=clean(v.items);if(layout!=='custom'||!items.length||confirm('Replace your current layout with the imported one?')){items=next;selected=null;modified();render();status('Layout imported.')}}catch(err){status(err instanceof SyntaxError?'That file is not valid layout JSON.':err.message)}finally{e.target.value=''}};
render();
