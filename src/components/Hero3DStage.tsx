import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export interface Hero3DStageProps {
  ambientColor: 'gold' | 'cyan' | 'emerald';
  audioWaveOn: boolean;
}

const AMBIENT_HEX: Record<Hero3DStageProps['ambientColor'], number> = {
  gold: 0xe8c868,
  cyan: 0x38bdf8,
  emerald: 0x10b981,
};

/**
 * Interactive Apple/Teenage-Engineering-inspired 3D Floating QLED Smart Cabin Hardware +
 * 48-Band Acoustic Wave Field. Zero boxy toy geometry — pure precision industrial craft.
 */
export const Hero3DStage: React.FC<Hero3DStageProps> = ({
  ambientColor,
  audioWaveOn,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglError, setWebglError] = useState(false);

  const stateRef = useRef({ ambientColor, audioWaveOn });
  stateRef.current = { ambientColor, audioWaveOn };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 480;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0.6, 5.4);
    camera.lookAt(0, 0, 0);

    // Studio Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    const keyLight = new THREE.DirectionalLight(0xfff4d6, 2.2);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe8c868, 1.9);
    rimLight.position.set(-5, 3, -4);
    scene.add(rimLight);

    // 1. Floating Sleek 12.3" QLED Display Hardware Rig
    const rigGroup = new THREE.Group();
    scene.add(rigGroup);

    // Brushed Titanium Chassis
    const chassisMat = new THREE.MeshPhysicalMaterial({
      color: 0x16181f,
      metalness: 0.85,
      roughness: 0.22,
      clearcoat: 0.8,
    });
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.55, 0.12), chassisMat);
    rigGroup.add(chassis);

    // Brushed Gold Chamfered Bezel Frame
    const goldMat = new THREE.MeshStandardMaterial({
      color: AMBIENT_HEX[stateRef.current.ambientColor],
      metalness: 0.92,
      roughness: 0.18,
    });
    const bezel = new THREE.Mesh(new THREE.BoxGeometry(3.46, 1.61, 0.06), goldMat);
    bezel.position.z = -0.04;
    rigGroup.add(bezel);

    // Dynamic Canvas Texture for Crisp QLED Infotainment Screen
    const screenCanvas = document.createElement('canvas');
    screenCanvas.width = 1024;
    screenCanvas.height = 460;
    const ctx = screenCanvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createLinearGradient(0, 0, 1024, 460);
      grad.addColorStop(0, '#0B0F19');
      grad.addColorStop(1, '#151924');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1024, 460);

      // Left Map Card
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.fillRect(28, 28, 560, 404);
      ctx.strokeStyle = '#E8C868';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(70, 360);
      ctx.bezierCurveTo(220, 260, 340, 220, 540, 90);
      ctx.stroke();

      ctx.fillStyle = '#10B981';
      ctx.beginPath();
      ctx.arc(320, 225, 12, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#E8C868';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('WIRELESS CARPLAY · F-10 STUDIO', 56, 76);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText('Margalla Rd → 14 min', 56, 122);

      // Right DSP & Audio Card
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.fillRect(616, 28, 380, 404);
      ctx.fillStyle = '#E8C868';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText('48-BAND STUDIO DSP', 648, 76);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText('8GB / 128GB QLED', 648, 118);

      // Equalizer Bars on Screen
      for (let i = 0; i < 12; i++) {
        const bh = 60 + Math.sin(i * 0.8) * 55 + 45;
        ctx.fillStyle = i % 2 === 0 ? '#E8C868' : '#38BDF8';
        ctx.fillRect(648 + i * 26, 370 - bh, 16, bh);
      }
    }

    const screenTex = new THREE.CanvasTexture(screenCanvas);
    const screenMat = new THREE.MeshBasicMaterial({ map: screenTex });
    const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.22, 1.38), screenMat);
    screenMesh.position.z = 0.065;
    rigGroup.add(screenMesh);

    // Subtle Rear CAN-Bus Module & Pins
    const moduleBox = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55, 0.18), chassisMat);
    moduleBox.position.set(0, -0.1, -0.16);
    rigGroup.add(moduleBox);

    // 2. Orbiting Acoustic Wave Field Rings (Honoring "Sound Master")
    const waveGroup = new THREE.Group();
    waveGroup.rotation.x = Math.PI / 2.3;
    waveGroup.position.y = -0.95;
    scene.add(waveGroup);

    const waveRings: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const wMat = new THREE.MeshBasicMaterial({
        color: AMBIENT_HEX[stateRef.current.ambientColor],
        transparent: true,
        opacity: 0.35,
        side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(new THREE.RingGeometry(1.8 + i * 0.35, 1.83 + i * 0.35, 72), wMat);
      ring.userData = { phase: i * 0.25 };
      waveGroup.add(ring);
      waveRings.push(ring);
    }

    // Floating Acoustic Particle Dots
    const particleCount = 90;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * Math.PI * 2;
      const radius = 2.4 + (i % 5) * 0.35;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = ((i % 7) - 3) * 0.28;
      positions[i * 3 + 2] = Math.sin(angle) * radius;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: AMBIENT_HEX[stateRef.current.ambientColor],
      size: 0.045,
      transparent: true,
      opacity: 0.65,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Smooth Pointer / Touch Drag Tilt & Orbit
    let targetRotY = -0.25;
    let targetRotX = 0.05;
    let currentRotY = -0.25;
    let currentRotX = 0.05;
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
      targetRotY += (e.clientX - lastX) * 0.008;
      targetRotX = Math.max(-0.35, Math.min(0.35, targetRotX + (e.clientY - lastY) * 0.006));
      lastX = e.clientX;
      lastY = e.clientY;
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
      const w = container.clientWidth || 720;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      if (!dragging) {
        targetRotY = Math.sin(elapsed * 0.55) * 0.34;
        targetRotX = Math.cos(elapsed * 0.4) * 0.08;
      }
      currentRotY += (targetRotY - currentRotY) * 0.07;
      currentRotX += (targetRotX - currentRotX) * 0.07;

      rigGroup.rotation.y = currentRotY;
      rigGroup.rotation.x = currentRotX;
      rigGroup.position.y = Math.sin(elapsed * 1.4) * 0.06;

      particles.rotation.y = elapsed * 0.12;

      const { ambientColor: amb, audioWaveOn: wave } = stateRef.current;
      const hex = AMBIENT_HEX[amb];
      goldMat.color.setHex(hex);
      pMat.color.setHex(hex);

      waveRings.forEach((wr) => {
        wr.visible = wave;
        if (wave) {
          const t = (elapsed * 0.4 + wr.userData.phase) % 1;
          const sc = 0.85 + t * 0.45;
          wr.scale.set(sc, sc, 1);
          const mat = wr.material as THREE.MeshBasicMaterial;
          mat.color.setHex(hex);
          mat.opacity = (1 - t) * 0.45;
        }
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
      screenTex.dispose();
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
        alt="Sound Master Studio Showcase"
        className="w-full h-full object-cover"
      />
    );
  }

  return <div ref={containerRef} className="w-full h-full relative" />;
};
