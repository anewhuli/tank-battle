const GameMap = {
    EMPTY: 0,
    BRICK: 1,
    STEEL: 2,
    WATER: 3,
    GRASS: 4,
    BASE: 5,

    grid: [],
    width: 0,
    height: 0,
    basePosition: null,
    waterAnimation: 0,

    init(levelData) {
        this.grid = levelData.map(row => [...row]);
        this.height = this.grid.length;
        this.width = this.grid[0].length;
        this.basePosition = null;

        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                if (this.grid[y][x] === this.BASE) {
                    this.basePosition = { x, y };
                }
            }
        }
    },

    getTile(x, y) {
        if (x < 0 || x >= this.width || y < 0 || y >= this.height) {
            return this.STEEL;
        }
        return this.grid[y][x];
    },

    setTile(x, y, type) {
        if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
            this.grid[y][x] = type;
        }
    },

    isSolid(x, y) {
        const tile = this.getTile(x, y);
        return tile === this.BRICK || tile === this.STEEL || tile === this.WATER || tile === this.BASE;
    },

    isWalkable(x, y) {
        const tile = this.getTile(x, y);
        return tile === this.EMPTY || tile === this.GRASS;
    },

    isDestructible(x, y) {
        return this.getTile(x, y) === this.BRICK;
    },

    destroyTile(x, y) {
        if (this.isDestructible(x, y)) {
            this.grid[y][x] = this.EMPTY;
            Particles.addExplosion(
                x * Utils.TILE_SIZE + Utils.TILE_SIZE / 2,
                y * Utils.TILE_SIZE + Utils.TILE_SIZE / 2,
                'small'
            );
            return true;
        }
        return false;
    },

    pixelToTile(px, py) {
        return {
            x: Math.floor(px / Utils.TILE_SIZE),
            y: Math.floor(py / Utils.TILE_SIZE)
        };
    },

    tileToPixel(tx, ty) {
        return {
            x: tx * Utils.TILE_SIZE,
            y: ty * Utils.TILE_SIZE
        };
    },

    render(ctx) {
        this.waterAnimation += 0.02;
        const tileSize = Utils.TILE_SIZE;

        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                const tile = this.grid[y][x];
                const px = x * tileSize;
                const py = y * tileSize;

                // Draw ground based on tile type
                switch(tile) {
                    case this.EMPTY:
                    case this.GRASS:
                        this.drawGround(ctx, px, py, tileSize, x, y);
                        break;
                    case this.BRICK:
                        this.drawGround(ctx, px, py, tileSize, x, y);
                        this.drawBrick(ctx, px, py, tileSize);
                        break;
                    case this.STEEL:
                        this.drawSteel(ctx, px, py, tileSize);
                        break;
                    case this.WATER:
                        this.drawWater(ctx, px, py, tileSize);
                        break;
                    case this.BASE:
                        this.drawGround(ctx, px, py, tileSize, x, y);
                        this.drawBase(ctx, px, py, tileSize);
                        break;
                }
            }
        }
    },

    drawGround(ctx, x, y, size, tileX, tileY) {
        // Base ground color with subtle variation
        const noise = ((tileX * 7 + tileY * 13) % 5) / 50;
        const r = 44 + noise * 20;
        const g = 44 + noise * 15;
        const b = 46 + noise * 10;
        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        ctx.fillRect(x, y, size, size);

        // Subtle grid lines
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
        ctx.lineWidth = 0.5;
        ctx.strokeRect(x, y, size, size);

        // Random dirt patches
        if ((tileX + tileY) % 3 === 0) {
            ctx.fillStyle = `rgba(60, 55, 50, 0.3)`;
            ctx.fillRect(x + 4, y + 4, 8, 6);
        }
    },

    drawBrick(ctx, x, y, size) {
        // Brick background
        const brickGrad = ctx.createLinearGradient(x, y, x, y + size);
        brickGrad.addColorStop(0, '#A1887F');
        brickGrad.addColorStop(1, '#8D6E63');
        ctx.fillStyle = brickGrad;
        ctx.fillRect(x, y, size, size);

        // Brick pattern
        const brickW = size / 4;
        const brickH = size / 2;
        const mortarSize = 1;

        ctx.fillStyle = '#6D4C41';
        // Horizontal mortar lines
        ctx.fillRect(x, y + brickH - mortarSize, size, mortarSize);

        // Vertical mortar lines (offset pattern)
        for (let row = 0; row < 2; row++) {
            const offset = row % 2 === 0 ? 0 : brickW / 2;
            for (let col = 0; col < 5; col++) {
                const mx = x + offset + col * brickW;
                if (mx >= x && mx <= x + size) {
                    ctx.fillRect(mx - mortarSize / 2, y + row * brickH, mortarSize, brickH);
                }
            }
        }

        // Brick highlights
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        for (let row = 0; row < 2; row++) {
            for (let col = 0; col < 4; col++) {
                ctx.fillRect(x + col * brickW + 1, y + row * brickH + 1, brickW - 2, 2);
            }
        }

        // Border
        ctx.strokeStyle = '#5D4037';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, size - 1, size - 1);
    },

    drawSteel(ctx, x, y, size) {
        // Steel base
        const steelGrad = ctx.createLinearGradient(x, y, x + size, y + size);
        steelGrad.addColorStop(0, '#B0BEC5');
        steelGrad.addColorStop(0.5, '#90A4AE');
        steelGrad.addColorStop(1, '#78909C');
        ctx.fillStyle = steelGrad;
        ctx.fillRect(x, y, size, size);

        // Steel pattern - diamond plate
        ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
        const patternSize = 8;
        for (let py = 0; py < size; py += patternSize) {
            for (let px = 0; px < size; px += patternSize) {
                if ((px + py) % (patternSize * 2) === 0) {
                    ctx.fillRect(x + px, y + py, patternSize / 2, patternSize / 2);
                }
            }
        }

        // Center plate
        const plateSize = size * 0.6;
        const plateX = x + (size - plateSize) / 2;
        const plateY = y + (size - plateSize) / 2;

        ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
        ctx.fillRect(plateX, plateY, plateSize, plateSize);

        // Highlights
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.fillRect(x + 2, y + 2, size - 4, 3);
        ctx.fillRect(x + 2, y + 2, 3, size - 4);

        // Shadows
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.fillRect(x + 2, y + size - 5, size - 4, 3);
        ctx.fillRect(x + size - 5, y + 2, 3, size - 4);

        // Rivets
        ctx.fillStyle = '#607D8B';
        const rivetSize = 3;
        ctx.beginPath();
        ctx.arc(x + 5, y + 5, rivetSize, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x + size - 5, y + 5, rivetSize, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x + 5, y + size - 5, rivetSize, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x + size - 5, y + size - 5, rivetSize, 0, Math.PI * 2);
        ctx.fill();

        // Border
        ctx.strokeStyle = '#546E7A';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, y + 1, size - 2, size - 2);
    },

    drawWater(ctx, x, y, size) {
        // Water base
        const waterGrad = ctx.createLinearGradient(x, y, x, y + size);
        waterGrad.addColorStop(0, '#1565C0');
        waterGrad.addColorStop(0.5, '#1976D2');
        waterGrad.addColorStop(1, '#1565C0');
        ctx.fillStyle = waterGrad;
        ctx.fillRect(x, y, size, size);

        // Animated waves
        ctx.fillStyle = 'rgba(100, 181, 246, 0.4)';
        for (let i = 0; i < 3; i++) {
            const waveY = y + (size / 3) * i + Math.sin(this.waterAnimation + i * 2) * 3;
            const waveX = x + Math.sin(this.waterAnimation * 0.5 + i) * 4;
            ctx.beginPath();
            ctx.moveTo(waveX, waveY);
            for (let wx = 0; wx < size; wx += 8) {
                ctx.lineTo(
                    waveX + wx,
                    waveY + Math.sin(this.waterAnimation * 2 + wx / 10 + i) * 2
                );
            }
            ctx.lineTo(waveX + size, waveY + 3);
            ctx.lineTo(waveX, waveY + 3);
            ctx.closePath();
            ctx.fill();
        }

        // Sparkles
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        const sparkleTime = Date.now() / 500;
        for (let i = 0; i < 3; i++) {
            const sx = x + (size / 3) * i + Math.sin(sparkleTime + i * 3) * 5 + size / 4;
            const sy = y + (size / 3) * i + Math.cos(sparkleTime + i * 2) * 5 + size / 4;
            ctx.beginPath();
            ctx.arc(sx, sy, 1.5, 0, Math.PI * 2);
            ctx.fill();
        }

        // Border
        ctx.strokeStyle = 'rgba(21, 101, 192, 0.5)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, size, size);
    },

    drawGrass(ctx, x, y, size) {
        // Grass base
        ctx.fillStyle = '#2E7D32';
        ctx.fillRect(x, y, size, size);

        // Grass blades with variation
        const time = Date.now() / 2000;
        for (let i = 0; i < 12; i++) {
            const gx = x + (size / 12) * i + Math.sin(time + i) * 1;
            const gh = size * 0.6 + Math.sin(time * 1.5 + i * 0.5) * size * 0.1;
            const lean = Math.sin(time + i * 0.7) * 2;

            ctx.fillStyle = i % 2 === 0 ? '#388E3C' : '#43A047';
            ctx.beginPath();
            ctx.moveTo(gx, y + size);
            ctx.lineTo(gx + lean, y + size - gh);
            ctx.lineTo(gx + 3, y + size - gh + 2);
            ctx.lineTo(gx + 3, y + size);
            ctx.closePath();
            ctx.fill();
        }

        // Grass tips
        ctx.fillStyle = '#4CAF50';
        for (let i = 0; i < 6; i++) {
            const gx = x + (size / 6) * i + 4;
            const gy = y + size * 0.3 + Math.sin(time * 2 + i) * 3;
            ctx.fillRect(gx, gy, 2, 4);
        }
    },

    renderGrass(ctx) {
        const tileSize = Utils.TILE_SIZE;
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                if (this.grid[y][x] === this.GRASS) {
                    this.drawGrass(ctx, x * tileSize, y * tileSize, tileSize);
                }
            }
        }
    },

    drawBase(ctx, x, y, size) {
        // Base glow
        const time = Date.now() / 1000;
        const glowIntensity = 0.2 + Math.sin(time * 2) * 0.1;

        ctx.save();
        ctx.shadowColor = '#FFD700';
        ctx.shadowBlur = 10;

        // Base background
        const baseGrad = ctx.createRadialGradient(
            x + size / 2, y + size / 2, 0,
            x + size / 2, y + size / 2, size / 2
        );
        baseGrad.addColorStop(0, '#FFF176');
        baseGrad.addColorStop(0.5, '#FFD54F');
        baseGrad.addColorStop(1, '#FFB300');
        ctx.fillStyle = baseGrad;
        ctx.fillRect(x + 2, y + 2, size - 4, size - 4);

        // Star pattern
        ctx.fillStyle = '#FF8F00';
        const cx = x + size / 2;
        const cy = y + size / 2;
        const outerR = size / 3;
        const innerR = outerR * 0.4;

        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
            const outerAngle = (i * 2 * Math.PI / 5) - Math.PI / 2;
            const innerAngle = outerAngle + Math.PI / 5;

            const ox = cx + Math.cos(outerAngle) * outerR;
            const oy = cy + Math.sin(outerAngle) * outerR;
            const ix = cx + Math.cos(innerAngle) * innerR;
            const iy = cy + Math.sin(innerAngle) * innerR;

            if (i === 0) ctx.moveTo(ox, oy);
            else ctx.lineTo(ox, oy);
            ctx.lineTo(ix, iy);
        }
        ctx.closePath();
        ctx.fill();

        // Star highlight
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.beginPath();
        ctx.arc(cx - 3, cy - 3, outerR * 0.3, 0, Math.PI * 2);
        ctx.fill();

        // Border with glow
        ctx.strokeStyle = '#FF8F00';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, y + 1, size - 2, size - 2);

        // Corner decorations
        ctx.fillStyle = '#FF8F00';
        const cornerSize = 4;
        ctx.fillRect(x + 2, y + 2, cornerSize, cornerSize);
        ctx.fillRect(x + size - cornerSize - 2, y + 2, cornerSize, cornerSize);
        ctx.fillRect(x + 2, y + size - cornerSize - 2, cornerSize, cornerSize);
        ctx.fillRect(x + size - cornerSize - 2, y + size - cornerSize - 2, cornerSize, cornerSize);

        ctx.restore();
    }
};
