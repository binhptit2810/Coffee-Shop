class SteamParticle {
  constructor(x, y) {
    this.reset(x, y);
    // Randomize initial life so they don't spawn all at once at startup
    this.life = Math.random();
  }

  reset(x, y) {
    this.startX = x;
    this.startY = y;
    this.x = x + (Math.random() - 0.5) * 40;
    this.y = y + (Math.random() - 0.5) * 10;
    this.size = Math.random() * 12 + 6;
    this.maxSize = Math.random() * 45 + 30;
    this.life = 1.0;
    this.decay = Math.random() * 0.0035 + 0.0018;
    this.vy = -(Math.random() * 0.9 + 0.5); // go up
    this.vx = (Math.random() - 0.5) * 0.3; // drift side
    this.noiseScale = Math.random() * 0.02 + 0.01;
    this.noiseSpeed = Math.random() * 0.04 + 0.02;
    this.angle = Math.random() * Math.PI * 2;
    this.spin = (Math.random() - 0.5) * 0.015;
  }

  update(mouseX, mouseY, steamSourceX, steamSourceY) {
    this.life -= this.decay;
    if (this.life <= 0) {
      this.reset(steamSourceX, steamSourceY);
      return;
    }

    // Drifting motion
    this.y += this.vy;
    this.angle += this.spin;
    
    // Wave motion using sine/cosine for organic swirling
    this.x += this.vx + Math.sin(this.y * this.noiseScale + this.angle) * 0.4;
    
    // Expand size as steam disperses
    this.size += (this.maxSize - this.size) * 0.008;

    // Mouse Interaction: Repel steam particles away from the mouse position
    if (mouseX !== null && mouseY !== null) {
      const dx = this.x - mouseX;
      const dy = this.y - mouseY;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance < 90) {
        // Push particle away sideways
        const force = (90 - distance) / 90;
        const pushX = (dx / distance) * force * 2.2;
        const pushY = (dy / distance) * force * 0.8;
        
        this.x += pushX;
        this.y += pushY;
      }
    }
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.life * 0.09; // soft, subtle steam opacity

    // Radial gradient for soft mist balls
    const gradient = ctx.createRadialGradient(
      this.x, this.y, 0,
      this.x, this.y, this.size
    );
    gradient.addColorStop(0, 'rgba(255, 255, 255, 0.7)');
    gradient.addColorStop(0.3, 'rgba(240, 235, 225, 0.3)');
    gradient.addColorStop(1, 'rgba(220, 220, 220, 0)');

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function initCoffeeSteam() {
  const canvas = document.getElementById('steam-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let animationFrameId;

  // Track local mouse inside canvas
  let localMouseX = null;
  let localMouseY = null;

  // Set sizing
  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
  }
  
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // Steam sources (approx center of coffee cup top in hero section)
  // These coordinates are relative to the canvas sizing
  const getSteamSource = () => {
    return {
      x: canvas.width / 2,
      y: canvas.height * 0.58 // right at the lip of the cup image
    };
  };

  // Create particle pool
  const particles = [];
  const particleCount = 70;
  
  const source = getSteamSource();
  for (let i = 0; i < particleCount; i++) {
    particles.push(new SteamParticle(source.x, source.y));
  }

  // Handle Mouse Over Coffee Cup Wrapper
  const cupWrapper = document.querySelector('.coffee-cup-wrapper');
  if (cupWrapper) {
    cupWrapper.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      // Calculate mouse coordinates relative to the canvas
      localMouseX = e.clientX - rect.left;
      localMouseY = e.clientY - rect.top;
    });

    cupWrapper.addEventListener('mouseleave', () => {
      localMouseX = null;
      localMouseY = null;
    });
  }

  function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw coffee cup reflection lighting or warm shadow highlights
    drawCupGlow(ctx, canvas.width, canvas.height);

    const currentSource = getSteamSource();

    particles.forEach(p => {
      p.update(localMouseX, localMouseY, currentSource.x, currentSource.y);
      p.draw(ctx);
    });

    animationFrameId = requestAnimationFrame(loop);
  }

  loop();

  return () => {
    cancelAnimationFrame(animationFrameId);
    window.removeEventListener('resize', resizeCanvas);
  };
}

function drawCupGlow(ctx, width, height) {
  // A subtle warm light reflecting inside the cup's coffee liquid area
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  
  const cupCenterX = width / 2;
  const cupCenterY = height * 0.59;
  
  const radialGlow = ctx.createRadialGradient(
    cupCenterX, cupCenterY, 0,
    cupCenterX, cupCenterY, 50
  );
  radialGlow.addColorStop(0, 'rgba(212, 175, 55, 0.25)'); // warm gold reflecting from coffee surface
  radialGlow.addColorStop(0.5, 'rgba(212, 175, 55, 0.05)');
  radialGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.fillStyle = radialGlow;
  ctx.beginPath();
  ctx.ellipse(cupCenterX, cupCenterY, 50, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
