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
  camera.fov = 38;
  camera.near = 0.08;
  camera.far = 40;
  camera.updateProjectionMatrix();
  scene.fog = null;

  const video = document.createElement("video");
  video.src = "media/fly-through.mp4";
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";
  video.setAttribute("playsinline", "");
  video.setAttribute("muted", "");
  video.crossOrigin = "anonymous";
  video.load();
  video.play().then(() => video.pause()).catch(() => {});

  const vtex = new THREE.VideoTexture(video);
  vtex.colorSpace = THREE.SRGBColorSpace;
  vtex.minFilter = THREE.LinearFilter;
  vtex.magFilter = THREE.LinearFilter;
  vtex.generateMipmaps = false;

  function noiseTex(paint) {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    paint(c.getContext("2d"));
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }
  const woodMap = noiseTex((ctx) => {
    ctx.fillStyle = "#6a513c";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = `rgba(40,28,16,${0.08 + Math.random() * 0.12})`;
      ctx.fillRect(0, i * 6.4, 256, 2 + Math.random() * 3);
    }
  });
  const fluffMap = noiseTex((ctx) => {
    ctx.fillStyle = "#efe0b8";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1800; i++) {
      ctx.fillStyle = `rgba(${210 + Math.random() * 40},${180 + Math.random() * 40},${120 + Math.random() * 40},0.4)`;
      ctx.beginPath();
      ctx.arc(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 4, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  const wood = mat(0x6b5340, { roughness: 0.84, metalness: 0.02 });
  wood.map = woodMap;
  const fluff = mat(0xf2e2b6, { roughness: 1, metalness: 0 });
  fluff.map = fluffMap;

  const attic = new THREE.Group();
  scene.add(attic);

  const floor = new THREE.Mesh(new THREE.BoxGeometry(10, 0.08, 12), wood);
  floor.position.set(0, -0.2, -3);
  attic.add(floor);

  for (let i = -6; i <= 6; i++) {
    const rafter = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.32, 9), wood);
    rafter.position.set(i * 0.46, 1.05, -2.4);
    attic.add(rafter);
    const joist = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 9), wood);
    joist.position.set(i * 0.46, 0.02, -2.4);
    attic.add(joist);
  }
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.16, 0.14), wood);
  ridge.position.set(0, 1.28, -2.4);
  attic.add(ridge);

  for (let i = 0; i < 90; i++) {
    const blob = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22 + Math.random() * 0.28, 1), fluff);
    blob.position.set((Math.random() - 0.5) * 7.2, 0.18 + Math.random() * 0.32, -0.4 - Math.random() * 6.5);
    blob.scale.set(1.5 + Math.random() * 0.6, 0.5 + Math.random() * 0.35, 1.3 + Math.random() * 0.5);
    blob.rotation.set(Math.random(), Math.random(), Math.random());
    attic.add(blob);
  }

  camera.position.set(0, 1.35, 1.55);
  camera.lookAt(0, 0.35, -1.6);
  scene.add(camera);

  const flashTarget = new THREE.Object3D();
  flashTarget.position.set(0, 0.35, -1.4);
  scene.add(flashTarget);
  const flash = new THREE.SpotLight(0xffe4b0, 0, 14, 0.36, 0.55, 1.4);
  flash.position.copy(camera.position);
  scene.add(flash);
  flash.target = flashTarget;
  const fill = new THREE.AmbientLight(0x120e0a, 0.08);
  scene.add(fill);

  const dustCount = 160;
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(dustCount * 3), 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
    color: 0xf0e0b8, size: 0.02, transparent: true, opacity: 0.28, depthWrite: false
  }));
  attic.add(dust);

  const rt = new THREE.WebGLRenderTarget(8, 8, { depthBuffer: true });
  const compUni = {
    tVideo: { value: vtex },
    tAttic: { value: rt.texture },
    uMouse: { value: new THREE.Vector2(0.5, 0.5) },
    uAspect: { value: 1.5 },
    uVidAspect: { value: 1.5 },
    uPeek: { value: 0 }
  };
  const compMat = new THREE.ShaderMaterial({
    uniforms: compUni,
    depthTest: false,
    depthWrite: false,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D tVideo;
      uniform sampler2D tAttic;
      uniform vec2 uMouse;
      uniform float uAspect;
      uniform float uVidAspect;
      uniform float uPeek;
      varying vec2 vUv;
      void main() {
        vec2 uv = vUv;
        if (uAspect > uVidAspect) {
          float s = uVidAspect / uAspect;
          uv.x = (vUv.x - 0.5) / s + 0.5;
        } else {
          float s = uAspect / uVidAspect;
          uv.y = (vUv.y - 0.5) / s + 0.5;
        }
        if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
          gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
          return;
        }
        vec3 vid = texture2D(tVideo, uv).rgb;
        vec3 attic = texture2D(tAttic, vUv).rgb;
        float luma = dot(vid, vec3(0.299, 0.587, 0.114));
        float hole = smoothstep(0.14, 0.035, luma) * uPeek;
        gl_FragColor = vec4(mix(vid, attic, hole), 1.0);
      }
    `
  });
  const compScene = new THREE.Scene();
  const compCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  compScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), compMat));

  const hint = document.getElementById("inspectHint");
  const ndc = new THREE.Vector3();
  let peek = 0;
  let mouseUv = new THREE.Vector2(0.5, 0.5);

  return {
    ownLights: true,
    update(t, state) {
      const p = reduced ? 1 : state.progress;
      mouseUv.set(state.mx * 0.5 + 0.5, 0.5 - state.my * 0.5);

      if (video.readyState >= 2 && video.duration) {
        const want = Math.min(video.duration * 0.985, Math.max(0, p) * video.duration);
        if (Math.abs(video.currentTime - want) > 0.03) {
          try { video.currentTime = want; } catch (err) {}
        }
        vtex.needsUpdate = true;
      }

      peek += ((p > 0.72 || reduced ? 1 : 0) - peek) * 0.12;
      flash.intensity = 11 * peek;
      flash.position.copy(camera.position);
      ndc.set(state.mx, -state.my, 0.65);
      ndc.unproject(camera);
      const dir = ndc.sub(camera.position).normalize();
      flashTarget.position.copy(camera.position).addScaledVector(dir, 6.5);

      const arr = dust.geometry.attributes.position.array;
      for (let i = 0; i < dustCount; i++) {
        const along = (i / dustCount) * 7;
        const spin = t * 0.45 + i;
        arr[i * 3] = camera.position.x + dir.x * along + Math.sin(spin) * 0.14 * (along * 0.12);
        arr[i * 3 + 1] = camera.position.y + dir.y * along + Math.cos(spin * 1.1) * 0.09 * (along * 0.12);
        arr[i * 3 + 2] = camera.position.z + dir.z * along + Math.sin(spin * 0.7) * 0.14 * (along * 0.12);
      }
      dust.geometry.attributes.position.needsUpdate = true;
      dust.material.opacity = 0.08 + peek * 0.28;

      if (hint) {
        if (p < 0.7) hint.textContent = "Scroll — push in on the hail strike";
        else hint.textContent = "Peek through the hole · move the flashlight";
      }
    },
    compose(renderer) {
      const w = Math.max(1, renderer.domElement.width);
      const h = Math.max(1, renderer.domElement.height);
      if (rt.width !== w || rt.height !== h) rt.setSize(w, h);
      compUni.uAspect.value = w / h;
      compUni.uMouse.value.copy(mouseUv);
      compUni.uPeek.value = peek;

      attic.visible = true;
      renderer.setRenderTarget(rt);
      renderer.setClearColor(0x000000, 1);
      renderer.clear();
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderer.setClearColor(0x000000, 1);
      renderer.render(compScene, compCam);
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
