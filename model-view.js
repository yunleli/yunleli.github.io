'use strict';
// Shared display for the two sets of indexed STL meshes. Column vectors use millimetres.
const modelView=(()=>{
  const {sin,cos}=Math;
  function project(point,model,width,height,yaw,pitch){
    const [x,y,z]=point.map((v,i)=>v-model.center[i]);
    const horizontal=x*cos(yaw)+y*sin(yaw);
    const depth=horizontal*cos(pitch)+z*sin(pitch);
    const ratio=Math.min(width/model.span[0],height/model.span[1])/(1-depth/720);
    return {x:width/2+(-x*sin(yaw)+y*cos(yaw))*ratio,
            y:height/2+(horizontal*sin(pitch)-z*cos(pitch))*ratio,ratio};
  }
  function matrix(x,y,z,t){
    return new Float32Array([...x,0,...y,0,...z,0,...t,1]);
  }
  function renderer(canvas,{geometry,palette,assemble,center,span,lamp}){
    const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});
    if(!gl) return null;
    const program=gl.createProgram(), buffers={};
    function shader(type,source){
      const sh=gl.createShader(type);
      gl.shaderSource(sh,source);
      gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh));
      gl.attachShader(program,sh);
      gl.deleteShader(sh);
    }
    shader(gl.VERTEX_SHADER,`
      attribute vec3 vertex,normal;
      uniform mat4 model;
      uniform vec3 rightDir,upDir,center;
      uniform mediump vec3 eye;
      uniform vec2 size;
      varying mediump vec3 world,n,local;
      void main(){
        local=vertex;
        world=(model*vec4(vertex,1.)).xyz;
        n=mat3(model)*normal;
        vec3 p=world-center;
        float d=dot(p,eye);
        gl_Position=vec4(vec2(dot(p,rightDir),dot(p,upDir))*size,-d/200.,1.-d/720.);
      }
    `);
    shader(gl.FRAGMENT_SHADER,`
      precision mediump float;
      varying vec3 world,n,local;
      uniform vec3 color,eye;
      uniform float part,open,lamp;
      void main(){
        if(world.z<0.)discard;
        vec3 N=normalize(n);
        if(dot(N,eye)<0.)N=-N;
        vec3 key=normalize(vec3(.6,-.48,.92));
        vec3 halfDir=normalize(eye+key);
        float fres=pow(1.-clamp(dot(N,eye),0.,1.),3.);
        float spec=pow(max(0.,dot(N,halfDir)),32.);
        vec3 tint=color;
        if(lamp<.5 && part==3.){
          // The two raised eye pieces and nose are part of the head STL.
          vec3 q=vec3(abs(local.x)-8.,local.y+14.,local.z-22.);
          if(length(q*vec3(1.,2.1,1.))<1.76 && q.y<.15)tint=vec3(.27,.135,.095);
          if(local.y< -21.0 && abs(local.z-16.)<2.6)tint=vec3(.79,.34,.24);
        }
        vec3 shade=tint*(.68+.34*max(0.,dot(N,key))+.075*N.z);
        shade+=vec3(1.,.95,.93)*(.1*spec+.078*fres);
        float dist=length(world-vec3(0.,0.,49.));
        float light=lamp*(.24+.76*open)*(1.-smoothstep(14.,72.,dist));
        shade+=vec3(.25,.119,.032)*light;
        if(world.z<=10.1)shade*=.8+.2*smoothstep(8.,32.,length(world.xy));
        if(lamp>.5 && part==8.){
          vec3 amber=mix(vec3(1.,.66,.14),vec3(1.,.97,.71),.86-.65*fres);
          gl_FragColor=vec4(amber*(.73+.27*open),.67+.2*fres);
        }else gl_FragColor=vec4(shade,1.);
      }
    `);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const attrs=['vertex','normal'].map(name=>gl.getAttribLocation(program,name));
    const u={};
    for(const name of ['model','color','rightDir','upDir','center','eye','size','part','open','lamp'])
      u[name]=gl.getUniformLocation(program,name);
    gl.uniform3fv(u.center,center);
    gl.uniform1f(u.lamp,lamp?1:0);
    for(const [id,[count,data]] of Object.entries(geometry)){
      const bytes=Uint8Array.from(atob(data),ch=>ch.charCodeAt(0));
      const v=new Int16Array(bytes.buffer,0,count);
      const idx=new Uint16Array(bytes.buffer,2*count);
      const points=new Float32Array(idx.length*6);
      for(let i=0;i<idx.length;i+=3){
        const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3;
        const x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2];
        const p=v[c]-v[a],q=v[c+1]-v[a+1],r=v[c+2]-v[a+2];
        const nx=y*r-z*q,ny=z*p-x*r,nz=x*q-y*p;
        const len=Math.hypot(nx,ny,nz)||1;
        for(let j=i;j<i+3;j++){
          const k=idx[j]*3;
          points.set([v[k]/100,v[k+1]/100,v[k+2]/100,nx/len,ny/len,nz/len],6*j);
        }
      }
      // Smooth curved surfaces while preserving the edges of ears, hinges and holes.
      if((!lamp && (id==='2'||id==='3')) || (lamp && id==='8')){
        const normals=new Float32Array(count);
        for(let i=0;i<idx.length;i++)
          for(let axis=0;axis<3;axis++) normals[3*idx[i]+axis]+=points[6*i+3+axis];
        for(let i=0;i<idx.length;i++){
          const k=idx[i]*3,j=6*i+3;
          const len=Math.hypot(normals[k],normals[k+1],normals[k+2])||1;
          if((normals[k]*points[j]+normals[k+1]*points[j+1]+normals[k+2]*points[j+2])/len>.92){
            for(let axis=0;axis<3;axis++)points[j+axis]=normals[k+axis]/len;
          }
        }
      }
      const buffer=gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferData(gl.ARRAY_BUFFER,points,gl.STATIC_DRAW);
      buffers[id]={buffer,count:idx.length};
    }
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    attrs.forEach(loc=>gl.enableVertexAttribArray(loc));
    function draw(id,model){
      gl.uniformMatrix4fv(u.model,false,model);
      gl.uniform3fv(u.color,palette[id]);
      gl.uniform1f(u.part,id);
      gl.bindBuffer(gl.ARRAY_BUFFER,buffers[id].buffer);
      attrs.forEach((loc,i)=>gl.vertexAttribPointer(loc,3,gl.FLOAT,false,24,i*12));
      gl.drawArrays(gl.TRIANGLES,0,buffers[id].count);
    }
    return (open,yaw,pitch)=>{
      const dpi=Math.min(devicePixelRatio||1,2);
      const w=Math.round(canvas.clientWidth*dpi),h=Math.round(canvas.clientHeight*dpi);
      if(!w||!h)return;
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
      gl.viewport(0,0,w,h);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      const scale=Math.min(w/span[0],h/span[1]);
      gl.uniform2f(u.size,2*scale/w,2*scale/h);
      gl.uniform3f(u.eye,cos(yaw)*cos(pitch),sin(yaw)*cos(pitch),sin(pitch));
      gl.uniform3f(u.rightDir,-sin(yaw),cos(yaw),0);
      gl.uniform3f(u.upDir,-cos(yaw)*sin(pitch),-sin(yaw)*sin(pitch),cos(pitch));
      gl.uniform1f(u.open,open);
      assemble(draw,open);
    };
  }

  // Keep the GPU buffers across visits. Each dialog owns its controls and its animation clock.
  const displays=new WeakMap();
  const clamp=(x,low,high)=>Math.max(low,Math.min(high,x));
  function mount(host,model,inline=false){
    const {lamp}=model;
    if(!displays.has(model)){
      const surface=element('canvas',lamp?'flower-canvas':'anne-canvas');
      surface.setAttribute('aria-label',model.alt);
      surface.setAttribute('role','img');
      let paint;
      try{paint=renderer(surface,model);}catch(error){console.warn(error);}
      if(!paint)return null;
      displays.set(model,{canvas:surface,paint});
    }
    const {canvas,paint}=displays.get(model);
    const panel=element('div','motion-panel '+(lamp?'flower-panel':'anne-panel'));
    const stage=element('div','motion-stage '+(lamp?'flower-stage':'anne-stage'));
    const controls=element('div','motion-controls');
    const hint=element('span','micro','Drag to rotate');
    const reset=element('button',lamp?'reset-flower':'reset-anne','Reset view');
    const extra=element('button',lamp?'breathe':'tail-view');
    const slider=element('input',lamp?'bloom-range':'crank-range');
    const limit=lamp?100:360;
    slider.type='range';slider.min='0';slider.max=String(limit);slider.step='1';
    slider.setAttribute('aria-label',lamp?'Petal opening':'Crank angle');
    const toggle=element('button',lamp?'toggle-bloom':'toggle-anne');
    const row=element('div','motion-row');
    row.append(toggle,slider);
    controls.append(row,hint,extra,reset);
    stage.append(canvas);
    panel.append(stage,controls);
    panel.hidden=true;
    host.append(panel);

    let [yaw,pitch]=model.view;
    let amount=0,phase=0,velocity=0,direction=0,loop=false,turnsLeft=0;
    let first=true,drag=null,camera=null,rear=false,request=0,lastTime=0,wait=0;
    const draw=()=>{
      if(panel.hidden)return;
      const value=Math.round(amount*limit);
      slider.value=String(value);
      slider.setAttribute('aria-valuetext',value+(lamp?'% open':' degrees'));
      slider.style.setProperty('--position',value/limit*100+'%');
      if(lamp){
        toggle.textContent=(direction?direction>0:amount>=.5)?'Close petals':'Open petals';
        extra.textContent=loop?'Stop loop':'Breathe';
        extra.setAttribute('aria-pressed',String(loop));
        stage.style.setProperty('--warmth',String(.12+.43*amount));
      }else{
        toggle.textContent=direction?'Pause':'Turn crank';
        extra.textContent=rear?'Front view':'Rear view';
        extra.setAttribute('aria-pressed',String(rear));
      }
      if(inline || viewer.open)paint(amount,yaw,pitch);
    };
    function stop(){
      direction=velocity=turnsLeft=wait=0;
      loop=false;
    }
    function schedule(){
      if(!request&&!panel.hidden&&!document.hidden){
        lastTime=performance.now();
        request=requestAnimationFrame(tick);
      }
    }
    function tick(now){
      request=0;
      if(panel.hidden||(!inline && !viewer.open)||document.hidden)return;
      const dt=clamp((now-lastTime)/1000,0,.07);
      lastTime=now;
      if(camera){
        camera.time=Math.min(1,camera.time+dt/.7);
        const t=camera.time**2*(3-2*camera.time);
        yaw=camera.yaw+camera.arc*t;
        pitch=camera.pitch+(camera.endPitch-camera.pitch)*t;
        if(camera.time===1)camera=null;
      }
      if(wait>0)wait-=dt;
      else if(direction && lamp){
        // Ease into a reversal. A sinusoidal stroke slows the ring at both ends.
        velocity+=(direction-velocity)*(1-Math.exp(-dt/.06));
        phase=clamp(phase+dt*velocity/(loop?2.75:1.54),0,1);
        amount=(1-cos(Math.PI*phase))*.5;
        if(phase===(direction===1?1:0)){
          if(loop){direction=-direction;velocity=0;wait=.26;}
          else stop();
        }
      }else if(direction){
        const travel=Math.min(turnsLeft,dt/2.15);
        turnsLeft-=travel;
        amount=(amount+travel)%1;
        if(turnsLeft<=0){
          if(amount>.99999)amount=0;
          stop();
        }
      }
      draw();
      if(direction||camera)request=requestAnimationFrame(tick);
    }
    function play(auto=false){
      if(lamp){
        loop=false;
        direction=direction?-direction:(amount>=.5?-1:1);
        if(reduced.matches){amount=phase=direction>0?1:0;stop();}
      }else if(direction)stop();
      else{direction=1;turnsLeft=auto?2:Infinity;}
      wait=(auto && direction) ? .32 : 0;
      draw();
      schedule();
    }
    function place(value){
      stop();
      amount=clamp(value,0,1);
      if(lamp)phase=Math.acos(1-2*amount)/Math.PI;
      draw();
    }
    function look(back){
      rear=back;
      const [target,endPitch]=back?model.rear:model.view;
      const arc=Math.atan2(sin(target-yaw),cos(target-yaw));
      if(reduced.matches){yaw=target;pitch=endPitch;camera=null;}
      else camera={yaw,pitch,arc,endPitch,time:0};
      draw();
      schedule();
    }
    extra.addEventListener('click',()=>{
      if(!lamp){
        look(!rear);
        if(rear && !direction && !reduced.matches){
          direction=1;
          turnsLeft=1;
          wait=.68;
        }
        return;
      }
      if(loop)stop();
      else{loop=true;direction=direction||(amount>=.5?-1:1);wait=0;}
      draw();
      schedule();
    });
    toggle.addEventListener('click',()=>play());
    slider.addEventListener('pointerdown',()=>{stop();draw();});
    slider.addEventListener('input',()=>place(Number(slider.value)/limit));
    reset.addEventListener('click',()=>look(false));

    // Hit-test the real ring or handle projected through the current camera.
    function controlAt(e){
      const rect=stage.getBoundingClientRect();
      const control=model.handle(amount,yaw);
      const pt=project(control,model,rect.width,rect.height,yaw,pitch);
      const x=e.clientX-rect.left-pt.x,y=e.clientY-rect.top-pt.y;
      if(lamp)return Math.abs(x)<22*pt.ratio&&Math.abs(y)<Math.max(20,9*pt.ratio);
      return Math.hypot(x,y)<Math.max(27,13*pt.ratio);
    }
    stage.addEventListener('pointerdown',e=>{
      if(e.button!==0||drag)return;
      camera=null;
      stage.setPointerCapture(e.pointerId);
      drag={x:e.clientX,y:e.clientY,yaw,pitch,amount,id:e.pointerId,moved:false,part:controlAt(e)};
    });
    stage.addEventListener('pointermove',e=>{
      if(!drag){
        if(e.pointerType==='mouse')stage.classList.toggle('over-part',controlAt(e));
        return;
      }
      if(e.pointerId!==drag.id)return;
      const x=e.clientX-drag.x,y=e.clientY-drag.y;
      if(!drag.moved && Math.hypot(x,y)<4)return;
      drag.moved=true;
      if(drag.part){
        const span=Math.max(95,stage.clientHeight*.34);
        if(lamp)place(drag.amount+y/span);
        else place(((drag.amount+(x-y)/span)%1+1)%1);
      }else{
        yaw=drag.yaw-x*.012;
        pitch=clamp(drag.pitch+y*.008,.12,1.35);
        draw();
      }
    });
    stage.addEventListener('pointerup',e=>{
      if(e.pointerId!==drag?.id)return;
      if(!drag.moved)play();
      drag=null;
    });
    stage.addEventListener('lostpointercapture',()=>{drag=null;});
    const resize=new ResizeObserver(draw);
    resize.observe(stage);
    function pause(){
      cancelAnimationFrame(request);
      request=0;
      camera=drag=null;
      stop();
    }
    function visibility(){
      if(document.hidden){cancelAnimationFrame(request);request=0;}
      else if(direction||camera)schedule();
    }
    document.addEventListener('visibilitychange',visibility);
    if(!inline)viewer.addEventListener('close',()=>{
      pause();
      resize.disconnect();
      document.removeEventListener('visibilitychange',visibility);
    },{once:true});
    return active=>{
      panel.hidden=!active;
      if(!active){pause();return;}
      if(first){
        first=false;
        if(!reduced.matches)play(true);
        else if(lamp)place(1);
      }
      draw();
      schedule();
    };
  }
  return {matrix,mount};
})();
