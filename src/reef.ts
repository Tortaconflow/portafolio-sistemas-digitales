const {sin,PI}=Math;
const turn=2*PI;
type Brush=CanvasRenderingContext2D;
function dot(c:Brush,x:number,y:number,r:number,color:string|CanvasGradient){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,turn);c.fill();
}
// Reuse a painted body for each species. The tail bends independently.
function fish(hue:string,shade:string){
  const tile=document.createElement('canvas');
  tile.width=224;tile.height=150;
  const c=tile.getContext('2d')!;
  c.setTransform(2,0,0,2,130,75);
  const tail=c.createLinearGradient(-62,0,-34,0);
  tail.addColorStop(0,'#ffffcd');tail.addColorStop(.32,hue);tail.addColorStop(1,shade);
  c.fillStyle=tail;
  const fan=new Path2D('M-34 -2 Q-49 -19 -61 -18 Q-51 0 -61 18 Q-49 19 -34 2Z');
  c.fill(fan);c.strokeStyle='#eeffff';c.stroke(fan);
  const g=c.createLinearGradient(0,-24,0,22);
  [shade,hue,'#fffede',hue,shade].forEach((v,i)=>g.addColorStop([0,.25,.6,.83,1][i],v));
  c.fillStyle=hue;
  c.fill(new Path2D('M-28 -9 Q-23 -34 16 -29 L8 -13 M-27 9 Q-17 29 6 31 L11 10'));
  const body=new Path2D('M-39 -4 C-16 -6 -15 -29 14 -22 Q33 -18 42 0 Q10 43 -23 8 L-39 4Z');
  c.fillStyle=g;c.fill(body);c.strokeStyle='#ddffffbc';c.lineWidth=.8;c.stroke(body);
  c.save();c.clip(body);
  for(const x of [-18,-4,10]){
    c.fillStyle=shade;c.beginPath();c.moveTo(x-7,-24);c.quadraticCurveTo(x-13,-4,x,24);
    c.quadraticCurveTo(x-5,-4,x+4,-23);c.fill();
  }
  c.fillStyle='#ffffff99';c.fill(new Path2D('M-16 -8 Q5 -29 26 -15 Q7 -20 -16 -8'));
  for(let i=0;i<13;i++)dot(c,-22+i*3,3+sin(i*5)*4,.85,'#fff9');
  c.restore();
  c.fillStyle=hue;c.fill(new Path2D('M14 1 Q6 2 -3 15 Q12 14 14 1'));
  dot(c,25,-5,6,'#fffee1');dot(c,25,-5,4.6,'#02245a');dot(c,27,-7,1.6,'white');
  return tile;
}

// A single raster per species, shared across the entire descent.
let sprites:string[]=[];
export function stamp(tile:HTMLSpanElement|null,kind:number){
  if(!tile)return;
  if(!sprites.length)sprites=[fish('#ffb51c','#b83204'),fish('#57ffec','#073896'),fish('#fff24e','#175c98'),fish('#f98cff','#593eca')].map(c=>c.toDataURL());
  tile.style.backgroundImage='url('+sprites[kind%4]+')';
}

// One small transparent tile instead of three radial gradients per school.
let glow="";
export function lights(el:HTMLSpanElement|null){
  if(!el)return;
  if(!glow){
    const tile=document.createElement('canvas');
    tile.width=204;tile.height=144;
    const brush=tile.getContext('2d');
    if(!brush)return;
    for(const [x,y,r] of [[12,23,9],[42,38,6],[23,12,10],[136,58,7],[94,14,5],[165,122,9],[64,105,8],[13,128,6],[105,89,5],[191,34,5]]){
      const g=brush.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,'white');g.addColorStop(.22,'#79fff1cd');g.addColorStop(1,'#54ffed00');
      dot(brush,x,y,r,g);
    }
    glow='url('+tile.toDataURL()+')';
  }
  el.style.backgroundImage=glow;
}
