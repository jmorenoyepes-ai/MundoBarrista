'use client';

// ============================================
// MundoBarrista — Componente 3D con Three.js
// Balón de fútbol interactivo con rotación por cursor
// y partículas de iluminación nocturna de estadio
// ============================================

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export function SoccerBallCanvas() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 320;
    const height = container.clientHeight || 280;

    // Escena, Cámara y Renderizador
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.z = 4.5;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Grupo principal para rotación del balón
    const ballGroup = new THREE.Group();
    scene.add(ballGroup);

    // 1. Núcleo de la pelota (Esfera base blanca brillante)
    const sphereGeometry = new THREE.SphereGeometry(1.2, 32, 32);
    const sphereMaterial = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.35,
      metalness: 0.1,
    });
    const baseSphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
    ballGroup.add(baseSphere);

    // 2. Parches pentagonales / red hexagonal (Icosaedro decorativo con acentos esmeralda y carbón)
    const patchGeometry = new THREE.IcosahedronGeometry(1.21, 1);
    const patchMaterial = new THREE.MeshStandardMaterial({
      color: 0x0b1120,
      wireframe: true,
      wireframeLinewidth: 2,
      roughness: 0.5,
    });
    const patchMesh = new THREE.Mesh(patchGeometry, patchMaterial);
    ballGroup.add(patchMesh);

    // 3. Anillo de energía orbital tipo "Dark Stadium"
    const ringGeometry = new THREE.TorusGeometry(1.5, 0.02, 16, 100);
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.7,
    });
    const ringMesh = new THREE.Mesh(ringGeometry, ringMaterial);
    ringMesh.rotation.x = Math.PI / 3;
    ballGroup.add(ringMesh);

    // 4. Segundo anillo dorado tricolor
    const ring2Geometry = new THREE.TorusGeometry(1.7, 0.015, 16, 100);
    const ring2Material = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0.45,
    });
    const ring2Mesh = new THREE.Mesh(ring2Geometry, ring2Material);
    ring2Mesh.rotation.y = Math.PI / 4;
    ballGroup.add(ring2Mesh);

    // 5. Partículas flotantes de césped / estadio
    const particlesCount = 70;
    const particlesGeo = new THREE.BufferGeometry();
    const posArray = new Float32Array(particlesCount * 3);

    for (let i = 0; i < particlesCount * 3; i += 3) {
      posArray[i] = (Math.random() - 0.5) * 6;
      posArray[i + 1] = (Math.random() - 0.5) * 5;
      posArray[i + 2] = (Math.random() - 0.5) * 4;
    }

    particlesGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const particlesMat = new THREE.PointsMaterial({
      size: 0.035,
      color: 0x10b981,
      transparent: true,
      opacity: 0.8,
    });
    const particlesMesh = new THREE.Points(particlesGeo, particlesMat);
    scene.add(particlesMesh);

    // Iluminación de Estadio
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);

    const pitchSpotLight = new THREE.DirectionalLight(0x10b981, 2.5);
    pitchSpotLight.position.set(4, 5, 3);
    scene.add(pitchSpotLight);

    const goldSpotLight = new THREE.DirectionalLight(0xfacc15, 1.8);
    goldSpotLight.position.set(-4, -3, 2);
    scene.add(goldSpotLight);

    // Interacción con el cursor (Rotación dinámica)
    let mouseX = 0;
    let mouseY = 0;
    let targetRotationX = 0;
    let targetRotationY = 0;

    const handleMouseMove = (event: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;

      mouseX = (x / rect.width) * 2;
      mouseY = -(y / rect.height) * 2;
    };

    window.addEventListener('mousemove', handleMouseMove);

    // Loop de Animación
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      const delta = clock.getDelta();
      const time = clock.getElapsedTime();

      // Rotación constante + inercia suave al mover cursor
      targetRotationY += 0.4 * delta;
      ballGroup.rotation.y += (targetRotationY + mouseX * 0.8 - ballGroup.rotation.y) * 0.05;
      ballGroup.rotation.x += (mouseY * 0.5 - ballGroup.rotation.x) * 0.05;

      // Animación de los anillos orbitales
      ringMesh.rotation.z = time * 0.5;
      ring2Mesh.rotation.z = -time * 0.3;

      // Flotación suave
      ballGroup.position.y = Math.sin(time * 1.5) * 0.08;

      // Giro de partículas
      particlesMesh.rotation.y = time * 0.05;

      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    // Resize handler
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
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="relative w-full h-[240px] sm:h-[280px] flex items-center justify-center cursor-grab active:cursor-grabbing select-none"
    />
  );
}
