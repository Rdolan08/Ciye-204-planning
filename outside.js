// Illustrated surroundings inferred from the Unit 204 sightlines, not a survey.
export function exterior(){
 const g={},m={};
 const palette={street:'#7b7773',paving:'#c7b49c',park:'#7f9561',path:'#d1b78f',tiles:'#ad664a',ivory:'#e3d6bf',sand:'#b3a18a',coral:'#bf805f',glass:'#6a8591',dark:'#534f46',terracotta:'#b76b4b',screen:'#6c4535',trim:'#dac2a3',trunk:'#6e503a',leaf1:'#799d56',leaf2:'#587a45',leaf3:'#a6b96e',sea:'#458cab',seaFar:'#76a9ba',shallows:'#73b7bc',foam:'#d8ede6',beach:'#e2c08b',plaza:'#cdc1aa',joint:'#a28f78',ochre:'#edba4a',aqua:'#28a39c',blue:'#356eac',rose:'#c45267',tilecream:'#f2e4bb',lavender:'#8b6c9f',awning:'#8d563b'};
 for(const [k,v] of Object.entries(palette)){g[k]=[];m[k]=[v.slice(1).match(/../g).map(a=>Math.pow(parseInt(a,16)/255,2.2)),1]}
 const tri=(k,a,b,c)=>g[k].push(...a,...b,...c);
 const quad=(k,a,b,c,d)=>{tri(k,a,b,c);tri(k,a,c,d)};
 function box(k,x,y,z,w,h,d){
  const X=x+w,Y=y+h,Z=z+d;
  const a=[x,y,z],b=[X,y,z],c=[X,y,Z],d0=[x,y,Z],A=[x,Y,z],B=[X,Y,z],C=[X,Y,Z],D=[x,Y,Z];
  quad(k,a,A,B,b);quad(k,b,B,C,c);quad(k,c,C,D,d0);quad(k,d0,D,A,a);quad(k,A,D,C,B);quad(k,a,b,c,d0);
 }
 const ground=-4.45;
 box('street',-68,ground-.14,-22,142,.13,72.8);
 box('paving',-37,ground-.015,5.7,68,.13,2.5);
 box('paving',-35,ground-.015,13.6,71,.13,2.15);
 // Tile Park is a paved plaza, with planted islands rather than a continuous lawn.
 box('plaza',-13,ground-.045,15.7,44,.18,34);
 for(let x=-12;x<31;x+=2.4)box('joint',x,ground+.135,16,.023,.006,32.7);
 for(let z=16;z<49;z+=2.4)box('joint',-13,ground+.135,z,43.8,.006,.023);
 box('path',-49,ground-.08,49.7,96,.12,3.35);
 box('beach',-59,ground-.54,53,118,.17,4.75);
 // Ocean layers are world-space surfaces: visible behind the boardwalk when panning.
 const seaY=ground-.64;
 const ocean=(k,z0,z1,y)=>quad(k,[-720,y,z0],[-720,y,z1],[720,y,z1],[720,y,z0]);
 ocean('shallows',56.7,71,seaY);ocean('sea',71,144,seaY);ocean('seaFar',144,645,seaY);
 for(let i=0;i<33;i++){const z=57.9+((i*17)%41)*.32,x=-42+((i*41)%87),w=1.4+(i%5)*.83;quad('foam',[x,seaY+.025,z],[x+.15,seaY+.025,z+.09],[x+w,seaY+.025,z+.11],[x+w-.35,seaY+.025,z]);}
 
 box('tiles',-4.3,ground+.1,14.8,22,.74,.36);
 for(let i=0;i<59;i++)box('sand',-4.1+i*.365,ground+.82,14.82,.09,.31,.11);
 // Terrace end: a close white facade with vertical terracotta screens and stacked balconies.
 function endWing(){
  let x=-14.5,z=-2.8,w=4.7,d=14.3;
  box('ivory',x,ground,z,w,15.5,d);
  for(let i=0;i<5;i++){
   const y=ground+.24+i*3.05;
   box('ivory',x,y,z-.12,w+1.37,.28,d+.24);
   for(let j=0;j<4;j++){
    const a=z+.4+j*3.41;
    box('glass',x+w+.01,y+.35,a, .07,2.28,2.02);
    box('dark',x+w+.09,y+.30,a+.97,.03,2.35,.048);
    box('ivory',x+w+.1,y+.31,a+1.98,.11,2.35,.07);
    box('terracotta',x+w+.085,y+.34,a+2.21,.08,2.22,.87);
    for(let col=0;col<4;col++)for(let row=0;row<10;row++)
      {let yy=y+.42+row*.207,zz=a+2.25+col*.208,xx=x+w+.17;quad('screen',[xx,yy,zz],[xx,yy+.078,zz],[xx,yy+.078,zz+.081],[xx,yy,zz+.081]);}
   }
   box('dark',x+w+1.13,y+1.26,z+.10,.036,.045,d-.2);
   for(let q=0;q<22;q++)box('dark',x+w+1.13,y+.29,z+.16+q*.64,.035,.96,.03);
  }
  box('ivory',x,ground+15.47,z-.15,w+1.35,.22,d+.3);
 }
 endWing();
 // Park side: taller light-colored block to the right, low rooflines off to the left.
 function streetBlock(k,x,z,w,d,levels,balcony){
  box(k,x,ground,z,w,levels*2.88,d);
  for(let i=0;i<levels;i++){
   const y=ground+i*2.88;
   if(balcony)box('ivory',x-.19,y+.24,z-.80,w+.38,.16,.92);
   for(let j=0;j<Math.max(1,Math.floor(w/2.5));j++){let a=x+.55+j*2.47;
    box('glass',a,y+.63,z-.031,1.45,1.51,.037);
    box('trim',a+.69,y+.63,z-.073,.07,1.5,.043);
    if(balcony){box(j%3===1?'terracotta':'ivory',a-.16,y+.37,z-.81,1.84,.42,.10); box('dark',a-.16,y+1.06,z-.825,1.84,.046,.042)}
   }
  }
  box('ivory',x-.15,ground+levels*2.88,z-.1,w+.3,.23,d+.2);
 }
 streetBlock('ivory',-17.0,29.2,11.5,7,6,true);
 streetBlock('coral',-31.6,37,11.8,8,5,true);
 streetBlock('sand',22.5,39.5,9,8,2,false);
 streetBlock('ivory',32,39.6,12,10,3,false);
 box('awning',19.4,ground+2.62,37,6.3,.21,2.4);
 const seed=()=>{rng=(rng*1664525+1013904223)>>>0;return rng/4294967296};let rng=204;
 function crown(k,x,y,z,rx,ry,rz){
   const top=[x,y+ry,z],base=[x,y-ry*.71,z];let ring=[];
   for(let i=0;i<8;i++){const a=i*Math.PI/4,j=.8+seed()*.25;ring.push([x+Math.cos(a)*rx*j,y+(seed()-.5)*ry*.32,z+Math.sin(a)*rz*j])}
   for(let i=0;i<8;i++){const n=(i+1)%8;tri(k,top,ring[n],ring[i]);tri(k,base,ring[i],ring[n])}
 }
 for(const [x,z,s] of [[-8.8,23,.96],[13,28,.82],[-10.2,37,.9],[22,28,1.08],[27,22,.83],[29,33,.86]]){
  const h=4.4*s;box('park',x-1.08,ground+.142,z-1.05,2.16,.16,2.1);box('trunk',x-.095,ground+.22,z-.10,.19,h,.2);
  const colors=['leaf1','leaf2','leaf3'];
  for(let j=0;j<9;j++){const a=j*2.4,q=(.16+seed()*.77)*s;crown(colors[j%3],x+Math.cos(a)*q*1.7,ground+h+(.1+seed()*1.4)*s,z+Math.sin(a)*q*1.8,(1.08+seed()*.65)*s,(.55+seed()*.46)*s,(1+seed()*.55)*s)}
 }
 // Curved benches with a coarse tile pattern that reads from the terrace.
 const floor=ground+.142, mosaic=['aqua','blue','ochre','rose','tilecream','lavender'];
 function ribbon(x,z,r,a,b,index){
  const n=22,w=.53;
  const pos=(rr,t,y)=>[x+rr*Math.cos(t),y,z+rr*Math.sin(t)];
  for(let i=0;i<n;i++){
   const l=a+(b-a)*i/n,u=a+(b-a)*(i+1)/n,k=mosaic[(i+index+Math.floor(i/3))%mosaic.length];
   const p=pos(r,l,floor+.42),q=pos(r,u,floor+.42),ip=pos(r-w,l,floor+.42),iq=pos(r-w,u,floor+.42);
   quad(k,p,ip,iq,q);quad(mosaic[(i+index+3)%6],pos(r-.005,l,floor),p,q,pos(r-.005,u,floor));quad(k,pos(r-w,l,floor),pos(r-w,u,floor),iq,ip);
   quad('tilecream',pos(r,l,floor+.26),pos(r,l,floor+.275),pos(r,u,floor+.275),pos(r,u,floor+.26));
  }
 }
 ribbon(6.7,24.5,2.16,.05,3.74,0);ribbon(-4.9,26,2.1,1.12,4.7,2);
 ribbon(12.5,18.9,2.35,2.25,6.2,4);ribbon(10.65,34.7,2.5,3.4,6.3,1);
 ribbon(-5.9,38.5,2.32,.3,3.4,3);ribbon(19.0,33.5,2.4,1.8,5.15,4);
 function gazebo(x,z){
  box('paving',x-3.05,floor,z-2.7,6.1,.18,5.4);
  box('ivory',x-2.66,floor+.18,z-2.29,5.32,.14,4.58);
  for(let i=0;i<4;i++){
   let dx=i%2===0?-2.12:1.82,dz=i<2?-1.97:1.67;
   for(let j=0;j<11;j++)box(mosaic[(i+j)%6],x+dx,floor+.32+j*.245,z+dz,.3,.245,.3);
  }
  const low=floor+3.1,hip=(k,w,d,y,h)=>{
   const e=[x,y+h,z],a=[x-w,y,z-d],b=[x+w,y,z-d],c=[x+w,y,z+d],d0=[x-w,y,z+d];
   tri(k,a,e,b);tri(k,b,e,c);tri(k,c,e,d0);tri(k,d0,e,a);
  };
  box('ivory',x-2.8,low-.14,z-2.5,5.6,.13,5);
  hip('terracotta',2.86,2.56,low,1.27);
  box('awning',x-.07,low+1.23,z-.07,.14,.28,.14);
  box('tilecream',x-.26,floor+.32,z-.65,.52,.73,.48);
  box('dark',x-.125,floor+1.05,z-.57,.25,.33,.28);
 }
 gazebo(2.3,29.5);
 function pergola(x,z,w,d){
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){
    for(let n=0;n<10;n++)box(mosaic[(i+2*j+n)%6],x+i*(w-.27),floor+n*.24,z+j*(d-.27),.27,.24,.27);
  }
  for(let i=0;i<2;i++)box('ivory',x-.18,floor+2.4,z+i*(d-.13),w+.36,.2,.18);
  for(let i=0;i<12;i++)box('ivory',x+i*w/11,floor+2.6,z-.13,.081,.093,d+.28);
 }
 pergola(-8.9,19,4.0,3.6);pergola(13.8,23,5.15,3.65);
 function palm(x,z,h){
  box('trunk',x-.08,floor,z-.08,.16,h,.16);
  const c=[x,floor+h,z];
  for(let j=0;j<8;j++){const a=j*Math.PI/4+.11,L=1.68+(j%3)*.24,dx=Math.cos(a),dz=Math.sin(a),
   mid=[x+dx*L*.56,c[1]+.31,z+dz*L*.56],end=[x+dx*L,c[1]-.40,z+dz*L],
   l=[mid[0]-dz*.26,mid[1]-.10,mid[2]+dx*.26],r=[mid[0]+dz*.26,mid[1]-.13,mid[2]-dx*.26];
   tri('leaf2',c,l,mid);tri('leaf1',c,mid,r);tri('leaf1',mid,l,end);tri('leaf3',r,mid,end);
   tri('leaf2',mid,l,c);tri('leaf3',r,mid,c);tri('leaf1',end,l,mid);tri('leaf3',end,mid,r);
  }
 }
 for(const [x,z,h] of [[-6.2,17.7,6],[-10.5,32,5.4],[6.2,42,6.5],[10.2,22.2,5.4],[16,19.5,6.2],[18.5,38,7.3],[-1.8,42,5.9]])palm(x,z,h);
 return {geometry:g,materials:m};
}
