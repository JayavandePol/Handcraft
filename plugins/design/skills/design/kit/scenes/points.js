/*
 * points.js: one form falls into grains and settles as the next.
 * `forms` are meshes or groups. Use it for a real before and after.
 */
import * as THREE from 'three';
import { MeshSurfaceSampler } from 'three/addons/math/MeshSurfaceSampler.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

function flatten(object) {
  object.updateMatrixWorld(true);
  const list = [];
  object.traverse((m) => {
    if (!m.isMesh) return;
    let g = m.geometry.clone().applyMatrix4(m.matrixWorld);
    if (g.index) g = g.toNonIndexed();
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    g.clearGroups(); list.push(g);
  });
  return new THREE.Mesh(mergeGeometries(list));
}

export function points({ forms, count = 24000, size = 0.022, colors = ['#ffffff'], scatter = 1.2 }) {
  const v = new THREE.Vector3(), geo = new THREE.BufferGeometry();
  const sets = forms.map((f) => {
    const sampler = new MeshSurfaceSampler(flatten(f)).build(), a = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) { sampler.sample(v); v.toArray(a, i * 3); }
    return new THREE.BufferAttribute(a, 3);
  });
  geo.setAttribute('position', sets[0]);
  geo.setAttribute('aNext', sets[1] || sets[0]);
  geo.setAttribute('aSeed', new THREE.BufferAttribute(new Float32Array(count).map(() => Math.random()), 1));
  const u = {
    uMix: { value: 0 }, uTime: { value: 0 }, uSize: { value: size }, uScale: { value: 900 }, uScatter: { value: scatter },
    uA: { value: new THREE.Color(colors[0]) }, uB: { value: new THREE.Color(colors[1] || colors[0]) },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: u,
    vertexShader: `attribute vec3 aNext;attribute float aSeed;uniform float uMix,uTime,uSize,uScale,uScatter;uniform vec3 uA,uB;varying vec3 vC;
void main(){float m=smoothstep(aSeed*.45,aSeed*.45+.55,uMix);vec3 p=mix(position,aNext,m);float loose=sin(m*3.14159),a=aSeed*40.;
p+=loose*uScatter*vec3(sin(a+uTime*.6),cos(a*1.3+uTime*.5),sin(a*1.7))*(.25+aSeed);vC=mix(uA,uB,m)*(.75+.5*fract(aSeed*91.));
vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=max(1.,uSize*uScale/-mv.z*(.6+aSeed*.8));}`,
    fragmentShader: `varying vec3 vC;void main(){if(length(gl_PointCoord-.5)>.5)discard;gl_FragColor=vec4(vC,1.);
#include <colorspace_fragment>
}`,
  });
  const mesh = new THREE.Points(geo, mat); mesh.frustumCulled = false;
  let cur = 0;
  return {
    mesh,
    /** t runs from 0 to forms.length - 1. */
    set(t, time = 0) {
      const k = Math.max(0, Math.min(Math.floor(t), sets.length - 2));
      if (k !== cur) { geo.setAttribute('position', sets[k]); geo.setAttribute('aNext', sets[k + 1]); cur = k; }
      u.uMix.value = t - k; u.uTime.value = time;
    },
    resize({ height }) { u.uScale.value = height * Math.min(devicePixelRatio || 1, 2) * 1.6; },
  };
}
