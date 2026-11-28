// Illustrated surroundings inferred from the Unit 204 sightlines, not a survey.
export function exterior(){
 const g={},m={};
 const palette={street:'#7b7773',paving:'#c7b49c',park:'#7f9561',path:'#d1b78f',tiles:'#ad664a',ivory:'#e3d6bf',sand:'#b3a18a',coral:'#bf805f',glass:'#6a8591',dark:'#534f46',terracotta:'#b76b4b',screen:'#6c4535',trim:'#dac2a3',trunk:'#6e503a',leaf1:'#799d56',leaf2:'#587a45',leaf3:'#a6b96e',ridge1:'#819eb1',ridge2:'#a0b7c2',awning:'#8d563b'};
 for(const [k,v] of Object.entries(palette)){g[k]=[];m[k]=[v.slice(1).match(/../g).map(a=>Math.pow(parseInt(a,16)/255,2.2)),1]}
 const tri=(k,a,b,c)=>g[k].push(...a,...b,...c);
 const quad=(k,a,b,c,d)=>{tri(k,a,b,c);tri(k,a,c,d)};
 function box(k,x,y,z,w,h,d){
  const X=x+w,Y=y+h,Z=z+d;
  const a=[x,y,z],b=[X,y,z],c=[X,y,Z],d0=[x,y,Z],A=[x,Y,z],B=[X,Y,z],C=[X,Y,Z],D=[x,Y,Z];
  quad(k,a,A,B,b);quad(k,b,B,C,c);quad(k,c,C,D,d0);quad(k,d0,D,A,a);quad(k,A,D,C,B);quad(k,a,b,c,d0);
 }
 const ground=-4.45;
 box('street',-68,ground-.14,-22,142,.13,128);
 box('paving',-37,ground-.015,5.7,68,.13,2.5);
 box('paving',-35,ground-.015,13.6,71,.13,2.15);
 box('park',-13,ground-.045,15.7,44,.18,34);
 box('path',-13,ground+.135,18,44,.05,1.45);
 box('path',1.65,ground+.135,18.5,2.25,.05,30.75);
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
 streetBlock('sand',15,44,10,8,2,false);
 streetBlock('ivory',28,47,12,8,3,false);
 box('awning',19.4,ground+2.62,37,6.3,.21,2.4);
 const seed=()=>{rng=(rng*1664525+1013904223)>>>0;return rng/4294967296};let rng=204;
 function crown(k,x,y,z,rx,ry,rz){
   const top=[x,y+ry,z],base=[x,y-ry*.71,z];let ring=[];
   for(let i=0;i<8;i++){const a=i*Math.PI/4,j=.8+seed()*.25;ring.push([x+Math.cos(a)*rx*j,y+(seed()-.5)*ry*.32,z+Math.sin(a)*rz*j])}
   for(let i=0;i<8;i++){const n=(i+1)%8;tri(k,top,ring[n],ring[i]);tri(k,base,ring[i],ring[n])}
 }
 for(const [x,z,s] of [[1,22,1.35],[7.5,23.5,1.1],[13.9,19.7,.78],[-4.5,23,.95],[-9,26,.92],[20,27,1.06],[26,22,.82],[32,24,1.15],[-.9,36,1.1],[10,43,1.25],[22,41,1.15],[29,42,.98]]){
  const h=4.4*s;box('trunk',x-.095,ground+.09,z-.10,.19,h,.2);
  const colors=['leaf1','leaf2','leaf3'];
  for(let j=0;j<9;j++){const a=j*2.4,q=(.16+seed()*.77)*s;crown(colors[j%3],x+Math.cos(a)*q*1.7,ground+h+(.1+seed()*1.4)*s,z+Math.sin(a)*q*1.8,(1.08+seed()*.65)*s,(.55+seed()*.46)*s,(1+seed()*.55)*s)}
 }
 function ridge(k,z,profile){
  for(let j=1;j<profile.length;j++){const [x1,y1]=profile[j-1],[x2,y2]=profile[j];quad(k,[x1,-8,z],[x1,y1,z],[x2,y2,z],[x2,-8,z])}
 }
 ridge('ridge2',115,[[-80,0],[-60,8],[-39,7],[-20,3],[0,4],[15,10],[31,9],[47,14],[62,13],[76,8],[100,5]]);
 ridge('ridge1',95,[[-70,-1],[-50,1],[-33,5],[-11,1],[6,2],[18,5],[37,8],[51,6],[62,10],[80,5],[105,1]]);
 return {geometry:g,materials:m};
}
