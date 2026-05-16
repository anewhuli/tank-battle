const Particles = {
    particles: [],
    maxParticles: 800,

    init() {
        this.particles = [];
    },

    addExplosion(x, y, size = 'medium') {
        const counts = { small: 15, medium: 25, large: 40 };
        const count = counts[size] || 25;
        const speeds = { small: 3, medium: 5, large: 7 };
        const maxSpeed = speeds[size] || 5;

        // Main explosion particles
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Utils.random(1, maxSpeed);
            const life = Utils.random(20, 40);
            const radius = Utils.random(2, size === 'large' ? 8 : 5);

            this.particles.push({
                x: x + Utils.random(-5, 5),
                y: y + Utils.random(-5, 5),
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: life,
                maxLife: life,
                radius: radius,
                color: this.getExplosionColor(),
                type: 'explosion'
            });
        }

        // Fire ring
        if (size !== 'small') {
            for (let i = 0; i < 12; i++) {
                const angle = (i / 12) * Math.PI * 2;
                const speed = maxSpeed * 0.8;

                this.particles.push({
                    x: x,
                    y: y,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    life: 15,
                    maxLife: 15,
                    radius: 4,
                    color: '#FF6600',
                    type: 'fire'
                });
            }
        }

        // Sparks
        for (let i = 0; i < 10; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Utils.random(4, maxSpeed * 1.5);

            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: Utils.random(10, 20),
                maxLife: 20,
                radius: 1.5,
                color: '#FFEB3B',
                type: 'spark'
            });
        }

        // Smoke
        for (let i = 0; i < 5; i++) {
            this.particles.push({
                x: x + Utils.random(-10, 10),
                y: y + Utils.random(-10, 10),
                vx: Utils.random(-0.5, 0.5),
                vy: Utils.random(-1.5, -0.5),
                life: Utils.random(40, 60),
                maxLife: 60,
                radius: Utils.random(5, 12),
                color: '#555',
                type: 'smoke'
            });
        }

        // Debris
        if (size === 'large') {
            for (let i = 0; i < 8; i++) {
                const angle = Math.random() * Math.PI * 2;
                const speed = Utils.random(2, 5);

                this.particles.push({
                    x: x,
                    y: y,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed - 2,
                    life: Utils.random(30, 50),
                    maxLife: 50,
                    radius: Utils.random(3, 6),
                    color: '#666',
                    type: 'debris',
                    rotation: Math.random() * Math.PI * 2,
                    rotSpeed: Utils.random(-0.2, 0.2)
                });
            }
        }

        this.limitParticles();
    },

    getExplosionColor() {
        const colors = ['#FF5722', '#FF9800', '#FFEB3B', '#FFFFFF', '#FF6600', '#FF3D00'];
        return colors[Math.floor(Math.random() * colors.length)];
    },

    addSmoke(x, y) {
        for (let i = 0; i < 8; i++) {
            this.particles.push({
                x: x + Utils.random(-15, 15),
                y: y + Utils.random(-15, 15),
                vx: Utils.random(-0.8, 0.8),
                vy: Utils.random(-1.5, -0.3),
                life: Utils.random(40, 60),
                maxLife: 60,
                radius: Utils.random(4, 10),
                color: '#777',
                type: 'smoke'
            });
        }
        this.limitParticles();
    },

    addHit(x, y, color = '#FFEB3B') {
        // Impact sparks
        for (let i = 0; i < 12; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Utils.random(2, 5);

            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: Utils.random(8, 15),
                maxLife: 15,
                radius: Utils.random(1, 3),
                color: color,
                type: 'spark'
            });
        }

        // Impact flash
        this.particles.push({
            x: x,
            y: y,
            vx: 0,
            vy: 0,
            life: 5,
            maxLife: 5,
            radius: 15,
            color: '#FFFFFF',
            type: 'flash'
        });

        this.limitParticles();
    },

    addShieldEffect(x, y, radius) {
        for (let i = 0; i < 3; i++) {
            const angle = Math.random() * Math.PI * 2;
            this.particles.push({
                x: x + Math.cos(angle) * radius,
                y: y + Math.sin(angle) * radius,
                vx: Math.cos(angle) * 1,
                vy: Math.sin(angle) * 1,
                life: 12,
                maxLife: 12,
                radius: 3,
                color: Utils.COLORS.SHIELD,
                type: 'shield'
            });
        }
        this.limitParticles();
    },

    addPowerupEffect(x, y) {
        const colors = ['#E91E63', '#9C27B0', '#2196F3', '#4CAF50', '#FF9800', '#FFD700'];

        // Ring burst
        for (let i = 0; i < 20; i++) {
            const angle = (i / 20) * Math.PI * 2;
            const speed = Utils.random(2, 4);

            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: Utils.random(20, 30),
                maxLife: 30,
                radius: Utils.random(2, 5),
                color: colors[Math.floor(Math.random() * colors.length)],
                type: 'powerup'
            });
        }

        // Sparkles
        for (let i = 0; i < 10; i++) {
            this.particles.push({
                x: x + Utils.random(-20, 20),
                y: y + Utils.random(-20, 20),
                vx: Utils.random(-0.5, 0.5),
                vy: Utils.random(-1, -0.3),
                life: Utils.random(20, 40),
                maxLife: 40,
                radius: Utils.random(1, 3),
                color: '#FFD700',
                type: 'sparkle'
            });
        }

        this.limitParticles();
    },

    addMuzzleFlash(x, y, angle) {
        // Muzzle flash
        this.particles.push({
            x: x,
            y: y,
            vx: Math.cos(angle) * 2,
            vy: Math.sin(angle) * 2,
            life: 4,
            maxLife: 4,
            radius: 8,
            color: '#FFEB3B',
            type: 'flash'
        });

        // Smoke puff
        for (let i = 0; i < 3; i++) {
            this.particles.push({
                x: x + Utils.random(-5, 5),
                y: y + Utils.random(-5, 5),
                vx: Math.cos(angle) * Utils.random(0.5, 1.5),
                vy: Math.sin(angle) * Utils.random(0.5, 1.5),
                life: Utils.random(10, 15),
                maxLife: 15,
                radius: Utils.random(3, 6),
                color: '#999',
                type: 'smoke'
            });
        }

        this.limitParticles();
    },

    addTankDestruction(x, y) {
        // Multiple explosions
        for (let i = 0; i < 3; i++) {
            setTimeout(() => {
                this.addExplosion(
                    x + Utils.random(-20, 20),
                    y + Utils.random(-20, 20),
                    'medium'
                );
            }, i * 100);
        }

        // Wreckage
        for (let i = 0; i < 12; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Utils.random(1, 4);

            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 1,
                life: Utils.random(50, 80),
                maxLife: 80,
                radius: Utils.random(4, 8),
                color: ['#555', '#666', '#777'][Math.floor(Math.random() * 3)],
                type: 'debris',
                rotation: Math.random() * Math.PI * 2,
                rotSpeed: Utils.random(-0.1, 0.1)
            });
        }

        this.limitParticles();
    },

    limitParticles() {
        while (this.particles.length > this.maxParticles) {
            this.particles.shift();
        }
    },

    update() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];

            p.x += p.vx;
            p.y += p.vy;
            p.life--;

            switch(p.type) {
                case 'explosion':
                case 'fire':
                    p.vy += 0.08;
                    p.radius *= 0.96;
                    p.vx *= 0.98;
                    p.vy *= 0.98;
                    break;

                case 'smoke':
                    p.radius *= 1.015;
                    p.vx *= 0.95;
                    p.vy *= 0.95;
                    break;

                case 'spark':
                    p.vy += 0.15;
                    p.radius *= 0.95;
                    break;

                case 'debris':
                    p.vy += 0.12;
                    p.rotation += p.rotSpeed;
                    p.vx *= 0.99;
                    break;

                case 'sparkle':
                    p.vy -= 0.02;
                    p.vx *= 0.98;
                    p.radius = 2 + Math.sin(p.life * 0.3) * 1;
                    break;

                case 'flash':
                    p.radius *= 1.1;
                    break;

                case 'shield':
                    p.radius *= 0.9;
                    break;

                case 'powerup':
                    p.radius *= 0.97;
                    break;
            }

            if (p.life <= 0 || p.radius < 0.3) {
                this.particles.splice(i, 1);
            }
        }
    },

    render(ctx) {
        for (const p of this.particles) {
            const alpha = Math.max(0, p.life / p.maxLife);

            ctx.save();
            ctx.globalAlpha = alpha;

            switch(p.type) {
                case 'spark':
                    ctx.strokeStyle = p.color;
                    ctx.lineWidth = p.radius;
                    ctx.lineCap = 'round';
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(p.x - p.vx * 2, p.y - p.vy * 2);
                    ctx.stroke();
                    break;

                case 'smoke':
                    const smokeGrad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius);
                    smokeGrad.addColorStop(0, p.color);
                    smokeGrad.addColorStop(0.5, p.color + '80');
                    smokeGrad.addColorStop(1, 'transparent');
                    ctx.fillStyle = smokeGrad;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                    ctx.fill();
                    break;

                case 'flash':
                    const flashGrad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius);
                    flashGrad.addColorStop(0, p.color);
                    flashGrad.addColorStop(0.3, p.color + 'AA');
                    flashGrad.addColorStop(1, 'transparent');
                    ctx.fillStyle = flashGrad;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                    ctx.fill();
                    break;

                case 'debris':
                    ctx.translate(p.x, p.y);
                    ctx.rotate(p.rotation);
                    ctx.fillStyle = p.color;
                    ctx.fillRect(-p.radius / 2, -p.radius / 2, p.radius, p.radius * 0.6);
                    break;

                case 'sparkle':
                    // Draw 4-pointed star
                    ctx.fillStyle = p.color;
                    ctx.beginPath();
                    for (let i = 0; i < 4; i++) {
                        const angle = (i / 4) * Math.PI * 2 - Math.PI / 4;
                        const r = i % 2 === 0 ? p.radius : p.radius * 0.4;
                        ctx.lineTo(p.x + Math.cos(angle) * r, p.y + Math.sin(angle) * r);
                    }
                    ctx.closePath();
                    ctx.fill();
                    break;

                default:
                    ctx.fillStyle = p.color;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                    ctx.fill();
                    break;
            }

            ctx.restore();
        }
    },

    clear() {
        this.particles = [];
    }
};
