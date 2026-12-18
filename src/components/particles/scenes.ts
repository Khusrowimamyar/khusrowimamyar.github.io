// Original point-cloud scenes. All geometry uses width-relative coordinates.
export type ParticleScene = { points: Float32Array; name: string };
export const sceneKeys = ['name','frontend','services','data','knot','cashback','writer','commerce','globe','leaf','book','gears','peak','hello','ambient'];
export const sceneNames = ['Khusrow Imamyar', 'Frontend interfaces', 'Connected services', 'Data & systems'];

export function createScenes(count: number): ParticleScene[] {
  let seed = 7319;
  const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const make = (name: string, point: (i: number) => number[]) => {
    const points = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) points.set(point(i), i * 3);
    return { name, points };
  };
  const canvas = document.createElement('canvas');
  canvas.width = 1400; canvas.height = 500;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Text sampling unavailable');
  ctx.fillStyle = '#fff'; ctx.font = '900 188px Arial, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('KHUSROW', 700, 220); ctx.fillText('IMAMYAR', 700, 420);
  const pixels = ctx.getImageData(0, 0, 1400, 500).data;
  const text: number[][] = [];
  for (let y = 0; y < 500; y += 2) for (let x = 0; x < 1400; x += 2) {
    if (pixels[(y * 1400 + x) * 4 + 3] > 160) text.push([(x - 700) / 700 * .96, (250 - y) / 700 * .96, 0]);
  }
  if (!text.length) throw new Error('No sampled text');
  const name = make(sceneNames[0], () => {
    const p = text[Math.floor(random() * text.length)];
    return [p[0] + (random() - .5) * .0018, p[1] + (random() - .5) * .0018, (random() - .5) * .012];
  });

  const paths: number[][] = [];
  function line(x1: number, y1: number, x2: number, y2: number, weight = 1) { paths.push([x1, y1, x2, y2, weight]); }
  function rect(x: number, y: number, w: number, h: number, weight = 1) {
    line(x,y,x+w,y,weight);line(x+w,y,x+w,y+h,weight);line(x+w,y+h,x,y+h,weight);line(x,y+h,x,y,weight);
  }
  rect(-.62,-.27,1.24,.54,2); line(-.62,.19,.62,.19,2); line(-.4,-.27,-.4,.19);
  for(let i=0;i<3;i++)rect(-.56+i*.055,.215,.018,.018);
  for(let i=0;i<5;i++)line(-.54,.1-i*.065,-.45,.1-i*.065);
  rect(-.33,-.08,.36,.2);rect(.09,-.08,.42,.2);
  line(-.33,-.14,.35,-.14);line(-.33,-.19,.45,-.19);line(-.33,-.24,.18,-.24);
  const weighted = paths.flatMap(p => Array.from({length: Math.max(1, Math.round(Math.hypot(p[2]-p[0],p[3]-p[1])*p[4]*100))},()=>p));
  const frontend = make(sceneNames[1], () => {
    const p=weighted[Math.floor(random()*weighted.length)],t=random();
    return [p[0]+(p[2]-p[0])*t+(random()-.5)*.0025,p[1]+(p[3]-p[1])*t+(random()-.5)*.0025,(random()-.5)*.008];
  });
  const nodes=[[-.49,0,0],[-.15,.17,.06],[.15,-.16,-.04],[.49,.03,0],[0,.015,.1]];
  const services=make(sceneNames[2],i=>{
    if(i%3!==0){const n=nodes[i%nodes.length],a=random()*Math.PI*2,b=Math.acos(random()*2-1),r=.065+random()*.013;return[n[0]+Math.cos(a)*Math.sin(b)*r,n[1]+Math.sin(a)*Math.sin(b)*r,n[2]+Math.cos(b)*r];}
    const a=nodes[i%nodes.length],b=nodes[(i%4+1)%nodes.length],t=random();
    return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+Math.sin(t*Math.PI)*.03,a[2]+(b[2]-a[2])*t];
  });
  const data=make(sceneNames[3],i=>{
    const a=random()*Math.PI*2,r=.28;
    if(i%4!==0){const level=[-.2,-.065,.065,.2][Math.floor(random()*4)];return[Math.cos(a)*r,level+Math.sin(a)*.075,Math.sin(a)*.16];}
    return[Math.cos(a)*r,(random()-.5)*.4+Math.sin(a)*.075,Math.sin(a)*.16];
  });
  const knot=make('Connected ideas',()=>{
    const t=random()*Math.PI*2,side=random()*Math.PI*2;
    const x=(2+Math.cos(3*t))*Math.cos(2*t)*.14,y=(2+Math.cos(3*t))*Math.sin(2*t)*.14,z=Math.sin(3*t)*.14;
    return[x+Math.cos(side)*.017,y+Math.sin(side)*.017,z];
  });
  const coin=make('Cashback',i=>{
    const a=random()*Math.PI*2,r=i%3===0?Math.sqrt(random())*.29:.29;
    return[Math.cos(a)*r,Math.sin(a)*r,(random()-.5)*.07];
  });
  function traced(name:string,segments:number[][]){
    return make(name,()=>{const p=segments[Math.floor(random()*segments.length)],t=random();return[p[0]+(p[2]-p[0])*t+(random()-.5)*.002,p[1]+(p[3]-p[1])*t+(random()-.5)*.002,(random()-.5)*.012];});
  }
  const writer=traced('Writing',[
    [-.3,-.24,.15,.25],[-.23,-.3,.22,.19],[.15,.25,.22,.19],[-.3,-.24,-.32,-.33],[-.32,-.33,-.23,-.3],
    [-.2,-.38,.34,-.38],[.36,.16,.36,.33],[.28,.245,.44,.245],[.31,.19,.41,.3]
  ]);
  const commerce=make('Sound and commerce',i=>{
    if(i%3===0){const left=i%2===0?-1:1;return[left*(.25+random()*.07),(random()-.5)*.22-.06,(random()-.5)*.08];}
    const a=random()*Math.PI;return[Math.cos(a)*.29,Math.sin(a)*.29-.02,(random()-.5)*.04];
  });
  const globe=make('Around the web',i=>{
    const a=random()*Math.PI*2;
    if(i%2===0){const lat=[-.7,-.35,0,.35,.7][i%5],radius=Math.sqrt(1-lat*lat)*.3;return[Math.cos(a)*radius,lat*.3,Math.sin(a)*radius];}
    const ring=(i%6)*Math.PI/6;return[Math.cos(a)*Math.cos(ring)*.3,Math.sin(a)*.3,Math.cos(a)*Math.sin(ring)*.3];
  });
  const leaf=make('Growing ideas',i=>{
    const t=random(),side=i%2===0?1:-1;
    if(i%4===0)return[(t-.5)*.5,(t-.5)*.64,0];
    const breadth=Math.sin(t*Math.PI)*.16*(i%5===0?random():1);
    return[(t-.5)*.45+side*breadth,(t-.5)*.6-side*breadth*.55,Math.sin(t*Math.PI)*.04];
  });
  const book=traced('Publishing',[
    [0,-.22,0,.24],[0,.24,-.34,.31],[-.34,.31,-.34,-.16],[-.34,-.16,0,-.22],
    [0,.24,.34,.31],[.34,.31,.34,-.16],[.34,-.16,0,-.22],
    [-.28,.18,-.06,.13],[-.28,.09,-.06,.04],[-.28,0,-.06,-.05],[.06,.13,.28,.18],[.06,.04,.28,.09],[.06,-.05,.28,0]
  ]);
  const gears=make('Automation',i=>{
    const a=random()*Math.PI*2,side=i%2===0?-1:1,r=.15+Math.max(0,Math.sin(a*12))*.035;
    return[side*.17+Math.cos(a)*r,side*.06+Math.sin(a)*r,(random()-.5)*.035];
  });
  const peak=traced('Technology',[
    [-.42,-.2,-.1,.27],[-.1,.27,.21,-.2],[.02,.07,.16,.3],[.16,.3,.44,-.2],[-.42,-.2,.44,-.2],
    [-.1,.27,.03,.06],[.03,.06,.1,.17],[.1,.17,.21,-.2],[-.22,-.2,-.1,-.04],[-.1,-.04,.02,-.2]
  ]);
  ctx.clearRect(0,0,1400,500);ctx.fillText('LET’S',700,220);ctx.fillText('CONNECT',700,420);
  const helloPixels=ctx.getImageData(0,0,1400,500).data,helloPoints:number[][]=[];
  for(let y=0;y<500;y+=2)for(let x=0;x<1400;x+=2)if(helloPixels[(y*1400+x)*4+3]>160)helloPoints.push([(x-700)/700*.96,(250-y)/700*.96,0]);
  const hello=make('Let’s connect',()=>helloPoints[Math.floor(random()*helloPoints.length)]);
  const ambient=make('Passing through',()=>[(random()<.5?-1:1)*(.7+random()*.28),(random()-.5)*1.5,(random()-.5)*.2]);
  return[name,frontend,services,data,knot,coin,writer,commerce,globe,leaf,book,gears,peak,hello,ambient];
}
