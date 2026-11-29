import {exterior} from './outside.js?v=10';
import {refine} from './refine.js?v=2';
const guestMode=new URLSearchParams(location.search).get('bed')==='guest';
const canvas=document.querySelector('#scene'),status=document.querySelector('#status'), pad=document.querySelector('aside'), current=document.querySelector('#current');
const stops={overview:['Bird’s-eye view',[13,12,14],[0,0,0]],entry:['Front entry',[2.57,1.64,-4.27],[2.34,1.25,0.5]],living:['Living room',[3.63,1.64,1.49],[1.65,1.04,0.38]],kitchen:['Kitchen & dining',[3.33,1.64,-2.67],[3.93,1.12,-.75]],terrace:['Wraparound terrace',[2.46,1.64,4.08],[-4.5,1.25,3.85]],vanity:['Primary bath vanity',[-3.32,1.57,-.97],[-4.28,1.03,-1.91]],bath2:['Bath 2 · matching finishes assumed',[-.12,1.54,-3.48],[-.10,1.04,-4.89]],bath:['Primary bathroom',[-3.38,1.49,-1.31],[-4.54,.89,-.26]],bedroom:['Primary bedroom',[-2.05,1.64,2.76],[-3.15,1.1,1.25]]};
Object.assign(stops,{park:['Lázaro Cárdenas Park & bay',[2.05,1.64,4.34],[1.18,1.0,25]],livingview:['Tile Park & bay from the living room',[2.4,1.59,1.37],[2.12,1.34,19]],endview:['Along the terrace',[2.46,1.64,4.08],[-12.3,1.2,5.45]]});
Object.assign(stops,{flex:['Flex room · '+(guestMode?'twin bed':'office'),[.25,1.60,1.45],[-1.30,1.02,1.45]],bedroom2:['Bedroom 2',[-2.20,1.62,-2.65],[-3.55,1.0,-4.0]],laundry:['Laundry',[2.30,1.60,-3.70],[1.30,1.10,-4.45]],hall:['Primary dressing hall',[-.60,1.62,-1.68],[-2.50,1.05,-.85]],terrace2:['Bedroom 2 balcony',[-5.44,1.62,-3.22],[-4.70,1.2,-3.22]]});
const sub=(a,b)=>a.map((v,i)=>v-b[i]), dot=(a,b)=>a.reduce((v,e,i)=>v+e*b[i],0), cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], norm=a=>{const len=Math.hypot(...a)||1;return a.map(v=>v/len)}, clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function look(eye,dir){const z=norm(dir.map(x=>-x)),x=norm(cross([0,1,0],z)),y=cross(z,x);return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1]}
function projection(ar,wide){let f=focal(wide),n=.04,b=660;return [f/ar,0,0,0,0,f,0,0,0,0,(b+n)/(n-b),-1,0,0,2*b*n/(n-b),0]}
const floors=[[-4.872,-5.044,3.380,-3.157],[-4.872,-3.157,5.953,-2.179],[-4.992,-2.179,5.953,.189],[-4.855,.189,5.953,3.191],[-6.09,3.191,5.01,4.958],[-6.09,.189,-4.855,3.191],[-6.09,-5.044,-4.872,-2.179]];
const picker=document.querySelector('#room-picker'), nav=document.querySelector('.stations');
const photoButton=document.querySelector('#photo-mode'), photoStatus=document.querySelector('#photo-status'), main=document.querySelector('main');
const zoomIn=document.querySelector('#zoom-in'), zoomOut=document.querySelector('#zoom-out'), zoomReset=document.querySelector('#zoom-reset');
for(const button of nav.querySelectorAll('[data-stop]'))picker.add(new Option(button.textContent,button.dataset.stop));
let eye,yaw=0,pitch=0,mode='overview',orbit=.8,orbitY=.55,orbitR=21,obstacles=[],dirty=true,activated=false,zoom=1,photo=false;
const minZoom=.72,maxZoom=2.65;
const focal=wide=>(wide?1:zoom)/Math.tan((wide?51:68)*Math.PI/360);
function setZoom(value){
 zoom=clamp(value,minZoom,maxZoom);
 orbitR=21/zoom;
 zoomOut.disabled=zoom<=minZoom+.001;zoomIn.disabled=zoom>=maxZoom-.001;zoomReset.disabled=zoom===1;dirty=true;
}
function go(id){
 const [label,e,t]=stops[id];mode=id;eye=[...e];const d=norm(sub(t,e));
 yaw=Math.atan2(d[0],d[2]);pitch=Math.asin(d[1]);
 if(id==='overview'){orbit=.83;orbitY=.63}
 setZoom(1);current.textContent=label;picker.value=id;pad.hidden=id==='overview';
 nav.querySelectorAll('[data-stop]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.stop===id)));
}
const toggle=document.querySelector('#murphy-mode');
if(toggle){toggle.textContent=guestMode?'Office mode':'Twin bed mode';
toggle.onclick=()=>{const url=new URL(location.href);url.searchParams.set('view','flex');url.searchParams.set('bed',guestMode?'office':'guest');location.href=url};}
const firstView=new URLSearchParams(location.search).get('view');
go(Object.hasOwn(stops,firstView)?firstView:'overview');
function pass(x,z){return floors.some(([a,b,c,d])=>x>=a&&x<=c&&z>=b&&z<=d)&&!obstacles.some(([a,b,c,d])=>x>a-.12&&x<c+.12&&z>b-.12&&z<d+.12)}
nav.onclick=e=>{const id=e.target.closest('[data-stop]')?.dataset.stop;if(id)go(id)};
picker.onchange=()=>go(picker.value);
zoomIn.onclick=()=>setZoom(zoom*1.23);
zoomOut.onclick=()=>setZoom(zoom/1.23);
zoomReset.onclick=()=>{setZoom(1);if(document.activeElement===zoomReset)zoomIn.focus()};
function setPhoto(on){
 photo=on;main.classList.toggle('photo-mode',on);
 photoStatus.textContent=on?'Photo mode. Controls hidden. Tap the view or press Escape to show controls.':'Tour controls shown.';
 if(on)canvas.focus({preventScroll:true});else photoButton.focus({preventScroll:true});
}
photoButton.onclick=()=>setPhoto(true);
const pointers=new Map();
const spacing=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)};
canvas.addEventListener('pointerdown',e=>{
 if(e.pointerType==='mouse'&&e.button!==0)return;
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,moved:false});
 if(pointers.size>1)for(const point of pointers.values())point.moved=true;
 canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove',e=>{
 const p=pointers.get(e.pointerId);if(!p)return;
 const pinch=pointers.size===2,before=pinch?spacing():0,dx=e.clientX-p.x,dy=e.clientY-p.y;
 p.x=e.clientX;p.y=e.clientY;
 if(Math.hypot(p.x-p.startX,p.y-p.startY)>6)p.moved=true;
 if(pinch){const after=spacing();if(before>8&&after>8)setZoom(zoom*after/before);return}
 if(pointers.size!==1)return;
 if(!p.moved)return;
 if(mode==='overview'){orbit-=dx*.008;orbitY=clamp(orbitY+dy*.006,.16,1.45)}
 else{yaw+=dx*.005;pitch=clamp(pitch+dy*.005,-1.25,1.25)}
 dirty=true;
});
for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>{
 const p=pointers.get(e.pointerId);if(!p)return;
 pointers.delete(e.pointerId);
 if(event==='pointerup'&&photo&&!p.moved&&Math.hypot(e.clientX-p.startX,e.clientY-p.startY)<=6)setPhoto(false);
});
canvas.addEventListener('wheel',e=>{
 if(e.metaKey)return;
 e.preventDefault();
 const unit=e.deltaMode===1?16:e.deltaMode===2?canvas.clientHeight:1;
 setZoom(zoom*Math.exp(clamp(-e.deltaY*unit*.002,-1,1)));
},{passive:false});
const kmap={ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'};
function step(k,d=.34){if(mode==='overview'||!activated)return;move(k==='w'?1:k==='s'?-1:0,k==='d'?1:k==='a'?-1:0,d)}
window.addEventListener('keydown',e=>{if(photo&&(e.key==='Escape'||((e.key==='Enter'||e.key===' ')&&e.target===canvas))){e.preventDefault();setPhoto(false);return}if(e.altKey||e.ctrlKey||e.metaKey||mode==='overview'||e.target.closest?.('select,input,textarea'))return;const k=kmap[e.key]||e.key.toLowerCase();if(['w','a','s','d'].includes(k)){e.preventDefault();step(k,e.repeat ? .12 : .34)}});
pad.querySelectorAll('button').forEach(b=>{b.onclick=()=>step(b.dataset.move)});
function move(f,s,step){const a=Math.hypot(f,s)||1,n=Math.ceil(step/.06),dx=step*Math.sin(yaw)*f/a/n-step*Math.cos(yaw)*s/a/n,dz=step*Math.cos(yaw)*f/a/n+step*Math.sin(yaw)*s/a/n;for(let i=0;i<n;i++){if(pass(eye[0]+dx,eye[2]))eye[0]+=dx;if(pass(eye[0],eye[2]+dz))eye[2]+=dz}dirty=true}
function init(data){
 const gl=canvas.getContext('webgl',{alpha:false,antialias:true}); if(!gl){software(data);return}
 const compile=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};
 const pr=gl.createProgram();gl.attachShader(pr,compile(gl.VERTEX_SHADER,`attribute vec3 p,n; uniform mat4 v,m; varying vec3 normal; varying vec3 pos; void main(){normal=n;pos=p;gl_Position=m*v*vec4(p,1.);}`));gl.attachShader(pr,compile(gl.FRAGMENT_SHADER,`precision mediump float; varying vec3 normal,pos; uniform vec4 color; uniform vec3 eye; void main(){vec3 nn=normalize(normal); if(!gl_FrontFacing)nn=-nn;float d=max(dot(nn,normalize(vec3(-.35,1.,.65))),0.);float bounce=max(dot(nn,vec3(.7,0.,-.7)),0.);float lit=.6+.46*d+.14*bounce;vec3 c=pow(clamp(color.rgb*lit,0.,1.),vec3(.4545));gl_FragColor=vec4(c,color.a);}`));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);
 const p=gl.getAttribLocation(pr,'p'),n=gl.getAttribLocation(pr,'n'),m=gl.getUniformLocation(pr,'m'),v=gl.getUniformLocation(pr,'v'),c=gl.getUniformLocation(pr,'color');
 const make=(list,color)=>{const packed=new Float32Array(list.length*2);for(let i=0;i<list.length;i+=9){const a=list.slice(i,i+3),b=list.slice(i+3,i+6),c=list.slice(i+6,i+9),d=norm(cross(sub(b,a),sub(c,a)));for(let j=0;j<3;j++){packed.set(list.slice(i+j*3,i+j*3+3),i*2+j*6);packed.set(d,i*2+j*6+3)}}const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,packed,gl.STATIC_DRAW);return [buf,list.length/3,color]};
 const city=exterior(), surroundings=Object.entries(city.geometry).map(([k,xyz])=>make(xyz,[...city.materials[k][0],1]));
 const groups=Object.entries(data.geometry).map(([k,xyz])=>make(xyz,[...data.materials[k][0],data.materials[k][1]])).sort((a,b)=>b[2][3]-a[2][3]);groups.unshift(make([-100,-.13,-100,100,-.13,100,100,-.13,-100,-100,-.13,-100,-100,-.13,100,100,-.13,100],[.23,.32,.30,1]));
 obstacles=data.obstacles;gl.enable(gl.DEPTH_TEST);gl.clearColor(.66,.76,.74,1);gl.enableVertexAttribArray(p);gl.enableVertexAttribArray(n);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 new ResizeObserver(()=>{dirty=true}).observe(canvas);
 function frame(){requestAnimationFrame(frame);
 if(!dirty)return;dirty=false;const ar=canvas.clientWidth/canvas.clientHeight,dpr=Math.min(devicePixelRatio,1.8),w=Math.round(canvas.clientWidth*dpr),h=Math.round(canvas.clientHeight*dpr); if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 let cp=eye,d=[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)];
 if(mode==='overview'){const rr=orbitR*Math.max(1, .8/ar);cp=[rr*Math.cos(orbitY)*Math.sin(orbit),rr*Math.sin(orbitY),rr*Math.cos(orbitY)*Math.cos(orbit)]; d=sub([0,.3,0],cp)}
 gl.viewport(0,0,w,h);gl.depthMask(true);gl.disable(gl.BLEND);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniformMatrix4fv(m,false,projection(ar,mode==='overview'));gl.uniformMatrix4fv(v,false,look(cp,d));for(const [buf,count,color] of (mode==='overview'?groups:[...surroundings,...groups.slice(1)])){if(color[3]<.999){gl.enable(gl.BLEND);gl.depthMask(false)}gl.uniform4fv(c,color);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.vertexAttribPointer(p,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(n,3,gl.FLOAT,false,24,12);gl.drawArrays(gl.TRIANGLES,0,count)}if(!activated){status.hidden=true;activated=true;photoButton.disabled=false;document.documentElement.dataset.scene='ready'}
 }requestAnimationFrame(frame)
}
function software(data){
 const ctx=canvas.getContext('2d',{alpha:false});if(!ctx)throw Error('3D preview is unavailable on this browser');
 obstacles=data.obstacles;
 const city=exterior(), tris=[];
 for(const [scene,isExterior] of [[city,true],[data,false]])for(const [k,v] of Object.entries(scene.geometry)){
  const [base,a]=scene.materials[k];
  for(let i=0;i<v.length;i+=9){const points=[v.slice(i,i+3),v.slice(i+3,i+6),v.slice(i+6,i+9)],nn=norm(cross(sub(points[1],points[0]),sub(points[2],points[0]))); const lit=.63+.43*Math.max(0,dot(nn,[-.3,.85,.5]));const c=base.map(x=>Math.round(255*Math.pow(Math.min(1,x*lit),.4545)));tris.push([points,nn,[...c,a],isExterior])}
 }
 new ResizeObserver(()=>{dirty=true}).observe(canvas);
 function draw(){requestAnimationFrame(draw);
 if(!dirty)return;dirty=false;const ratio=Math.min(1,760/canvas.clientWidth,820/canvas.clientHeight),w=Math.round(canvas.clientWidth*ratio),h=Math.round(canvas.clientHeight*ratio);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 const img=ctx.createImageData(w,h),rgba=img.data,depth=new Float32Array(w*h);
 for(let j=0;j<h;j++){const t=j/h; const rr=162-60*t,gg=196-63*t,bb=196-72*t;for(let i=0,k=4*j*w;i<w;i++,k+=4){rgba[k]=rr;rgba[k+1]=gg;rgba[k+2]=bb;rgba[k+3]=255}}
 function paint(a,b,c,color){
  const ax=a[0],ay=a[1],bx=b[0],by=b[1],cx=c[0],cy=c[1],area=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);if(Math.abs(area)<.01)return;
  const l=Math.max(0,Math.floor(Math.min(ax,bx,cx))),r=Math.min(w-1,Math.ceil(Math.max(ax,bx,cx))),u=Math.max(0,Math.floor(Math.min(ay,by,cy))),v=Math.min(h-1,Math.ceil(Math.max(ay,by,cy)));
  const fx=(cy-ay)/area,fy=-(cx-ax)/area,gx=-(by-ay)/area,gy=(bx-ax)/area,opacity=color[3],inv=1-opacity;
  for(let j=u;j<=v;j++){let f=(l+.5-ax)*fx+(j+.5-ay)*fy,g=(l+.5-ax)*gx+(j+.5-ay)*gy,k=j*w+l;
   for(let i=l;i<=r;i++,k++,f+=fx,g+=gx){const q=1-f-g;if(f<-.0001||g<-.0001||q<-.0001)continue;
    const d=q*a[2]+f*b[2]+g*c[2]; if(d<=depth[k]+.0000002)continue;let pix=k*4;
    if(opacity>=.999){depth[k]=d;rgba[pix]=color[0];rgba[pix+1]=color[1];rgba[pix+2]=color[2]}
    else{rgba[pix]=rgba[pix]*inv+color[0]*opacity;rgba[pix+1]=rgba[pix+1]*inv+color[1]*opacity;rgba[pix+2]=rgba[pix+2]*inv+color[2]*opacity}
   }
  }
 }

 let cp=eye,d=[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)];
 if(mode==='overview'){const rr=orbitR*Math.max(1,.8/(w/h));cp=[rr*Math.cos(orbitY)*Math.sin(orbit),rr*Math.sin(orbitY),rr*Math.cos(orbitY)*Math.cos(orbit)];d=sub([0,.3,0],cp)}
 const z=norm(d),x=norm(cross(z,[0,1,0])),y=cross(x,z),scale=h/2*focal(mode==='overview'),near=.055,visible=[];
 for(const [vertices,nn,color,isExterior] of tris){
  if(isExterior&&mode==='overview')continue;
  if(dot(nn,sub(cp,vertices[0]))<0)continue;
  let p=vertices.map(v=>{const t=sub(v,cp);return [dot(t,x),dot(t,y),dot(t,z)]}); 
  if(p.every(a=>a[2]<near))continue;
  if(p.some(a=>a[2]<near)){const clipped=[];for(let j=0;j<p.length;j++){const a=p[j],b=p[(j+1)%p.length],ia=a[2]>=near,ib=b[2]>=near;if(ia)clipped.push(a);if(ia!==ib){const f=(near-a[2])/(b[2]-a[2]);clipped.push([a[0]+f*(b[0]-a[0]),a[1]+f*(b[1]-a[1]),near])}}p=clipped}
  const screen=p.map(a=>[w/2+a[0]*scale/a[2],h/2-a[1]*scale/a[2],1/a[2]]);
  if(screen.every(a=>a[0]<0)||screen.every(a=>a[0]>w)||screen.every(a=>a[1]<0)||screen.every(a=>a[1]>h))continue;
  if(color[3]<.999)visible.push([p.reduce((t,a)=>t+a[2],0)/p.length,color,screen]);else for(let k=1;k<screen.length-1;k++)paint(screen[0],screen[k],screen[k+1],color)
 }
 visible.sort((a,b)=>b[0]-a[0]);
 for(const [,c,p] of visible){for(let k=1;k<p.length-1;k++)paint(p[0],p[k],p[k+1],c)}
 ctx.putImageData(img,0,0);
 if(!activated){status.hidden=true;activated=true;photoButton.disabled=false;document.documentElement.dataset.scene='ready'}
 }
 requestAnimationFrame(draw)
}
fetch('./unit-204.json.gz?v=6').then(async r=>{if(!r.ok)throw Error('The model data didn’t load');const bytes=await r.arrayBuffer();const view=new Uint8Array(bytes);return (view[0]===31&&view[1]===139)?new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json():JSON.parse(new TextDecoder().decode(bytes))}).then(data=>init(refine(data,guestMode))).catch(e=>{status.textContent=e.message+' Try opening in Safari or Chrome.';console.error(e)});
