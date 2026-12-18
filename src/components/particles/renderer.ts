import { createScenes } from './scenes';

const vertex = `#version 300 es
precision highp float;
in vec3 aFrom; in vec3 aTo; in float aSeed;
uniform float uMix; uniform float uTime; uniform float uAspect; uniform float uDpr;
uniform float uMotion; uniform vec2 uPointer;
out float vSeed; out float vDepth;
void main(){
 float t=smoothstep(0.0,1.0,uMix);
 float flight=sin(t*3.14159265);
 vec3 p=mix(aFrom,aTo,t);
 p.xy+=vec2(sin(aSeed*31.0+t*4.0),cos(aSeed*23.0+t*5.0))*.19*flight;
 p.z+=sin(aSeed*17.0)*.2*flight;
 p.xy+=vec2(sin(uTime*.45+aSeed*60.0),cos(uTime*.38+aSeed*43.0))*.0014*uMotion;
 float tilt=(abs(uPointer.x)<1.2?uPointer.x:0.0)*.07*uMotion;
 p.xz=mat2(cos(tilt),-sin(tilt),sin(tilt),cos(tilt))*p.xz;
 vec2 delta=p.xy-uPointer;
 float distance=max(length(delta),.001);
 p.xy+=delta/distance*exp(-distance*distance*120.0)*.075*uMotion;
 float perspective=1.0/(1.0-p.z*.45);
 gl_Position=vec4(p.x*perspective,p.y*uAspect*perspective,0.0,1.0);
 gl_PointSize=(1.5+aSeed*1.6)*uDpr*perspective;
 vSeed=aSeed;vDepth=perspective;
}`;
const fragment = `#version 300 es
precision highp float;
in float vSeed; in float vDepth; out vec4 color;
void main(){
 float d=length(gl_PointCoord-.5)*2.0;
 if(d>1.0)discard;
 float alpha=(1.0-smoothstep(.15,1.0,d))*(.68+vSeed*.32);
 vec3 ink=mix(vec3(.43,.76,.64),vec3(.93,.98,.87),vSeed);
 color=vec4(ink,alpha);
}`;

export function createParticleRenderer(canvas: HTMLCanvasElement) {
  const context=canvas.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:false,powerPreference:'default',failIfMajorPerformanceCaveat:true});
  if(!context)throw new Error('WebGL2 unavailable');
  const gl:WebGL2RenderingContext=context;
  const shaders:WebGLShader[]=[], buffers:WebGLBuffer[]=[];
  const shader=(type:number,source:string)=>{
    const s=gl.createShader(type);if(!s)throw new Error('Shader allocation failed');shaders.push(s);
    gl.shaderSource(s,source);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error('Particle shader compilation failed');return s;
  };
  const program=gl.createProgram();if(!program)throw new Error('Program allocation failed');
  gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error('Particle shader linking failed');
  gl.useProgram(program);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
  const count=matchMedia('(max-width: 700px)').matches?16000:48000;
  const scenes=createScenes(count);
  const attribute=(name:string,size:number,data:Float32Array)=>{
    const buffer=gl.createBuffer();if(!buffer)throw new Error('Particle allocation failed');buffers.push(buffer);
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
    const at=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,size,gl.FLOAT,false,0,0);return buffer;
  };
  const from=attribute('aFrom',3,scenes[0].points),to=attribute('aTo',3,scenes[1].points);
  // Stable seeds keep the same particle identities through every morph.
  attribute('aSeed',1,Float32Array.from({length:count},(_,i)=>Math.abs(Math.sin(i*127.1)*43758.5453)%1));
  const uniform=(s:string)=>gl.getUniformLocation(program,s);
  const u={mix:uniform('uMix'),time:uniform('uTime'),aspect:uniform('uAspect'),dpr:uniform('uDpr'),motion:uniform('uMotion'),pointer:uniform('uPointer')};
  let width=1,height=1,dpr=1,frame=0,running=false,visible=true,destroyed=false;
  let progress=0,current=0,scene=-1,time=0,last=0;
  const pointer={x:8,y:8,tx:8,ty:8};
  function draw(){
    if(destroyed||gl.isContextLost())return;
    const target=running?progress*3:current;
    current+= (target-current)*.09;
    if(Math.abs(target-current)<.0001)current=target;
    const nextScene=Math.min(2,Math.floor(current));
    if(scene!==nextScene){
      scene=nextScene;gl.bindBuffer(gl.ARRAY_BUFFER,from);gl.bufferData(gl.ARRAY_BUFFER,scenes[scene].points,gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER,to);gl.bufferData(gl.ARRAY_BUFFER,scenes[scene+1].points,gl.STATIC_DRAW);
    }
    pointer.x+=(pointer.tx-pointer.x)*.09;pointer.y+=(pointer.ty-pointer.y)*.09;
    gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(program);
    gl.uniform1f(u.mix,current-scene);gl.uniform1f(u.time,time);gl.uniform1f(u.aspect,width/height);gl.uniform1f(u.dpr,dpr);
    gl.uniform1f(u.motion,running?1:0);gl.uniform2f(u.pointer,pointer.x,pointer.y);
    gl.drawArrays(gl.POINTS,0,count);
  }
  function tick(now:number){
    frame=0;if(!running||!visible||destroyed)return;
    time+=Math.min((now-last)/1000,.04);last=now;draw();frame=requestAnimationFrame(tick);
  }
  function sync(){cancelAnimationFrame(frame);frame=0;last=performance.now();if(running&&visible&&!destroyed)frame=requestAnimationFrame(tick);else draw();}
  function resize(){const r=canvas.getBoundingClientRect();width=Math.max(1,r.width);height=Math.max(1,r.height);dpr=Math.min(devicePixelRatio,1.75);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);draw();}
  const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(canvas);resize();
  return {
    setProgress(value:number){progress=Math.max(0,Math.min(1,value));},
    setMotion(value:boolean){running=value;if(!value){current=0;pointer.x=pointer.tx=8;pointer.y=pointer.ty=8;}sync();},
    setVisible(value:boolean){visible=value;sync();},
    pointer(x:number,y:number){pointer.tx=x;pointer.ty=y;},
    dispose(){destroyed=true;cancelAnimationFrame(frame);resizeObserver.disconnect();for(const b of buffers)gl.deleteBuffer(b);for(const s of shaders)gl.deleteShader(s);gl.deleteProgram(program);}
  };
}
