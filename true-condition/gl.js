import * as THREE from "three";

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function mat(color, extra = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    metalness: extra.metalness ?? 0.28,
    roughness: extra.roughness ?? 0.52,
    emissive: extra.emissive ?? 0x000000,
    emissiveIntensity: extra.emissiveIntensity ?? 0,
    side: extra.side ?? THREE.FrontSide,
    flatShading: extra.flat ?? false
  });
}

function compass(metal, accent, scale = 1) {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.05, 12, 80), metal);
  ring.rotation.x = Math.PI / 2;
  g.add(ring);
  const inner = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.032, 10, 64), metal);
  inner.rotation.x = Math.PI / 2;
  g.add(inner);

  const spike = (len, rad, material, yaw) => {
    const pivot = new THREE.Group();
    pivot.rotation.y = yaw;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(rad, len, 4), material);
    tip.rotation.x = Math.PI / 2;
    tip.position.z = len * 0.42;
    const tail = new THREE.Mesh(new THREE.ConeGeometry(rad * 0.85, len * 0.38, 4), material);
    tail.rotation.x = -Math.PI / 2;
    tail.position.z = -len * 0.12;
    pivot.add(tip, tail);
    g.add(pivot);
  };
  spike(2.2, 0.2, accent, 0);
  spike(1.75, 0.15, metal, Math.PI / 2);
  spike(1.75, 0.15, metal, Math.PI);
  spike(1.75, 0.15, metal, -Math.PI / 2);
  for (let i = 0; i < 4; i++) spike(1.05, 0.08, metal, Math.PI / 4 + i * Math.PI / 2);

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 24), accent);
  g.add(hub);
  const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.16, 16), metal);
  g.add(hole);
  g.scale.setScalar(scale);
  return g;
}

function plate(text, w = 256, h = 128) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#161616";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "#d8d4cc";
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, w - 16, h - 16);
  ctx.fillStyle = "#eeeae2";
  ctx.font = `600 ${w > 300 ? 36 : 32}px "IBM Plex Sans", sans-serif`;
  ctx.fillText(text, 22, h * 0.62);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(
    new THREE.PlaneGeometry((w / 256) * 0.9, (h / 128) * 0.45),
    new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })
  );
}

function shingleRoof(shingleMat, cols, rows) {
  const geo = new THREE.BoxGeometry(0.4, 0.03, 0.26);
  const mesh = new THREE.InstancedMesh(geo, shingleMat, cols * rows);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  let n = 0;
  for (let z = 0; z < rows; z++) {
    for (let x = 0; x < cols; x++) {
      dummy.position.set((x - cols / 2) * 0.42 + (z % 2) * 0.2, 0, (z - rows / 2) * 0.2);
      dummy.rotation.set(0, (Math.random() - 0.5) * 0.05, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(n, dummy.matrix);
      const g = 0.18 + Math.random() * 0.14;
      color.setRGB(g * 1.15, g * 0.95, g * 0.82);
      mesh.setColorAt(n, color);
      n++;
    }
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  return mesh;
}

function inspectScene(scene, camera, renderer) {
  // Keep the original scroll-scrubbed roof fly-through; replace only its attic destination.
  const hint = document.getElementById("inspectHint");
  const stage = hint.closest(".gl-stage");
  const pin = stage.closest(".gl-pin");
  const video = document.createElement("video");
  video.src = "media/fly-through.mp4";
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";
  video.setAttribute("playsinline", "");
  video.setAttribute("muted", "");
  video.load();
  video.play().then(() => video.pause()).catch(() => {});
  const vtex = new THREE.VideoTexture(video);
  vtex.colorSpace = THREE.SRGBColorSpace;
  vtex.minFilter = THREE.LinearFilter;
  vtex.magFilter = THREE.LinearFilter;
  vtex.generateMipmaps = false;

  // A high-resolution, neutrally lit photographic plate retains real material
  // texture. The fragment shader supplies the live, physically inspired beam.
  let ready = false, holeReady = false, failed = false;
  const photo = new THREE.TextureLoader().load(
    "media/attic-inspection-v1.webp",
    () => { ready = true; },
    undefined,
    () => { failed = true; }
  );
  photo.colorSpace = THREE.NoColorSpace;
  photo.minFilter = THREE.LinearFilter;
  photo.magFilter = THREE.LinearFilter;
  const aperture = new THREE.TextureLoader().load("media/aperture-inspection-v1.webp", () => { holeReady = true; }, undefined, () => { failed = true; });
  aperture.colorSpace = THREE.SRGBColorSpace;
  aperture.minFilter = THREE.LinearFilter;
  aperture.magFilter = THREE.LinearFilter;
  const target = new THREE.Vector2(0.50, 0.50);
  const beam = target.clone();
  const stain = new THREE.Vector2(0.65, 0.605);
  const stainScreen = new THREE.Vector2();
  let active = false, found = false, fullLight = false;
  let dwell = 0, lastT = 0, peek = 0, full = 0;
  const smooth = (a,b,x) => { const u = THREE.MathUtils.clamp((x-a)/(b-a),0,1); return u*u*(3-2*u); };
  const hud = document.createElement("div");
  hud.className = "attic-hud";
  hud.hidden = true;
  hud.innerHTML = '<div class="attic-hud__label"><span class="attic-hud__dot"></span> Inside the attic <span class="attic-hud__demo">Illustrative inspection</span></div>' +
    '<div class="attic-hud__title">Look closer.</div>' +
    '<p class="attic-hud__copy" role="status" aria-live="polite">Sweep your flashlight across the rafters and insulation. Can you find the moisture stain?</p>' +
    '<div class="attic-hud__tools"><span class="attic-hud__control">Move cursor / tap / arrow keys</span><button class="attic-hud__toggle" type="button" aria-pressed="false">Show all</button></div>';
  stage.append(hud);
  const label = hud.querySelector(".attic-hud__label");
  const title = hud.querySelector(".attic-hud__title");
  const copy = hud.querySelector(".attic-hud__copy");
  const toggle = hud.querySelector(".attic-hud__toggle");
  stage.setAttribute("role", "region");
  stage.setAttribute("aria-label", "Interactive roof-to-attic inspection");
  stage.tabIndex = -1;

  function setFound(value) {
    if (found === value) return;
    found = value;
    hud.classList.toggle("attic-hud--found", value);
    title.textContent = value ? "Moisture trace located." : "Look closer.";
    copy.textContent = value
      ? "A small opening can let water reach roof decking and insulation. A closer inspection documents what is visible."
      : "Sweep your flashlight across the rafters and insulation. Can you find the moisture stain?";
  }
  function setFullLight(value) {
    fullLight = value;
    toggle.textContent = value ? "Flashlight mode" : "Show all";
    toggle.setAttribute("aria-pressed", String(value));
    if (value) setFound(true);
  }
  toggle.addEventListener("click", () => setFullLight(!fullLight));
  function aim(e) {
    if (e.target.closest?.(".attic-hud")) return;
    const r = stage.getBoundingClientRect();
    target.set(
      THREE.MathUtils.clamp((e.clientX-r.left)/Math.max(1,r.width),0,1),
      1-THREE.MathUtils.clamp((e.clientY-r.top)/Math.max(1,r.height),0,1)
    );
  }
  stage.addEventListener("pointermove", aim);
  stage.addEventListener("pointerdown", aim, {passive:true});
  stage.addEventListener("keydown", e => {
    if (!active || e.target !== stage) return;
    const step = e.shiftKey ? 0.09 : 0.035;
    if (e.key === "ArrowLeft") target.x -= step;
    else if (e.key === "ArrowRight") target.x += step;
    else if (e.key === "ArrowUp") target.y += step;
    else if (e.key === "ArrowDown") target.y -= step;
    else if (e.key === "Escape") { stage.blur(); return; }
    else return;
    e.preventDefault();
    target.x = THREE.MathUtils.clamp(target.x,0,1);
    target.y = THREE.MathUtils.clamp(target.y,0,1);
  });

  const uniforms = {
    tVideo: {value:vtex}, tPhoto: {value:photo}, tAperture: {value:aperture},
    uMouse: {value:beam}, uAspect: {value:1.5}, uVidAspect: {value:1.5},
    uPhotoAspect: {value:1.5}, uCenterX: {value:0.5},
    uPeek: {value:0}, uFull: {value:0}, uAll: {value:0}, uAperture: {value:0}, uHoleZoom: {value:1.6}
  };
  const compMat = new THREE.ShaderMaterial({
    uniforms, depthTest:false, depthWrite:false,
    vertexShader: `
      varying vec2 vUv;
      void main() { vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }
    `,
    fragmentShader: `
      uniform sampler2D tVideo;
      uniform sampler2D tPhoto;
      uniform sampler2D tAperture;
      uniform vec2 uMouse;
      uniform float uAspect,uVidAspect,uPhotoAspect,uCenterX,uPeek,uFull,uAll,uAperture,uHoleZoom;
      varying vec2 vUv;
      void main() {
        // Retain the previous video framing and its unmodified photographic colors.
        vec2 vu=vUv;
        if(uAspect>uVidAspect) vu.x=(vUv.x-.5)/(uVidAspect/uAspect)+.5;
        else vu.y=(vUv.y-.5)/(uAspect/uVidAspect)+.5;
        bool inVideo=vu.x>=0.0 && vu.x<=1.0 && vu.y>=0.0 && vu.y<=1.0;
        vec3 vid=inVideo?texture2D(tVideo,vu).rgb:vec3(0.0);
        // Use a clean, genuinely photographic macro at the pause. Aspect-correct
        // cover coordinates and centered scaling avoid the old edge stretching.
        vec2 hu=vUv-.5;
        if(uAspect>1.5) hu.y*=1.5/uAspect;
        else hu.x*=uAspect/1.5;
        hu=hu/uHoleZoom+vec2(.47,.465);
        vec3 clay=texture2D(tAperture,hu).rgb;
        vec3 exterior=mix(vid,clay,uAperture);
        float clayLuma=dot(clay,vec3(.299,.587,.114));
        // Light passes through the black fracture only, never across the clay rim.
        float apertureMask=(1.0-smoothstep(.012,.048,clayLuma))*uPeek*uAperture;
        float reveal=max(apertureMask,uFull);
        if(reveal<.001) { gl_FragColor=vec4(exterior,1.0); return; }

        // Cover the screen with the photo without stretching its geometry.
        vec2 auv=vUv;
        if(uAspect>uPhotoAspect) auv.y=(vUv.y-.5)*(uPhotoAspect/uAspect)+.5;
        else auv.x=(vUv.x-.5)*(uAspect/uPhotoAspect)+uCenterX;
        vec3 tex=texture2D(tPhoto,auv).rgb;
        vec3 linear=pow(max(tex,vec3(0.0)),vec3(2.2));
        // Screen-aspect-correct, near-instant cursor tracking: round flashlight,
        // bright center, smooth penumbra and a very low ambient exposure.
        vec2 delta=(vUv-uMouse)*vec2(uAspect,1.0);
        float dist=length(delta);
        float core=exp(-dist*dist*16.5);
        float edge=1.0-smoothstep(.12,.315,dist);
        float cone=core*edge;
        vec3 ambient=vec3(.007,.010,.013);
        vec3 incident=ambient+cone*vec3(1.17,1.08,.94);
        incident=mix(incident,vec3(.87,.91,.94),uAll);
        vec3 lit=pow(clamp(linear*incident,0.0,1.0),vec3(1.0/2.2));
        gl_FragColor=vec4(mix(exterior,lit,reveal),1.0);
      }
    `
  });
  const compScene = new THREE.Scene();
  const compCam = new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  compScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),compMat));

  function inspectionProgress(raw) {
    // The longer pin creates an inspection dwell without slowing the original
    // roof push-in: progress stays based on its previous 220/160vh travel.
    if(reduced)return 1;
    const mobile=window.matchMedia("(max-width: 900px)").matches;
    const travel=Math.max(1,pin.offsetHeight-window.innerHeight);
    const base=window.innerHeight*(mobile?1.6:2.2);
    const hold=window.innerHeight*(mobile?.45:.55);
    const scroll=raw*travel;
    const stop=base*.72;
    if(scroll<stop)return scroll/base;
    if(scroll<stop+hold)return .72;
    return THREE.MathUtils.clamp((scroll-hold)/base,0,1);
  }

  return {
    ownLights:true,
    update(t,state) {
      const p=inspectionProgress(state.progress);
      const dt=Math.min(.10,Math.max(0,t-lastT)); lastT=t;
      if(video.readyState>=2 && Number.isFinite(video.duration) && video.duration>0) {
        const want=Math.min(video.duration*.985,p*video.duration);
        if(Math.abs(video.currentTime-want)>.035 && !video.seeking) {
          try { video.currentTime=want; } catch(e) {}
        }
        uniforms.uVidAspect.value=video.videoWidth&&video.videoHeight?video.videoWidth/video.videoHeight:1.5;
      }
      beam.lerp(target, reduced?1:1-Math.exp(-Math.max(dt,.016)*28));
      const hasAssets=ready&&holeReady;
      const apertureAmount=hasAssets?smooth(.665,.72,p):0;
      peek=hasAssets?smooth(.68,.72,p):0;
      full=hasAssets?smooth(.845,.91,p):0;
      uniforms.uAperture.value=apertureAmount;
      uniforms.uHoleZoom.value=1.12+.48*smooth(.665,.72,p)+5.8*smooth(.72,.875,p);
      uniforms.uPeek.value=peek;
      uniforms.uFull.value=full;
      uniforms.uAll.value=THREE.MathUtils.lerp(uniforms.uAll.value,fullLight?1:0,reduced?1:.18);

      const nextActive=hasAssets && (peek>.85 || reduced);
      if(nextActive!==active) {
        active=nextActive; hud.hidden=!active;
        stage.classList.toggle("is-attic",active);
        stage.tabIndex=active?0:-1;
        if(!active && stage===document.activeElement) stage.blur();
      }
      const phase=full>.70?"Inside the attic":"Peek through the opening";
      if(active && label.dataset.phase!==phase) {
        label.dataset.phase=phase;
        label.innerHTML='<span class="attic-hud__dot"></span> '+phase+' <span class="attic-hud__demo">Illustrative inspection</span>';
      }
      if(p<.65) { dwell=0; if(found)setFound(false); if(fullLight)setFullLight(false); }
      if(active && !found) {
        const aspect=uniforms.uAspect.value, photoAspect=uniforms.uPhotoAspect.value;
        stainScreen.copy(stain);
        if(aspect>photoAspect) stainScreen.y=(stain.y-.5)/(photoAspect/aspect)+.5;
        else stainScreen.x=(stain.x-uniforms.uCenterX.value)/(aspect/photoAspect)+.5;
        const d=Math.hypot((beam.x-stainScreen.x)*aspect,beam.y-stainScreen.y);
        dwell=d<.16 ? dwell+dt : Math.max(0,dwell-dt*2);
        if(dwell>.28) setFound(true);
      }
      if(hint) {
        const txt=failed&&p>.7?"Attic preview unavailable":p<.68?"Scroll — push in on the hail strike":active?phase:"Through the opening";
        if(hint.textContent!==txt)hint.textContent=txt;
      }
    },
    compose(renderer) {
      const a=Math.max(1,renderer.domElement.width)/Math.max(1,renderer.domElement.height);
      uniforms.uAspect.value=a;
      // Keep the stain safely inside narrow mobile portrait framing.
      const half=Math.min(.5,a/(2*uniforms.uPhotoAspect.value));
      uniforms.uCenterX.value=THREE.MathUtils.clamp(a<.9?.57:.5,half,1-half);
      renderer.setRenderTarget(null);
      renderer.setClearColor(0x000000,1);
      renderer.render(compScene,compCam);
    }
  };
}

function tarpScene(scene, camera) {
  camera.position.set(-2.4, 2.6, 5.6);
  camera.lookAt(0.2, 0.45, 0);

  const shingle = mat(0x3f3a35, { roughness: 0.85, metalness: 0.06, flat: true });
  const poly = mat(0x5a6d78, { roughness: 0.42, metalness: 0.12, side: THREE.DoubleSide });
  const washer = mat(0x1c1c1c, { metalness: 0.45, roughness: 0.4 });
  const nail = mat(0x2a2a2a, { metalness: 0.6, roughness: 0.3 });

  const roof = new THREE.Group();
  roof.rotation.x = -0.38;
  roof.add(shingleRoof(shingle, 14, 16));
  scene.add(roof);

  const hole = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.9), mat(0x0e0e0e, { roughness: 1, metalness: 0 }));
  hole.rotation.x = -Math.PI / 2;
  hole.position.y = 0.05;
  roof.add(hole);

  const clothGeo = new THREE.PlaneGeometry(3.2, 2.5, 36, 28);
  clothGeo.rotateX(-Math.PI / 2);
  const cloth = new THREE.Mesh(clothGeo, poly);
  cloth.position.set(0, 0.1, -0.15);
  roof.add(cloth);
  const base = clothGeo.attributes.position.array.slice();

  const course = new THREE.InstancedMesh(new THREE.BoxGeometry(0.42, 0.045, 0.28), shingle, 10);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 10; i++) {
    dummy.position.set(-1.9 + i * 0.42, 0.14, 1.05);
    dummy.updateMatrix();
    course.setMatrixAt(i, dummy.matrix);
  }
  roof.add(course);

  const makeWasher = (x, z) => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 16), washer));
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.12, 8), nail);
    shaft.position.y = -0.04;
    g.add(shaft);
    g.position.set(x, 0.15, z);
    roof.add(g);
  };
  [[-1.45, 0.55], [1.45, 0.55], [-1.45, -1.05], [1.45, -1.05], [-0.5, -1.08], [0.5, -1.08], [0, -1.1]].forEach(([x, z]) => makeWasher(x, z));

  const tag = plate("temporary");
  tag.position.set(2.3, 1.15, 1.4);
  scene.add(tag);

  return {
    update(t, state) {
      const arr = clothGeo.attributes.position.array;
      for (let i = 0; i < arr.length; i += 3) {
        const x = base[i], z = base[i + 2];
        const free = THREE.MathUtils.smoothstep(0.85, -0.9, z);
        const wave = Math.sin(x * 1.4 + t * 1.45) * 0.15 + Math.sin(z * 1.05 + t * 0.85) * 0.08;
        arr[i + 1] = base[i + 1] + wave * free;
      }
      clothGeo.attributes.position.needsUpdate = true;
      clothGeo.computeVertexNormals();
      tag.lookAt(camera.position);
      tag.position.y = 1.15 + Math.sin(t * 0.8) * 0.05;
      camera.position.x = -2.4 + state.mx * 0.45;
      camera.position.y = 2.6 - state.my * 0.28;
      camera.lookAt(0.2, 0.45, 0);
    }
  };
}

function trustScene(scene, camera) {
  camera.position.set(0.15, 1.7, 6.6);
  camera.lookAt(0, 0.55, 0);

  const steel = mat(0xd0cbc3, { metalness: 0.58, roughness: 0.3 });
  const brass = mat(0xcbb07a, { metalness: 0.72, roughness: 0.28, emissive: 0x3d2c12, emissiveIntensity: 0.16 });
  const mute = mat(0x3a3a3a, { roughness: 0.72, metalness: 0.12 });
  const paper = mat(0xefebe3, { roughness: 0.68, metalness: 0 });

  const ground = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.5, 0.08, 64), mat(0x1c1c1c, { roughness: 0.9 }));
  ground.position.y = -1.05;
  scene.add(ground);

  const findings = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const page = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.02, 1.55), paper);
    page.position.y = i * 0.03;
    findings.add(page);
  }
  const bruise = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), mat(0x6a5348, { roughness: 0.85 }));
  bruise.position.set(0.28, 0.16, 0.2);
  findings.add(bruise);
  const rose = compass(steel, brass, 0.28);
  rose.position.set(0, 0.22, -0.35);
  findings.add(rose);
  const lock = plate("same findings");
  lock.position.set(0, 0.95, 0);
  findings.add(lock);
  findings.position.y = 0.15;
  scene.add(findings);

  const payers = [
    { label: "homeowner", color: 0x4a4a4a, angle: 0 },
    { label: "commercial", color: 0x3d3d3d, angle: (Math.PI * 2) / 3 },
    { label: "roofer", color: 0x454545, angle: (Math.PI * 4) / 3 }
  ].map((p) => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.55, 0.55), mat(p.color, { roughness: 0.7 })));
    const lab = plate(p.label);
    lab.position.y = 0.55;
    g.add(lab);
    scene.add(g);
    return { group: g, label: lab, angle: p.angle };
  });

  const left = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.1, 4), mute);
  left.rotation.z = Math.PI / 2;
  const right = left.clone();
  right.rotation.z = -Math.PI / 2;
  scene.add(left, right);

  return {
    update(t, state) {
      findings.rotation.set(0, 0, 0);
      lock.lookAt(camera.position);
      payers.forEach((p) => {
        const a = p.angle + t * 0.28;
        p.group.position.set(Math.cos(a) * 2.55, 0.05, Math.sin(a) * 2.55);
        p.label.lookAt(camera.position);
      });
      const push = Math.abs(Math.sin(t * 1.5)) * 0.18;
      left.position.set(-1.15 - push, 0.2, 0);
      right.position.set(1.15 + push, 0.2, 0);
      camera.position.x = 0.15 + state.mx * 0.65;
      camera.position.y = 1.7 - state.my * 0.22;
      camera.lookAt(0, 0.55, 0);
    }
  };
}

function lights(scene) {
  scene.add(new THREE.HemisphereLight(0xe6e1d8, 0x141414, 0.85));
  const sun = new THREE.DirectionalLight(0xfff4e6, 1.2);
  sun.position.set(5, 8, 4);
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0x6d7c8a, 0.35);
  fill.position.set(-4, 2, -3);
  scene.add(fill);
}

function boot(stage, build) {
  const canvas = stage.querySelector("canvas");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setClearColor(0x0c0c0c, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0c0c0c, 0.042);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80);
  const api = build(scene, camera, renderer);
  if (!api.ownLights) lights(scene);
  const clock = new THREE.Clock();
  const state = { hover: 0, live: 0, mx: 0, my: 0, progress: 0 };
  let visible = false;
  let running = false;
  const pin = stage.closest(".gl-pin");

  const resize = () => {
    const w = Math.max(1, stage.clientWidth);
    const h = Math.max(1, stage.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(stage);
  resize();

  stage.addEventListener("pointerenter", () => { state.hover = 1; });
  stage.addEventListener("pointerleave", () => { state.hover = 0; });
  stage.addEventListener("pointermove", (e) => {
    const r = stage.getBoundingClientRect();
    state.mx = ((e.clientX - r.left) / r.width) * 2 - 1;
    state.my = ((e.clientY - r.top) / r.height) * 2 - 1;
  });

  const loop = () => {
    if (!visible) { running = false; return; }
    running = true;
    const t = clock.getElapsedTime();
    const rect = stage.getBoundingClientRect();
    const overTop = rect.top < window.innerHeight * 0.4 && rect.bottom > window.innerHeight * 0.16;
    const target = state.hover || overTop ? 1 : 0;
    state.live += (target - state.live) * 0.07;
    stage.style.setProperty("--live", state.live.toFixed(3));
    if (pin) {
      const pr = pin.getBoundingClientRect();
      const travel = Math.max(1, pin.offsetHeight - window.innerHeight);
      state.progress = THREE.MathUtils.clamp(-pr.top / travel, 0, 1);
    }
    if (!reduced || api.ownLights) api.update(t, state, renderer);
    if (typeof api.compose === "function") api.compose(renderer);
    else renderer.render(scene, camera);
    requestAnimationFrame(loop);
  };

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !running) loop();
  }, { threshold: 0.02 }).observe(pin || stage);

  if (reduced) {
    api.update(0, state);
    if (typeof api.compose === "function") api.compose(renderer);
    else renderer.render(scene, camera);
  }
}

const builders = { inspect: inspectScene, tarp: tarpScene, trust: trustScene };

function start() {
  document.querySelectorAll(".gl-stage[data-gl]").forEach((stage) => {
    const name = stage.dataset.gl;
    if (builders[name]) boot(stage, builders[name]);
  });
}

start();
