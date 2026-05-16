const Particles = {
    particles: [],
    maxParticles: 500,

    init() {
        this.particles = [];
    },

    addExplosion(x, y, size = 'medium') {
        const count = size === 'large' ? 30 : size === 'medium' ? 20 : 10;
        const colors = Utils.COLORS.EXPLOSION;

        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Utils.random(1, size === 'large' ? 6 : 4);
            const life = Utils.random(20, 40);
            const radius = Utils.random(2, size === 'large' ? 6 : 4);

            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: life,
                maxLife: life,
                radius: radius,
                color: colors[Math.floor(Math.random() * colors.length)],
                type: 'explosion'
            });
        }

        // Add sparks
        for (let i = 0; i < 8; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Utils.random(3, 7);

            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 15,
                maxLife: 15,
                radius: 1,
                color: '#FFEB3B',
                type: 'spark'
            });
        }

        this.limitParticles();
    },

    addSmoke(x, y) {
        for (let i = 0; i < 5; i++) {
            this.particles.push({
                x: x + Utils.random(-10, 10),
                y: y + Utils.random(-10, 10),
                vx: Utils.random(-0.5, 0.5),
                vy: Utils.random(-1, -0.3),
                life: 30,
                maxLife: 30,
                radius: Utils.random(3, 8),
                color: '#9E9E9E',
                type: 'smoke'
            });
        }
        this.limitParticles();
    },

    addHit(x, y, color = '#FFEB3B') {
        for (let i = 0; i < 8; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Utils.random(1, 3);

            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 10,
                maxLife: 10,
                radius: 2,
                color: color,
                type: 'hit'
            });
        }
        this.limitParticles();
    },

    addShieldEffect(x, y, radius) {
        const angle = Math.random() * Math.PI * 2;
        this.particles.push({
            x: x + Math.cos(angle) * radius,
            y: y + Math.sin(angle) * radius,
            vx: Math.cos(angle) * 0.5,
            vy: Math.sin(angle) * 0.5,
            life: 10,
            maxLife: 10,
            radius: 2,
            color: Utils.COLORS.SHIELD,
            type: 'shield'
        });
        this.limitParticles();
    },

    addPowerupEffect(x, y) {
        const colors = ['#E91E63', '#9C27B0', '#2196F3', '#4CAF50', '#FF9800'];
        for (let i = 0; i < 15; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Utils.random(1, 3);

            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 20,
                maxLife: 20,
                radius: 3,
                color: colors[Math.floor(Math.random() * colors.length)],
                type: 'powerup'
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

            // Apply gravity for some types
            if (p.type === 'explosion') {
                p.vy += 0.1;
                p.radius *= 0.95;
            }

            if (p.type === 'smoke') {
                p.radius *= 1.02;
                p.vx *= 0.98;
            }

            if (p.life <= 0 || p.radius < 0.5) {
                this.particles.splice(i, 1);
            }
        }
    },

    render(ctx) {
        for (const p of this.particles) {
            const alpha = p.life / p.maxLife;

            ctx.save();
            ctx.globalAlpha = alpha;

            if (p.type === 'spark') {
                // Draw spark as line
                ctx.strokeStyle = p.color;
                ctx.lineWidth = p.radius;
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(p.x - p.vx * 3, p.y - p.vy * 3);
                ctx.stroke();
            } else if (p.type === 'smoke') {
                // Draw smoke as gradient circle
                const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius);
                gradient.addColorStop(0, p.color);
                gradient.addColorStop(1, 'transparent');
                ctx.fillStyle = gradient;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                ctx.fill();
            } else {
                // Draw other particles as circles
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.restore();
        }
    },

    clear() {
        this.particles = [];
    }
};
