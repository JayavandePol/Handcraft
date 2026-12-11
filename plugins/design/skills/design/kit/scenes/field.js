/*
 * field.js: a surface with light on it, filling its box. Four kinds, each one
 * something you could photograph. None of them is a gradient blob.
 *   caustics  light through moving water, on tile, plaster or sand
 *   leaves    sun through a window and a tree, on a wall
 *   silk      folded cloth, lit from the side
 *   contours  a height map drawn in lines, slowly changing
 * Text above it has to pass contrast against `paper`, `shade` and `light`.
 */
import * as THREE from 'three';

const noise = /* glsl */`
vec2 h2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return -1.+2.*fract(sin(p)*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(dot(h2(i),f),dot(h2(i+vec2(1,0)),f-vec2(1,0)),u.x),mix(dot(h2(i+vec2(0,1)),f-vec2(0,1)),dot(h2(i+vec2(1,1)),f-vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float cell(vec2 p,float t){vec2 i=floor(p),f=fract(p);float d1=8.,d2=8.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=.5+.42*sin(t+6.2831*(.5+.5*h2(i+g)));float d=length(g+o-f);if(d<d1){d2=d1;d1=d;}else if(d<d2)d2=d;}return d2-d1;}
float leaves(vec2 p,float blur){vec2 i=floor(p),f=fract(p);float m=0.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),r=h2(i+g);vec2 d=f-g-.5-r*.35;float a=.7+r.x*1.1;d=mat2(cos(a),-sin(a),sin(a),cos(a))*d;
    d.x/=.62;float w=.2*(1.-d.x*d.x);m=max(m,smoothstep(blur,-blur,abs(d.y)-w)*smoothstep(1.,.8,abs(d.x)));}return m;}`;

const kinds = {
  caustics: `float t=uTime*.45;vec2 q=p*1.35+uPointer*.1;q+=.28*vec2(n2(q*1.4+t*.4),n2(q*1.4-t*.35+9.));
    float a=cell(q*1.5,t),b=cell(q*1.5+vec2(.06,.04)+3.7,t*1.15);
    float c=pow(1.-smoothstep(0.,.36,a),2.6)+.6*pow(1.-smoothstep(0.,.42,b),2.6);
    col=mix(uPaper,uShade,clamp(.35+.8*fbm(p*.7+t*.08),0.,1.));col=mix(col,uLight,clamp(c*.8,0.,1.));`,
  leaves: `float t=uTime*.25;vec2 q=p;q.x+=q.y*.35;vec2 pane=fract(q*vec2(.62,.5)+vec2(.2,.1));
    float win=smoothstep(.05,.1,pane.x)*smoothstep(.95,.9,pane.x)*smoothstep(.04,.09,pane.y)*smoothstep(.96,.91,pane.y);
    float reach=smoothstep(2.2,.3,length(p-vec2(.5,.05)));
    float leaf=0.;for(int i=0;i<3;i++){float k=float(i);vec2 s=p*(2.6-k*.55)+k*5.3+vec2(sin(t*1.3+p.y*1.5+k),cos(t+p.x*1.5+k))*.07;
      float crown=smoothstep(-.12,.22,n2(p*.75+k*3.1+vec2(.6,0.)));leaf=max(leaf,leaves(s,.05+k*.07)*crown*(1.-k*.18));}
    float lit=win*reach*(1.-leaf*.85);col=mix(uShade,uPaper,clamp(.8+.3*fbm(p*3.),0.,1.));col=mix(col,uLight,lit*.9);`,
  silk: `float t=uTime*.1;vec2 q=p*.8+uPointer*.05;q+=.5*vec2(n2(q*1.1+t),n2(q*1.2-t+4.));
    float e=.03;vec2 k=vec2(.8,1.7);float f=n2(q*k+t)+.35*n2(q*k*2.1-t),fx=n2((q+vec2(e,e))*k+t)+.35*n2((q+vec2(e,e))*k*2.1-t);
    float l=.5+.5*tanh((fx-f)/e*.5);col=mix(uShade,uPaper,smoothstep(.08,.72,l));col=mix(col,uLight,pow(smoothstep(.6,1.05,l),2.)*.8);`,
  contours: `float t=uTime*.03;vec2 m=p-uPointer*vec2(uAspect,1.);float f=fbm(p*.75+t)+.22*exp(-3.*dot(m,m));
    float k=f*uLines,w=fwidth(k);float minor=1.-smoothstep(w*.4,w*1.4,abs(fract(k-.5)-.5));
    float k5=k/5.,w5=fwidth(k5);float major=1.-smoothstep(w5*1.,w5*2.4,abs(fract(k5-.5)-.5));
    col=mix(uPaper,uShade,smoothstep(-.5,.6,f)*.6);col=mix(col,uLight,max(minor*.4,major));`,
};

export function field({ scene, kind = 'caustics', paper, shade, light, grain = 0.012, lines = 26 }) {
  const u = {
    uTime: { value: 0 }, uAspect: { value: 1 }, uPointer: { value: new THREE.Vector2() }, uScroll: { value: 0 }, uGrain: { value: grain }, uLines: { value: lines },
    uPaper: { value: new THREE.Color(paper) }, uShade: { value: new THREE.Color(shade) }, uLight: { value: new THREE.Color(light) },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: u, depthTest: false, depthWrite: false, toneMapped: false,
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 vUv;uniform float uTime,uAspect,uScroll,uGrain,uLines;uniform vec2 uPointer;uniform vec3 uPaper,uShade,uLight;
${noise}
void main(){vec2 p=(vUv*2.-1.)*vec2(uAspect,1.);p.y-=uScroll*.8;vec3 col;
${kinds[kind]}
float grainAt=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*uGrain;gl_FragColor=vec4(col,1.);
#include <colorspace_fragment>
gl_FragColor.rgb+=grainAt;
}`,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  quad.frustumCulled = false; scene.add(quad);
  return {
    update({ time, scroll, pointer, still }) { u.uTime.value = still ? 11 : time + 11; u.uScroll.value = scroll; u.uPointer.value.set(pointer.x, pointer.y); },
    resize({ aspect }) { u.uAspect.value = aspect; },
    recolor(c) { if (c.paper) u.uPaper.value.set(c.paper); if (c.shade) u.uShade.value.set(c.shade); if (c.light) u.uLight.value.set(c.light); },
  };
}
