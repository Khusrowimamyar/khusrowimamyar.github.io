// Original point-cloud scenes. All geometry uses width-relative coordinates.
export type ParticleScene = { points: Float32Array; name: string };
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
  return[name,frontend,services,data];
}
