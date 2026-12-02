import { useEffect, useRef, useState } from 'react';
import SpeciesInfoPanel from '../ui/SpeciesInfoPanel.jsx';
import ARControls from '../ui/ARControls.jsx';
import { loadThree, loadAddon, loadMindAR, disposeModel } from './engine.js';
import { bindGestures } from './gestures.js';

const button='rounded-xl border border-white/20 bg-slate-950/85 px-3 py-2 text-sm font-bold text-white';
const mobile=()=>/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)|| (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const physical = cameras => cameras.find(c=>c.label&&!/virtual|obs|infinix|phone link|droidcam/i.test(c.label));
function describe(e){return e?.message||'No se pudo iniciar la cámara. Comprueba permisos y selecciona otro dispositivo.';}

export default function ARViewer({speciesList,onExit}){
  const [cameras,setCameras]=useState([]),[chosen,setChosen]=useState(''),[session,setSession]=useState(0),[started,setStarted]=useState(false),[setupError,setSetupError]=useState('');
  const [actual,setActual]=useState(''),[preparing,setPreparing]=useState(false);
  async function refresh(){const list=(await navigator.mediaDevices.enumerateDevices()).filter(x=>x.kind==='videoinput');setCameras(list);return list;}
  useEffect(()=>{if(navigator.mediaDevices?.enumerateDevices)refresh().catch(()=>{});},[]);
  async function prepare(){let stream;setPreparing(true);try{setSetupError('');if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia)throw Error('La cámara requiere HTTPS o localhost.');stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:mobile()?'environment':'user'}},audio:false});const list=await refresh();const track=stream.getVideoTracks()[0];const defaultId=mobile()?track.getSettings().deviceId:physical(list)?.deviceId||track.getSettings().deviceId;setChosen(defaultId||'');}catch(e){setSetupError(describe(e));}finally{stream?.getTracks().forEach(t=>t.stop());setPreparing(false);}}
  return <main className="relative h-[100dvh] overflow-hidden bg-black text-white">
    {started?<ARSession key={session} speciesList={speciesList} deviceId={chosen} onActual={setActual} onExit={onExit} onCamera={()=>{setStarted(false);setActual('');refresh().catch(()=>{});}}/>:<section className="mx-auto flex h-full max-w-lg flex-col justify-center gap-4 overflow-auto p-5"><p className="text-sm font-bold tracking-widest text-emerald-400">BIOAR BENI 2.0</p><h1 className="text-2xl font-bold">Seleccionar cámara</h1><p className="text-sm text-slate-300">En móviles recomendamos la cámara trasera; en computadoras, la cámara integrada.</p><button className={button} disabled={preparing} onClick={prepare}>{preparing?'Detectando…':'Autorizar y detectar cámaras'}</button><select className="rounded-xl bg-slate-900 p-3" value={chosen} onChange={e=>setChosen(e.target.value)}><option value="">Automática ({mobile()?'trasera preferida':'predeterminada'})</option>{cameras.filter(c=>c.deviceId).map((c,i)=><option key={c.deviceId} value={c.deviceId}>{c.label||`Cámara ${i+1}`}</option>)}</select>{setupError&&<p className="text-red-300">{setupError}</p>}<button className="rounded-xl bg-emerald-500 p-3 font-bold text-slate-950" disabled={preparing} onClick={()=>{setSession(s=>s+1);setStarted(true);}}>Iniciar reconocimiento</button><button className={button} onClick={onExit}>Volver al inicio</button></section>}
    {started&&actual&&<p className="pointer-events-none absolute left-3 top-28 z-20 max-w-[70%] truncate rounded bg-black/60 px-2 text-[10px] text-slate-300">{actual}</p>}
  </main>;
}

function ARSession({speciesList,deviceId,onActual,onExit,onCamera}){
  const host=useRef(null), entries=useRef(new Map()), active=useRef(null), locked=useRef(false), engine=useRef(null), metrics=useRef(new Map());
  const [species,setSpecies]=useState(null),[status,setStatus]=useState('Cargando realidad aumentada…'),[error,setError]=useState(''),[panel,setPanel]=useState(false),[ready,setReady]=useState(false),[fixed,setFixed]=useState(false),[clips,setClips]=useState([]),[playing,setPlaying]=useState(false),[report,setReport]=useState(false);
  const current=()=>entries.current.get(active.current)?.entry;
  function rotate(v){const m=current();if(m)m.root.rotation.y+=v;}
  function twist(v){const m=current();if(m)m.root.rotation.z+=v;}
  function move(x,y){const m=current();if(m){m.root.position.x=Math.max(-2,Math.min(2,m.root.position.x+x));m.root.position.y=Math.max(-2,Math.min(2,m.root.position.y+y));}}
  function zoom(v){const m=current();if(m)m.root.scale.setScalar(Math.max(m.initialScale*.4,Math.min(m.initialScale*3,m.root.scale.x*v)));}
  function reset(){const m=current();if(m){m.root.position.copy(m.initialPosition);m.root.rotation.copy(m.initialRotation);m.root.scale.setScalar(m.initialScale);}}
  function setClip(i){const m=current();if(!m?.animations[i])return;m.mixer.stopAllAction();m.action=m.mixer.clipAction(m.animations[i]);m.action.reset().play();setPlaying(true);}
  function pause(){const m=current();if(m?.action){m.action.paused=!m.action.paused;setPlaying(!m.action.paused);}}
  function unlock(){locked.current=false;setFixed(false);const m=current();if(!m?.anchor.visible){if(m)m.display.visible=false;active.current=null;setSpecies(null);setClips([]);setPlaying(false);setPanel(false);setStatus('Vuelve a enfocar una imagen objetivo.');}}
  function toggleFixed(){const m=current();if(locked.current){unlock();return;}if(!m?.display.visible)return;locked.current=true;setFixed(true);}
  function exportReport(){const rows=speciesList.map(s=>({especie:s.identity.commonName,...(metrics.current.get(s.identity.id)||{detecciones:0,perdidas:0,frames:0,deltaSum:0})}));const csv=['especie,detecciones,perdidas,muestras,delta_relativo_promedio',...rows.map(r=>`"${r.especie}",${r.detecciones},${r.perdidas},${r.frames},${r.frames?(r.deltaSum/r.frames).toFixed(6):''}`)].join('\n');const url=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='bioar-diagnostico.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  useEffect(()=>{
    let dead=false, ar, cleanupGesture, renderer, scene, camera, startupTimer, previousTime=0;
    const el=host.current;const cache=entries.current;const stats=metrics.current;
    const metric=id=>{if(!stats.has(id))stats.set(id,{detecciones:0,perdidas:0,frames:0,deltaSum:0});return stats.get(id);};
    function stop(){if(!ar)return;ar._bioClosed=true;clearTimeout(startupTimer);window.removeEventListener('resize',ar.resize);ar.renderer?.setAnimationLoop(null);ar.video?.srcObject?.getTracks().forEach(t=>t.stop());try{ar.controller?.dispose();}catch{}ar.renderer?.dispose();ar.renderer?.domElement.remove();ar.cssRenderer?.domElement.remove();ar.video?.remove();}
    async function init(){
      if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia)throw Error('La cámara requiere HTTPS o localhost.');
      const [T,{GLTFLoader},{MindARThree}]=await Promise.all([loadThree(),loadAddon('loaders/GLTFLoader.js'),loadMindAR()]);if(dead)return;
      // Stable resize callback so the upstream anonymous binding can be removed on exit.
      class ManagedAR extends MindARThree{
        get resize(){if(!this._bioResize){const cb=()=>{if(!this._bioClosed&&this.controller&&this.video?.videoWidth)super.resize();};cb.bind=()=>cb;this._bioResize=cb;}return this._bioResize;}
        async _startVideo(){const v=document.createElement('video');this.video=v;v.autoplay=true;v.muted=true;v.playsInline=true;v.style.position='absolute';v.style.zIndex='-2';this.container.appendChild(v);const stream=await navigator.mediaDevices.getUserMedia({audio:false,video:deviceId?{deviceId:{exact:deviceId},width:{ideal:1280},height:{ideal:720}}:{facingMode:{ideal:mobile()?'environment':'user'},width:{ideal:1280},height:{ideal:720}}});if(dead||this._bioClosed){stream.getTracks().forEach(t=>t.stop());throw Error('Sesión cancelada');}v.srcObject=stream;await v.play();if(!v.videoWidth)await new Promise((resolve,reject)=>{v.addEventListener('loadedmetadata',resolve,{once:true});setTimeout(()=>reject(Error('La cámara no entregó vídeo.')),8000);});v.width=v.videoWidth;v.height=v.videoHeight;onActual(stream.getVideoTracks()[0]?.label||'Cámara activa');}
      }
      ar=new ManagedAR({container:el,imageTargetSrc:speciesList[0].ar.target,maxTrack:1,uiLoading:'no',uiScanning:'no',uiError:'no',filterMinCF:.0008,filterBeta:350,warmupTolerance:7,missTolerance:8,environmentDeviceId:deviceId||null,userDeviceId:deviceId||null});engine.current=ar;({renderer,scene,camera}=ar);renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5));renderer.outputColorSpace=T.SRGBColorSpace;renderer.setClearColor(0,0);scene.add(new T.AmbientLight(0xffffff,2));const light=new T.DirectionalLight(0xffffff,2.5);light.position.set(2,4,3);scene.add(light);
      const loader=new GLTFLoader();const p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3();
      async function load(spec,anchor){const id=spec.identity.id;let record=cache.get(id);if(record)return record.promise;record={entry:null};cache.set(id,record);
        record.promise=(async()=>{const gltf=await loader.loadAsync(spec.media.model);if(dead){disposeModel(gltf.scene);return null;}const model=gltf.scene;const box=new T.Box3().setFromObject(model);const size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());const max=Math.max(size.x,size.y,size.z);if(!Number.isFinite(max)||max<=0){disposeModel(model);throw Error('Dimensiones inválidas');}
          const offset=new T.Group();offset.position.set(-center.x,-box.min.y,-center.z);offset.add(model);const root=new T.Group();root.add(offset);root.scale.setScalar(spec.ar.scale/max);root.rotation.set(...spec.ar.rotation);root.position.set(...spec.ar.position);const display=new T.Group();display.visible=false;display.add(root);scene.add(display);const entry={anchor,display,root,model,initialPosition:root.position.clone(),initialRotation:root.rotation.clone(),initialScale:root.scale.x,mixer:new T.AnimationMixer(model),animations:gltf.animations,action:null,initialized:false,lastRaw:null};record.entry=entry;
          // Keep at most three loaded species; never evict the active or pending model.
          for(const [key,old] of cache){if(cache.size<=3)break;if(key===id||key===active.current||!old.entry)continue;old.entry.mixer.stopAllAction();old.entry.display.removeFromParent();disposeModel(old.entry.model);cache.delete(key);}
          return entry;
        })().catch(e=>{cache.delete(id);throw e;});return record.promise;}
      function activate(spec,entry){active.current=spec.identity.id;setSpecies(spec);setPanel(false);setClips(entry?.animations.map((c,i)=>c.name||`Animación ${i+1}`)||[]);setPlaying(Boolean(entry?.action&&!entry.action.paused));}
      for(const spec of speciesList){const id=spec.identity.id,anchor=ar.addAnchor(spec.ar.targetIndex);anchor.onTargetFound=async()=>{if(dead)return;metric(id).detecciones++;if(locked.current)return;const previous=current();if(previous&&active.current!==id){previous.display.visible=false;previous.initialized=false;}activate(spec,null);setStatus(`Cargando ${spec.identity.commonName}…`);try{const entry=await load(spec,anchor);if(!dead&&entry&&active.current===id){setClips(entry.animations.map((c,i)=>c.name||`Animación ${i+1}`));setPlaying(Boolean(entry.action&&!entry.action.paused));setStatus(`${spec.identity.commonName} detectado`);}}catch(e){if(!dead&&active.current===id)setStatus(`No se pudo cargar ${spec.identity.commonName}. Reenfoca para reintentar.`);}};
        anchor.onTargetLost=()=>{if(dead)return;metric(id).perdidas++;const m=cache.get(id)?.entry;if(m)m.lastRaw=null;if(active.current!==id||locked.current)return;if(m){m.display.visible=false;m.initialized=false;}active.current=null;setSpecies(null);setPanel(false);setClips([]);setPlaying(false);setStatus('Imagen perdida. Vuelve a enfocar.');};
        anchor.onTargetUpdate=()=>{if(dead||!anchor.visible)return;const m=cache.get(id)?.entry;if(!m)return;anchor.group.matrix.decompose(p,q,s);if(m.lastRaw){const row=metric(id);row.frames++;row.deltaSum+=p.distanceTo(m.lastRaw)/Math.max(.0001,Math.abs(s.x));}if(!m.lastRaw)m.lastRaw=p.clone();else m.lastRaw.copy(p);};
      }
      setStatus('Solicitando cámara y preparando objetivos…');await Promise.race([ar.start().then(()=>{if(dead||ar._bioClosed)stop();}),new Promise((_,reject)=>{startupTimer=setTimeout(()=>reject(Error('El reconocimiento no inició en 45 segundos. Comprueba Internet, permisos y cámara.')),45000);})]);clearTimeout(startupTimer);if(dead||ar._bioClosed){stop();return;}
      ar.video.style.zIndex='0';ar.video.style.display='block';renderer.domElement.style.zIndex='1';ar.cssRenderer.domElement.style.pointerEvents='none';ar.cssRenderer.domElement.style.zIndex='2';ar.resize();
      cleanupGesture=bindGestures(el,{rotate,twist,move,zoom,reset});
      renderer.setAnimationLoop(time=>{const dt=previousTime?Math.min(.05,(time-previousTime)/1000):.016;previousTime=time;const m=current();if(m){if(!locked.current&&m.anchor.visible){m.anchor.group.matrix.decompose(p,q,s);if(!m.initialized){m.display.position.copy(p);m.display.quaternion.copy(q);m.display.scale.copy(s);m.initialized=true;}else{if(active.current==='caiman-yacare'){
          // Stronger pose smoothing for this target only; independent of model gestures and clips.
          const referenceScale=Math.max(.0001,Math.abs(m.display.scale.x));
          const positionAlpha=1-Math.exp(-dt*4);
          const rotationAlpha=1-Math.exp(-dt*2.5);
          const scaleAlpha=1-Math.exp(-dt*3);
          // Suppress small changes around the current displayed pose.
          if(m.display.position.distanceTo(p)>referenceScale*.008)m.display.position.lerp(p,positionAlpha);
          if(m.display.quaternion.angleTo(q)>.015)m.display.quaternion.slerp(q,rotationAlpha);
          if(m.display.scale.distanceTo(s)>referenceScale*.012)m.display.scale.lerp(s,scaleAlpha);
        }else{const alpha=1-Math.exp(-dt*12);m.display.position.lerp(p,alpha);m.display.quaternion.slerp(q,alpha);m.display.scale.lerp(s,alpha);}}m.display.visible=true;}if(m.display.visible)m.mixer.update(dt);}renderer.render(scene,camera);});setReady(true);setStatus('Busca la imagen de una especie');
    }
    init().catch(e=>{if(!dead){setError(describe(e));stop();}});
    return()=>{dead=true;cleanupGesture?.();stop();for(const r of cache.values()){r.entry?.mixer.stopAllAction();disposeModel(r.entry?.model);}cache.clear();engine.current=null;};
  },[speciesList,deviceId]);
  return <><div ref={host} className="absolute inset-0 touch-none overflow-hidden"/>
    {!panel&&<><header className="pointer-events-none absolute inset-x-0 top-0 z-20 bg-gradient-to-b from-black/90 to-transparent p-4 pr-36 pb-8"><p className="text-xs font-bold tracking-widest text-emerald-400">BIOAR BENI 2.0</p><h1 className="text-xl font-bold">{species?.identity.commonName||'Reconocimiento de especies'}</h1><p className="text-xs">{fixed?'Modelo fijado a la vista de cámara':status}</p></header><div className="absolute right-2 top-2 z-30 flex flex-col gap-1"><button className={button} onClick={onExit}>Inicio</button><button className={button} onClick={onCamera}>Cámara</button><button className={button} onClick={()=>setReport(true)}>Pruebas</button></div></>}
    {!species&&ready&&!error&&<div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center p-8"><div className="aspect-[4/3] w-full max-w-md rounded-3xl border-2 border-emerald-400/80"/></div>}
    {species&&!panel&&<><div className="absolute bottom-28 left-2 right-2 z-30 flex flex-wrap justify-center gap-1 sm:bottom-24"><button className={button} onClick={()=>setPanel(true)}>Información</button><button className={button} onClick={toggleFixed}>{fixed?'Volver a seguir':'Fijar modelo'}</button>{clips.map((c,i)=><button className={button} key={i} onClick={()=>setClip(i)}>{c}</button>)}{clips.length>0&&<button className={button} onClick={pause}>{playing?'Pausar':'Reanudar'}</button>}<p className="w-full text-center text-[10px] text-white">1 dedo: girar · 2 dedos: mover, ampliar, girar · doble toque: restablecer</p></div><ARControls isVisible onRotateLeft={()=>rotate(-.2)} onRotateRight={()=>rotate(.2)} onMoveLeft={()=>move(-.05,0)} onMoveRight={()=>move(.05,0)} onMoveUp={()=>move(0,.05)} onMoveDown={()=>move(0,-.05)} onZoomIn={()=>zoom(1.15)} onZoomOut={()=>zoom(.85)} onReset={reset}/></>}
    {species&&<SpeciesInfoPanel species={species} isVisible={panel} onClose={()=>setPanel(false)} onExit={onExit}/>}
    {(!ready||error)&&<div className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-4 bg-slate-950/95 p-8 text-center"><h2 className="text-xl font-bold">{error?'No se pudo iniciar AR':status}</h2>{error&&<p className="text-red-200">{error}</p>}<button className={button} onClick={onCamera}>Seleccionar cámara / reintentar</button><button className={button} onClick={onExit}>Inicio</button></div>}
    {report&&<div className="absolute inset-0 z-50 overflow-auto bg-slate-950/95 p-5"><h2 className="text-xl font-bold">Diagnóstico de reconocimiento</h2><p className="my-3 text-sm text-slate-300">Enfoca cada imagen durante 10 segundos y repite. Las pérdidas incluyen retirar la imagen voluntariamente; el delta mide movimiento del seguimiento, no exactitud absoluta.</p>{speciesList.map(s=>{const m=metrics.current.get(s.identity.id);return <p key={s.identity.id} className="border-b border-white/10 py-2 text-sm">{s.identity.commonName}: {m?.detecciones||0} detecciones / {m?.perdidas||0} pérdidas</p>;})}<div className="mt-4 flex gap-2"><button className={button} onClick={exportReport}>Exportar CSV</button><button className={button} onClick={()=>setReport(false)}>Cerrar</button></div></div>}
  </>;
}
