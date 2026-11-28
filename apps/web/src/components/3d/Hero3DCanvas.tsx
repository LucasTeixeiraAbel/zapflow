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
  colorHex = '#a855f7',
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

    const width = container.clientWidth || 500;
    const height = container.clientHeight || 500;

    // 1. Cena
    const scene = new THREE.Scene();

    // 2. Câmera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 8.5);

    // 3. Renderer de Alta Performance
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch (e) {
      console.warn('WebGL não suportado', e);
      return;
    }

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = theme === 'dark' ? 1.3 : 1.1;
    container.appendChild(renderer.domElement);

    // 4. Luzes de Estúdio
    const ambientLight = new THREE.AmbientLight(0xffffff, theme === 'dark' ? 0.7 : 0.9);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(5, 5, 5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 1.2);
    fillLight.position.set(-5, -2, -3);
    scene.add(fillLight);

    // Luz de contorno e reflexo na cor da variante
    const rimLight = new THREE.PointLight(new THREE.Color(colorHex), 4.0, 15);
    rimLight.position.set(0, 2, -2);
    scene.add(rimLight);

    // 5. CONSTRUÇÃO DO HERO OBJECT (Terminal de Mensagens Holográfico 3D & Chat Bubbles)
    const heroObjectGroup = new THREE.Group();

    // Materiais PBR
    const deviceBodyMaterial = new THREE.MeshStandardMaterial({
      color: theme === 'dark' ? 0x0f172a : 0xe2e8f0,
      metalness: 0.95,
      roughness: 0.15,
    });

    const glassScreenMaterial = new THREE.MeshStandardMaterial({
      color: theme === 'dark' ? 0x020617 : 0xf8fafc,
      metalness: 0.8,
      roughness: 0.05,
      transparent: true,
      opacity: 0.92,
    });

    const chromeTrimMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.98,
      roughness: 0.05,
    });

    const accentEmissiveMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(colorHex),
      emissive: new THREE.Color(colorHex),
      emissiveIntensity: 2.2,
      roughness: 0.1,
      metalness: 0.5,
    });

    // A. Corpo do Smartphone / Terminal de Comunicação Arredondado
    const phoneWidth = 2.4;
    const phoneHeight = 4.4;
    const phoneDepth = 0.28;
    const cornerRadius = 0.35;

    const phoneShape = new THREE.Shape();
    phoneShape.moveTo(-phoneWidth / 2 + cornerRadius, -phoneHeight / 2);
    phoneShape.lineTo(phoneWidth / 2 - cornerRadius, -phoneHeight / 2);
    phoneShape.quadraticCurveTo(phoneWidth / 2, -phoneHeight / 2, phoneWidth / 2, -phoneHeight / 2 + cornerRadius);
    phoneShape.lineTo(phoneWidth / 2, phoneHeight / 2 - cornerRadius);
    phoneShape.quadraticCurveTo(phoneWidth / 2, phoneHeight / 2, phoneWidth / 2 - cornerRadius, phoneHeight / 2);
    phoneShape.lineTo(-phoneWidth / 2 + cornerRadius, phoneHeight / 2);
    phoneShape.quadraticCurveTo(-phoneWidth / 2, phoneHeight / 2, -phoneWidth / 2, phoneHeight / 2 - cornerRadius);
    phoneShape.lineTo(-phoneWidth / 2, -phoneHeight / 2 + cornerRadius);
    phoneShape.quadraticCurveTo(-phoneWidth / 2, -phoneHeight / 2, -phoneWidth / 2 + cornerRadius, -phoneHeight / 2);

    const extrudeSettings = {
      depth: phoneDepth,
      bevelEnabled: true,
      bevelSegments: 8,
      steps: 1,
      bevelSize: 0.08,
      bevelThickness: 0.08,
    };

    const phoneGeo = new THREE.ExtrudeGeometry(phoneShape, extrudeSettings);
    phoneGeo.center();
    const phoneMesh = new THREE.Mesh(phoneGeo, deviceBodyMaterial);
    heroObjectGroup.add(phoneMesh);

    // B. Vidro Frontal com Borda Chanfrada Luminosa
    const screenGeo = new THREE.PlaneGeometry(phoneWidth * 0.9, phoneHeight * 0.9);
    const screenMesh = new THREE.Mesh(screenGeo, glassScreenMaterial);
    screenMesh.position.z = phoneDepth / 2 + 0.09;
    heroObjectGroup.add(screenMesh);

    // Borda perimetral luminosa (Neon Border do Smartphone)
    const neonBorderGeo = new THREE.RingGeometry(1.05, 1.08, 48);
    const neonBorderMesh = new THREE.Mesh(neonBorderGeo, accentEmissiveMaterial);
    neonBorderMesh.position.z = phoneDepth / 2 + 0.1;
    neonBorderMesh.scale.set(1.0, 1.8, 1);
    heroObjectGroup.add(neonBorderMesh);

    // C. Chat Bubble 3D Principal Flutuante (Superior Direita)
    const bubbleGroup1 = new THREE.Group();
    bubbleGroup1.position.set(1.3, 1.1, 0.55);

    const bubbleShape = new THREE.Shape();
    const bw = 1.6;
    const bh = 0.9;
    const br = 0.25;
    bubbleShape.moveTo(-bw / 2 + br, -bh / 2);
    bubbleShape.lineTo(bw / 2 - br, -bh / 2);
    bubbleShape.quadraticCurveTo(bw / 2, -bh / 2, bw / 2, -bh / 2 + br);
    bubbleShape.lineTo(bw / 2, bh / 2 - br);
    bubbleShape.quadraticCurveTo(bw / 2, bh / 2, bw / 2 - br, bh / 2);
    bubbleShape.lineTo(-bw / 2 + br, bh / 2);
    bubbleShape.quadraticCurveTo(-bw / 2, bh / 2, -bw / 2, bh / 2 - br);
    bubbleShape.lineTo(-bw / 2, -bh / 2 + br);
    bubbleShape.quadraticCurveTo(-bw / 2, -bh / 2, -bw / 2 + br, -bh / 2);

    const bubbleGeo = new THREE.ExtrudeGeometry(bubbleShape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelSegments: 6,
      bevelSize: 0.06,
      bevelThickness: 0.06,
    });
    bubbleGeo.center();

    const bubbleMaterial = new THREE.MeshStandardMaterial({
      color: theme === 'dark' ? 0x1e1b4b : 0xffffff,
      metalness: 0.3,
      roughness: 0.2,
      transparent: true,
      opacity: 0.95,
    });
    const bubbleMesh1 = new THREE.Mesh(bubbleGeo, bubbleMaterial);
    bubbleGroup1.add(bubbleMesh1);

    // Ícone de Verificação Dupla / Checkmark no Balão
    const checkRingGeo = new THREE.TorusGeometry(0.18, 0.035, 16, 32);
    const checkRing = new THREE.Mesh(checkRingGeo, accentEmissiveMaterial);
    checkRing.position.set(0.4, 0, 0.15);
    bubbleGroup1.add(checkRing);

    heroObjectGroup.add(bubbleGroup1);

    // D. Chat Bubble 3D Secundário Flutuante (Inferior Esquerda)
    const bubbleGroup2 = new THREE.Group();
    bubbleGroup2.position.set(-1.3, -1.0, 0.45);

    const bubbleShape2 = new THREE.Shape();
    const bw2 = 1.4;
    const bh2 = 0.75;
    bubbleShape2.moveTo(-bw2 / 2 + br, -bh2 / 2);
    bubbleShape2.lineTo(bw2 / 2 - br, -bh2 / 2);
    bubbleShape2.quadraticCurveTo(bw2 / 2, -bh2 / 2, bw2 / 2, -bh2 / 2 + br);
    bubbleShape2.lineTo(bw2 / 2, bh2 / 2 - br);
    bubbleShape2.quadraticCurveTo(bw2 / 2, bh2 / 2, bw2 / 2 - br, bh2 / 2);
    bubbleShape2.lineTo(-bw2 / 2 + br, bh2 / 2);
    bubbleShape2.quadraticCurveTo(-bw2 / 2, bh2 / 2, -bw2 / 2, bh2 / 2 - br);
    bubbleShape2.lineTo(-bw2 / 2, -bh2 / 2 + br);
    bubbleShape2.quadraticCurveTo(-bw2 / 2, -bh2 / 2, -bw2 / 2 + br, -bh2 / 2);

    const bubbleGeo2 = new THREE.ExtrudeGeometry(bubbleShape2, {
      depth: 0.14,
      bevelEnabled: true,
      bevelSegments: 6,
      bevelSize: 0.05,
      bevelThickness: 0.05,
    });
    bubbleGeo2.center();

    const bubbleMesh2 = new THREE.Mesh(bubbleGeo2, bubbleMaterial);
    bubbleGroup2.add(bubbleMesh2);

    // Barra de Mensagem Sonora / Pulso de Áudio
    for (let i = 0; i < 4; i++) {
      const barGeo = new THREE.BoxGeometry(0.08, 0.18 + (i % 2) * 0.16, 0.04);
      const barMesh = new THREE.Mesh(barGeo, accentEmissiveMaterial);
      barMesh.position.set(-0.3 + i * 0.2, 0, 0.12);
      bubbleGroup2.add(barMesh);
    }

    heroObjectGroup.add(bubbleGroup2);

    // E. Anéis Orbitais de Transmissão de Sinal & Frequência
    const orbitRingGeo = new THREE.TorusGeometry(3.2, 0.025, 16, 120);
    const orbitRingMaterial = new THREE.MeshBasicMaterial({
      color: new THREE.Color(colorHex),
      transparent: true,
      opacity: 0.4,
    });
    const orbitRing = new THREE.Mesh(orbitRingGeo, orbitRingMaterial);
    orbitRing.rotation.x = Math.PI / 2.8;
    scene.add(orbitRing);

    const orbitRing2Geo = new THREE.TorusGeometry(3.7, 0.015, 16, 120);
    const orbitRing2Material = new THREE.MeshBasicMaterial({
      color: new THREE.Color(colorHex),
      transparent: true,
      opacity: 0.25,
    });
    const orbitRing2 = new THREE.Mesh(orbitRing2Geo, orbitRing2Material);
    orbitRing2.rotation.x = -Math.PI / 3.2;
    orbitRing2.rotation.y = Math.PI / 5;
    scene.add(orbitRing2);

    // F. Nuvem de Partículas de Dados Flutuantes
    const particleCount = 70;
    const particleGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const radius = 2.6 + Math.random() * 2.0;
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.5) * Math.PI;
      particlePositions[i * 3] = radius * Math.cos(theta) * Math.cos(phi);
      particlePositions[i * 3 + 1] = radius * Math.sin(phi);
      particlePositions[i * 3 + 2] = radius * Math.sin(theta) * Math.cos(phi);
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: new THREE.Color(colorHex),
      size: 0.09,
      transparent: true,
      opacity: 0.75,
    });
    const particleSystem = new THREE.Points(particleGeo, particleMat);
    scene.add(particleSystem);

    scene.add(heroObjectGroup);

    // 6. Interação com o Mouse / Touch
    let targetRotationX = 0;
    let targetRotationY = 0;

    const handlePointerMove = (e: MouseEvent | TouchEvent) => {
      if (!interactive) return;
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      const rect = container.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((clientY - rect.top) / rect.height) * 2 - 1);
      targetRotationY = x * 0.7;
      targetRotationX = -y * 0.45;
    };

    window.addEventListener('mousemove', handlePointerMove);
    window.addEventListener('touchmove', handlePointerMove, { passive: true });

    // 7. Loop de Animação
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Interpolação suave do mouse
      heroObjectGroup.rotation.y += (targetRotationY - heroObjectGroup.rotation.y) * 0.05;
      heroObjectGroup.rotation.x += (targetRotationX - heroObjectGroup.rotation.x) * 0.05;

      // Micro-flutuação orgânica
      heroObjectGroup.position.y = Math.sin(elapsedTime * 1.6) * 0.16;
      heroObjectGroup.rotation.z = Math.sin(elapsedTime * 1.1) * 0.03;

      // Movimento suave e sutil das chat bubbles
      bubbleGroup1.position.y = 1.1 + Math.sin(elapsedTime * 2.2) * 0.08;
      bubbleGroup2.position.y = -1.0 + Math.sin(elapsedTime * 2.0 + 1.0) * 0.08;

      // Rotação dos anéis orbitais
      orbitRing.rotation.z += 0.003;
      orbitRing2.rotation.z -= 0.004;
      particleSystem.rotation.y += 0.0012;

      // Atualização de cor reativa
      const currentColor = new THREE.Color(colorRef.current);
      rimLight.color.lerp(currentColor, 0.08);
      accentEmissiveMaterial.color.lerp(currentColor, 0.08);
      accentEmissiveMaterial.emissive.lerp(currentColor, 0.08);
      orbitRingMaterial.color.lerp(currentColor, 0.08);
      orbitRing2Material.color.lerp(currentColor, 0.08);
      particleMat.color.lerp(currentColor, 0.08);

      renderer.render(scene, camera);
    };

    animate();

    // 8. Resize
    const handleResize = () => {
      if (!container) return;
      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('touchmove', handlePointerMove);
      window.removeEventListener('resize', handleResize);

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
      phoneGeo.dispose();
      screenGeo.dispose();
      neonBorderGeo.dispose();
      bubbleGeo.dispose();
      bubbleGeo2.dispose();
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
