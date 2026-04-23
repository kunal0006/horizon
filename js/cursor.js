export function initCursor() {
  const cursor = document.getElementById('cursor');
  const follower = document.getElementById('cursorFollower');
  
  if (!cursor || !follower) return;
  
  // Check if mobile
  if (window.innerWidth <= 768) return;

  let cx = 0, cy = 0;
  let fx = 0, fy = 0;
  let mouseX = 0, mouseY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  // Hover effect on CTA elements
  const hoverElements = document.querySelectorAll('[data-cursor-hover], a, button');
  hoverElements.forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
  });

  function animate() {
    // Smooth follow for main cursor
    cx += (mouseX - cx) * 0.15;
    cy += (mouseY - cy) * 0.15;
    cursor.style.left = `${cx}px`;
    cursor.style.top = `${cy}px`;

    // Slower follow for follower dot
    fx += (mouseX - fx) * 0.08;
    fy += (mouseY - fy) * 0.08;
    follower.style.left = `${fx}px`;
    follower.style.top = `${fy}px`;

    requestAnimationFrame(animate);
  }

  animate();
}
