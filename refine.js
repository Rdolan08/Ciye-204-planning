// Proposed web-only furnishing and door overlay. Original AR mesh is unchanged.
export function refine(data, guest=false){
 const G=data.geometry,M=data.materials;
 function box(k,a,b,c,d,e,f){
  const p=[[a,b,c],[d,b,c],[d,e,c],[a,e,c],[a,b,f],[d,b,f],[d,e,f],[a,e,f]];
  const faces=[[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[0,1,5,4],[3,7,6,2]];
  const ar=G[k]||(G[k]=[]);for(const [i,j,l,m] of faces)for(const q of [i,j,l,i,l,m])ar.push(...p[q]);
 }
 const mat=(k,c,a=1)=>M[k]=[c,a,.65];
 mat('murphy_wood',[.22,.105,.052]);mat('murphy_edge',[.095,.045,.022]);mat('murphy_top',[.34,.18,.085]);mat('murphy_fabric',[.88,.81,.68]);mat('murphy_throw',[.32,.44,.46]);mat('door_wood',[.24,.12,.065]);mat('door_hardware',[.045,.04,.035]);mat('light_strip',[.96,.77,.43]);
 function filter(k,test){const ar=G[k];if(!ar)return;const keep=[];for(let i=0;i<ar.length;i+=9){const t=ar.slice(i,i+9);if(!test(t))keep.push(...t)}G[k]=keep}
 const inside=(t,a,b,c,d,e,f)=>t.every((v,i)=>v>=[a,b,c][i%3]-.0002&&v<=[d,e,f][i%3]+.0002);
 // Remove original freestanding desk/chair, plant and the flex-facing wardrobe only.
 for(const k of ['wood','wood2','walnut','bronze','grain_light','grain_dark','linen','steel','pot','soil','leaf','fern','olive','paper','smoke','cushion','pillow']){
  filter(k,t=>inside(t,-1.64,0,-.43,.44,2.39,.20)||inside(t,-1.64,0,.70,-.59,1.10,1.47));
 }
 // Cabinet along the primary bedroom wall. Bed hinge runs in Z; pillow at low Z, feet toward patio (+Z).
 const a=-1.64,c=.28,f=2.40,front=-1.23;
 box('murphy_wood',a,0,c,a+.045,2.38,f);
 box('murphy_wood',a,0,c,front,2.38,c+.055);
 box('murphy_wood',a,0,f-.055,front,2.38,f);
 box('murphy_wood',a,1.48,c,front,1.53,f);
 box('murphy_wood',a,2.30,c,front,2.38,f);
 for(let i=0;i<3;i++){let z=c+.06+i*(f-c-.12)/3;box('murphy_top',front-.015,1.54,z,front+.015,2.29,z+(f-c-.12)/3-.012)}
 box('light_strip',front-.06,1.475,c+.08,front-.015,1.485,f-.08);
 if(guest){
  box('murphy_edge',front,.27,c+.075,-.20,.37,f-.075);
  box('murphy_fabric',front+.035,.37,c+.105,-.225,.55,c+.105+1.91);
  box('linen',front+.13,.55,c+.14,-.36,.66,c+.49);
  box('murphy_throw',front+.04,.55,f-.52,-.22,.575,f-.105);
  box('murphy_edge',-.25,.02,c+.12,-.20,.27,c+.17);
  box('murphy_edge',-.25,.02,f-.17,-.20,.27,f-.12);
  box('murphy_top',a+.12,.14,c+.10,front+.26,.19,f-.10);
  data.obstacles.push([a,c,-.20,f]);
 }else{
  box('murphy_top',front-.02,.39,c+.06,front+.025,1.455,f-.06);
  box('murphy_edge',front+.025,1.34,1.13,front+.055,1.375,1.55);
  box('murphy_top',front,.72,c+.08,-.69,.76,f-.08);
  box('murphy_wood',front,.03,c+.09,-.73,.72,c+.14);
  box('murphy_wood',front,.03,f-.14,-.73,.72,f-.09);
  box('smoke',-.91,.76,1.06,-.70,.775,1.39);
  box('smoke',-.91,.775,1.06,-.89,1.04,1.39);
  box('linen',-.57,.43,1.12,-.14,.49,1.57);
  box('linen',-.18,.49,1.12,-.13,.84,1.57);
  for(const x of [-.55,-.19])for(const z of [1.14,1.53])box('murphy_edge',x,.02,z,x+.035,.43,z+.035);
  data.obstacles.push([a,c,-.69,f]);
 }
 // Existing walls are made of axis-aligned box meshes at these locations.
 // Replace only the known wall sections, leaving headers above the new door openings.
 const cuts=[
 {b:[-1.02937,-3.25966,.65193,-3.15672],axis:'x',lo:-1.02937,hi:-.15,name:'Bath 2'},
 {b:[-2.91654,-1.44111,-2.79645,.20587],axis:'z',lo:-1.44111,hi:-1.16,name:'Primary bath'}
 ];
 function same(a,b){return a.every((v,i)=>Math.abs(v-b[i])<.002)}
 function wall(a,b,c,d,h=2.65,y=0){if(c-a>.002&&d-b>.002){box('plaster',a,y,b,c,h,d);if(y===0)data.obstacles.push([a,b,c,d])}}
 for(const {b:[x,z,X,Z],axis,lo,hi} of cuts){
  filter('plaster',t=>inside(t,x,0,z,X,2.65,Z));
  data.obstacles=data.obstacles.filter(b=>!same(b,[x,z,X,Z]));
  if(axis==='x'){wall(x,z,lo,Z);wall(hi,z,X,Z);wall(lo,z,hi,Z,2.65,2.12)}
  else{wall(x,z,X,lo);wall(x,hi,X,Z);wall(x,lo,X,hi,2.65,2.12)}
 }
 // Door jambs and leaves in the open position, not solid collision walls.
 function doorX(x,z,w,side=1,leaf=true,hingeHigh=false){
  box('door_wood',x-.035,0,z-.045,x+.025,2.12,z+.045);box('door_wood',x+w-.025,0,z-.045,x+w+.035,2.12,z+.045);
  box('door_wood',x-.035,2.08,z-.045,x+w+.035,2.14,z+.045);
  if(leaf){
   const a=hingeHigh?x+w-.065:x+.028,b=hingeHigh?x+w-.028:x+.065;
   box('door_wood',a,.025,Math.min(z,z+side*w),b,2.075,Math.max(z,z+side*w));
   box('door_hardware',hingeHigh?a-.035:b,.95,z+side*w*.82-.035,hingeHigh?a:b+.035,1.02,z+side*w*.82+.035);
  }
 }
 function doorZ(x,z,w,side=1,leaf=true){
  box('door_wood',x-.045,0,z-.035,x+.045,2.12,z+.025);box('door_wood',x-.045,0,z+w-.025,x+.045,2.12,z+w+.035);
  box('door_wood',x-.045,2.08,z-.035,x+.045,2.14,z+w+.035);
  if(leaf){box('door_wood',Math.min(x,x+side*w),.025,z+.028,Math.max(x,x+side*w),2.075,z+.065);box('door_hardware',x+side*w*.82-.035,.95,z+.065,x+side*w*.82+.035,1.02,z+.10)}
 }
 doorX(2.72,-5.04,.63,1); // unit entry, modeled open
 doorZ(1.887,-4.889,.806,1); // existing laundry-side access from entry
 // Bedroom 2 opens off the end of the main hall, perpendicular to the
 // primary-suite entrance (architect plan). It must not pierce the shared
 // bedroom/suite wall and create a second entrance to the dressing area.
 doorZ(-1.038,-3.15672,.92643,-1);
 wall(-1.09799,-3.15672,-.97790,-2.23029,2.65,2.12);
 doorX(-1.029,-3.20,.879,-1); // bath 2, left side of wall
 // From the main hall, swing inward to the left against the side wall.
 // Keep the open leaf out of the route from the sleeping area to the hall.
 doorX(-.72,-2.16,1.16,1,true,true);
 doorZ(-2.855,-1.99,.83,-1);
 // Continuous shared wall: the primary suite has ONE main-hall entrance.
 // Its bathroom door and open passage to the sleeping area are internal.
 wall(-2.11020,-2.23029,-.72,-2.09304);
 wall(-.72,-2.23,.44,-2.093,2.65,2.12);
 // Flex pocket opening: park the leaf along the adjacent wall, leave passage open.
 doorZ(.50,.21,2.15,1,false);
 box('door_wood',.48,.02,-.45,.515,2.08,.20);box('door_hardware',.515,.96,.16,.53,1.05,.19);
 // Sliding doors: remove the original continuous glass, draw one parked panel,
 // and replace the collision rectangle with the fixed/parked half.
 function slider(b,axis,openHigh){
  const [x,z,X,Z]=b,mid=axis==='x'?(x+X)/2:(z+Z)/2;
  filter('glass',t=>inside(t,x-.001,0,z-.001,X+.001,2.4,Z+.001));
  data.obstacles=data.obstacles.filter(v=>!same(v,b));
  if(axis==='x'){
   const l=openHigh?x:mid,r=openHigh?mid:X;
   box('glass',l,.06,z,r,2.28,Z);box('metal',l,.04,z-.015,l+.027,2.31,Z+.015);box('metal',r-.027,.04,z-.015,r,2.31,Z+.015);data.obstacles.push([l,z,r,Z]);
  }else{
   const l=openHigh?z:mid,r=openHigh?mid:Z;
   box('glass',x,.06,l,X,2.28,r);box('metal',x-.015,.04,l,X+.015,2.31,l+.027);box('metal',x-.015,.04,r-.027,X+.015,2.31,r);data.obstacles.push([x,l,X,r]);
  }
 }
 slider([-4.51206,3.19104,-1.76708,3.20819],'x',true);
 slider([-1.62983,3.19104,-.01716,3.20819],'x',true);
 // Living slider already has its left opening clear; retain its original right-hand panel.
 slider([-4.87233,.18872,-4.85518,2.3847],'z',true);
 slider([-4.87233,-5.00958,-4.85518,-2.23029],'z',true);
 return data;
}
