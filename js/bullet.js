class Bullet {
    constructor(x, y, direction, speed = 5, damage = 1, owner = 'player', size = 4) {
        this.x = x;
        this.y = y;
        this.direction = { ...direction };
        this.speed = speed;
        this.damage = damage;
        this.owner = owner;
        this.size = size;
        this.active = true;
        this.life = 300;
        this.trail = [];
        this.maxTrail = 8;
        this.glowIntensity = 1;
    }

    update() {
        this.trail.push({ x: this.x, y: this.y });
        if (this.trail.length > this.maxTrail) {
            this.trail.shift();
        }

        this.x += this.direction.x * this.speed;
        this.y += this.direction.y * this.speed;
        this.life--;
        this.glowIntensity = 0.8 + Math.sin(Date.now() / 50) * 0.2;

        if (this.x < 0 || this.x > Utils.CANVAS_WIDTH ||
            this.y < 0 || this.y > Utils.CANVAS_HEIGHT || this.life <= 0) {
            this.active = false;
        }

        const tile = GameMap.pixelToTile(this.x, this.y);
        const tileType = GameMap.getTile(tile.x, tile.y);

        if (tileType === GameMap.BRICK) {
            GameMap.destroyTile(tile.x, tile.y);
            this.active = false;
            Particles.addHit(this.x, this.y, Utils.COLORS.BRICK);
            Utils.playSound('hit');
        } else if (tileType === GameMap.STEEL) {
            this.active = false;
            Particles.addHit(this.x, this.y, '#B0BEC5');
            Utils.playSound('hit');
        } else if (tileType === GameMap.BASE) {
            GameMap.destroyTile(tile.x, tile.y);
            this.active = false;
            Particles.addExplosion(this.x, this.y, 'large');
            return 'base_hit';
        }

        return null;
    }

    render(ctx) {
        const isPlayer = this.owner === 'player';
        const mainColor = isPlayer ? '#4FC3F7' : '#FF5252';
        const glowColor = isPlayer ? '#00BCD4' : '#F44336';
        const trailColor = isPlayer ? '#81D4FA' : '#EF9A9A';

        // Draw trail
        for (let i = 0; i < this.trail.length; i++) {
            const t = i / this.trail.length;
            const alpha = t * 0.6;
            const radius = this.size * t * 0.8;

            ctx.save();
            ctx.globalAlpha = alpha;

            // Trail glow
            ctx.fillStyle = trailColor;
            ctx.beginPath();
            ctx.arc(this.trail[i].x, this.trail[i].y, radius + 1, 0, Math.PI * 2);
            ctx.fill();

            // Trail core
            ctx.fillStyle = mainColor;
            ctx.beginPath();
            ctx.arc(this.trail[i].x, this.trail[i].y, radius, 0, Math.PI * 2);
            ctx.fill();

            ctx.restore();
        }

        // Outer glow
        ctx.save();
        ctx.globalAlpha = 0.4 * this.glowIntensity;
        const outerGlow = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size * 3);
        outerGlow.addColorStop(0, glowColor);
        outerGlow.addColorStop(1, 'transparent');
        ctx.fillStyle = outerGlow;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Main bullet body
        ctx.fillStyle = mainColor;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();

        // Inner bright core
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * 0.5, 0, Math.PI * 2);
        ctx.fill();

        // Hot spot
        ctx.save();
        ctx.globalAlpha = 0.8;
        ctx.fillStyle = isPlayer ? '#B3E5FC' : '#FFCDD2';
        ctx.beginPath();
        ctx.arc(this.x - 1, this.y - 1, this.size * 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    getBounds() {
        return {
            x: this.x - this.size,
            y: this.y - this.size,
            width: this.size * 2,
            height: this.size * 2
        };
    }

    checkCollision(target) {
        const bounds = target.getBounds();
        return this.x >= bounds.x && this.x <= bounds.x + bounds.width &&
               this.y >= bounds.y && this.y <= bounds.y + bounds.height;
    }
}
