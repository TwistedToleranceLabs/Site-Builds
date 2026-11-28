/* ==========================================================================
   Oak Hill Family Dentistry — Interactive Three.js 3D Dental Innovation Studio
   4 live modes: 3D CBCT Imaging, 3D Intraoral Scanner, GLO Whitening, Gentle Sedation
   ========================================================================== */

import * as THREE from "three";

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const TECH_MODES = {
  cbct: {
    badge: "3D CBCT Diagnostics",
    title: "360° Cone-Beam Bone & Nerve Mapping ($49 Implant Consult)",
    color: 0xd4c4a8
  },
  scanner: {
    badge: "Optical 3D Scanner",
    title: "Putty-Free Digital Smile Modeling for SureSmile & OrthoFX",
    color: 0x8da399
  },
  glo: {
    badge: "GLO Light Whitening",
    title: "Sensitivity-Friendly Enamel Brightening in One Visit ($449)",
    color: 0xf4e3be
  },
  sedation: {
    badge: "Gentle Comfort Care",
    title: "Guided Calm with Nitrous Oxide & Oral Conscious Sedation",
    color: 0xc2d1ca
  }
};

function initTech3D() {
  const canvas = document.getElementById("tech-3d-canvas");
  if (!canvas) return;

  const hudBadge = document.getElementById("tech-hud-badge");
  const hudTitle = document.getElementById("tech-hud-title");
  const modeButtons = document.querySelectorAll("[data-tech-mode]");

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch {
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 1.35, 5.2);
  camera.lookAt(0, 0.1, 0);

  // Soft studio lighting
  scene.add(new THREE.AmbientLight(0xfffaf0, 0.9));
  const keyLight = new THREE.DirectionalLight(0xfff4e0, 1.5);
  keyLight.position.set(3.5, 4.5, 4);
  scene.add(keyLight);
  const rimLight = new THREE.DirectionalLight(0x8da399, 1.1);
  rimLight.position.set(-4, 2, -3);
  scene.add(rimLight);

  const stageGroup = new THREE.Group();
  scene.add(stageGroup);

  // Base architectural plinth
  const plinthMat = new THREE.MeshStandardMaterial({
    color: 0x1c2d2f,
    roughness: 0.45,
    metalness: 0.35
  });
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.2, 0.14, 64), plinthMat);
  plinth.position.y = -1.1;
  stageGroup.add(plinth);

  const ringBase = new THREE.Mesh(
    new THREE.TorusGeometry(2.08, 0.022, 16, 80),
    new THREE.MeshBasicMaterial({ color: 0xd4c4a8 })
  );
  ringBase.rotation.x = Math.PI / 2;
  ringBase.position.y = -1.03;
  stageGroup.add(ringBase);

  // Sculpted luminous dental arch (smooth porcelain tooth crowns along curved U-arch)
  const archGroup = new THREE.Group();
  stageGroup.add(archGroup);

  const porcelainMat = new THREE.MeshPhysicalMaterial({
    color: 0xfaf7ef,
    roughness: 0.22,
    metalness: 0.05,
    transmission: 0.18,
    thickness: 0.6,
    emissive: 0x263b3d,
    emissiveIntensity: 0.18
  });

  const wireMat = new THREE.MeshBasicMaterial({
    color: 0xd4c4a8,
    wireframe: true,
    transparent: true,
    opacity: 0.28
  });

  const teethCount = 10;
  for (let i = 0; i < teethCount; i++) {
    const t = (i / (teethCount - 1)) * 2 - 1; // -1..1
    const angle = t * 1.15;
    const x = Math.sin(angle) * 1.38;
    const z = Math.cos(angle) * 1.15 - 0.55;
    const isMolar = Math.abs(t) > 0.62;
    const w = isMolar ? 0.34 : 0.25;
    const h = isMolar ? 0.44 : 0.52;

    const geo = new THREE.CapsuleGeometry(w * 0.52, h * 0.48, 8, 16);
    const tooth = new THREE.Mesh(geo, porcelainMat);
    tooth.position.set(x, -0.35, z);
    tooth.rotation.y = angle;

    const wire = new THREE.Mesh(geo, wireMat);
    wire.position.copy(tooth.position);
    wire.rotation.copy(tooth.rotation);
    wire.scale.setScalar(1.04);

    archGroup.add(tooth, wire);
  }

  // Translucent clear aligner ribbon floating above arch
  const alignerGeo = new THREE.TorusGeometry(1.36, 0.11, 14, 60, Math.PI * 0.78);
  const alignerMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6f2ef,
    roughness: 0.08,
    transparent: true,
    opacity: 0.45
  });
  const alignerShell = new THREE.Mesh(alignerGeo, alignerMat);
  alignerShell.rotation.x = Math.PI / 2;
  alignerShell.rotation.z = -Math.PI * 0.89;
  alignerShell.position.set(0, 0.25, -0.52);
  archGroup.add(alignerShell);

  // Laser diagnostic scan ring
  const scanRingMat = new THREE.MeshBasicMaterial({
    color: 0xd4c4a8,
    transparent: true,
    opacity: 0.72
  });
  const scanRing = new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.018, 12, 80), scanRingMat);
  scanRing.rotation.x = Math.PI / 2;
  stageGroup.add(scanRing);

  // Calm breathing halo rings (Sedation mode)
  const haloGroup = new THREE.Group();
  const haloRings = [];
  for (let i = 0; i < 3; i++) {
    const r = new THREE.Mesh(
      new THREE.TorusGeometry(1.0 + i * 0.42, 0.014, 12, 72),
      new THREE.MeshBasicMaterial({ color: 0xd4c4a8, transparent: true, opacity: 0.42 - i * 0.1 })
    );
    r.rotation.x = Math.PI / 2;
    r.position.y = -0.75 + i * 0.25;
    haloGroup.add(r);
    haloRings.push(r);
  }
  stageGroup.add(haloGroup);

  let currentMode = "cbct";
  let isDragging = false;
  let prevX = 0;
  let targetRotY = 0.22;
  let rotY = 0.22;

  function setMode(mode) {
    if (!TECH_MODES[mode]) return;
    currentMode = mode;
    const cfg = TECH_MODES[mode];
    if (hudBadge) hudBadge.textContent = cfg.badge;
    if (hudTitle) hudTitle.textContent = cfg.title;

    modeButtons.forEach((b) => {
      const active = b.getAttribute("data-tech-mode") === mode;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-pressed", String(active));
    });

    scanRingMat.color.setHex(cfg.color);
    wireMat.opacity = mode === "cbct" ? 0.36 : mode === "scanner" ? 0.22 : 0.08;
    alignerMat.opacity = mode === "scanner" ? 0.68 : 0.22;
    porcelainMat.emissive.setHex(mode === "glo" ? 0xd4c4a8 : 0x263b3d);
    porcelainMat.emissiveIntensity = mode === "glo" ? 0.42 : 0.16;
  }

  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => setMode(btn.getAttribute("data-tech-mode")));
  });

  canvas.addEventListener("pointerdown", (e) => {
    isDragging = true;
    prevX = e.clientX;
  });
  window.addEventListener("pointerup", () => {
    isDragging = false;
  });
  window.addEventListener(
    "pointermove",
    (e) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      prevX = e.clientX;
      targetRotY += dx * 0.008;
    },
    { passive: true }
  );

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    camera.aspect = rect.width / rect.height;
    camera.updateProjectionMatrix();
    renderer.setSize(rect.width, rect.height, false);
  }

  resize();
  window.addEventListener("resize", resize, { passive: true });
  setMode("cbct");

  let t = 0;
  function animate() {
    t += 0.016;
    if (!isDragging && !reduced) {
      targetRotY += 0.0032;
    }
    rotY += (targetRotY - rotY) * 0.08;
    stageGroup.rotation.y = rotY;

    if (!reduced) {
      scanRing.position.y = Math.sin(t * 1.45) * 0.65 - 0.15;
      alignerShell.position.y = currentMode === "scanner" ? 0.2 + Math.sin(t * 1.8) * 0.08 : 0.36;

      haloRings.forEach((ring, idx) => {
        const pulse = 1 + Math.sin(t * 1.2 + idx * 0.8) * (currentMode === "sedation" ? 0.14 : 0.04);
        ring.scale.set(pulse, pulse, 1);
      });
    }

    renderer.render(scene, camera);
    if (!reduced) requestAnimationFrame(animate);
  }

  animate();
}

document.addEventListener("DOMContentLoaded", initTech3D);
