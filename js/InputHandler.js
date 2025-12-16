export class InputHandler {
    constructor(game) {
        this.game = game;
        this.keys = {};
        
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        // Обработка нажатия клавиш
        window.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;
            
            // Пауза при нажатии P
            if (e.key === 'p' && this.game.gameState === 'playing') {
                this.game.gameState = 'paused';
            }
        });
        
        window.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
        });
        
        // Кнопки управления для мобильных устройств
        document.getElementById('leftBtn').addEventListener('touchstart', () => {
            this.keys['ArrowLeft'] = true;
        });
        document.getElementById('leftBtn').addEventListener('touchend', () => {
            this.keys['ArrowLeft'] = false;
        });
        
        document.getElementById('rightBtn').addEventListener('touchstart', () => {
            this.keys['ArrowRight'] = true;
        });
        document.getElementById('rightBtn').addEventListener('touchend', () => {
            this.keys['ArrowRight'] = false;
        });
        
        document.getElementById('jumpBtn').addEventListener('touchstart', () => {
            this.keys[' '] = true;
        });
        document.getElementById('jumpBtn').addEventListener('touchend', () => {
            this.keys[' '] = false;
        });
    }
}