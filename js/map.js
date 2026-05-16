const GameMap = {
    // Tile types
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

    init(levelData) {
        this.grid = levelData.map(row => [...row]);
        this.height = this.grid.length;
        this.width = this.grid[0].length;
        this.basePosition = null;

        // Find base position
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
            return this.STEEL; // Treat out of bounds as steel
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

    render(ctx, showGrass = false) {
        const tileSize = Utils.TILE_SIZE;

        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                const tile = this.grid[y][x];
                const px = x * tileSize;
                const py = y * tileSize;

                // Draw background
                ctx.fillStyle = Utils.COLORS.BACKGROUND;
                ctx.fillRect(px, py, tileSize, tileSize);

                // Draw grid lines
                ctx.strokeStyle = Utils.COLORS.GRID;
                ctx.lineWidth = 0.5;
                ctx.strokeRect(px, py, tileSize, tileSize);

                switch(tile) {
                    case this.BRICK:
                        this.drawBrick(ctx, px, py, tileSize);
                        break;
                    case this.STEEL:
                        this.drawSteel(ctx, px, py, tileSize);
                        break;
                    case this.WATER:
                        this.drawWater(ctx, px, py, tileSize);
                        break;
                    case this.BASE:
                        this.drawBase(ctx, px, py, tileSize);
                        break;
                }
            }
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

    drawBrick(ctx, x, y, size) {
        ctx.fillStyle = Utils.COLORS.BRICK;
        ctx.fillRect(x, y, size, size);

        // Brick pattern
        ctx.fillStyle = Utils.COLORS.BRICK_DARK;
        const brickW = size / 4;
        const brickH = size / 4;

        for (let row = 0; row < 4; row++) {
            for (let col = 0; col < 4; col++) {
                if ((row + col) % 2 === 0) {
                    ctx.fillRect(x + col * brickW, y + row * brickH, brickW, brickH);
                }
            }
        }

        // Border
        ctx.strokeStyle = '#5D4037';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, size - 1, size - 1);
    },

    drawSteel(ctx, x, y, size) {
        ctx.fillStyle = Utils.COLORS.STEEL;
        ctx.fillRect(x, y, size, size);

        // Steel pattern
        ctx.fillStyle = Utils.COLORS.STEEL_DARK;
        const quarter = size / 4;
        ctx.fillRect(x + quarter, y + quarter, quarter * 2, quarter * 2);

        // Highlight
        ctx.fillStyle = '#B0BEC5';
        ctx.fillRect(x + 2, y + 2, size - 4, 2);
        ctx.fillRect(x + 2, y + 2, 2, size - 4);

        // Shadow
        ctx.fillStyle = '#455A64';
        ctx.fillRect(x + 2, y + size - 4, size - 4, 2);
        ctx.fillRect(x + size - 4, y + 2, 2, size - 4);
    },

    drawWater(ctx, x, y, size) {
        ctx.fillStyle = Utils.COLORS.WATER;
        ctx.fillRect(x, y, size, size);

        // Wave pattern
        ctx.fillStyle = Utils.COLORS.WATER_DARK;
        const time = Date.now() / 500;
        for (let i = 0; i < 3; i++) {
            const waveY = y + (size / 3) * i + Math.sin(time + i) * 2;
            ctx.fillRect(x, waveY, size, 2);
        }

        // Highlights
        ctx.fillStyle = '#64B5F6';
        ctx.fillRect(x + 4, y + 4, 4, 2);
        ctx.fillRect(x + size - 8, y + size - 8, 4, 2);
    },

    drawGrass(ctx, x, y, size) {
        ctx.fillStyle = Utils.COLORS.GRASS;
        ctx.fillRect(x, y, size, size);

        // Grass blades
        ctx.fillStyle = Utils.COLORS.GRASS_DARK;
        for (let i = 0; i < 6; i++) {
            const gx = x + (size / 6) * i + 2;
            const gh = size / 2 + Math.random() * (size / 4);
            ctx.fillRect(gx, y + size - gh, 2, gh);
        }
    },

    drawBase(ctx, x, y, size) {
        // Base background
        ctx.fillStyle = '#FFD54F';
        ctx.fillRect(x, y, size, size);

        // Star pattern
        ctx.fillStyle = Utils.COLORS.BASE;
        const cx = x + size / 2;
        const cy = y + size / 2;
        const r = size / 3;

        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
            const angle = (i * 4 * Math.PI / 5) - Math.PI / 2;
            const px = cx + Math.cos(angle) * r;
            const py = cy + Math.sin(angle) * r;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();

        // Border
        ctx.strokeStyle = Utils.COLORS.BASE_DARK;
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, y + 1, size - 2, size - 2);
    }
};
