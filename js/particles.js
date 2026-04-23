import * as THREE from 'three';

export function initTestimonialStars(canvas) {
  if (!canvas) return;
  
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, canvas.parentElement.clientWidth / canvas.parentElement.clientHeight, 0.1, 100);
  camera.position.z = 5;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
  renderer.setSize(canvas.parentElement.clientWidth, canvas.parentElement.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Starfield
  const starCount = 800;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount * 3; i++) {
    positions[i] = (Math.random() - 0.5) * 30;
  }
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const material = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.03,
    transparent: true,
    opacity: 0.4,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const stars = new THREE.Points(geometry, material);
  scene.add(stars);

  function animate() {
    requestAnimationFrame(animate);
    stars.rotation.y += 0.0002;
    stars.rotation.x += 0.0001;
    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    const w = canvas.parentElement.clientWidth;
    const h = canvas.parentElement.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });
}

export function initBookingScene(container) {
  if (!container) return;

  // Floating compass wireframe + paper airplane using Three.js
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, container.clientWidth / container.clientHeight, 0.1, 100);
  camera.position.z = 5;

  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;';
  container.appendChild(canvas);

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Compass rose wireframe
  const compassGroup = new THREE.Group();
  
  // Ring
  const ringGeo = new THREE.TorusGeometry(0.8, 0.01, 8, 64);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xc9a84c, wireframe: true });
  compassGroup.add(new THREE.Mesh(ringGeo, ringMat));
  
  // Cross lines
  const lineMat = new THREE.LineBasicMaterial({ color: 0xc9a84c, transparent: true, opacity: 0.6 });
  const lineGeo1 = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 1, 0)
  ]);
  const lineGeo2 = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-1, 0, 0), new THREE.Vector3(1, 0, 0)
  ]);
  compassGroup.add(new THREE.Line(lineGeo1, lineMat));
  compassGroup.add(new THREE.Line(lineGeo2, lineMat));
  
  // Diamond needle
  const needleGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0.9, 0),
    new THREE.Vector3(0.08, 0, 0),
    new THREE.Vector3(0, -0.1, 0),
    new THREE.Vector3(-0.08, 0, 0),
    new THREE.Vector3(0, 0.9, 0)
  ]);
  const needleMat = new THREE.LineBasicMaterial({ color: 0xc9a84c });
  compassGroup.add(new THREE.Line(needleGeo, needleMat));
  
  compassGroup.position.set(-1.8, 0.5, 0);
  scene.add(compassGroup);

  // Paper airplane
  const planeGeo = new THREE.BufferGeometry();
  const vertices = new Float32Array([
    0, 0, 0.3,   0.6, 0, -0.3,   0, 0.08, 0,   // top wing
    0, 0, 0.3,   -0.6, 0, -0.3,  0, 0.08, 0,    // top wing 2
    0, 0, 0.3,   0.6, 0, -0.3,   0, -0.03, 0,   // bottom
    0, 0, 0.3,   -0.6, 0, -0.3,  0, -0.03, 0
  ]);
  planeGeo.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
  planeGeo.computeVertexNormals();
  const planeMat = new THREE.MeshBasicMaterial({ 
    color: 0xc9a84c, 
    transparent: true, 
    opacity: 0.4,
    side: THREE.DoubleSide,
    wireframe: true
  });
  const paperPlane = new THREE.Mesh(planeGeo, planeMat);
  paperPlane.position.set(2, -0.5, 0);
  paperPlane.scale.set(0.5, 0.5, 0.5);
  scene.add(paperPlane);

  // Golden dust
  const dustCount = 100;
  const dustGeo = new THREE.BufferGeometry();
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 8;
    dustPos[i * 3 + 1] = (Math.random() - 0.5) * 6;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 4;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    color: 0xc9a84c,
    size: 0.02,
    transparent: true,
    opacity: 0.2,
    blending: THREE.AdditiveBlending
  });
  scene.add(new THREE.Points(dustGeo, dustMat));

  let time = 0;
  function animate() {
    requestAnimationFrame(animate);
    time += 0.01;
    
    compassGroup.rotation.y += 0.005;
    compassGroup.rotation.z = Math.sin(time) * 0.1;
    compassGroup.position.y = 0.5 + Math.sin(time * 0.8) * 0.2;
    
    paperPlane.position.x = 2 + Math.sin(time * 0.6) * 1;
    paperPlane.position.y = -0.5 + Math.cos(time * 0.8) * 0.5;
    paperPlane.rotation.z = Math.sin(time * 0.6) * 0.3;
    paperPlane.rotation.y = time * 0.5;
    
    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  });
}
