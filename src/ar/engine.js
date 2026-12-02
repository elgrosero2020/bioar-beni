const THREE_URL = new URL('/vendor/three-compat.js', window.location.origin).href;
const ADDONS = 'https://unpkg.com/three@0.160.0/examples/jsm/';
const MINDAR = 'https://cdn.jsdelivr.net/npm/mind-ar@1.2.5/dist/mindar-image-three.prod.js';
export const loadThree = () => import(/* @vite-ignore */ THREE_URL);
export const loadAddon = (path) => import(/* @vite-ignore */ `${ADDONS}${path}`);
export const loadMindAR = () => import(/* @vite-ignore */ MINDAR);
export function disposeModel(model) {
  const resources = new Set();
  model?.traverse(o => {
    if (o.geometry) resources.add(o.geometry);
    for (const m of (Array.isArray(o.material) ? o.material : [o.material])) {
      if (!m) continue;
      resources.add(m);
      for (const v of Object.values(m)) if (v?.isTexture) resources.add(v);
    }
    if (o.skeleton) resources.add(o.skeleton);
  });
  for (const r of resources) r.dispose?.();
}

