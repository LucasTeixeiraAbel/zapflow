'use client';

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface Hero3DCanvasProps {
  colorHex?: string;
  theme?: 'dark' | 'light';
  variant?: 'hero' | 'features' | 'protection' | 'colors';
  interactive?: boolean;
}

export default function Hero3DCanvas({
  colorHex = '#a855f7', // Roxo vibrante padrão
  theme = 'dark',
  variant = 'hero',
  interactive = true,
}: Hero3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const colorRef = useRef(colorHex);
  colorRef.current = colorHex;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Dimensões do container
    const width = container.clientWidth || 500;
    const height = container.clientHeight || 500;

    // 1. Cena
    const scene = new THREE.Scene();

    // 2. Câmera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 8.5);

    // 3. Renderer com suporte a alta fidelidade visual
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch (e) {
      console.warn('WebGL não suportado ou falhou na inicialização', e);
      return;
    }

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = theme === 'dark' ? 1.25 : 1.1;
    container.appendChild(renderer.domElement);

    // 4. Luzes de Estúdio
    const ambientLight = new THREE.AmbientLight(0xffffff, theme === 'dark' ? 0.7 : 0.9);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
    keyLight.position.set(5, 5, 5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 1.2);
    fillLight.position.set(-5, -2, -3);
    scene.add(fillLight);

    // Luz de contorno dinâmica que reflete a cor selecionada
    const rimLight = new THREE.PointLight(new THREE.Color(colorHex), 3.5, 15);
    rimLight.position.set(0, 2, -2);
    scene.add(rimLight);

    // 5. Construção Paramétrica do Headset / Dispositivo 3D
    const headphoneGroup = new THREE.Group();

    // Materiais PBR
    const metalMaterial = new THREE.MeshStandardMaterial({
      color: theme === 'dark' ? 0x1f2937 : 0xd1d5db,
      metalness: 0.92,
      roughness: 0.18,
    });

    const chromeMaterial = new THREE.MeshStandardMaterial({
      color: 0xf3f4f6,
      metalness: 0.98,
      roughness: 0.08,
    });

    const cushionMaterial = new THREE.MeshStandardMaterial({
      color: theme === 'dark' ? 0x0f172a : 0x334155,
      roughness: 0.85,
      metalness: 0.1,
    });

    // Material emissivo da luz de LED da cor ativa
    const ledMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(colorHex),
      emissive: new THREE.Color(colorHex),
      emissiveIntensity: 1.8,
      roughness: 0.2,
      metalness: 0.5,
    });

    // A. Alça Superior (Headband)
    const curve = new THREE.EllipseCurve(0, 0, 2.2, 2.4, 0, Math.PI, false, 0);
    const points = curve.getPoints(50);
    const headbandPath = new THREE.CatmullRomCurve3(
      points.map((p) => new THREE.Vector3(p.x, p.y, 0))
    );
    const headbandGeo = new THREE.TubeGeometry(headbandPath, 64, 0.18, 16, false);
    const headbandMesh = new THREE.Mesh(headbandGeo, metalMaterial);
    headphoneGroup.add(headbandMesh);

    // Almofada interna da alça
    const innerBandCurve = new THREE.EllipseCurve(0, 0, 2.05, 2.25, 0.25, Math.PI - 0.25, false, 0);
    const innerPoints = innerBandCurve.getPoints(40);
    const innerPath = new THREE.CatmullRomCurve3(
      innerPoints.map((p) => new THREE.Vector3(p.x, p.y, 0))
    );
    const innerBandGeo = new THREE.TubeGeometry(innerPath, 40, 0.12, 16, false);
    const innerBandMesh = new THREE.Mesh(innerBandGeo, cushionMaterial);
    headphoneGroup.add(innerBandMesh);

    // B. Auriculares Esquerdo e Direito (Earcups)
    const createEarcup = (side: 1 | -1) => {
      const earcup = new THREE.Group();
      earcup.position.set(side * 2.2, 0, 0);
      earcup.rotation.z = side * 0.15;

      // Conector giratório (Hinge)
      const hingeGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.5, 24);
      const hinge = new THREE.Mesh(hingeGeo, chromeMaterial);
      hinge.position.y = 0.25;
      earcup.add(hinge);

      // Cúpula externa
      const cupGeo = new THREE.CylinderGeometry(0.95, 0.85, 0.45, 36);
      cupGeo.rotateZ(Math.PI / 2);
      const cup = new THREE.Mesh(cupGeo, metalMaterial);
      earcup.add(cup);

      // Anel chanfrado externo de LED
      const ringGeo = new THREE.TorusGeometry(0.9, 0.04, 16, 64);
      ringGeo.rotateY(Math.PI / 2);
      const ledRing = new THREE.Mesh(ringGeo, ledMaterial);
      earcup.add(ledRing);

      // Placa decorativa central com logo sutil
      const capGeo = new THREE.CylinderGeometry(0.65, 0.65, 0.08, 32);
      capGeo.rotateZ(Math.PI / 2);
      const cap = new THREE.Mesh(capGeo, chromeMaterial);
      cap.position.x = side * 0.25;
      earcup.add(cap);

      // Almofada acústica interna (Earpad macio)
      const padGeo = new THREE.TorusGeometry(0.85, 0.28, 24, 48);
      padGeo.rotateY(Math.PI / 2);
      const pad = new THREE.Mesh(padGeo, cushionMaterial);
      pad.position.x = -side * 0.25;
      earcup.add(pad);

      return earcup;
    };

    const leftEarcup = createEarcup(-1);
    const rightEarcup = createEarcup(1);
    headphoneGroup.add(leftEarcup);
    headphoneGroup.add(rightEarcup);

    // C. Anéis de Energia Sonora e Órbita de Partículas
    const orbitRingGeo = new THREE.TorusGeometry(3.3, 0.02, 16, 100);
    const orbitRingMaterial = new THREE.MeshBasicMaterial({
      color: new THREE.Color(colorHex),
      transparent: true,
      opacity: 0.35,
    });
    const orbitRing = new THREE.Mesh(orbitRingGeo, orbitRingMaterial);
    orbitRing.rotation.x = Math.PI / 3;
    scene.add(orbitRing);

    const orbitRing2Geo = new THREE.TorusGeometry(3.8, 0.015, 16, 100);
    const orbitRing2Material = new THREE.MeshBasicMaterial({
      color: new THREE.Color(colorHex),
      transparent: true,
      opacity: 0.2,
    });
    const orbitRing2 = new THREE.Mesh(orbitRing2Geo, orbitRing2Material);
    orbitRing2.rotation.x = -Math.PI / 4;
    orbitRing2.rotation.y = Math.PI / 6;
    scene.add(orbitRing2);

    // Nuvem de partículas de som holográficas
    const particleCount = 60;
    const particleGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const radius = 2.8 + Math.random() * 1.8;
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.5) * Math.PI;
      particlePositions[i * 3] = radius * Math.cos(theta) * Math.cos(phi);
      particlePositions[i * 3 + 1] = radius * Math.sin(phi);
      particlePositions[i * 3 + 2] = radius * Math.sin(theta) * Math.cos(phi);
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: new THREE.Color(colorHex),
      size: 0.08,
      transparent: true,
      opacity: 0.7,
    });
    const particleSystem = new THREE.Points(particleGeo, particleMat);
    scene.add(particleSystem);

    scene.add(headphoneGroup);

    // 6. Interação com o Mouse / Touch
    let mouseX = 0;
    let mouseY = 0;
    let targetRotationX = 0;
    let targetRotationY = 0;

    const handlePointerMove = (e: MouseEvent | TouchEvent) => {
      if (!interactive) return;
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      const rect = container.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((clientY - rect.top) / rect.height) * 2 - 1);
      targetRotationY = x * 0.65;
      targetRotationX = -y * 0.45;
    };

    window.addEventListener('mousemove', handlePointerMove);
    window.addEventListener('touchmove', handlePointerMove, { passive: true });

    // 7. Loop de Animação Suave (60fps)
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Interpolação suave (lerp) da rotação com o mouse
      headphoneGroup.rotation.y += (targetRotationY - headphoneGroup.rotation.y) * 0.05;
      headphoneGroup.rotation.x += (targetRotationX - headphoneGroup.rotation.x) * 0.05;

      // Micro-flutuação orgânica constante
      headphoneGroup.position.y = Math.sin(elapsedTime * 1.8) * 0.18;
      headphoneGroup.rotation.z = Math.sin(elapsedTime * 1.2) * 0.04;

      // Anéis orbitais girando em sentidos opostos
      orbitRing.rotation.z += 0.003;
      orbitRing2.rotation.z -= 0.004;
      particleSystem.rotation.y += 0.0015;

      // Atualiza cores dinamicamente caso a prop colorHex mude
      const currentColor = new THREE.Color(colorRef.current);
      rimLight.color.lerp(currentColor, 0.08);
      ledMaterial.color.lerp(currentColor, 0.08);
      ledMaterial.emissive.lerp(currentColor, 0.08);
      orbitRingMaterial.color.lerp(currentColor, 0.08);
      orbitRing2Material.color.lerp(currentColor, 0.08);
      particleMat.color.lerp(currentColor, 0.08);

      renderer.render(scene, camera);
    };

    animate();

    // 8. Responsividade
    const handleResize = () => {
      if (!container) return;
      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };

    window.addEventListener('resize', handleResize);

    // 9. Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('touchmove', handlePointerMove);
      window.removeEventListener('resize', handleResize);

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
      headbandGeo.dispose();
      innerBandGeo.dispose();
      orbitRingGeo.dispose();
      orbitRing2Geo.dispose();
      particleGeo.dispose();
    };
  }, [theme, variant, interactive]);

  return (
    <div
      ref={mountRef}
      className="w-full h-full min-h-[380px] sm:min-h-[460px] md:min-h-[540px] flex items-center justify-center relative cursor-grab active:cursor-grabbing select-none"
    />
  );
}
