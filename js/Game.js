import { Player } from './Player.js';
import { Platform } from './Platform.js';
import { Coin } from './Coin.js';
import { Enemy } from './Enemy.js';
import { Goal } from './Goal.js';
import { InputHandler } from './InputHandler.js';
import { Collision } from './Collision.js';

export class Game {
    constructor(canvas) {
        console.log('Game constructor called');
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = canvas.width;
        this.height = canvas.height;
        
        this.player = new Player(this);
        this.platforms = [];
        this.coins = [];
        this.enemies = [];
        this.goal = null;
        
        this.level = 1;
        this.maxLevels = Infinity; // Бесконечные уровни
        this.difficultyFactor = 1;
        this.score = 0;
        this.coinsCollected = 0;
        this.totalCoins = 5;
        this.lives = 3;
        
        this.gameState = 'menu';
        this.gravity = 0.5;
        this.levelStartTime = Date.now();
        
        this.inputHandler = new InputHandler(this);
        this.collision = new Collision();
        
        this.loadProgress();
        this.init();
    }
    
    loadProgress() {
        const saved = localStorage.getItem('platformerProgress');
        if (saved) {
            try {
                const progress = JSON.parse(saved);
                this.level = progress.level || 1;
                this.score = progress.score || 0;
                const maxLevel = progress.maxLevelReached || 1;
                localStorage.setItem('maxLevel', maxLevel);
            } catch (e) {
                console.log('Ошибка загрузки прогресса:', e);
            }
        }
    }
    
    saveProgress() {
        const maxLevel = Math.max(this.level, parseInt(localStorage.getItem('maxLevel') || 1));
        const progress = {
            level: this.level,
            score: this.score,
            maxLevelReached: maxLevel
        };
        localStorage.setItem('platformerProgress', JSON.stringify(progress));
        localStorage.setItem('maxLevel', maxLevel);
    }
    
    init() {
        console.log('Game init called');
        this.levelStartTime = Date.now();
        this.createLevel(this.level);
        this.setupEventListeners();
        this.gameLoop();
    }
    
    isTooCloseToOtherPlatform(x, y, width) {
        for (const platform of this.platforms) {
            const distance = Math.sqrt(
                Math.pow(x - platform.x, 2) + Math.pow(y - platform.y, 2)
            );
            if (distance < 100) {
                return true;
            }
        }
        return false;
    }
    
    createLevel(level) {
        console.log(`Creating level ${level}`);
        
        // Очищаем предыдущие объекты
        this.platforms = [];
        this.coins = [];
        this.enemies = [];
        
        // Увеличиваем сложность с каждым уровнем
        this.difficultyFactor = 1 + (level - 1) * 0.2;
        
        // Генерируем случайное количество объектов
        const platformCount = Math.min(8 + Math.floor(level / 2), 15);
        const coinCount = Math.min(5 + Math.floor(level * 0.5), 12);
        const enemyCount = Math.min(1 + Math.floor(level / 3), 6);
        
        // Создаем основную платформу
        this.platforms.push(new Platform(this, 0, this.height - 40, this.width, 40));
        
        // Генерируем платформы
        for (let i = 0; i < platformCount; i++) {
            const width = 80 + Math.random() * 120;
            const height = 20;
            let x, y;
            let attempts = 0;
            
            do {
                x = Math.random() * (this.width - width - 100) + 50;
                y = 100 + Math.random() * (this.height - 250);
                attempts++;
                if (attempts > 100) break; // Защита от бесконечного цикла
            } while (this.isTooCloseToOtherPlatform(x, y, width));
            
            if (attempts <= 100) {
                this.platforms.push(new Platform(this, x, y, width, height));
            }
        }
        
        // Генерируем монеты
        for (let i = 0; i < coinCount; i++) {
            if (this.platforms.length > 1) {
                const platformIndex = Math.floor(Math.random() * (this.platforms.length - 1)) + 1;
                const platform = this.platforms[platformIndex];
                const x = platform.x + 10 + Math.random() * (platform.width - 30);
                const y = platform.y - 25;
                
                this.coins.push(new Coin(this, x, y));
            }
        }
        
        // Генерируем врагов
        for (let i = 0; i < enemyCount; i++) {
            if (this.platforms.length > 1) {
                const platformIndex = Math.floor(Math.random() * (this.platforms.length - 1)) + 1;
                const platform = this.platforms[platformIndex];
                const type = Math.random() > 0.5 ? 'horizontal' : 'vertical';
                const range = 80 + Math.random() * 100;
                const x = platform.x + Math.random() * (platform.width - 30);
                const y = platform.y - 30;
                
                const enemy = new Enemy(this, x, y, range, type);
                enemy.speed = 1.5 + (level * 0.1);
                this.enemies.push(enemy);
            }
        }
        
        // Размещаем финиш
        const topPlatforms = this.platforms
            .filter(p => p.y < this.height - 100)
            .sort((a, b) => a.y - b.y);
        
        const finishPlatform = topPlatforms[0] || this.platforms[this.platforms.length - 1];
        const goalX = finishPlatform.x + finishPlatform.width / 2 - 20;
        const goalY = finishPlatform.y - 60;
        
        this.goal = new Goal(this, goalX, goalY);
        
        // Стартовая позиция игрока
        this.player.x = 50;
        this.player.y = this.height - 100;
        this.player.speed = 5 + (level * 0.1);
        
        // Уменьшаем жизни на высоких уровнях
        if (level > 5) {
            this.lives = Math.max(2, 4 - Math.floor(level / 5));
        }
        
        this.totalCoins = this.coins.length;
        this.updateUI();
        
        console.log(`Level ${level} created with ${this.platforms.length} platforms, ${this.coins.length} coins, ${this.enemies.length} enemies`);
    }
    
    setupEventListeners() {
        document.getElementById('startButton').addEventListener('click', () => {
            if (this.gameState === 'menu' || this.gameState === 'paused') {
                this.gameState = 'playing';
            }
        });
        
        document.getElementById('pauseButton').addEventListener('click', () => {
            if (this.gameState === 'playing') {
                this.gameState = 'paused';
            } else if (this.gameState === 'paused') {
                this.gameState = 'playing';
            }
        });
        
        document.getElementById('resetButton').addEventListener('click', () => {
            this.resetGame();
        });
        
        document.getElementById('restartButton').addEventListener('click', () => {
            this.resetGame();
        });
        
        document.getElementById('nextLevelButton').addEventListener('click', () => {
            this.nextLevel();
        });
        
        document.getElementById('playAgainButton').addEventListener('click', () => {
            this.resetGame();
        });
    }
    
    update() {
        if (this.gameState !== 'playing') return;
        
        this.player.update();
        
        this.enemies.forEach(enemy => {
            enemy.update();
            if (this.collision.check(this.player, enemy)) {
                this.playerHit();
            }
        });
        
        for (let i = this.coins.length - 1; i >= 0; i--) {
            if (this.collision.check(this.player, this.coins[i])) {
                this.score += 100;
                this.coinsCollected++;
                this.coins.splice(i, 1);
                this.updateUI();
            }
        }
        
        if (this.goal && this.collision.check(this.player, this.goal)) {
            this.levelComplete();
        }
        
        if (this.player.y > this.height) {
            this.playerHit();
        }
    }
    
    render() {
        this.ctx.fillStyle = '#0a0e2a';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        this.drawBackground();
        
        this.platforms.forEach(platform => platform.draw());
        this.coins.forEach(coin => coin.draw());
        this.enemies.forEach(enemy => enemy.draw());
        if (this.goal) this.goal.draw();
        this.player.draw();
        
        this.drawUI();
    }
    
    drawBackground() {
        this.ctx.fillStyle = 'white';
        for (let i = 0; i < 50; i++) {
            const x = Math.random() * this.width;
            const y = Math.random() * this.height;
            const radius = Math.random() * 1.5;
            this.ctx.beginPath();
            this.ctx.arc(x, y, radius, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }
    
    drawUI() {
        if (this.gameState === 'paused') {
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            this.ctx.fillRect(0, 0, this.width, this.height);
            
            this.ctx.fillStyle = 'white';
            this.ctx.font = '48px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('ПАУЗА', this.width / 2, this.height / 2);
        }
        
        if (this.gameState === 'menu') {
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            this.ctx.fillRect(0, 0, this.width, this.height);
            
            this.ctx.fillStyle = 'white';
            this.ctx.font = '48px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('ПЛАТФОРМЕР', this.width / 2, this.height / 2 - 50);
            
            this.ctx.font = '24px Arial';
            this.ctx.fillText('Нажмите СТАРТ для начала игры', this.width / 2, this.height / 2 + 20);
        }
        
        // Отображаем информацию о уровне
        this.ctx.fillStyle = 'white';
        this.ctx.font = '16px Arial';
        this.ctx.textAlign = 'left';
        if (this.coins.length > 0) {
            this.ctx.fillText(`Монеты: ${this.coins.length}`, 10, 30);
        }
        
        // Отображаем сложность
        this.ctx.textAlign = 'right';
        let difficultyText = 'Сложность: ';
        if (this.level <= 3) difficultyText += 'ЛЁГКАЯ';
        else if (this.level <= 6) difficultyText += 'СРЕДНЯЯ';
        else if (this.level <= 10) difficultyText += 'СЛОЖНАЯ';
        else difficultyText += 'ЭКСТРИМ';
        
        this.ctx.fillText(difficultyText, this.width - 20, 30);
        this.ctx.fillText(`Уровень: ${this.level}`, this.width - 20, 50);
    }
    
    playerHit() {
        this.lives--;
        this.updateUI();
        
        if (this.lives <= 0) {
            this.gameOver();
        } else {
            this.player.x = 50;
            this.player.y = this.height - 100;
            this.player.velocityY = 0;
        }
    }
    
    levelComplete() {
        console.log(`Level ${this.level} complete!`);
        this.gameState = 'levelComplete';
        document.getElementById('levelScore').textContent = this.score;
        
        // Бонус за быстрое прохождение и оставшиеся монеты
        const timePassed = Date.now() - this.levelStartTime;
        const timeBonus = Math.max(1000 - Math.floor(timePassed / 1000), 100);
        const coinBonus = this.coins.length * 50;
        const totalBonus = timeBonus + coinBonus;
        
        this.score += totalBonus;
        
        // Отображаем бонусы
        document.getElementById('timeBonus').textContent = timeBonus;
        document.getElementById('coinBonus').textContent = coinBonus;
        document.getElementById('totalBonus').textContent = totalBonus;
        document.getElementById('nextLevelNumber').textContent = this.level + 1;
        
        document.getElementById('levelCompleteScreen').classList.remove('hidden');
        this.saveProgress();
        this.updateUI();
    }
    
    gameOver() {
        this.gameState = 'gameOver';
        document.getElementById('finalScore').textContent = this.score;
        document.getElementById('gameOverScreen').classList.remove('hidden');
        this.saveProgress();
    }
    
    gameComplete() {
        console.log('Game complete! All levels finished!');
        this.gameState = 'gameComplete';
        document.getElementById('finalTotalScore').textContent = this.score;
        document.getElementById('gameCompleteScreen').classList.remove('hidden');
        this.saveProgress();
    }
    
    nextLevel() {
        this.level++;
        console.log(`Moving to level ${this.level}`);
        document.getElementById('level').textContent = this.level;
        document.getElementById('levelCompleteScreen').classList.add('hidden');
        
        this.levelStartTime = Date.now();
        this.createLevel(this.level);
        this.gameState = 'playing';
        this.saveProgress();
    }
    
    resetGame() {
        this.level = 1;
        this.score = 0;
        this.coinsCollected = 0;
        this.lives = 3;
        document.getElementById('level').textContent = this.level;
        document.getElementById('gameOverScreen').classList.add('hidden');
        document.getElementById('levelCompleteScreen').classList.add('hidden');
        document.getElementById('gameCompleteScreen').classList.add('hidden');
        this.createLevel(this.level);
        this.gameState = 'playing';
        this.saveProgress();
    }
    
    updateUI() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('coins').textContent = `${this.coinsCollected}/${this.totalCoins}`;
        document.getElementById('lives').textContent = this.lives;
    }
    
    gameLoop() {
        this.update();
        this.render();
        requestAnimationFrame(() => this.gameLoop());
    }
}