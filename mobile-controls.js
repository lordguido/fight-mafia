// Sistema de Controles Mobile para Fight Mafia

class MobileControls {
    constructor() {
        this.joystickActive = false;
        this.joystickStartPos = { x: 0, y: 0 };
        this.joystickCurrentPos = { x: 0, y: 0 };
        this.activeButtons = new Set();

        this.init();
    }

    init() {
        // Detectar se é mobile
        this.isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
                        || window.innerWidth <= 768;

        if (this.isMobile) {
            this.setupJoystick();
            this.setupActionButtons();
            console.log('Controles mobile ativados!');
        }
    }

    setupJoystick() {
        const joystickBase = document.getElementById('joystick-base');
        const joystickStick = document.getElementById('joystick-stick');

        if (!joystickBase || !joystickStick) return;

        // Touch Start
        joystickBase.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.joystickActive = true;

            const rect = joystickBase.getBoundingClientRect();
            const touch = e.touches[0];

            this.joystickStartPos = {
                x: rect.left + rect.width / 2,
                y: rect.top + rect.height / 2
            };

            this.updateJoystick(touch.clientX, touch.clientY, joystickStick, joystickBase);
        });

        // Touch Move
        joystickBase.addEventListener('touchmove', (e) => {
            e.preventDefault();
            if (!this.joystickActive) return;

            const touch = e.touches[0];
            this.updateJoystick(touch.clientX, touch.clientY, joystickStick, joystickBase);
        });

        // Touch End
        joystickBase.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.joystickActive = false;

            // Resetar posição
            joystickStick.style.left = '50%';
            joystickStick.style.top = '50%';
            joystickStick.style.transform = 'translate(-50%, -50%)';

            // Limpar teclas de direção
            if (gameState.player1) {
                gameState.player1.keys['w'] = false;
                gameState.player1.keys['a'] = false;
                gameState.player1.keys['s'] = false;
                gameState.player1.keys['d'] = false;
            }
        });
    }

    updateJoystick(touchX, touchY, stick, base) {
        const deltaX = touchX - this.joystickStartPos.x;
        const deltaY = touchY - this.joystickStartPos.y;

        const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
        const maxDistance = base.offsetWidth / 2 - stick.offsetWidth / 2;

        // Limitar movimento do stick
        let finalX = deltaX;
        let finalY = deltaY;

        if (distance > maxDistance) {
            const angle = Math.atan2(deltaY, deltaX);
            finalX = Math.cos(angle) * maxDistance;
            finalY = Math.sin(angle) * maxDistance;
        }

        // Atualizar posição visual
        stick.style.left = `calc(50% + ${finalX}px)`;
        stick.style.top = `calc(50% + ${finalY}px)`;

        // Converter para comandos do jogo
        this.updateGameControls(finalX, finalY, maxDistance);
    }

    updateGameControls(x, y, maxDistance) {
        if (!gameState.player1) return;

        const threshold = maxDistance * 0.3; // 30% do raio

        // Horizontal
        if (x < -threshold) {
            gameState.player1.keys['a'] = true;
            gameState.player1.keys['d'] = false;
        } else if (x > threshold) {
            gameState.player1.keys['d'] = true;
            gameState.player1.keys['a'] = false;
        } else {
            gameState.player1.keys['a'] = false;
            gameState.player1.keys['d'] = false;
        }

        // Vertical
        if (y < -threshold) {
            gameState.player1.keys['w'] = true;
            gameState.player1.keys['s'] = false;
        } else if (y > threshold) {
            gameState.player1.keys['s'] = true;
            gameState.player1.keys['w'] = false;
        } else {
            gameState.player1.keys['w'] = false;
            gameState.player1.keys['s'] = false;
        }
    }

    setupActionButtons() {
        const actionButtons = document.querySelectorAll('.action-btn');

        actionButtons.forEach(button => {
            const action = button.dataset.action;

            // Touch Start
            button.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.activateAction(action);
                button.classList.add('active');
            });

            // Touch End
            button.addEventListener('touchend', (e) => {
                e.preventDefault();
                this.deactivateAction(action);
                button.classList.remove('active');
            });

            // Mouse events para teste no desktop
            button.addEventListener('mousedown', (e) => {
                e.preventDefault();
                this.activateAction(action);
                button.classList.add('active');
            });

            button.addEventListener('mouseup', (e) => {
                e.preventDefault();
                this.deactivateAction(action);
                button.classList.remove('active');
            });

            button.addEventListener('mouseleave', (e) => {
                this.deactivateAction(action);
                button.classList.remove('active');
            });
        });
    }

    activateAction(action) {
        if (!gameState.player1) return;

        switch(action) {
            case 'up':
                gameState.player1.keys['w'] = true;
                break;
            case 'punch1':
                gameState.player1.keys['j'] = true;
                break;
            case 'punch2':
                gameState.player1.keys['k'] = true;
                break;
            case 'kick1':
                gameState.player1.keys['u'] = true;
                break;
            case 'kick2':
                gameState.player1.keys['i'] = true;
                break;
            case 'defend':
                gameState.player1.keys['l'] = true;
                break;
        }

        this.activeButtons.add(action);
    }

    deactivateAction(action) {
        if (!gameState.player1) return;

        switch(action) {
            case 'up':
                gameState.player1.keys['w'] = false;
                break;
            case 'punch1':
                gameState.player1.keys['j'] = false;
                break;
            case 'punch2':
                gameState.player1.keys['k'] = false;
                break;
            case 'kick1':
                gameState.player1.keys['u'] = false;
                break;
            case 'kick2':
                gameState.player1.keys['i'] = false;
                break;
            case 'defend':
                gameState.player1.keys['l'] = false;
                break;
        }

        this.activeButtons.delete(action);
    }
}

// Inicializar controles mobile quando o jogo carregar
let mobileControls = null;

window.addEventListener('DOMContentLoaded', () => {
    // Aguardar um pouco para garantir que tudo foi carregado
    setTimeout(() => {
        mobileControls = new MobileControls();
    }, 500);
});

// Prevenir comportamentos indesejados em mobile
document.addEventListener('touchmove', (e) => {
    if (e.target.closest('#mobile-controls')) {
        e.preventDefault();
    }
}, { passive: false });

// Ajustar canvas ao redimensionar
window.addEventListener('resize', () => {
    if (mobileControls) {
        mobileControls.isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
                                   || window.innerWidth <= 768;
    }
});

// Prevenir zoom em mobile
document.addEventListener('gesturestart', (e) => {
    e.preventDefault();
});

// Meta tag para viewport (adicionar no HTML se não existir)
if (!document.querySelector('meta[name="viewport"]')) {
    const meta = document.createElement('meta');
    meta.name = 'viewport';
    meta.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no';
    document.head.appendChild(meta);
}
