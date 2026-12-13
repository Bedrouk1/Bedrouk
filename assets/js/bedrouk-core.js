/* BEDROUK CORE — Three.js interactive crystal and orbital assembly */
(() => {
  'use strict';
  const stage = document.querySelector('.core-stage');
  const canvas = document.getElementById('bedroukCoreCanvas');
  if (!stage || !canvas) return;
  const fallback = () => stage.classList.add('is-fallback');
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const mobile = window.matchMedia?.('(max-width: 700px)').matches ?? false;

  async function load() {
    try {
      const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js');
      createScene(THREE);
    } catch (error) {
      console.warn('BEDROUK CORE: 3D engine unavailable; using the lightweight visual fallback.', error);
      fallback();
    }
  }

  function createScene(THREE) {
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({canvas,alpha:true,antialias:!mobile,powerPreference:'low-power',premultipliedAlpha:false});
    } catch (error) {
      console.warn('BEDROUK CORE: WebGL is unavailable.', error);
      fallback();
      return;
    }
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34,1,.1,40);
    camera.position.set(0,.08,5.8);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    renderer.setClearColor(0x000000,0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,mobile?1.25:1.7));

    scene.add(new THREE.HemisphereLight(0xe7d6ff,0x160b24,1.45));
    const keyLight = new THREE.PointLight(0xc08bff,34,12,2);keyLight.position.set(2.7,2.5,3.2);scene.add(keyLight);
    const rimLight = new THREE.PointLight(0x7134df,38,10,2);rimLight.position.set(-2.5,-.7,-1.6);scene.add(rimLight);
    const whiteLight = new THREE.PointLight(0xffffff,12,8,2);whiteLight.position.set(-1.2,2.1,2.8);scene.add(whiteLight);

    const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=256;
    const ctx=glowCanvas.getContext('2d');
    if(!ctx){fallback();renderer.dispose();return}
    const gradient=ctx.createRadialGradient(128,128,3,128,128,126);
    gradient.addColorStop(0,'rgba(224,181,255,.72)');gradient.addColorStop(.22,'rgba(156,91,255,.34)');
    gradient.addColorStop(.58,'rgba(102,45,190,.10)');gradient.addColorStop(1,'rgba(72,28,130,0)');
    ctx.fillStyle=gradient;ctx.fillRect(0,0,256,256);
    const glowTexture=new THREE.CanvasTexture(glowCanvas);
    const glowMaterial=new THREE.SpriteMaterial({map:glowTexture,color:0xffffff,transparent:true,opacity:.78,blending:THREE.AdditiveBlending,depthWrite:false});
    const glow=new THREE.Sprite(glowMaterial);glow.position.set(0,0,-.35);glow.scale.set(3.4,3.4,1);scene.add(glow);

    const rig=new THREE.Group(),orbitRig=new THREE.Group(),crystalRig=new THREE.Group();
    scene.add(rig);rig.add(orbitRig,crystalRig);
    const darkMetal=new THREE.MeshStandardMaterial({color:0x17131e,metalness:.92,roughness:.26});
    const edgeMetal=new THREE.MeshStandardMaterial({color:0x39274d,metalness:.9,roughness:.22,emissive:0x180a2d,emissiveIntensity:.42});
    const orbitLight=new THREE.MeshBasicMaterial({color:0xb78aff,transparent:true,opacity:.82,blending:THREE.AdditiveBlending,depthWrite:false});
    const faintLight=new THREE.MeshBasicMaterial({color:0x8e51e7,transparent:true,opacity:.34,blending:THREE.AdditiveBlending,depthWrite:false});

    const ringA=new THREE.Mesh(new THREE.TorusGeometry(1.48,.068,16,160),darkMetal);ringA.rotation.set(.92,.16,-.32);orbitRig.add(ringA);
    const ringB=new THREE.Mesh(new THREE.TorusGeometry(1.56,.027,12,160),edgeMetal);ringB.rotation.set(1.16,-.7,.15);orbitRig.add(ringB);
    const ringC=new THREE.Mesh(new THREE.TorusGeometry(1.37,.018,10,150),darkMetal);ringC.rotation.set(.24,.15,.84);orbitRig.add(ringC);

    function orbitPath(rx,ry,z,rotation,material,radius){
      const points=[];
      for(let i=0;i<=180;i++){const angle=i/180*Math.PI*2;points.push(new THREE.Vector3(rx*Math.cos(angle),ry*Math.sin(angle),z))}
      const curve=new THREE.CatmullRomCurve3(points,true,'centripetal');
      const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,180,radius,7,true),material);
      mesh.rotation.set(rotation.x,rotation.y,rotation.z);orbitRig.add(mesh);return mesh;
    }
    orbitPath(1.76,.76,.16,{x:.67,y:.12,z:-.2},orbitLight,.008);
    orbitPath(1.56,1.02,-.18,{x:-.78,y:.28,z:.2},faintLight,.006);
    orbitPath(1.7,.58,.09,{x:.18,y:.82,z:.55},orbitLight,.0045);

    const crystalGeometry=new THREE.IcosahedronGeometry(1,1);
    const positions=crystalGeometry.attributes.position;
    for(let i=0;i<positions.count;i++){
      const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i);
      const seed=Math.sin((i+1)*12.9898)*43758.5453;
      const offset=((seed-Math.floor(seed))-.5)*.11;
      positions.setXYZ(i,x*(1+offset),y*(1+offset),z*(1+offset));
    }
    crystalGeometry.computeVertexNormals();
    const crystalMaterial=new THREE.MeshPhysicalMaterial({
      color:0x9560e9,emissive:0x5018a5,emissiveIntensity:1.05,metalness:.2,roughness:.16,
      clearcoat:1,clearcoatRoughness:.08,transmission:.24,thickness:.8,ior:1.48,
      transparent:true,opacity:.96,flatShading:true
    });
    const crystal=new THREE.Mesh(crystalGeometry,crystalMaterial);
    crystal.scale.set(1.02,1.12,.91);crystal.rotation.set(.12,-.22,.08);crystalRig.add(crystal);
    const innerGeometry=new THREE.IcosahedronGeometry(.47,0);
    const innerMaterial=new THREE.MeshBasicMaterial({color:0xd6a8ff,transparent:true,opacity:.3,blending:THREE.AdditiveBlending,depthWrite:false});
    const innerCrystal=new THREE.Mesh(innerGeometry,innerMaterial);innerCrystal.rotation.set(.24,.4,.12);crystalRig.add(innerCrystal);
    const edges=new THREE.LineSegments(new THREE.EdgesGeometry(crystalGeometry,13),new THREE.LineBasicMaterial({color:0xe2c2ff,transparent:true,opacity:.34}));
    edges.scale.copy(crystal.scale);crystalRig.add(edges);
    const coreLight=new THREE.PointLight(0xc68aff,19,3.3,2);coreLight.position.set(0,0,.1);crystalRig.add(coreLight);

    const satelliteGeometry=new THREE.SphereGeometry(.036,16,12);
    const satelliteMaterial=new THREE.MeshBasicMaterial({color:0xe0c2ff,transparent:true,opacity:.96,blending:THREE.AdditiveBlending});
    const satellites=[0,1,2].map(()=>{const mesh=new THREE.Mesh(satelliteGeometry,satelliteMaterial);orbitRig.add(mesh);return mesh});
    const satelliteAngles=[.3,2.45,4.55];
    const satelliteSpecs=[
      {rx:1.76,ry:.76,z:.16,rot:{x:.67,y:.12,z:-.2},speed:.28},
      {rx:1.56,ry:1.02,z:-.18,rot:{x:-.78,y:.28,z:.2},speed:-.22},
      {rx:1.7,ry:.58,z:.09,rot:{x:.18,y:.82,z:.55},speed:.19}
    ];

    const base=new THREE.Mesh(new THREE.CylinderGeometry(1.65,1.48,.12,72),new THREE.MeshStandardMaterial({color:0x100c16,metalness:.9,roughness:.3}));
    base.scale.set(1,.28,.56);base.position.set(0,-1.72,-.1);base.rotation.x=-.03;scene.add(base);
    const baseAccent=new THREE.Mesh(new THREE.TorusGeometry(1.44,.012,8,100),new THREE.MeshBasicMaterial({color:0x9a6bd2,transparent:true,opacity:.42}));
    baseAccent.scale.set(1,.55,1);baseAccent.position.set(0,-1.69,-.1);scene.add(baseAccent);

    const particleCount=mobile?260:520,particlePositions=new Float32Array(particleCount*3);
    for(let i=0;i<particleCount;i++){
      const radius=2.1+Math.random()*2.3,theta=Math.random()*Math.PI*2,y=(Math.random()-.5)*4.8;
      particlePositions[i*3]=Math.cos(theta)*radius;particlePositions[i*3+1]=y;particlePositions[i*3+2]=Math.sin(theta)*radius-1.8;
    }
    const particleGeometry=new THREE.BufferGeometry();particleGeometry.setAttribute('position',new THREE.BufferAttribute(particlePositions,3));
    const particleField=new THREE.Points(particleGeometry,new THREE.PointsMaterial({color:0xb48aff,size:mobile ? .018 : .014,transparent:true,opacity:.54,sizeAttenuation:true,depthWrite:false}));
    scene.add(particleField);

    const pointer={x:0,y:0,down:false,lastX:0,lastY:0,dragX:0,dragY:0};
    let scrollProgress=0;
    const onPointerDown=(event)=>{pointer.down=true;pointer.lastX=event.clientX;pointer.lastY=event.clientY;canvas.setPointerCapture?.(event.pointerId)};
    const onPointerMove=(event)=>{
      const rect=stage.getBoundingClientRect();
      if(pointer.down){pointer.dragY+=(event.clientX-pointer.lastX)*.006;pointer.dragX+=(event.clientY-pointer.lastY)*.006;pointer.lastX=event.clientX;pointer.lastY=event.clientY}
      else{pointer.x=((event.clientX-rect.left)/Math.max(rect.width,1)-.5)*2;pointer.y=((event.clientY-rect.top)/Math.max(rect.height,1)-.5)*2}
      if(reducedMotion)renderer.render(scene,camera);
    };
    const onPointerUp=()=>{pointer.down=false};
    stage.addEventListener('pointerdown',onPointerDown);stage.addEventListener('pointermove',onPointerMove,{passive:true});
    stage.addEventListener('pointerup',onPointerUp);stage.addEventListener('pointercancel',onPointerUp);stage.addEventListener('lostpointercapture',onPointerUp);

    const updateScroll=()=>{
      const rect=stage.getBoundingClientRect(),visibleRange=Math.max(window.innerHeight+rect.height,1);
      scrollProgress=THREE.MathUtils.clamp((window.innerHeight-rect.top)/visibleRange,0,1);
    };
    window.addEventListener('scroll',updateScroll,{passive:true});updateScroll();

    const resize=()=>{
      const rect=stage.getBoundingClientRect(),width=Math.max(1,Math.floor(rect.width)),height=Math.max(1,Math.floor(rect.height));
      camera.aspect=width/height;camera.position.z=mobile?6.15:5.8;camera.updateProjectionMatrix();
      renderer.setSize(width,height,false);renderer.render(scene,camera);
    };
    const resizeObserver='ResizeObserver'in window?new ResizeObserver(resize):null;
    resizeObserver?.observe(stage);window.addEventListener('resize',resize,{passive:true});resize();

    const clock=new THREE.Clock();
    let inView=true;
    const animate=()=>{
      const time=clock.getElapsedTime(),pulse=.5+.5*Math.sin(time*1.15),idleY=time*.095;
      rig.rotation.y+=((idleY+pointer.dragY+pointer.x*.14+scrollProgress*.55)-rig.rotation.y)*.055;
      rig.rotation.x+=((Math.sin(time*.22)*.09+pointer.dragX+pointer.y*.09+scrollProgress*.15)-rig.rotation.x)*.045;
      orbitRig.rotation.z=Math.sin(time*.18)*.08;orbitRig.rotation.y=Math.sin(time*.23)*.1;
      crystal.rotation.y=time*.18;crystal.rotation.x=.12+Math.sin(time*.31)*.055;
      innerCrystal.rotation.y=-time*.27;innerCrystal.rotation.x=time*.16;edges.rotation.copy(crystal.rotation);
      glowMaterial.opacity=.54+pulse*.24;glow.scale.setScalar(3.15+pulse*.24);coreLight.intensity=14+pulse*9;
      particleField.rotation.y=time*.012;
      satellites.forEach((mesh,index)=>{
        const spec=satelliteSpecs[index],angle=satelliteAngles[index]+time*spec.speed;
        const point=new THREE.Vector3(spec.rx*Math.cos(angle),spec.ry*Math.sin(angle),spec.z);
        point.applyEuler(new THREE.Euler(spec.rot.x,spec.rot.y,spec.rot.z));mesh.position.copy(point);
      });
      renderer.render(scene,camera);
    };
    const syncAnimation=()=>{
      const shouldAnimate=inView&&!document.hidden&&!reducedMotion;
      renderer.setAnimationLoop(shouldAnimate?animate:null);
      if(!shouldAnimate)renderer.render(scene,camera);
    };
    const visibilityObserver=new IntersectionObserver((entries)=>{inView=entries[0]?.isIntersecting??true;syncAnimation()},{threshold:.02});
    visibilityObserver.observe(stage);document.addEventListener('visibilitychange',syncAnimation);syncAnimation();

    window.addEventListener('pagehide',()=>{
      renderer.setAnimationLoop(null);resizeObserver?.disconnect();visibilityObserver.disconnect();
      window.removeEventListener('scroll',updateScroll);window.removeEventListener('resize',resize);
      stage.removeEventListener('pointerdown',onPointerDown);stage.removeEventListener('pointermove',onPointerMove);
      stage.removeEventListener('pointerup',onPointerUp);stage.removeEventListener('pointercancel',onPointerUp);
      renderer.dispose();crystalGeometry.dispose();innerGeometry.dispose();satelliteGeometry.dispose();particleGeometry.dispose();glowTexture.dispose();
    },{once:true});
  }
  load();
})();
