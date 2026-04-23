import * as THREE from 'three';

export function initGlobe(canvas) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 3.2;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // ── Globe ──
  const globeGroup = new THREE.Group();
  scene.add(globeGroup);

  // Procedural earth texture
  const earthCanvas = document.createElement('canvas');
  earthCanvas.width = 1024;
  earthCanvas.height = 512;
  const ctx = earthCanvas.getContext('2d');
  
  // Dark ocean base
  ctx.fillStyle = '#0d1b2a';
  ctx.fillRect(0, 0, 1024, 512);
  
  // Golden landmasses (simplified continent shapes)
  ctx.fillStyle = '#c9a84c';
  ctx.globalAlpha = 0.6;
  
  // North America
  drawContinent(ctx, [
    [180, 80], [220, 70], [260, 80], [280, 100], [260, 130],
    [240, 160], [220, 180], [200, 170], [190, 140], [170, 110]
  ]);
  
  // South America
  drawContinent(ctx, [
    [260, 220], [280, 200], [300, 220], [310, 260], [300, 310],
    [280, 350], [260, 340], [250, 300], [245, 260]
  ]);
  
  // Europe
  drawContinent(ctx, [
    [470, 80], [510, 70], [540, 80], [550, 100], [530, 120],
    [510, 130], [490, 120], [480, 100]
  ]);
  
  // Africa
  drawContinent(ctx, [
    [470, 150], [520, 140], [550, 160], [560, 200], [550, 260],
    [530, 310], [510, 340], [490, 330], [480, 290], [470, 240], [460, 190]
  ]);
  
  // Asia
  drawContinent(ctx, [
    [560, 60], [640, 50], [720, 60], [780, 80], [800, 120],
    [780, 150], [740, 170], [700, 160], [660, 140], [620, 120],
    [580, 100], [560, 80]
  ]);
  
  // Australia
  drawContinent(ctx, [
    [760, 280], [800, 270], [830, 280], [840, 310], [820, 340],
    [790, 350], [770, 330], [760, 310]
  ]);
  
  ctx.globalAlpha = 1;
  
  // Add subtle glow dots in gold
  ctx.fillStyle = '#c9a84c';
  for (let i = 0; i < 200; i++) {
    ctx.globalAlpha = Math.random() * 0.3 + 0.1;
    ctx.beginPath();
    ctx.arc(Math.random() * 1024, Math.random() * 512, Math.random() * 2 + 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  
  const earthTexture = new THREE.CanvasTexture(earthCanvas);
  
  const globeGeo = new THREE.SphereGeometry(1, 64, 64);
  const globeMat = new THREE.MeshPhongMaterial({
    map: earthTexture,
    shininess: 15,
    transparent: true,
    opacity: 0.95
  });
  const globe = new THREE.Mesh(globeGeo, globeMat);
  globeGroup.add(globe);

  // Atmosphere outline
  const atmosGeo = new THREE.SphereGeometry(1.05, 64, 64);
  const atmosMat = new THREE.MeshBasicMaterial({
    color: 0xc9a84c,
    transparent: true,
    opacity: 0.06,
    side: THREE.BackSide
  });
  globeGroup.add(new THREE.Mesh(atmosGeo, atmosMat));

  // Atmospheric halo sprite
  const haloCanvas = document.createElement('canvas');
  haloCanvas.width = 256;
  haloCanvas.height = 256;
  const hctx = haloCanvas.getContext('2d');
  const gradient = hctx.createRadialGradient(128, 128, 50, 128, 128, 128);
  gradient.addColorStop(0, 'rgba(201, 168, 76, 0.3)');
  gradient.addColorStop(0.5, 'rgba(201, 168, 76, 0.08)');
  gradient.addColorStop(1, 'rgba(201, 168, 76, 0)');
  hctx.fillStyle = gradient;
  hctx.fillRect(0, 0, 256, 256);
  const haloTexture = new THREE.CanvasTexture(haloCanvas);
  const haloMat = new THREE.SpriteMaterial({ map: haloTexture, transparent: true, opacity: 0.4 });
  const halo = new THREE.Sprite(haloMat);
  halo.scale.set(3.5, 3.5, 1);
  globeGroup.add(halo);

  // ── Lights ──
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
  scene.add(ambientLight);
  const dirLight = new THREE.DirectionalLight(0xffeedd, 0.8);
  dirLight.position.set(5, 3, 5);
  scene.add(dirLight);

  // ── Destination Dots ──
  const destinations = [
    { name: 'Santorini',  lat: 36.39,  lon: 25.46,  id: 'dest-santorini' },
    { name: 'Kyoto',      lat: 35.01,  lon: 135.76, id: 'dest-kyoto' },
    { name: 'Maldives',   lat: 3.20,   lon: 73.22,  id: 'dest-maldives' },
    { name: 'Patagonia',  lat: -49.32, lon: -72.89, id: 'dest-patagonia' },
    { name: 'Marrakech',  lat: 31.63,  lon: -8.00,  id: 'dest-marrakech' },
    { name: 'Amalfi',     lat: 40.63,  lon: 14.60,  id: 'dest-amalfi' }
  ];

  const dotGroup = new THREE.Group();
  const dotMeshes = [];
  const labelElements = [];

  destinations.forEach(dest => {
    const pos = latLonToVec3(dest.lat, dest.lon, 1.02);
    
    // Glowing dot
    const dotGeo = new THREE.SphereGeometry(0.018, 16, 16);
    const dotMat = new THREE.MeshBasicMaterial({ color: 0xc9a84c });
    const dot = new THREE.Mesh(dotGeo, dotMat);
    dot.position.copy(pos);
    dot.userData = dest;
    dotGroup.add(dot);
    dotMeshes.push(dot);

    // Pulse ring
    const ringGeo = new THREE.RingGeometry(0.02, 0.035, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xc9a84c,
      transparent: true,
      opacity: 0.4,
      side: THREE.DoubleSide
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.copy(pos);
    ring.lookAt(new THREE.Vector3(0, 0, 0));
    ring.userData.phase = Math.random() * Math.PI * 2;
    dotGroup.add(ring);

    // HTML label
    const label = document.createElement('div');
    label.className = 'globe-label';
    label.textContent = dest.name;
    label.style.cssText = `
      position: absolute;
      font-family: 'Cormorant Garamond', serif;
      font-style: italic;
      font-size: 0.85rem;
      color: #c9a84c;
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.3s;
      white-space: nowrap;
      text-shadow: 0 0 10px rgba(201,168,76,0.5);
      z-index: 5;
    `;
    canvas.parentElement.appendChild(label);
    labelElements.push({ el: label, dest, dot });
  });

  globeGroup.add(dotGroup);

  // ── Starfield ──
  const starCount = 2000;
  const starGeo = new THREE.BufferGeometry();
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount * 3; i++) {
    starPositions[i] = (Math.random() - 0.5) * 50;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.03,
    transparent: true,
    opacity: 0.6,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // ── Golden dust particles ──
  const dustCount = 300;
  const dustGeo = new THREE.BufferGeometry();
  const dustPositions = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPositions[i * 3] = (Math.random() - 0.5) * 8;
    dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 8;
    dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 4;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  const dustMat = new THREE.PointsMaterial({
    color: 0xc9a84c,
    size: 0.015,
    transparent: true,
    opacity: 0.3,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const dust = new THREE.Points(dustGeo, dustMat);
  scene.add(dust);

  // ── Mouse tracking ──
  let mouseX = 0, mouseY = 0;
  let targetRotY = 0, targetRotX = 0;
  
  window.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  // ── Raycaster for hover/click ──
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  let hoveredDot = null;

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(dotMeshes);
    
    if (intersects.length > 0) {
      hoveredDot = intersects[0].object;
      canvas.style.cursor = 'pointer';
    } else {
      hoveredDot = null;
      canvas.style.cursor = 'none';
    }
  });

  canvas.addEventListener('click', () => {
    if (hoveredDot) {
      const dest = hoveredDot.userData;
      const el = document.getElementById(dest.id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  });

  // ── Animation ──
  let time = 0;
  
  function animate() {
    requestAnimationFrame(animate);
    time += 0.01;

    // Auto rotate globe
    globeGroup.rotation.y += 0.0014; // ~0.08deg/frame

    // Mouse parallax
    targetRotY = mouseX * 0.15;
    targetRotX = mouseY * 0.1;
    globeGroup.position.x += (mouseX * 0.15 - globeGroup.position.x) * 0.05;
    globeGroup.position.y += (-mouseY * 0.1 - globeGroup.position.y) * 0.05;

    // Pulse dots
    dotGroup.children.forEach(child => {
      if (child.userData && child.userData.phase !== undefined) {
        const scale = 1 + Math.sin(time * 2 + child.userData.phase) * 0.3;
        child.scale.set(scale, scale, scale);
        child.material.opacity = 0.2 + Math.sin(time * 2 + child.userData.phase) * 0.2;
      }
    });

    // Drift starfield
    stars.rotation.y += 0.0001;
    stars.rotation.x += 0.00005;

    // Drift dust
    dust.rotation.y += 0.0003;

    // Update labels
    labelElements.forEach(({ el, dot }) => {
      const screenPos = dot.position.clone();
      screenPos.applyMatrix4(globeGroup.matrixWorld);
      screenPos.project(camera);
      
      const x = (screenPos.x * 0.5 + 0.5) * window.innerWidth;
      const y = (-screenPos.y * 0.5 + 0.5) * window.innerHeight;
      
      el.style.left = `${x + 15}px`;
      el.style.top = `${y - 10}px`;
      
      // Show label if dot is facing camera (z > 0 in screen space and is hovered)
      const isFacing = screenPos.z < 1;
      const isHovered = hoveredDot === dot;
      el.style.opacity = (isFacing && isHovered) ? '1' : '0';
    });

    renderer.render(scene, camera);
  }
  
  animate();

  // ── Resize ──
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  return { scene, camera, renderer, globeGroup };
}

function latLonToVec3(lat, lon, radius) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

function drawContinent(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    const xc = (points[i][0] + points[Math.min(i + 1, points.length - 1)][0]) / 2;
    const yc = (points[i][1] + points[Math.min(i + 1, points.length - 1)][1]) / 2;
    ctx.quadraticCurveTo(points[i][0], points[i][1], xc, yc);
  }
  ctx.closePath();
  ctx.fill();
}
