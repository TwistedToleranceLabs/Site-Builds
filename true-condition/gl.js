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
  camera.fov = 42;
  camera.near = 0.06;
  camera.far = 70;
  camera.updateProjectionMatrix();
  scene.fog = null;

  const loader = new THREE.TextureLoader();
  const frames = [
    "media/push-01.png",
    "media/push-03.png",
    "media/push-mid.jpg",
    "media/push-05.png",
    "media/push-hole.jpg"
  ].map((url) => {
    const tex = loader.load(url);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return tex;
  });

  const uniforms = {
    tA: { value: frames[0] },
    tB: { value: frames[1] },
    uMix: { value: 0 },
    uZoom: { value: 1 },
    uCenter: { value: new THREE.Vector2(0.62, 0.42) },
    uFade: { value: 1 },
    uAspect: { value: 1.777 },
    uImgAspect: { value: 1.777 }
  };
  const pushMat = new THREE.ShaderMaterial({
    uniforms,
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
      uniform sampler2D tA;
      uniform sampler2D tB;
      uniform float uMix;
      uniform float uZoom;
      uniform vec2 uCenter;
      uniform float uFade;
      uniform float uAspect;
      uniform float uImgAspect;
      varying vec2 vUv;
      void main() {
        vec2 uv = vUv;
        if (uAspect > uImgAspect) {
          float s = uImgAspect / uAspect;
          uv.x = (vUv.x - 0.5) / s + 0.5;
        } else {
          float s = uAspect / uImgAspect;
          uv.y = (vUv.y - 0.5) / s + 0.5;
        }
        uv = (uv - uCenter) / max(uZoom, 0.001) + uCenter;
        if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
          gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
          return;
        }
        vec4 a = texture2D(tA, uv);
        vec4 b = texture2D(tB, uv);
        gl_FragColor = vec4(mix(a.rgb, b.rgb, uMix) * uFade, 1.0);
      }
    `
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), pushMat);
  quad.frustumCulled = false;
  quad.renderOrder = 10;
  scene.add(quad);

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
  const battMap = noiseTex((ctx) => {
    ctx.fillStyle = "#e8c98a";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1200; i++) {
      ctx.fillStyle = `rgba(${200 + Math.random() * 40},${160 + Math.random() * 40},${80 + Math.random() * 40},0.35)`;
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 1, 6 + Math.random() * 10);
    }
  });
  const stainMap = noiseTex((ctx) => {
    const g = ctx.createRadialGradient(128, 128, 8, 128, 128, 128);
    g.addColorStop(0, "#6b4a1e");
    g.addColorStop(0.28, "#c4a02a");
    g.addColorStop(0.62, "#e0c45a");
    g.addColorStop(1, "#d9bc78");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 80; i++) {
      ctx.fillStyle = `rgba(80,50,10,${0.08 + Math.random() * 0.14})`;
      ctx.beginPath();
      ctx.arc(128 + (Math.random() - 0.5) * 90, 128 + (Math.random() - 0.5) * 90, 4 + Math.random() * 12, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  const wood = mat(0x6b5340, { roughness: 0.82, metalness: 0.02 });
  wood.map = woodMap;
  const ply = mat(0x8a7358, { roughness: 0.86, metalness: 0.02 });
  ply.map = woodMap;
  const batt = mat(0xe6c888, { roughness: 1, metalness: 0 });
  batt.map = battMap;
  const stain = mat(0xc9a43a, { roughness: 0.92, metalness: 0.04 });
  stain.map = stainMap;
  const galv = mat(0x9aa0a6, { metalness: 0.62, roughness: 0.42 });
  const flexMat = mat(0xb8b3a6, { metalness: 0.35, roughness: 0.55 });

  const attic = new THREE.Group();
  attic.visible = false;
  scene.add(attic);

  const deckShape = new THREE.Shape();
  deckShape.moveTo(-7, -8);
  deckShape.lineTo(7, -8);
  deckShape.lineTo(7, 8);
  deckShape.lineTo(-7, 8);
  deckShape.closePath();
  const poke = new THREE.Path();
  poke.absellipse(0, 0.4, 0.28, 0.28, 0, Math.PI * 2);
  deckShape.holes.push(poke);
  const deck = new THREE.Mesh(new THREE.ShapeGeometry(deckShape, 24), ply);
  deck.rotation.x = -Math.PI / 2;
  deck.position.y = 2.38;
  deck.receiveShadow = true;
  attic.add(deck);

  for (let i = -6; i <= 6; i++) {
    const rafter = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.24, 10), wood);
    rafter.position.set(i * 0.41, 1.15, -1.2);
    rafter.castShadow = true;
    rafter.receiveShadow = true;
    attic.add(rafter);
  }
  for (let i = -8; i <= 8; i++) {
    const joist = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.16, 10), wood);
    joist.position.set(i * 0.41, -0.08, -1.2);
    joist.castShadow = true;
    attic.add(joist);
  }

  for (let ix = -5; ix <= 5; ix++) {
    for (let iz = -4; iz <= 3; iz++) {
      const underHole = Math.abs(ix) <= 1 && Math.abs(iz) <= 1;
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.22, 0.72), underHole ? stain : batt);
      m.position.set(ix * 0.41, 0.12, iz * 0.78 - 0.4);
      m.receiveShadow = true;
      attic.add(m);
    }
  }
  const leak = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 12), stain);
  leak.scale.set(1.35, 0.28, 1.15);
  leak.position.set(0, 0.28, -0.15);
  leak.receiveShadow = true;
  attic.add(leak);
  const leak2 = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), mat(0x7a5a22, { roughness: 0.95 }));
  leak2.scale.set(1.2, 0.22, 1);
  leak2.position.set(0.05, 0.34, -0.12);
  attic.add(leak2);

  const duct = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 4.6, 18), galv);
  duct.rotation.x = Math.PI / 2;
  duct.position.set(0, 0.52, -0.9);
  duct.castShadow = true;
  attic.add(duct);
  const duct2 = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 3.8, 16), flexMat);
  duct2.rotation.set(Math.PI / 2, 0, 0.18);
  duct2.position.set(0.82, 0.48, -1.6);
  duct2.castShadow = true;
  attic.add(duct2);
  const boot = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 0.38), galv);
  boot.position.set(0, 0.62, 1.15);
  attic.add(boot);

  const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 5, 6), mat(0x1a1a1a, { roughness: 0.7 }));
  wire.rotation.x = Math.PI / 2;
  wire.position.set(-0.55, 0.72, -1);
  attic.add(wire);

  if (renderer) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  const dustGeo = new THREE.BufferGeometry();
  const dustCount = 220;
  const dustPos = new Float32Array(dustCount * 3);
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
    color: 0xe8d8b0, size: 0.018, transparent: true, opacity: 0.22, depthWrite: false
  }));
  attic.add(dust);

  const hemi = new THREE.HemisphereLight(0xf2ead8, 0x1c1610, 1.15);
  attic.add(hemi);
  const key = new THREE.DirectionalLight(0xffe6c4, 0.95);
  key.position.set(0.8, 3.2, 1.6);
  attic.add(key);

  const rt = new THREE.WebGLRenderTarget(8, 8, { depthBuffer: true });
  const compUni = {
    tScene: { value: rt.texture },
    uMouse: { value: new THREE.Vector2(0.5, 0.48) },
    uAspect: { value: 1 },
    uRadius: { value: 0.2 },
    uOn: { value: 0 }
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
      uniform sampler2D tScene;
      uniform vec2 uMouse;
      uniform float uAspect;
      uniform float uRadius;
      uniform float uOn;
      varying vec2 vUv;
      void main() {
        vec3 col = texture2D(tScene, vUv).rgb;
        vec2 p = (vUv - uMouse) * vec2(uAspect, 1.0);
        float d = length(p);
        float core = smoothstep(uRadius, uRadius * 0.22, d);
        float halo = smoothstep(uRadius * 1.55, uRadius * 0.9, d) * 0.12;
        float mask = (core + halo) * uOn;
        vec3 warm = col * vec3(1.06, 0.98, 0.82);
        gl_FragColor = vec4(warm * mask, 1.0);
      }
    `
  });
  const compScene = new THREE.Scene();
  const compCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  compScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), compMat));

  const centers = [
    new THREE.Vector2(0.62, 0.4),
    new THREE.Vector2(0.72, 0.58),
    new THREE.Vector2(0.58, 0.48),
    new THREE.Vector2(0.55, 0.52),
    new THREE.Vector2(0.55, 0.52)
  ];

  const hint = document.getElementById("inspectHint");
  const holeCam = new THREE.Vector3(0, 2.02, 0.4);
  const holeLook = new THREE.Vector3(0, 0.25, -0.15);
  const inspectCam = new THREE.Vector3(0.04, 1.42, 1.35);
  const inspectLook = new THREE.Vector3(0, 0.28, -0.18);
  const cam = new THREE.Vector3();
  const look = new THREE.Vector3();
  let flashAmt = 0;
  let flashMode = false;
  let mouseUv = new THREE.Vector2(0.5, 0.48);

  return {
    ownLights: true,
    update(t, state) {
      const p = reduced ? 1 : state.progress;
      const photoEnd = 0.56;
      const through = 0.64;
      const extraPush = 0.72;
      mouseUv.set(state.mx * 0.5 + 0.5, 0.5 - state.my * 0.5);

      if (p < photoEnd) {
        quad.visible = true;
        attic.visible = false;
        flashMode = false;
        let u = p / photoEnd;
        u = u < 0.58 ? (u / 0.58) * 0.52 : 0.52 + Math.pow((u - 0.58) / 0.42, 1.55) * 0.48;
        const last = frames.length - 1;
        const f = u * last;
        const i = Math.min(last - 1, Math.floor(f));
        const mix = f - i;
        uniforms.tA.value = frames[i];
        uniforms.tB.value = frames[i + 1];
        uniforms.uMix.value = mix;
        uniforms.uZoom.value = 1 + mix * 0.04;
        uniforms.uCenter.value.lerpVectors(centers[i], centers[i + 1], mix);
        uniforms.uFade.value = 1;
      } else {
        const fade = THREE.MathUtils.smoothstep(photoEnd, through, p);
        const smidge = THREE.MathUtils.smoothstep(through, extraPush, p);
        uniforms.tA.value = frames[frames.length - 1];
        uniforms.tB.value = frames[frames.length - 1];
        uniforms.uMix.value = 0;
        uniforms.uFade.value = 1;
        uniforms.uZoom.value = 1.05 + fade * 2.8 + smidge * 6.0;
        uniforms.uCenter.value.set(0.55, 0.55);
        quad.visible = fade < 0.985;
        attic.visible = smidge > 0.15;
        cam.lerpVectors(holeCam, inspectCam, smidge);
        look.lerpVectors(holeLook, inspectLook, smidge);
        camera.position.copy(cam);
        camera.lookAt(look);
        flashMode = p >= extraPush || reduced;
      }

      flashAmt += ((flashMode ? 1 : 0) - flashAmt) * 0.14;

      const arr = dust.geometry.attributes.position.array;
      const dir = inspectLook.clone().sub(inspectCam).normalize();
      for (let i = 0; i < dustCount; i++) {
        const along = (i / dustCount) * 5.5;
        const spin = t * 0.4 + i * 0.7;
        arr[i * 3] = camera.position.x + dir.x * along + Math.sin(spin) * 0.1 * (along * 0.14);
        arr[i * 3 + 1] = camera.position.y + dir.y * along + Math.cos(spin * 1.2) * 0.07 * (along * 0.14);
        arr[i * 3 + 2] = camera.position.z + dir.z * along + Math.sin(spin * 0.6) * 0.1 * (along * 0.14);
      }
      dust.geometry.attributes.position.needsUpdate = true;

      if (hint) {
        if (p < 0.48) hint.textContent = "Scroll — push in on the hail strike";
        else if (p < extraPush) hint.textContent = "Through the tile";
        else hint.textContent = "Move the cursor — flashlight in the attic";
      }
    },
    compose(renderer) {
      const w = Math.max(1, renderer.domElement.width);
      const h = Math.max(1, renderer.domElement.height);
      if (rt.width !== w || rt.height !== h) rt.setSize(w, h);
      const aspect = w / h;
      uniforms.uAspect.value = aspect;
      compUni.uAspect.value = aspect;
      compUni.uMouse.value.copy(mouseUv);
      compUni.uOn.value = flashAmt;
      compUni.uRadius.value = 0.2 + flashAmt * 0.04;

      if (flashAmt < 0.03) {
        attic.visible = false;
        renderer.setRenderTarget(null);
        renderer.setClearColor(0x050403, 1);
        renderer.render(scene, camera);
        return;
      }

      quad.visible = false;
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
