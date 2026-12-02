import { useEffect, useRef, useState } from 'react';
import { loadThree, loadAddon, disposeModel } from './engine.js';
export default function ThreeViewer({ species, onBack, onStartAR }) {
  const host = useRef(null), animation = useRef(null);
  const [status,setStatus] = useState('Cargando modelo 3D…');
  const [clips,setClips] = useState([]), [playing,setPlaying] = useState(false);
  useEffect(() => {
    let dead=false, renderer, controls, model, mixer, observer;
    const el=host.current;
    async function init(){
      const [T,{GLTFLoader},{OrbitControls}] = await Promise.all([loadThree(),loadAddon('loaders/GLTFLoader.js'),loadAddon('controls/OrbitControls.js')]);
      if(dead)return;
      const scene=new T.Scene(); scene.background=new T.Color('#081624');
      const camera=new T.PerspectiveCamera(45,1,.1,100); camera.position.set(0,1.2,5.4);
      renderer=new T.WebGLRenderer({antialias:true}); renderer.setPixelRatio(Math.min(devicePixelRatio,1.5)); el.appendChild(renderer.domElement);
      controls=new OrbitControls(camera,renderer.domElement); controls.enableDamping=true; controls.minDistance=1.5; controls.maxDistance=12;
      scene.add(new T.HemisphereLight(0xd4faff,0x49684d,2),new T.AmbientLight(0xffffff,1.5));
      const light=new T.DirectionalLight(0xffffff,3); light.position.set(4,6,5); scene.add(light);
      const resize=()=>{if(!el.clientWidth||!el.clientHeight)return; camera.aspect=el.clientWidth/el.clientHeight; camera.updateProjectionMatrix(); renderer.setSize(el.clientWidth,el.clientHeight);};
      observer=new ResizeObserver(resize); observer.observe(el); resize();
      const gltf=await new GLTFLoader().loadAsync(species.media.model);
      if(dead){disposeModel(gltf.scene);return;}
      model=gltf.scene; const box=new T.Box3().setFromObject(model); const size=box.getSize(new T.Vector3()); const center=box.getCenter(new T.Vector3());
      const group=new T.Group(); group.add(model); group.scale.setScalar(2.6/Math.max(size.x,size.y,size.z,0.001)); group.position.copy(center).multiplyScalar(-group.scale.x); scene.add(group);
      mixer=new T.AnimationMixer(model); animation.current={mixer,clips:gltf.animations,action:null}; setClips(gltf.animations.map((c,i)=>c.name||`Animación ${i+1}`));
      const clock=new T.Clock(); renderer.setAnimationLoop(()=>{mixer.update(Math.min(clock.getDelta(),.05));controls.update();renderer.render(scene,camera);}); setStatus('');
    }
    init().catch(e=>{if(!dead)setStatus(`No se pudo cargar: ${e.message}`);});
    return ()=>{dead=true;observer?.disconnect();renderer?.setAnimationLoop(null);controls?.dispose();mixer?.stopAllAction();disposeModel(model);renderer?.dispose();renderer?.domElement.remove();animation.current=null;};
  },[species]);
  function play(i){const a=animation.current;if(!a)return;a.mixer.stopAllAction();a.action=a.mixer.clipAction(a.clips[i]);a.action.reset().play();setPlaying(true);}
  function pause(){const a=animation.current;if(a?.action){a.action.paused=!a.action.paused;setPlaying(!a.action.paused);}}
  return <main className="flex h-[100dvh] flex-col overflow-hidden bg-slate-950 text-white">
    <header className="flex flex-wrap justify-between gap-3 p-4"><div><p className="text-xs text-emerald-400">VISTA 3D SIN CÁMARA</p><h1 className="text-xl font-bold">{species.identity.commonName}</h1><p className="italic text-slate-300">{species.identity.scientificName}</p></div><div className="flex gap-2"><button className="rounded-xl bg-white/10 px-4 py-2" onClick={onBack}>Catálogo</button><button className="rounded-xl bg-emerald-500 px-4 py-2 text-slate-950" onClick={onStartAR}>Abrir AR</button></div></header>
    <div className="relative min-h-0 flex-1"><div ref={host} className="absolute inset-0 touch-none"/>{status&&<p className="pointer-events-none absolute inset-x-0 top-5 text-center">{status}</p>}</div>
    {clips.length>0&&<div className="flex flex-wrap justify-center gap-2 p-2">{clips.map((c,i)=><button key={i} className="rounded bg-emerald-700 p-2" onClick={()=>play(i)}>{c}</button>)}<button className="rounded bg-white/10 p-2" onClick={pause}>{playing?'Pausar':'Reanudar'}</button></div>}
    <footer className="p-3 text-center text-xs text-slate-300">Arrastra para girar · Pellizca para ampliar · Dos dedos para desplazar{species.media.modelNotice&&<p className="text-amber-200">{species.media.modelNotice}</p>}{species.media.modelCredit&&<p>Modelo: <a className="underline" href={species.media.modelCredit.sourceUrl} target="_blank" rel="noreferrer">{species.media.modelCredit.author}</a> · {species.media.modelCredit.license}</p>}</footer>
  </main>;
}
