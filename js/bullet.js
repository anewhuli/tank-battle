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
        this.life = 300; // Max frames before auto-remove
        this.trail = [];
        this.maxTrail = 5;
    }

    update() {
        // Store trail
        this.trail.push({ x: this.x, y: this.y });
        if (this.trail.length > this.maxTrail) {
            this.trail.shift();
        }

        this.x += this.direction.x * this.speed;
        this.y += this.direction.y * this.speed;
        this.life--;

        // Check bounds
        if (this.x < 0 || this.x > Utils.CANVAS_WIDTH ||
            this.y < 0 || this.y > Utils.CANVAS_HEIGHT || this.life <= 0) {
            this.active = false;
        }

        // Check map collision
        const tile = GameMap.pixelToTile(this.x, this.y);
        const tileType = GameMap.getTile(tile.x, tile.y);

        if (tileType === GameMap.BRICK) {
            GameMap.destroyTile(tile.x, tile.y);
            this.active = false;
            Particles.addHit(this.x, this.y, Utils.COLORS.BRICK);
            Utils.playSound('hit');
        } else if (tileType === GameMap.STEEL) {
            this.active = false;
            Particles.addHit(this.x, this.y, Utils.COLORS.STEEL);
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
        // Draw trail
        for (let i = 0; i < this.trail.length; i++) {
            const alpha = i / this.trail.length * 0.5;
            const radius = this.size * (i / this.trail.length);

            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = this.owner === 'player' ? '#FFEB3B' : '#FF5722';
            ctx.beginPath();
            ctx.arc(this.trail[i].x, this.trail[i].y, radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // Draw bullet
        ctx.fillStyle = this.owner === 'player' ? Utils.COLORS.BULLET : '#FF5722';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();

        // Glow effect
        ctx.save();
        ctx.globalAlpha = 0.5;
        ctx.fillStyle = this.owner === 'player' ? '#FFF9C4' : '#FFAB91';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size + 2, 0, Math.PI * 2);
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
