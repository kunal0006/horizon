export function initTiltCards() {
  const cards = document.querySelectorAll('[data-tilt]');
  
  cards.forEach(card => {
    let targetRotX = 0, targetRotY = 0;
    let currentRotX = 0, currentRotY = 0;
    let rafId = null;
    let isHovering = false;

    // Layer targets
    const layers = card.querySelectorAll('.tilt-card__layer');
    const layerTargets = Array.from(layers).map(() => ({ x: 0, y: 0 }));
    const layerCurrents = Array.from(layers).map(() => ({ x: 0, y: 0 }));

    function lerp(a, b, t) { return a + (b - a) * t; }

    function animate() {
      if (!isHovering && Math.abs(currentRotX) < 0.01 && Math.abs(currentRotY) < 0.01) {
        currentRotX = 0;
        currentRotY = 0;
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0)';
        layers.forEach((layer, i) => {
          layer.style.transform = `translateZ(${(i - 1) * 20}px)`;
          layerCurrents[i].x = 0;
          layerCurrents[i].y = 0;
        });
        rafId = null;
        return;
      }

      // Smooth interpolation — the key to buttery-smooth feel
      const lerpFactor = isHovering ? 0.08 : 0.06;
      currentRotX = lerp(currentRotX, targetRotX, lerpFactor);
      currentRotY = lerp(currentRotY, targetRotY, lerpFactor);

      card.style.transform = `perspective(1000px) rotateX(${currentRotX}deg) rotateY(${currentRotY}deg) translateZ(0)`;

      // Layers with depth-based parallax
      layers.forEach((layer, i) => {
        const depth = (i - 1) * 8;
        layerCurrents[i].x = lerp(layerCurrents[i].x, layerTargets[i].x, lerpFactor);
        layerCurrents[i].y = lerp(layerCurrents[i].y, layerTargets[i].y, lerpFactor);
        layer.style.transform = `translateZ(${(i - 1) * 20}px) translateX(${layerCurrents[i].x}px) translateY(${layerCurrents[i].y}px)`;
      });

      rafId = requestAnimationFrame(animate);
    }

    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      targetRotX = ((y - centerY) / centerY) * -12;
      targetRotY = ((x - centerX) / centerX) * 12;

      layers.forEach((layer, i) => {
        const depth = (i - 1) * 8;
        layerTargets[i].x = ((x - centerX) / centerX) * depth;
        layerTargets[i].y = ((y - centerY) / centerY) * depth;
      });
    });

    card.addEventListener('mouseenter', () => {
      isHovering = true;
      if (!rafId) rafId = requestAnimationFrame(animate);
    });

    card.addEventListener('mouseleave', () => {
      isHovering = false;
      targetRotX = 0;
      targetRotY = 0;
      layerTargets.forEach(t => { t.x = 0; t.y = 0; });
      // Keep animation going until values settle to 0
      if (!rafId) rafId = requestAnimationFrame(animate);
    });
  });
}
