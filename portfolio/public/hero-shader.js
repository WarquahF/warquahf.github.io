/* Hero shader: one cursor-reactive dithered light over the pixel scene (WebGL, no libs).
   Bayer-dither glow follows the pointer; drifts on its own on touch. Off under reduced motion. */
(function(){
 var hero=document.querySelector('.hero'),cv=document.getElementById('hero-shader');
 if(!hero||!cv)return;
 if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches){cv.remove();return;}
 var gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false});
 if(!gl){cv.remove();return;}
 var vs='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
 var fs=[
 'precision mediump float;',
 'uniform vec2 r;uniform vec2 m;uniform float t;uniform float dark;',
 'float bayer(vec2 c){c=floor(mod(c,4.));float k=mod(c.x*5.+c.y*9.+mod(c.x*c.y,3.)*7.,16.);return (k+.5)/16.;}',
 'void main(){',
 ' vec2 px=gl_FragCoord.xy;float cell=4.;',
 ' vec2 g=floor(px/cell);vec2 uv=(g*cell)/r;',
 ' float ar=r.x/r.y;vec2 d=(uv-m)*vec2(ar,1.);',
 ' float dist=length(d)*(ar<1.?2.2:1.);',
 ' float core=smoothstep(.34,0.,dist);',
 ' float ring=.5+.5*sin(dist*18.-t*1.2);ring*=smoothstep(.5,.05,dist)*.35;',
 ' float sweep=.5+.5*sin(uv.x*3.+uv.y*2.-t*.35);sweep*=.04;',
 ' float v=core*.85+ring+sweep;',
 ' float th=bayer(g);',
 ' float on=step(th,v);',
 ' vec3 warm=vec3(1.,.93,.72);vec3 cool=vec3(.72,.88,1.);',
 ' vec3 col=mix(cool,warm,smoothstep(.15,.6,core));',
 ' float a=on*(dark>.5?.38:.5);',
 ' gl_FragColor=vec4(col*a,a);}'
 ].join('\n');
 function sh(type,src){var s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);return gl.getShaderParameter(s,gl.COMPILE_STATUS)?s:null;}
 var v=sh(gl.VERTEX_SHADER,vs),f=sh(gl.FRAGMENT_SHADER,fs);
 if(!v||!f){cv.remove();return;}
 var pr=gl.createProgram();gl.attachShader(pr,v);gl.attachShader(pr,f);gl.linkProgram(pr);
 if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){cv.remove();return;}
 gl.useProgram(pr);
 var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 var loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
 var U={r:gl.getUniformLocation(pr,'r'),m:gl.getUniformLocation(pr,'m'),t:gl.getUniformLocation(pr,'t'),d:gl.getUniformLocation(pr,'dark')};
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 var tx=.7,ty=.55,cx=.7,cy=.55,active=false,visible=true,last=0;
 function size(){var s=Math.min(window.devicePixelRatio||1,1.5);var w=Math.max(1,Math.round(hero.clientWidth*s)),h=Math.max(1,Math.round(hero.clientHeight*s));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}gl.viewport(0,0,w,h);}
 function aim(e){var R=hero.getBoundingClientRect();tx=(e.clientX-R.left)/R.width;ty=1-(e.clientY-R.top)/R.height;active=true;}
 hero.addEventListener('pointermove',aim,{passive:true});
 hero.addEventListener('pointerleave',function(){active=false;},{passive:true});
 if('IntersectionObserver' in window)new IntersectionObserver(function(en){visible=en[0].isIntersecting;if(visible)requestAnimationFrame(frame);}).observe(hero);
 window.addEventListener('resize',size);size();
 function frame(ts){
  if(!visible)return;
  var t=ts/1000;
  if(!active){tx=.68+.14*Math.sin(t*.35);ty=.5+.12*Math.cos(t*.27);}
  cx+=(tx-cx)*.08;cy+=(ty-cy)*.08;
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform2f(U.r,cv.width,cv.height);gl.uniform2f(U.m,cx,cy);gl.uniform1f(U.t,t);
  gl.uniform1f(U.d,document.documentElement.dataset.theme==='dark'?1:0);
  gl.drawArrays(gl.TRIANGLES,0,3);
  requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
})();
