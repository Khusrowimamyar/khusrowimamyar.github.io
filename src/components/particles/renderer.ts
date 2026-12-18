import { createScenes, sceneKeys } from './scenes';

export type FieldBox = { x: number; y: number; width: number; height: number };
export type FieldInk = [number,number,number];
type Placement = [number,number,number];

// Original section-driven renderer: positions use viewport-centred CSS pixels.
const vertex = `#version 300 es
precision highp float;
in vec3 aFrom; in vec3 aTo; in float aSeed;
uniform vec3 uFromPlacement; uniform vec3 uToPlacement;
uniform vec2 uViewport; uniform vec2 uPointer;
uniform float uProgress; uniform float uTime; uniform float uDpr; uniform float uMotion;
uniform float uTurn; uniform float uSize; uniform vec3 uFromInk; uniform vec3 uToInk;
uniform int uObstacleCount; uniform vec4 uObstacles[24];
out vec3 vWorld; out vec3 vInk; out float vAlpha;
void main(){
 float t=clamp((uProgress-aSeed*.18)/.82,0.0,1.0);
 t=t*t*(3.0-2.0*t);
 vec3 a=aFrom*uFromPlacement.z+vec3(uFromPlacement.xy,0.0);
 vec3 local=aTo;
 float angle=sin(uTime*.26)*uTurn*uMotion;
 local.xz=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*local.xz;
 vec3 b=local*uToPlacement.z+vec3(uToPlacement.xy,0.0);
 vec3 p=mix(a,b,t);
 vec2 travel=b.xy-a.xy;
 float distance=length(travel);
 vec2 across=distance>1.0?vec2(-travel.y,travel.x)/distance:vec2(0.0,1.0);
 float flight=sin(t*3.14159265);
 p.xy+=across*flight*(distance*.15+uToPlacement.z*.18)*(.65+aSeed*.55);
 p.xy+=vec2(sin(aSeed*61.0+t*5.0),cos(aSeed*43.0+t*4.0))*flight*uToPlacement.z*.085;
 p.xy+=vec2(sin(uTime*.5+aSeed*60.0),cos(uTime*.4+aSeed*43.0))*.45*uMotion;
 // Capture before live pointer/text deflection so interrupted flights never restart at a stale shape.
 vWorld=p;
 vInk=mix(uFromInk,uToInk,t)*(.76+aSeed*.28);
 vec2 delta=p.xy-uPointer;float d=max(length(delta),.01);
 p.xy+=delta/d*exp(-d*d/11000.0)*32.0*uMotion;
 for(int i=0;i<24;i++){
  if(i>=uObstacleCount)break;
  vec4 r=uObstacles[i];
  if(p.x>r.x&&p.x<r.z&&p.y>r.y&&p.y<r.w){
   vec4 edge=vec4(p.x-r.x,r.z-p.x,p.y-r.y,r.w-p.y);
   float m=min(min(edge.x,edge.y),min(edge.z,edge.w));
   float gap=2.0+aSeed*5.0;
   if(m==edge.x)p.x=r.x-gap;else if(m==edge.y)p.x=r.z+gap;
   else if(m==edge.z)p.y=r.y-gap;else p.y=r.w+gap;
  }
 }
 gl_Position=vec4(p.xy*2.0/uViewport,0.0,1.0);
 gl_PointSize=(.9+aSeed*1.15)*uDpr*uSize;
 vAlpha=.56+aSeed*.4;
}`;
const fragment = `#version 300 es
precision highp float;
in vec3 vInk; in float vAlpha;out vec4 color;
void main(){float d=length(gl_PointCoord-.5)*2.0;if(d>1.0)discard;float alpha=(1.0-smoothstep(.15,1.0,d))*vAlpha;color=vec4(vInk,alpha);}`;

export function createParticleRenderer(canvas:HTMLCanvasElement){
 const context=canvas.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:false,powerPreference:'default',failIfMajorPerformanceCaveat:true});
 if(!context)throw new Error('WebGL2 unavailable');
 const gl:WebGL2RenderingContext=context;
 const buffers:WebGLBuffer[]=[],shaders:WebGLShader[]=[];
 function buffer(data:Float32Array|number){const b=gl.createBuffer();if(!b)throw new Error('Particle buffer unavailable');buffers.push(b);gl.bindBuffer(gl.ARRAY_BUFFER,b);if(typeof data==='number')gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_COPY);else gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);return b;}
 function shader(type:number,source:string){const s=gl.createShader(type);if(!s)throw new Error('Shader unavailable');shaders.push(s);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error('Particle shader compilation failed');return s;}
 const program=gl.createProgram();if(!program)throw new Error('Program unavailable');
 gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));
 gl.transformFeedbackVaryings(program,['vWorld','vInk'],gl.SEPARATE_ATTRIBS);gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error('Particle shader linking failed');
 gl.useProgram(program);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 const count=matchMedia('(max-width:700px)').matches?22000:64000;
 const scenes=createScenes(count);
 const geometry=new Map(scenes.map((s,i)=>{
  let maxX=.001,maxY=.001;for(let j=0;j<s.points.length;j+=3){maxX=Math.max(maxX,Math.abs(s.points[j]));maxY=Math.max(maxY,Math.abs(s.points[j+1]));}
  return[sceneKeys[i],{buffer:buffer(s.points),maxX,maxY}] as const;
 }));
 const captures=[buffer(count*3*4),buffer(count*3*4)];let captureIndex=0;
 const seed=buffer(Float32Array.from({length:count},(_,i)=>Math.abs(Math.sin(i*127.1)*43758.5453)%1));
 const at={from:gl.getAttribLocation(program,'aFrom'),to:gl.getAttribLocation(program,'aTo'),seed:gl.getAttribLocation(program,'aSeed')};
 function bind(location:number,b:WebGLBuffer,size:number){gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(location);gl.vertexAttribPointer(location,size,gl.FLOAT,false,0,0);}
 bind(at.seed,seed,1);
 const names=['uFromPlacement','uToPlacement','uViewport','uPointer','uProgress','uTime','uDpr','uMotion','uTurn','uSize','uFromInk','uToInk','uObstacleCount','uObstacles[0]'];
 const u=Object.fromEntries(names.map(n=>[n,gl.getUniformLocation(program,n)]));
 const feedback=gl.createTransformFeedback();
 // A second capture target receives colour, which is not used as an input; it preserves a valid feedback contract.
 const capturedColor=buffer(count*3*4);
 let width=innerWidth,height=innerHeight,dpr=1,running=false,visible=true,destroyed=false,frame=0,last=0,time=0,elapsed=0,duration=1.55;
 let targetKey='name',ready=false,progress=1;
 let fromBuffer=geometry.get('name')!.buffer,toBuffer=fromBuffer;
 let fromPlacement:Placement=[0,0,1],toPlacement:Placement=[0,0,1];
 let fromInk:FieldInk=[.8,.91,.78],toInk:FieldInk=fromInk;
 let obstacles=new Float32Array(24*4),obstacleCount=0;
 const pointer={x:100000,y:100000,tx:100000,ty:100000};
 function placement(key:string,box:FieldBox):Placement{
  const g=geometry.get(key)||geometry.get('services')!;
  const scale=Math.min(box.width*.44/g.maxX,box.height*.43/g.maxY);
  return[box.x+box.width/2-width/2,height/2-box.y-box.height/2,scale];
 }
 function uniforms(){
  gl.useProgram(program);bind(at.from,fromBuffer,3);bind(at.to,toBuffer,3);
  gl.uniform3fv(u.uFromPlacement,fromPlacement);gl.uniform3fv(u.uToPlacement,toPlacement);
  gl.uniform2f(u.uViewport,width,height);gl.uniform2f(u.uPointer,pointer.x,pointer.y);
  gl.uniform1f(u.uProgress,progress);gl.uniform1f(u.uTime,time);gl.uniform1f(u.uDpr,dpr);gl.uniform1f(u.uMotion,running?1:0);
  gl.uniform1f(u.uTurn,['name','hello','frontend','book','writer'].includes(targetKey)?0:.45);
  gl.uniform1f(u.uSize,targetKey==='name'||targetKey==='hello'?1.7:1);
  gl.uniform3fv(u.uFromInk,fromInk);gl.uniform3fv(u.uToInk,toInk);
  gl.uniform1i(u.uObstacleCount,obstacleCount);gl.uniform4fv(u['uObstacles[0]'],obstacles);
 }
 function draw(){if(destroyed||gl.isContextLost()||!ready)return;uniforms();gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.POINTS,0,count);}
 function capture(){
  const dst=captures[captureIndex];captureIndex=1-captureIndex;
  // GPU feedback samples the exact in-flight pose, including a hand-off interrupted by reverse scrolling.
  uniforms();gl.enable(gl.RASTERIZER_DISCARD);gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,feedback);
  gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,0,dst);gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,1,capturedColor);
  gl.beginTransformFeedback(gl.POINTS);gl.drawArrays(gl.POINTS,0,count);gl.endTransformFeedback();
  gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,0,null);gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,1,null);
  gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,null);gl.disable(gl.RASTERIZER_DISCARD);
  return dst;
 }
 function tick(now:number){frame=0;if(!running||!visible||destroyed)return;const dt=Math.min((now-last)/1000,.05);last=now;time+=dt;elapsed+=dt;progress=Math.min(1,elapsed/duration);pointer.x+=(pointer.tx-pointer.x)*.12;pointer.y+=(pointer.ty-pointer.y)*.12;draw();frame=requestAnimationFrame(tick);}
 function sync(){cancelAnimationFrame(frame);last=performance.now();if(running&&visible&&!destroyed)frame=requestAnimationFrame(tick);else draw();}
 function resize(){const r=canvas.getBoundingClientRect();width=Math.max(1,r.width);height=Math.max(1,r.height);dpr=Math.min(devicePixelRatio,1.6);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);draw();}
 const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(canvas);resize();
 return{
  transition(key:string,box:FieldBox,ink:FieldInk,fast=false){
   if(!geometry.has(key))key='services';
   if(ready){fromBuffer=capture();fromPlacement=[0,0,1];fromInk=fromInk.map((c,i)=>c+(toInk[i]-c)*progress) as FieldInk;}
   targetKey=key;toBuffer=geometry.get(key)!.buffer;toPlacement=placement(key,box);toInk=ink;
   if(!ready){fromBuffer=toBuffer;fromPlacement=[...toPlacement];fromInk=ink;}
   progress=ready&&running?0:1;elapsed=progress?2:0;duration=fast?.65:1.55;ready=true;draw();
  },
  place(box:FieldBox,ink?:FieldInk){if(ink)toInk=ink;toPlacement=placement(targetKey,box);if(!running){fromBuffer=toBuffer;fromPlacement=[...toPlacement];progress=1;}draw();},
  obstacles(rects:FieldBox[]){obstacleCount=Math.min(24,rects.length);obstacles=new Float32Array(24*4);for(let i=0;i<obstacleCount;i++){const r=rects[i];obstacles.set([r.x-width/2-3,height/2-r.y-r.height-3,r.x+r.width-width/2+3,height/2-r.y+3],i*4);}if(!running)draw();},
  setMotion(value:boolean){running=value;if(!value){progress=1;fromBuffer=toBuffer;fromPlacement=[...toPlacement];pointer.x=pointer.tx=100000;pointer.y=pointer.ty=100000;}sync();},
  setVisible(value:boolean){visible=value;sync();},
  pointer(x:number,y:number){pointer.tx=x-width/2;pointer.ty=height/2-y;},
  dispose(){destroyed=true;cancelAnimationFrame(frame);resizeObserver.disconnect();for(const b of buffers)gl.deleteBuffer(b);for(const s of shaders)gl.deleteShader(s);gl.deleteTransformFeedback(feedback);gl.deleteProgram(program);}
 };
}
