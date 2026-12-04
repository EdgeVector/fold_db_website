// The approved ferrofluid study, adapted to a disposable page renderer.
// All material colours come from public/site.css; the field stays browser-local.
export function createFerrofluid(canvas, onPlayingChange, onError, { ambient = false } = {}) {
  const gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});
  if (!gl) { onError(); return {toggle(){},refreshLighting(){},dispose(){}}; }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const cameraOrigin=[2.05,1.82,3.3],cameraTarget=[0,0.02,0];
  const normalize=v=>{const length=Math.hypot(...v);return v.map(n=>n/length);};
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const cameraForward=normalize(cameraTarget.map((n,i)=>n-cameraOrigin[i]));
  const cameraRight=normalize(cross(cameraForward,[0,1,0]));
  const cameraUp=cross(cameraRight,cameraForward);
  const magnet={x:0,z:0,targetX:0,targetZ:0,power:0,targetPower:0};
  // Keep the softened attraction from the approved prototype.
  const magneticForceScale=1/3;
  let time=2.2,playing=!reduced.matches,frame=0,lastPaint=0,inView=true,disposed=false;
  const vertex=`
    attribute vec2 position;
    varying vec2 coordinate;
    void main(){coordinate=position;gl_Position=vec4(position,0.0,1.0);}
  `;
  const fragment=`
    precision highp float;
    varying vec2 coordinate;
    uniform vec2 resolution;
    uniform float clock;
    uniform float strength;
    uniform float density;
    uniform float focal;
    uniform vec3 cameraOrigin;
    uniform vec3 cameraTarget;
    uniform vec2 magnet;
    uniform float magnetPower;
    uniform vec3 paper;
    uniform vec3 metal;
    uniform vec3 lightColor;
    uniform vec3 warmColor;
    uniform vec3 coolColor;
    uniform float ambientMode;

    float ellipsoid(vec3 p,vec3 r){
      float k0=length(p/r);
      float k1=length(p/(r*r));
      return k0*(k0-1.0)/max(k1,0.0001);
    }
    float peaks(vec2 xz){
      float spacing=0.255/density;
      vec2 q=xz+vec2(clock*0.037,0.032*sin(clock*0.22));
      float row=floor(q.y/(spacing*0.866)+0.5);
      float nearest=10.0;
      for(int i=-1;i<=1;i++){
        float rr=row+float(i);
        float shift=mod(rr,2.0)*spacing*0.5;
        float column=floor((q.x-shift)/spacing+0.5);
        vec2 center=vec2(column*spacing+shift,rr*spacing*0.866);
        nearest=min(nearest,length(q-center));
      }
      float cone=pow(max(0.0,1.0-sqrt(nearest*nearest+0.00006)/(spacing*0.67)),2.0);
      float wave=0.5+0.5*sin(xz.x*2.6+xz.y*2.0-clock*0.58);
      float taper=1.0-length(xz/vec2(1.32,0.93));
      return cone*(0.15+0.35*wave)*smoothstep(0.015,0.32,taper)*strength;
    }
    float scene(vec3 p){
      vec2 away=p.xz-magnet;
      float pull=magnetPower*exp(-dot(away,away)/0.32);
      // Inverse deformation gathers the lattice toward the magnet. Its
      // height-dependent part bends the tips while the liquid base stays put.
      vec2 gathered=p.xz+away*pull*(0.45+0.75*smoothstep(0.08,0.65,p.y));
      float spike=peaks(gathered)*(1.0+pull*0.32)+pull*0.045;
      p.y-=spike*smoothstep(-0.03,0.16,p.y);
      return ellipsoid(p,vec3(1.32,0.265,0.93))*0.24/(1.0+magnetPower*0.65);
    }
    vec3 normalAt(vec3 p){
      vec2 e=vec2(0.0018,0.0);
      return normalize(vec3(scene(p+e.xyy)-scene(p-e.xyy),scene(p+e.yxy)-scene(p-e.yxy),scene(p+e.yyx)-scene(p-e.yyx)));
    }
    float softbox(vec3 direction,vec3 aim,vec2 size){
      vec3 n=normalize(aim);
      vec3 right=normalize(cross(vec3(0.0,1.0,0.0),n));
      vec3 up=cross(n,right);
      float facing=dot(direction,n);
      vec2 uv=vec2(dot(direction,right),dot(direction,up))/max(facing,0.001);
      vec2 edge=1.0-smoothstep(size*0.66,size,abs(uv));
      return edge.x*edge.y*smoothstep(0.0,0.1,facing);
    }
    vec3 environment(vec3 d){
      float drift=sin(clock*0.13)*mix(0.05,0.24,ambientMode);
      vec3 color=paper*0.36;
      color+=lightColor*softbox(d,vec3(-0.7,1.0,0.25),vec2(0.34,0.78))*mix(1.0,0.7,ambientMode);
      color+=coolColor*softbox(d,vec3(0.9,0.55,-0.4),vec2(mix(0.12,0.35,ambientMode),0.9))*mix(0.75,1.05,ambientMode);
      color+=warmColor*softbox(d,vec3(0.0+drift,0.6,-1.0),vec2(1.1,mix(0.12,0.28,ambientMode)))*mix(0.58,0.9,ambientMode);
      color+=lightColor*pow(max(dot(d,normalize(vec3(-0.3,0.9,0.8))),0.0),6.0)*0.25;
      return color;
    }
    float occlusion(vec3 p,vec3 n){
      float occ=0.0;
      for(int i=1;i<=4;i++){
        float h=float(i)*0.045;
        occ+=(h-scene(p+n*h)*(1.0+magnetPower*0.65)/0.24)*0.32;
      }
      return clamp(1.0-occ*1.8,0.35,1.0);
    }
    void main(){
      vec2 uv=coordinate;
      uv.x*=resolution.x/resolution.y;
      vec3 origin=cameraOrigin;
      vec3 target=cameraTarget;
      vec3 forward=normalize(target-origin);
      vec3 right=normalize(cross(forward,vec3(0.0,1.0,0.0)));
      vec3 up=cross(right,forward);
      vec3 ray=normalize(forward*focal+right*uv.x+up*uv.y);
      float b=dot(origin,ray);
      float c=dot(origin,origin)-2.5;
      float discriminant=b*b-c;
      float distance=0.0;
      float end=0.0;
      bool hit=false;
      if(discriminant>0.0){
        distance=max(0.0,-b-sqrt(discriminant));
        end=-b+sqrt(discriminant);
        for(int i=0;i<220;i++){
          vec3 pos=origin+ray*distance;
          float d=scene(pos);
          if(d<0.00165){hit=true;break;}
          distance+=max(d,0.0003);
          if(distance>end)break;
        }
      }
      vec3 color=paper;
      float floorDistance=(-0.29-origin.y)/ray.y;
      if(floorDistance>0.0){
        vec3 floorPoint=origin+ray*floorDistance;
        float shadow=exp(-dot(floorPoint.xz/vec2(1.35,0.82),floorPoint.xz/vec2(1.35,0.82))*1.2);
        color*=1.0-shadow*0.43;
      }
      if(hit){
        vec3 pos=origin+ray*distance;
        vec3 n=normalAt(pos);
        vec3 reflection=reflect(ray,n);
        float fresnel=0.56+0.44*pow(1.0-max(dot(-ray,n),0.0),5.0);
        float ambient=occlusion(pos,n);
        float diffuse=max(dot(n,normalize(vec3(-0.3,0.85,0.8))),0.0);
        color=metal*(0.48+diffuse*0.4)+environment(reflection)*fresnel;
        color*=ambient;
        color=mix(color,environment(reflection+vec3(0.02,0.015,0.0))*fresnel,0.12);
      }
      gl_FragColor=vec4(clamp(color,0.0,1.0),1.0);
    }
  `;

  const shaders=[];
  function compile(type,source){
    const shader=gl.createShader(type);shaders.push(shader);
    gl.shaderSource(shader,source);gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    return shader;
  }
  const program=gl.createProgram();
  try {
    gl.attachShader(program,compile(gl.VERTEX_SHADER,vertex));
    gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
  } catch {
    shaders.forEach(shader=>gl.deleteShader(shader));gl.deleteProgram(program);onError();
    return {toggle(){},refreshLighting(){},dispose(){}};
  }
  gl.useProgram(program);
  const buffer=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
  const position=gl.getAttribLocation(program,'position');
  gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
  const uniforms=Object.fromEntries(['resolution','clock','strength','density','focal','cameraOrigin','cameraTarget','magnet','magnetPower','paper','metal','lightColor','warmColor','coolColor','ambientMode'].map(key=>[key,gl.getUniformLocation(program,key)]));
  gl.uniform3fv(uniforms.cameraOrigin,cameraOrigin);gl.uniform3fv(uniforms.cameraTarget,cameraTarget);
  gl.uniform1f(uniforms.strength,1);gl.uniform1f(uniforms.density,1);
  gl.uniform1f(uniforms.ambientMode,ambient?1:0);
  const lighting={};
  function refreshLighting({animate=false}={}){
    if(disposed||gl.isContextLost())return;
    const probe=document.createElement('span');canvas.parentElement.append(probe);
    for(const [uniform,token] of [['paper','bg'],['metal','fluid-metal'],['lightColor','fluid-light'],['warmColor','fluid-warm'],['coolColor','fluid-cool']]){
      probe.style.color=`var(--${token})`;
      const color=getComputedStyle(probe).color.match(/[\d.]+/g).slice(0,3).map(n=>+n/255);
      const previous=lighting[uniform];
      lighting[uniform]={
        value:animate&&playing&&!reduced.matches&&previous ? previous.value : [...color],
        target:color,
      };
    }
    probe.remove();render();
  }
  function lens(aspect){
    const blend=Math.max(0,Math.min(1,(aspect-1.45)/0.4));
    const phoneScale=1+0.35*(1-Math.max(0,Math.min(1,(aspect-1.45)/0.55)));
    const focal=Math.min(5.8,(2.35+0.4*blend*blend*(3-2*blend))*aspect)*phoneScale;
    return ambient ? Math.max(9,focal*3.4) : focal;
  }
  function render(){
    if(disposed||gl.isContextLost())return;
    const width=canvas.clientWidth,height=canvas.clientHeight;
    if(!width||!height)return;
    // The blurred backdrop needs very few pixels; keep the hero crisp.
    const ratio=ambient ? Math.min(0.5,480/Math.max(width,height)) : Math.min(1.35,devicePixelRatio||1,1150/width);
    const w=Math.round(width*ratio),h=Math.round(height*ratio);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);}
    gl.uniform2f(uniforms.resolution,w,h);gl.uniform1f(uniforms.clock,time);
    // A small camera drift makes the blurred reflections visibly travel.
    // It shares the surface clock, so pause and reduced motion stop both.
    if(ambient)gl.uniform3fv(uniforms.cameraTarget,[Math.sin(time*0.16)*0.16,0.02,Math.cos(time*0.13)*0.12]);
    gl.uniform1f(uniforms.focal,lens(w/h));gl.uniform2f(uniforms.magnet,magnet.x,magnet.z);
    gl.uniform1f(uniforms.magnetPower,magnet.power*magneticForceScale);
    for(const [uniform,{value}] of Object.entries(lighting))gl.uniform3fv(uniforms[uniform],value);
    gl.drawArrays(gl.TRIANGLES,0,6);
  }
  function settling(){return Math.abs(magnet.power-magnet.targetPower)>0.001||(magnet.power>0.001&&Math.hypot(magnet.x-magnet.targetX,magnet.z-magnet.targetZ)>0.001);}
  function tick(now){
    frame=0;if(disposed||document.hidden||!inView)return;
    if(now-lastPaint>=(ambient?50:magnet.targetPower>0?32:40)){
      const dt=Math.min((now-lastPaint)/1000,0.2);lastPaint=now;
      if(playing){
        time+=dt*(ambient?0.4/3:1);
        // Blend the light, not the liquid: section changes keep the slow
        // surface clock and camera position continuous. Pause freezes both.
        const blend=1-Math.exp(-dt*3);
        for(const {value,target} of Object.values(lighting)){
          for(let i=0;i<3;i++)value[i]+=(target[i]-value[i])*blend;
        }
      }
      const follow=1-Math.exp(-dt*11),fade=1-Math.exp(-dt*(magnet.targetPower>0?13:6));
      magnet.x+=(magnet.targetX-magnet.x)*follow;magnet.z+=(magnet.targetZ-magnet.z)*follow;
      magnet.power+=(magnet.targetPower-magnet.power)*fade;
      if(!settling()){magnet.x=magnet.targetX;magnet.z=magnet.targetZ;magnet.power=magnet.targetPower;}
      render();
    }
    if(playing||settling())frame=requestAnimationFrame(tick);
  }
  function wake(){if(!frame&&!disposed&&!document.hidden&&inView&&(playing||settling())){lastPaint=performance.now();frame=requestAnimationFrame(tick);}}
  function sync(){cancelAnimationFrame(frame);frame=0;wake();}
  function release(){magnet.targetPower=0;if(reduced.matches){magnet.power=0;render();}else wake();}
  function pointer(event){
    if(event.pointerType==='touch'&&!event.buttons&&event.type!=='pointerdown')return;
    const rect=canvas.getBoundingClientRect(),aspect=rect.width/rect.height;
    if(!rect.width||!rect.height)return;
    const u=((event.clientX-rect.left)/rect.width*2-1)*aspect,v=1-(event.clientY-rect.top)/rect.height*2;
    const focal=lens(aspect);
    const ray=normalize(cameraForward.map((n,i)=>n*focal+cameraRight[i]*u+cameraUp[i]*v));
    if(ray[1]>=-0.01)return release();
    const distance=(0.265-cameraOrigin[1])/ray[1];
    let x=cameraOrigin[0]+ray[0]*distance,z=cameraOrigin[2]+ray[2]*distance;
    const radius=Math.hypot(x/1.32,z/0.93);
    magnet.targetPower=Math.max(0,Math.min(1,(1.75-radius)/0.5));
    if(radius>1.28){x*=1.28/radius;z*=1.28/radius;}
    magnet.targetX=x;magnet.targetZ=z;
    if(magnet.power<0.01){magnet.x=x;magnet.z=z;}
    if(reduced.matches){magnet.x=x;magnet.z=z;magnet.power=magnet.targetPower;render();}else wake();
  }
  const events=new AbortController();
  const listen=(target,event,callback)=>target.addEventListener(event,callback,{signal:events.signal});
  if(!ambient){
    listen(canvas,'pointermove',pointer);
    listen(canvas,'pointerdown',event=>{pointer(event);if(event.pointerType!=='mouse')canvas.setPointerCapture(event.pointerId);});
    listen(canvas,'pointerleave',release);
    listen(canvas,'pointerup',event=>{if(event.pointerType!=='mouse')release();});
    listen(canvas,'pointercancel',release);
    listen(window,'blur',release);
  }
  listen(document,'visibilitychange',sync);
  listen(reduced,'change',()=>{playing=!reduced.matches;onPlayingChange(playing,reduced.matches);sync();});
  listen(canvas,'webglcontextlost',event=>{event.preventDefault();playing=false;cancelAnimationFrame(frame);onError();});
  const resize=new ResizeObserver(render);resize.observe(canvas);
  const visibility=new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;sync();},{threshold:0.01});visibility.observe(canvas);
  onPlayingChange(playing,reduced.matches);refreshLighting();wake();
  return {
    refreshLighting,
    toggle(){if(reduced.matches){time+=2;render();return;}playing=!playing;onPlayingChange(playing,false);sync();},
    dispose(){disposed=true;cancelAnimationFrame(frame);events.abort();resize.disconnect();visibility.disconnect();gl.deleteBuffer(buffer);shaders.forEach(shader=>gl.deleteShader(shader));gl.deleteProgram(program);}
  };
}
