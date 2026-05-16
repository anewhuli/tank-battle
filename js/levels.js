const Levels = {
    current: 0,
    data: [],

    init() {
        this.data = [
            this.createLevel1(),
            this.createLevel2(),
            this.createLevel3(),
            this.createLevel4(),
            this.createLevel5()
        ];
        this.current = 0;
    },

    getCurrentLevel() {
        return this.data[this.current];
    },

    nextLevel() {
        if (this.current < this.data.length - 1) {
            this.current++;
            return true;
        }
        return false;
    },

    getTotalLevels() {
        return this.data.length;
    },

    // Helper to create map grid
    createGrid(width, height, defaultTile = 0) {
        return Array(height).fill(null).map(() => Array(width).fill(defaultTile));
    },

    // Level 1: Tutorial - Simple layout
    createLevel1() {
        const w = 25, h = 19;
        const map = this.createGrid(w, h);

        // Base at bottom center
        map[h-2][12] = 5;

        // Border walls
        for (let x = 0; x < w; x++) {
            map[0][x] = 2; // Top steel
        }
        for (let y = 0; y < h; y++) {
            map[y][0] = 2;
            map[y][w-1] = 2;
        }

        // Simple brick formations
        for (let x = 5; x < 8; x++) {
            map[3][x] = 1;
            map[5][x] = 1;
        }
        for (let x = 17; x < 20; x++) {
            map[3][x] = 1;
            map[5][x] = 1;
        }

        // Center walls
        for (let y = 8; y < 12; y++) {
            map[y][10] = 1;
            map[y][14] = 1;
        }

        // Base protection
        map[h-3][11] = 1;
        map[h-3][12] = 1;
        map[h-3][13] = 1;
        map[h-2][11] = 1;
        map[h-2][13] = 1;

        return {
            map: map,
            enemies: [
                { type: 'normal', x: 1, y: 1 },
                { type: 'normal', x: 12, y: 1 },
                { type: 'normal', x: 23, y: 1 },
                { type: 'normal', x: 1, y: 5 },
                { type: 'normal', x: 23, y: 5 },
                { type: 'fast', x: 12, y: 3 }
            ],
            playerSpawn: { x: 12, y: h - 2 },
            name: '初入战场',
            description: '学习基本操作，消灭所有敌人！'
        };
    },

    // Level 2: Grasslands
    createLevel2() {
        const w = 25, h = 19;
        const map = this.createGrid(w, h);

        // Base
        map[h-2][12] = 5;

        // Borders
        for (let x = 0; x < w; x++) {
            map[0][x] = 2;
        }
        for (let y = 0; y < h; y++) {
            map[y][0] = 2;
            map[y][w-1] = 2;
        }

        // Grass patches for hiding
        for (let y = 4; y < 8; y++) {
            for (let x = 3; x < 7; x++) {
                map[y][x] = 4;
            }
        }
        for (let y = 4; y < 8; y++) {
            for (let x = 18; x < 22; x++) {
                map[y][x] = 4;
            }
        }
        for (let y = 10; y < 14; y++) {
            for (let x = 10; x < 15; x++) {
                map[y][x] = 4;
            }
        }

        // Brick walls
        for (let x = 8; x < 11; x++) {
            map[3][x] = 1;
            map[6][x] = 1;
        }
        for (let x = 14; x < 17; x++) {
            map[3][x] = 1;
            map[6][x] = 1;
        }

        // Water obstacles
        for (let x = 10; x < 15; x++) {
            map[8][x] = 3;
        }

        // Base protection
        map[h-3][11] = 1;
        map[h-3][12] = 1;
        map[h-3][13] = 1;
        map[h-2][11] = 1;
        map[h-2][13] = 1;

        return {
            map: map,
            enemies: [
                { type: 'normal', x: 1, y: 1 },
                { type: 'normal', x: 12, y: 1 },
                { type: 'normal', x: 23, y: 1 },
                { type: 'fast', x: 5, y: 9 },
                { type: 'fast', x: 19, y: 9 },
                { type: 'normal', x: 1, y: 12 },
                { type: 'normal', x: 23, y: 12 },
                { type: 'fast', x: 12, y: 5 }
            ],
            playerSpawn: { x: 12, y: h - 2 },
            name: '草丛伏击',
            description: '小心草丛中隐藏的敌人！'
        };
    },

    // Level 3: Maze
    createLevel3() {
        const w = 25, h = 19;
        const map = this.createGrid(w, h);

        // Base
        map[h-2][12] = 5;

        // Borders
        for (let x = 0; x < w; x++) {
            map[0][x] = 2;
        }
        for (let y = 0; y < h; y++) {
            map[y][0] = 2;
            map[y][w-1] = 2;
        }

        // Maze walls
        // Horizontal walls
        for (let x = 3; x < 10; x++) map[3][x] = 1;
        for (let x = 15; x < 22; x++) map[3][x] = 1;
        for (let x = 5; x < 20; x++) map[6][x] = 1;
        for (let x = 3; x < 8; x++) map[9][x] = 1;
        for (let x = 17; x < 22; x++) map[9][x] = 1;
        for (let x = 8; x < 17; x++) map[12][x] = 1;

        // Vertical walls
        for (let y = 3; y < 7; y++) map[y][12] = 2;
        for (let y = 6; y < 10; y++) map[y][4] = 1;
        for (let y = 6; y < 10; y++) map[y][20] = 1;
        for (let y = 9; y < 13; y++) map[y][10] = 2;
        for (let y = 9; y < 13; y++) map[y][15] = 2;

        // Water in maze
        map[7][8] = 3;
        map[7][9] = 3;
        map[7][16] = 3;
        map[7][17] = 3;

        // Base protection
        map[h-3][11] = 1;
        map[h-3][12] = 1;
        map[h-3][13] = 1;
        map[h-2][11] = 1;
        map[h-2][13] = 1;

        return {
            map: map,
            enemies: [
                { type: 'fast', x: 1, y: 1 },
                { type: 'fast', x: 23, y: 1 },
                { type: 'normal', x: 12, y: 1 },
                { type: 'fast', x: 6, y: 4 },
                { type: 'fast', x: 19, y: 4 },
                { type: 'normal', x: 1, y: 8 },
                { type: 'normal', x: 23, y: 8 },
                { type: 'fast', x: 12, y: 10 },
                { type: 'normal', x: 5, y: 14 },
                { type: 'normal', x: 20, y: 14 }
            ],
            playerSpawn: { x: 12, y: h - 2 },
            name: '迷宫突围',
            description: '在复杂迷宫中寻找出路，消灭敌人！'
        };
    },

    // Level 4: Heavy Tanks
    createLevel4() {
        const w = 25, h = 19;
        const map = this.createGrid(w, h);

        // Base
        map[h-2][12] = 5;

        // Borders
        for (let x = 0; x < w; x++) {
            map[0][x] = 2;
        }
        for (let y = 0; y < h; y++) {
            map[y][0] = 2;
            map[y][w-1] = 2;
        }

        // Steel fortifications
        for (let x = 5; x < 8; x++) {
            map[4][x] = 2;
            map[5][x] = 2;
        }
        for (let x = 17; x < 20; x++) {
            map[4][x] = 2;
            map[5][x] = 2;
        }

        // Brick maze
        for (let y = 7; y < 12; y++) {
            map[y][6] = 1;
            map[y][18] = 1;
        }
        for (let x = 6; x < 19; x++) {
            map[7][x] = 1;
            map[11][x] = 1;
        }

        // Open areas
        for (let y = 8; y < 11; y++) {
            for (let x = 7; x < 18; x++) {
                map[y][x] = 0;
            }
        }

        // Grass patches
        for (let y = 2; y < 4; y++) {
            for (let x = 10; x < 15; x++) {
                map[y][x] = 4;
            }
        }

        // Base protection
        map[h-3][11] = 2;
        map[h-3][12] = 2;
        map[h-3][13] = 2;
        map[h-2][11] = 1;
        map[h-2][13] = 1;

        return {
            map: map,
            enemies: [
                { type: 'heavy', x: 1, y: 1 },
                { type: 'heavy', x: 23, y: 1 },
                { type: 'normal', x: 8, y: 2 },
                { type: 'normal', x: 16, y: 2 },
                { type: 'fast', x: 12, y: 1 },
                { type: 'fast', x: 1, y: 8 },
                { type: 'fast', x: 23, y: 8 },
                { type: 'heavy', x: 12, y: 9 },
                { type: 'normal', x: 5, y: 14 },
                { type: 'normal', x: 19, y: 14 },
                { type: 'fast', x: 12, y: 14 },
                { type: 'fast', x: 8, y: 14 }
            ],
            playerSpawn: { x: 12, y: h - 2 },
            name: '钢铁堡垒',
            description: '重型坦克来袭，利用地形优势！'
        };
    },

    // Level 5: Boss Level
    createLevel5() {
        const w = 25, h = 19;
        const map = this.createGrid(w, h);

        // Base
        map[h-2][12] = 5;

        // Borders
        for (let x = 0; x < w; x++) {
            map[0][x] = 2;
        }
        for (let y = 0; y < h; y++) {
            map[y][0] = 2;
            map[y][w-1] = 2;
        }

        // Arena-style layout
        // Four corner fortresses
        for (let y = 2; y < 5; y++) {
            for (let x = 2; x < 5; x++) map[y][x] = 2;
            for (let x = 20; x < 23; x++) map[y][x] = 2;
        }
        for (let y = 14; y < 17; y++) {
            for (let x = 2; x < 5; x++) map[y][x] = 1;
            for (let x = 20; x < 23; x++) map[y][x] = 1;
        }

        // Center arena walls
        for (let x = 10; x < 15; x++) {
            map[5][x] = 2;
            map[13][x] = 2;
        }
        for (let y = 5; y < 14; y++) {
            map[y][10] = 1;
            map[y][14] = 1;
        }

        // Open center
        for (let y = 6; y < 13; y++) {
            for (let x = 11; x < 14; x++) {
                map[y][x] = 0;
            }
        }

        // Grass cover
        for (let y = 8; y < 11; y++) {
            map[y][7] = 4;
            map[y][8] = 4;
            map[y][16] = 4;
            map[y][17] = 4;
        }

        // Water moat
        for (let x = 9; x < 16; x++) {
            map[6][x] = 3;
            map[12][x] = 3;
        }

        // Base protection
        map[h-3][11] = 2;
        map[h-3][12] = 2;
        map[h-3][13] = 2;
        map[h-2][11] = 1;
        map[h-2][13] = 1;

        return {
            map: map,
            enemies: [
                { type: 'boss', x: 12, y: 2 },
                { type: 'heavy', x: 3, y: 2 },
                { type: 'heavy', x: 21, y: 2 },
                { type: 'fast', x: 6, y: 2 },
                { type: 'fast', x: 18, y: 2 },
                { type: 'normal', x: 3, y: 15 },
                { type: 'normal', x: 21, y: 15 },
                { type: 'heavy', x: 8, y: 8 },
                { type: 'heavy', x: 16, y: 8 },
                { type: 'fast', x: 12, y: 4 },
                { type: 'normal', x: 5, y: 10 },
                { type: 'normal', x: 19, y: 10 },
                { type: 'fast', x: 1, y: 8 },
                { type: 'fast', x: 23, y: 8 },
                { type: 'normal', x: 12, y: 15 }
            ],
            playerSpawn: { x: 12, y: h - 2 },
            name: '最终决战',
            description: '击败Boss，拯救基地！'
        };
    }
};
