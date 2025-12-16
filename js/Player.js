export class Player {
    constructor(game) {
        this.game = game;
        this.width = 30;
        this.height = 50;
        this.x = 50;
        this.y = 300;
        this.velocityX = 0;
        this.velocityY = 0;
        this.speed = 5;
        this.jumpForce = -12;
        this.onGround = false;
        this.color = '#4cd964';
    }
    
    update() {
        // Применяем гравитацию
        this.velocityY += this.game.gravity;
        
        // Обработка управления
        if (this.game.inputHandler.keys['a'] || this.game.inputHandler.keys['ArrowLeft']) {
            this.velocityX = -this.speed;
        } else if (this.game.inputHandler.keys['d'] || this.game.inputHandler.keys['ArrowRight']) {
            this.velocityX = this.speed;
        } else {
            this.velocityX = 0;
        }
        
        // Прыжок
        if ((this.game.inputHandler.keys[' '] || this.game.inputHandler.keys['w'] || this.game.inputHandler.keys['ArrowUp']) && this.onGround) {
            this.velocityY = this.jumpForce;
            this.onGround = false;
        }
        
        // Обновление позиции
        this.x += this.velocityX;
        this.y += this.velocityY;
        
        // Ограничение движения в пределах экрана
        if (this.x < 0) this.x = 0;
        if (this.x + this.width > this.game.width) this.x = this.game.width - this.width;
        
        // Сброс состояния на земле
        this.onGround = false;
        
        // Проверка коллизий с платформами
        this.game.platforms.forEach(platform => {
            if (this.checkPlatformCollision(platform)) {
                // Если столкновение сверху
                if (this.velocityY > 0 && this.y + this.height > platform.y && this.y < platform.y) {
                    this.y = platform.y - this.height;
                    this.velocityY = 0;
                    this.onGround = true;
                }
                // Если столкновение снизу
                else if (this.velocityY < 0 && this.y < platform.y + platform.height) {
                    this.y = platform.y + platform.height;
                    this.velocityY = 0;
                }
                
                // Если столкновение сбоку
                if (this.velocityX > 0 && this.x + this.width > platform.x && this.x < platform.x) {
                    this.x = platform.x - this.width;
                } else if (this.velocityX < 0 && this.x < platform.x + platform.width && this.x + this.width > platform.x + platform.width) {
                    this.x = platform.x + platform.width;
                }
            }
        });
        // Обрабатываем эффекты платформ
this.game.platforms.forEach(platform => {
    if (this.checkPlatformCollision(platform)) {
        // ... существующая логика коллизий ...
        
        // Обрабатываем эффекты платформ
        if (platform.getEffect) {
            const effect = platform.getEffect();
            
            switch(effect) {
                case 'ice':
                    this.velocityX *= 1.2; // Скольжение
                    break;
                case 'lava':
                    // Повреждение от лавы
                    if (!this.invulnerable) {
                        this.game.lives--;
                        this.game.updateUI();
                        this.invulnerable = true;
                        setTimeout(() => this.invulnerable = false, 1000);
                    }
                    break;
                case 'bouncy':
                    this.velocityY = -15; // Высокий прыжок
                    break;
            }
        }
    }
});
    }
    
    checkPlatformCollision(platform) {
        return this.x < platform.x + platform.width &&
               this.x + this.width > platform.x &&
               this.y < platform.y + platform.height &&
               this.y + this.height > platform.y;
    }
    
    draw() {
        this.game.ctx.fillStyle = this.color;
        this.game.ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // Рисуем глаза
        this.game.ctx.fillStyle = 'white';
        this.game.ctx.fillRect(this.x + 5, this.y + 10, 8, 8);
        this.game.ctx.fillRect(this.x + 17, this.y + 10, 8, 8);
        
        // Рисуем рот
        this.game.ctx.fillStyle = 'white';
        this.game.ctx.fillRect(this.x + 8, this.y + 25, 14, 5);
    }
}