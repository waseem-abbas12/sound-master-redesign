import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export interface Hero3DStageProps {
  ambientColor: 'gold' | 'cyan' | 'emerald';
  biledOn: boolean;
  audioWaveOn: boolean;
}

const AMBIENT_HEX: Record<Hero3DStageProps['ambientColor'], number> = {
  gold: 0xe8c868,
  cyan: 0x38bdf8,
  emerald: 0x10b981,
};

export const Hero3DStage: React.FC<Hero3DStageProps> = ({
  ambientColor,
  biledOn,
  audioWaveOn,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglError, setWebglError] = useState(false);

  const stateRef = useRef({ ambientColor, biledOn, audioWaveOn });
  stateRef.current = { ambientColor, biledOn, audioWaveOn };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 420;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(4.4, 2.25, 5.2);
    camera.lookAt(0, 0.45, 0);

    // Studio Lighting
    const ambLight = new THREE.AmbientLight(0xffffff, 0.65);
    scene.add(ambLight);

    const keyLight = new THREE.DirectionalLight(0xfff4d6, 2.4);
    keyLight.position.set(5, 8, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe8c868, 1.8);
    rimLight.position.set(-6, 4, -5);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight(0x38bdf8, 1.2, 16);
    fillLight.position.set(-4, 2, 4);
    scene.add(fillLight);

    // Turntable Platform & Acoustic Rings
    const platformGroup = new THREE.Group();
    scene.add(platformGroup);

    const discMat = new THREE.MeshStandardMaterial({
      color: 0x0c0e12,
      metalness: 0.7,
      roughness: 0.25,
    });
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(2.85, 3.0, 0.1, 64), discMat);
    disc.position.y = -0.05;
    platformGroup.add(disc);

    const ringMat = new THREE.MeshBasicMaterial({
      color: AMBIENT_HEX[stateRef.current.ambientColor],
      transparent: true,
      opacity: 0.85,
    });
    const outerRing = new THREE.Mesh(new THREE.RingGeometry(2.82, 2.88, 72), ringMat);
    outerRing.rotation.x = -Math.PI / 2;
    outerRing.position.y = 0.01;
    platformGroup.add(outerRing);

    const waveRings: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const wMat = new THREE.MeshBasicMaterial({
        color: AMBIENT_HEX[stateRef.current.ambientColor],
        transparent: true,
        opacity: 0.35,
        side: THREE.DoubleSide,
      });
      const wRing = new THREE.Mesh(new THREE.RingGeometry(2.9, 2.94, 72), wMat);
      wRing.rotation.x = -Math.PI / 2;
      wRing.position.y = 0.005;
      wRing.userData = { phase: i * 0.33 };
      platformGroup.add(wRing);
      waveRings.push(wRing);
    }

    // Sculpted Modern SUV / Crossover Vehicle Group
    const carGroup = new THREE.Group();
    scene.add(carGroup);

    const bodyPaint = new THREE.MeshPhysicalMaterial({
      color: 0x1a1d24,
      metalness: 0.75,
      roughness: 0.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    });

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x090b10,
      metalness: 0.2,
      roughness: 0.05,
      transparent: true,
      opacity: 0.78,
      clearcoat: 1.0,
    });

    const trimGoldMat = new THREE.MeshStandardMaterial({
      color: 0xe8c868,
      metalness: 0.9,
      roughness: 0.22,
    });

    // Lower chassis
    const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.52, 1.62), bodyPaint);
    lowerBody.position.set(0, 0.55, 0);
    carGroup.add(lowerBody);

    // Sculpted Hood & Rear slope
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.26, 1.54), bodyPaint);
    hood.position.set(1.12, 0.76, 0);
    hood.rotation.z = -0.14;
    carGroup.add(hood);

    // Cabin Greenhouse
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.52, 1.38), glassMat);
    cabin.position.set(-0.22, 1.03, 0);
    carGroup.add(cabin);

    // Sleek Roofline Cap
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.08, 1.34), bodyPaint);
    roof.position.set(-0.28, 1.3, 0);
    carGroup.add(roof);

    // Glowing 12.3" QLED Screen inside Cabin
    const qledMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const qledScreen = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.48), qledMat);
    qledScreen.position.set(0.45, 0.96, 0.14);
    qledScreen.rotation.y = -0.2;
    carGroup.add(qledScreen);

    // Ambient Underglow / Rocker Strip
    const ambientGlowMat = new THREE.MeshBasicMaterial({
      color: AMBIENT_HEX[stateRef.current.ambientColor],
      transparent: true,
      opacity: 0.75,
    });
    const underGlow = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 1.52), ambientGlowMat);
    underGlow.rotation.x = -Math.PI / 2;
    underGlow.position.set(0, 0.025, 0);
    carGroup.add(underGlow);

    // Bi-LED Headlights & Light Cones
    const headlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xe6f4ff,
      transparent: true,
      opacity: 0.2,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    const beamCones: THREE.Mesh[] = [];
    [-0.56, 0.56].forEach((zPos) => {
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.34), headlightMat);
      lamp.position.set(1.77, 0.64, zPos);
      carGroup.add(lamp);

      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.3, 24, 1, true), beamMat);
      cone.rotation.z = Math.PI / 2;
      cone.position.set(2.9, 0.58, zPos);
      carGroup.add(cone);
      beamCones.push(cone);
    });

    // Rear Sequential Light Bar
    const tailMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const tailBar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 1.48), tailMat);
    tailBar.position.set(-1.78, 0.74, 0);
    carGroup.add(tailBar);

    // 4 Precision Alloy Wheels + Brake Calipers
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x0b0c0e, roughness: 0.7 });
    const wheelMeshes: THREE.Group[] = [];
    const wheelCoords: [number, number][] = [
      [1.1, 0.82],
      [1.1, -0.82],
      [-1.1, 0.82],
      [-1.1, -0.82],
    ];

    wheelCoords.forEach(([x, z]) => {
      const wGroup = new THREE.Group();
      wGroup.position.set(x, 0.34, z);
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 28), tireMat);
      tire.rotation.x = Math.PI / 2;
      wGroup.add(tire);

      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.25, 16), trimGoldMat);
      rim.rotation.x = Math.PI / 2;
      wGroup.add(rim);

      carGroup.add(wGroup);
      wheelMeshes.push(wGroup);
    });

    // Interactive Pointer / Touch Drag Orbit
    let targetRotY = -0.65;
    let targetRotX = 0.06;
    let currentRotY = -0.65;
    let currentRotX = 0.06;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    const canvas = renderer.domElement;
    canvas.style.touchAction = 'pan-y';
    canvas.style.cursor = 'grab';

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.style.cursor = 'grabbing';
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      targetRotY += dx * 0.009;
      targetRotX = Math.max(-0.12, Math.min(0.32, targetRotX + dy * 0.004));
    };
    const onPointerUp = () => {
      dragging = false;
      canvas.style.cursor = 'grab';
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 600;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      if (!dragging) {
        targetRotY += dt * 0.28;
      }
      currentRotY += (targetRotY - currentRotY) * 0.08;
      currentRotX += (targetRotX - currentRotX) * 0.08;

      carGroup.rotation.y = currentRotY;
      carGroup.rotation.x = currentRotX;
      platformGroup.rotation.y = currentRotY;

      // Sync dynamic colors & toggles
      const { ambientColor: amb, biledOn: led, audioWaveOn: wave } = stateRef.current;
      const targetHex = AMBIENT_HEX[amb];
      ringMat.color.setHex(targetHex);
      ambientGlowMat.color.setHex(targetHex);
      qledMat.color.setHex(targetHex);

      beamCones.forEach((cone) => {
        cone.visible = led;
      });
      headlightMat.color.setHex(led ? 0xffffff : 0x555555);

      waveRings.forEach((wr) => {
        wr.visible = wave;
        if (wave) {
          const t = (elapsed * 0.45 + wr.userData.phase) % 1;
          const scale = 1 + t * 0.32;
          wr.scale.set(scale, scale, 1);
          const mat = wr.material as THREE.MeshBasicMaterial;
          mat.color.setHex(targetHex);
          mat.opacity = (1 - t) * 0.45;
        }
      });

      wheelMeshes.forEach((w) => {
        w.rotation.z -= dt * 0.8;
      });

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  if (webglError) {
    return (
      <img
        src="/images/hero-cabin.webp"
        alt="Sound Master Studio 3D Showcase"
        className="w-full h-full object-cover"
      />
    );
  }

  return <div ref={containerRef} className="w-full h-full relative" />;
};
