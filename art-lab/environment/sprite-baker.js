'use strict';
// Offline-style sprite bake: a real depth-tested WebGL2 mesh render, then a static canvas.
// The game can use exported transparent PNGs without running this renderer at runtime.
(function(root){
const dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{let n=Math.hypot(...a);return a.map(v=>v/n)};
function frame(mesh,direction,aspect,pad=1.12){
 const f=unit(direction),r=unit(cross([0,1,0],f)),u=cross(f,r),axes=[r,u,f],min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 for(const t of mesh.tri)for(const p of t.p)axes.forEach((a,i)=>{let x=dot(p,a);min[i]=Math.min(min[i],x);max[i]=Math.max(max[i],x)});
 const mid=min.map((x,i)=>(x+max[i])/2),span=max.map((x,i)=>Math.max(.01,x-min[i]));
 let h=Math.max(span[1],span[0]/aspect)*pad,w=h*aspect,z=span[2]+2;
 return new Float32Array([r[0]*2/w,u[0]*2/h,-f[0]*2/z,0,r[1]*2/w,u[1]*2/h,-f[1]*2/z,0,r[2]*2/w,u[2]*2/h,-f[2]*2/z,0,-mid[0]*2/w,-mid[1]*2/h,mid[2]*2/z,1])
}
const vert='#version 300 es\nprecision highp float;layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec3 c;uniform mat4 camera;uniform mat4 lightCamera;out vec3 N;out vec3 C;out vec4 S;out vec3 W;void main(){N=n;C=c;W=p;S=lightCamera*vec4(p,1.);gl_Position=camera*vec4(p,1.);}';
const frag='#version 300 es\nprecision highp float;in vec3 N;in vec3 C;in vec4 S;in vec3 W;uniform vec3 lightDir;uniform sampler2D shadow;out vec4 pixel;void main(){vec3 n=normalize(N);vec3 q=S.xyz/S.w*.5+.5;float diffuse=max(0.,dot(n,lightDir));float visibility=1.;if(all(greaterThan(q,vec3(0.)))&&all(lessThan(q,vec3(1.)))){visibility=0.;float bias=max(.0007,.002*(1.-diffuse));for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){float d=texture(shadow,q.xy+vec2(float(i),float(j))*1.5/1024.).r;visibility+=q.z-bias<=d?1.:.25;}visibility/=25.;}float sky=.43+.20*max(n.y,0.);vec3 light=vec3(sky*.96,sky*1.02,sky*1.08)+vec3(1.,.94,.81)*diffuse*visibility*.69;float bounce=max(0.,dot(n,normalize(vec3(.8,.1,-.65))));light+=vec3(.08,.11,.12)*bounce;vec3 base=pow(C,vec3(2.2));float grain=.98+.014*sin(W.x*119.+W.z*83.)*sin(W.y*101.+W.z*51.)+.012*sin(W.x*13.+W.y*17.+W.z*7.);pixel=vec4(pow(clamp(base*light*grain,0.,1.),vec3(1./2.2)),1.);}';
const dv='#version 300 es\nlayout(location=0) in vec3 p;uniform mat4 camera;void main(){gl_Position=camera*vec4(p,1.);}';
const df='#version 300 es\nprecision mediump float;void main(){}';
function project(m,p){const [x,y,z]=p;return [(m[0]*x+m[4]*y+m[8]*z+m[12]+1)/2,(1-(m[1]*x+m[5]*y+m[9]*z+m[13]))/2]}
function make(canvas){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:true});if(!gl)throw Error('WebGL2 unavailable; the sprite baker requires a supported browser.');
 function shader(type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
 function program(v,f){let p=gl.createProgram(),a=shader(gl.VERTEX_SHADER,v),b=shader(gl.FRAGMENT_SHADER,f);gl.attachShader(p,a);gl.attachShader(p,b);gl.linkProgram(p);gl.deleteShader(a);gl.deleteShader(b);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p}
 const main=program(vert,frag),depth=program(dv,df),buffer=gl.createBuffer(),vao=gl.createVertexArray();
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12)}
 const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,1024,1024,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tex,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Shadow target unavailable');gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 const light=unit([-5,8,6]),matrix=(p,k,m)=>gl.uniformMatrix4fv(gl.getUniformLocation(p,k),false,m);
 function render(mesh,angle=0,options={}){
  const vertices=new Float32Array(mesh.tri.length*27);let offset=0;for(const t of mesh.tri)for(let i=0;i<3;i++){vertices.set([...t.p[i],...(t.ns?.[i]||t.n),...t.c],offset);offset+=9}
  gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);const lm=frame(mesh,light,1,1.24),cam=frame(options.frameMesh||mesh,options.direction||[Math.sin(.58+angle)*1.3,.83,Math.cos(.58+angle)*1.3],canvas.width/canvas.height,1.13);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,1024,1024);gl.clearDepth(1);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(depth);matrix(depth,'camera',lm);gl.drawArrays(gl.TRIANGLES,0,vertices.length/9);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(main);matrix(main,'camera',cam);matrix(main,'lightCamera',lm);gl.uniform3fv(gl.getUniformLocation(main,'lightDir'),light);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform1i(gl.getUniformLocation(main,'shadow'),0);gl.drawArrays(gl.TRIANGLES,0,vertices.length/9);gl.finish();
  const err=gl.getError();if(err!==gl.NO_ERROR)throw Error('Render error '+err);return {triangles:mesh.tri.length,anchors:Object.fromEntries(Object.entries(mesh.anchors||{}).map(([k,p])=>[k,project(cam,p)]))};
 }
 return {render};
}
root.LatchlingsSpriteBaker=Object.freeze({make,frame,project});
})(typeof window==='undefined'?globalThis:window);
