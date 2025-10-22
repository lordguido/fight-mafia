// Configurações do jogo
const GAME_CONFIG = {
    canvasWidth: 1200,
    canvasHeight: 600,
    gravity: 0.8,
    friction: 0.9,
    maxHealth: 100,
    roundTime: 99,
    speechMinInterval: 3000, // 3 segundos
    speechMaxInterval: 8000  // 8 segundos
};

// Estado global do jogo
let gameState = {
    mode: null, // 'singleplayer' ou 'multiplayer'
    player1: null,
    player2: null,
    stage: null,
    paused: false,
    gameLoop: null,
    timer: GAME_CONFIG.roundTime,
    timerInterval: null,
    characters: [],
    stages: []
};

// Canvas e contexto
let canvas, ctx;

// Classe Fighter (Personagem Lutador)
class Fighter {
    constructor(data, playerNum, isAI = false) {
        this.name = data.name;
        this.color = data.color;
        this.bodyFat = data.bodyFat;
        this.phrases = data.phrases || [];
        this.photo = data.photo; // Image object
        this.playerNum = playerNum;
        this.isAI = isAI;

        // Posição e física
        this.x = playerNum === 1 ? 200 : 1000;
        this.y = 400;
        this.velocityX = 0;
        this.velocityY = 0;
        this.width = 40;
        this.height = 150;
        this.facing = playerNum === 1 ? 1 : -1; // 1 = direita, -1 = esquerda

        // Estado
        this.health = GAME_CONFIG.maxHealth;
        this.state = 'idle'; // idle, walking, jumping, crouching, punching, kicking, defending
        this.isGrounded = false;
        this.isDefending = false;

        // Animação
        this.animationFrame = 0;
        this.animationTimer = 0;
        this.attackCooldown = 0;

        // Sistema de frases - começa rápido (2-5 segundos)
        this.nextSpeechTime = Date.now() + 2000 + Math.random() * 3000;
        this.currentSpeech = null;
        this.speechDuration = 0;

        console.log(`${this.name} criado com ${this.phrases.length} frases`);

        // Controles
        this.keys = {};
    }

    getRandomSpeechInterval() {
        return GAME_CONFIG.speechMinInterval +
               Math.random() * (GAME_CONFIG.speechMaxInterval - GAME_CONFIG.speechMinInterval);
    }

    speak() {
        if (this.phrases.length === 0) {
            console.warn(`Player ${this.playerNum} (${this.name}) não tem frases!`);
            return;
        }

        const randomPhrase = this.phrases[Math.floor(Math.random() * this.phrases.length)];
        this.currentSpeech = randomPhrase;
        this.speechDuration = 4000; // 4 segundos para ler

        console.log(`🗣️ ${this.name}: "${randomPhrase}"`);

        // Exibir no HTML
        const bubble = document.getElementById(`speech-bubble-${this.playerNum}`);
        if (bubble) {
            bubble.textContent = randomPhrase;
            bubble.classList.add('active');
            bubble.style.opacity = '1';
            bubble.style.display = 'block';

            setTimeout(() => {
                bubble.classList.remove('active');
                bubble.style.opacity = '0';
                this.currentSpeech = null;
            }, this.speechDuration);
        } else {
            console.error(`Bolha speech-bubble-${this.playerNum} não encontrada!`);
        }

        this.nextSpeechTime = Date.now() + this.getRandomSpeechInterval();
    }

    update(opponent) {
        // Verificar se é hora de falar
        if (Date.now() >= this.nextSpeechTime && !this.currentSpeech) {
            this.speak();
        }

        // Atualizar cooldown de ataque
        if (this.attackCooldown > 0) {
            this.attackCooldown--;
        }

        // IA simples
        if (this.isAI && !gameState.paused) {
            this.aiControl(opponent);
        }

        // Física
        this.velocityY += GAME_CONFIG.gravity;
        this.x += this.velocityX;
        this.y += this.velocityY;

        // Aplicar fricção
        this.velocityX *= GAME_CONFIG.friction;

        // Limites do chão
        const groundY = 400;
        if (this.y >= groundY) {
            this.y = groundY;
            this.velocityY = 0;
            this.isGrounded = true;
            if (this.state === 'jumping') {
                this.state = 'idle';
            }
        } else {
            this.isGrounded = false;
        }

        // Limites laterais
        if (this.x < 50) this.x = 50;
        if (this.x > GAME_CONFIG.canvasWidth - 50) this.x = GAME_CONFIG.canvasWidth - 50;

        // Atualizar direção de facing
        if (opponent) {
            this.facing = this.x < opponent.x ? 1 : -1;
        }

        // Processar movimentos baseados em teclas
        if (!this.isAI) {
            this.handleInput();
        }
    }

    handleInput() {
        if (gameState.paused) return;

        const controls = this.playerNum === 1 ? {
            left: 'a', right: 'd', up: 'w', down: 's',
            punch1: 'j', punch2: 'k',
            kick1: 'u', kick2: 'i',
            defend: 'l'
        } : {
            left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown',
            punch1: '1', punch2: '2',
            kick1: '4', kick2: '5',
            defend: '3'
        };

        // Defesa
        this.isDefending = this.keys[controls.defend];

        if (this.attackCooldown === 0) {
            // Movimentação horizontal
            if (this.keys[controls.left] && !this.isDefending) {
                this.velocityX = -5;
                if (this.isGrounded) this.state = 'walking';
            } else if (this.keys[controls.right] && !this.isDefending) {
                this.velocityX = 5;
                if (this.isGrounded) this.state = 'walking';
            } else if (this.isGrounded && this.state === 'walking') {
                this.state = 'idle';
            }

            // Pulo
            if (this.keys[controls.up] && this.isGrounded && !this.isDefending) {
                this.velocityY = -15;
                this.state = 'jumping';
            }

            // Agachar
            if (this.keys[controls.down] && this.isGrounded && !this.isDefending) {
                this.state = 'crouching';
            } else if (this.state === 'crouching' && !this.keys[controls.down]) {
                this.state = 'idle';
            }

            // Socos
            if (this.keys[controls.punch1]) {
                this.attack('punch1');
            } else if (this.keys[controls.punch2]) {
                this.attack('punch2');
            }

            // Chutes
            if (this.keys[controls.kick1]) {
                this.attack('kick1');
            } else if (this.keys[controls.kick2]) {
                this.attack('kick2');
            }
        }

        if (this.isDefending) {
            this.state = 'defending';
            this.velocityX = 0;
        }
    }

    attack(type) {
        if (this.attackCooldown > 0) return;

        this.state = type;
        this.attackCooldown = 20;

        // Verificar colisão com oponente
        const opponent = this.playerNum === 1 ? gameState.player2 : gameState.player1;
        if (this.checkHit(opponent, type)) {
            this.dealDamage(opponent, type);
        }

        setTimeout(() => {
            if (this.state === type) {
                this.state = 'idle';
            }
        }, 300);
    }

    checkHit(opponent, attackType) {
        const range = attackType.includes('kick') ? 80 : 60;
        const distance = Math.abs(this.x - opponent.x);

        // Verificar se está no alcance e na direção certa
        const inRange = distance < range;
        const facingOpponent = (this.facing === 1 && this.x < opponent.x) ||
                              (this.facing === -1 && this.x > opponent.x);

        return inRange && facingOpponent;
    }

    dealDamage(opponent, attackType) {
        // Se o oponente está defendendo, reduz dano
        let damage = 0;

        switch(attackType) {
            case 'punch1': damage = 5; break;
            case 'punch2': damage = 8; break;
            case 'kick1': damage = 10; break;
            case 'kick2': damage = 12; break;
        }

        if (opponent.isDefending) {
            damage *= 0.3; // Reduz 70% do dano
        }

        opponent.takeDamage(damage);
    }

    takeDamage(amount) {
        this.health -= amount;
        if (this.health < 0) this.health = 0;

        // Atualizar barra de vida
        const healthBar = document.getElementById(`player${this.playerNum}-health`);
        healthBar.style.width = this.health + '%';

        // Verificar knockout
        if (this.health === 0) {
            endGame(this.playerNum === 1 ? 2 : 1);
        }
    }

    aiControl(opponent) {
        // IA básica
        const distance = Math.abs(this.x - opponent.x);

        // Resetar teclas
        this.keys = {};

        // Aproximar do oponente
        if (distance > 70) {
            if (this.x < opponent.x) {
                this.keys['ArrowRight'] = true;
            } else {
                this.keys['ArrowLeft'] = true;
            }
        }

        // Atacar quando estiver perto
        if (distance < 80 && this.attackCooldown === 0) {
            const attackChoice = Math.random();
            if (attackChoice < 0.3) {
                this.keys['1'] = true; // Punch1
            } else if (attackChoice < 0.5) {
                this.keys['2'] = true; // Punch2
            } else if (attackChoice < 0.7) {
                this.keys['4'] = true; // Kick1
            } else if (attackChoice < 0.85) {
                this.keys['5'] = true; // Kick2
            }
        }

        // Defender ocasionalmente
        if (distance < 100 && Math.random() < 0.1) {
            this.keys['3'] = true;
        }

        // Pular aleatoriamente
        if (this.isGrounded && Math.random() < 0.01) {
            this.keys['ArrowUp'] = true;
        }

        this.handleInput();
    }

    draw() {
        ctx.save();

        // Desenhar corpo stick
        const bodyWidth = 5 + this.bodyFat;
        const headRadius = 20;

        // Posição ajustada pela altura ao agachar
        let drawY = this.y;
        let drawHeight = this.height;

        if (this.state === 'crouching') {
            drawHeight = this.height * 0.6;
            drawY = this.y + this.height * 0.4;
        }

        // Corpo
        ctx.strokeStyle = this.color;
        ctx.fillStyle = this.color;
        ctx.lineWidth = bodyWidth;
        ctx.lineCap = 'round';

        // Tronco
        const torsoTop = drawY - drawHeight + headRadius * 2;
        const torsoBottom = drawY - drawHeight * 0.4;

        ctx.beginPath();
        ctx.moveTo(this.x, torsoTop);
        ctx.lineTo(this.x, torsoBottom);
        ctx.stroke();

        // Pernas (posição depende do estado)
        const legSplit = 15;
        let leftLegX = this.x - legSplit;
        let leftLegY = drawY;
        let rightLegX = this.x + legSplit;
        let rightLegY = drawY;

        // Animação de chutes
        if (this.state === 'kick1') {
            // Chute baixo - perna da frente
            if (this.facing === 1) {
                rightLegX = this.x + legSplit + 30;
                rightLegY = drawY - 10;
            } else {
                leftLegX = this.x - legSplit - 30;
                leftLegY = drawY - 10;
            }
        } else if (this.state === 'kick2') {
            // Chute alto - perna levantada
            if (this.facing === 1) {
                rightLegX = this.x + legSplit + 40;
                rightLegY = drawY - 50;
            } else {
                leftLegX = this.x - legSplit - 40;
                leftLegY = drawY - 50;
            }
        }

        ctx.beginPath();
        ctx.moveTo(this.x, torsoBottom);
        ctx.lineTo(leftLegX, leftLegY);
        ctx.moveTo(this.x, torsoBottom);
        ctx.lineTo(rightLegX, rightLegY);
        ctx.stroke();

        // Braços (posição depende do estado)
        let armAngle1 = -Math.PI / 4;
        let armAngle2 = Math.PI / 4;
        let armLength = 40;

        if (this.state === 'punch1') {
            armAngle1 = this.facing * Math.PI / 2;
            armLength = 50;
        } else if (this.state === 'punch2') {
            armAngle2 = this.facing * Math.PI / 2;
            armLength = 50;
        } else if (this.state === 'defending') {
            armAngle1 = -Math.PI / 6;
            armAngle2 = Math.PI / 6;
        }

        const shoulderY = torsoTop + 10;

        ctx.beginPath();
        ctx.moveTo(this.x, shoulderY);
        ctx.lineTo(this.x + Math.cos(armAngle1) * armLength * this.facing,
                   shoulderY + Math.sin(armAngle1) * armLength);
        ctx.moveTo(this.x, shoulderY);
        ctx.lineTo(this.x + Math.cos(armAngle2) * armLength * this.facing,
                   shoulderY + Math.sin(armAngle2) * armLength);
        ctx.stroke();

        // Desenhar cabeça (foto PNG)
        const headY = drawY - drawHeight + headRadius;

        if (this.photo) {
            ctx.drawImage(this.photo,
                         this.x - headRadius,
                         headY - headRadius,
                         headRadius * 2,
                         headRadius * 2);
        } else {
            // Fallback: cabeça com tom de pele e rosto básico
            // Cabeça (tom de pele)
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, headY, headRadius, 0, Math.PI * 2);
            ctx.fill();

            // Contorno da cabeça
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 1;
            ctx.stroke();

            // Olhos
            const eyeY = headY - 3;
            const eyeOffset = 6;

            // Olho esquerdo
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(this.x - eyeOffset, eyeY, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 1;
            ctx.stroke();

            // Pupila esquerda
            ctx.fillStyle = '#000000';
            ctx.beginPath();
            ctx.arc(this.x - eyeOffset + (this.facing * 1), eyeY, 2, 0, Math.PI * 2);
            ctx.fill();

            // Olho direito
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(this.x + eyeOffset, eyeY, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 1;
            ctx.stroke();

            // Pupila direita
            ctx.fillStyle = '#000000';
            ctx.beginPath();
            ctx.arc(this.x + eyeOffset + (this.facing * 1), eyeY, 2, 0, Math.PI * 2);
            ctx.fill();

            // Boca
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 2;
            ctx.beginPath();

            if (this.state === 'punch1' || this.state === 'punch2' ||
                this.state === 'kick1' || this.state === 'kick2') {
                // Boca aberta (gritando) durante ataques
                ctx.arc(this.x, headY + 8, 5, 0, Math.PI);
            } else if (this.health < 30) {
                // Boca triste quando com pouca vida
                ctx.arc(this.x, headY + 10, 6, Math.PI, 0);
            } else {
                // Sorriso normal
                ctx.arc(this.x, headY + 6, 8, 0.2, Math.PI - 0.2);
            }
            ctx.stroke();
        }

        ctx.restore();
    }
}

// Classe Stage (Cenário)
class Stage {
    constructor(name, colors) {
        this.name = name;
        this.groundColor = colors.ground;
        this.skyColor = colors.sky;
        this.accentColor = colors.accent;
    }

    draw() {
        // Céu
        const gradient = ctx.createLinearGradient(0, 0, 0, GAME_CONFIG.canvasHeight);
        gradient.addColorStop(0, this.skyColor);
        gradient.addColorStop(1, this.accentColor);
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, GAME_CONFIG.canvasWidth, GAME_CONFIG.canvasHeight);

        // Chão
        ctx.fillStyle = this.groundColor;
        ctx.fillRect(0, 400, GAME_CONFIG.canvasWidth, GAME_CONFIG.canvasHeight - 400);

        // Decorações baseadas no tema
        if (this.name === 'Arena do Submundo') {
            this.drawHellStage();
        } else if (this.name === 'Telhado Urbano') {
            this.drawRooftopStage();
        } else if (this.name === 'Dojo Tradicional') {
            this.drawDojoStage();
        } else if (this.name === 'Rua da Favela') {
            this.drawFavelaStage();
        }
    }

    drawHellStage() {
        // Fogo e lava
        ctx.fillStyle = '#ff4400';
        for (let i = 0; i < 10; i++) {
            const x = Math.random() * GAME_CONFIG.canvasWidth;
            const height = 20 + Math.random() * 30;
            ctx.fillRect(x, 400 - height, 30, height);
        }
    }

    drawRooftopStage() {
        // Prédios ao fundo
        ctx.fillStyle = '#333';
        ctx.fillRect(50, 200, 100, 200);
        ctx.fillRect(900, 150, 120, 250);
        ctx.fillRect(400, 250, 80, 150);

        // Janelas
        ctx.fillStyle = '#ffff00';
        for (let i = 0; i < 8; i++) {
            ctx.fillRect(60 + (i % 3) * 30, 220 + Math.floor(i / 3) * 40, 15, 20);
        }
    }

    drawDojoStage() {
        // Tatame com linhas
        ctx.strokeStyle = '#8b4513';
        ctx.lineWidth = 2;
        for (let i = 0; i < 20; i++) {
            ctx.beginPath();
            ctx.moveTo(i * 60, 400);
            ctx.lineTo(i * 60, GAME_CONFIG.canvasHeight);
            ctx.stroke();
        }
    }

    drawFavelaStage() {
        // Casas coloridas ao fundo
        const colors = ['#ff6b6b', '#4ecdc4', '#ffe66d', '#a8e6cf'];
        for (let i = 0; i < 6; i++) {
            ctx.fillStyle = colors[i % 4];
            ctx.fillRect(i * 200, 250 + Math.random() * 50, 150, 150);
        }
    }
}

// Inicializar cenários padrão
function initStages() {
    gameState.stages = [
        new Stage('Arena do Submundo', {
            sky: '#1a0000',
            ground: '#4a0000',
            accent: '#ff0000'
        }),
        new Stage('Telhado Urbano', {
            sky: '#87ceeb',
            ground: '#808080',
            accent: '#4682b4'
        }),
        new Stage('Dojo Tradicional', {
            sky: '#fff8dc',
            ground: '#daa520',
            accent: '#f5deb3'
        }),
        new Stage('Rua da Favela', {
            sky: '#00bfff',
            ground: '#696969',
            accent: '#1e90ff'
        })
    ];
}

// Personagens padrão
function initDefaultCharacters() {
    const defaultChars = [
        {
            name: 'Pelox Daphine',
            color: '#ffd5b4', // Branco
            bodyFat: 2, // Magro
            phrases: ['Vixi, True e Estouro', 'Madereira faliuu', 'Vou chamar minha mãe', 'Me da uma vaga na pizzaria'],
            skinTone: 'light'
        },
        {
            name: 'Davi Jupiter',
            color: '#ffd5b4', // Branco
            bodyFat: 10, // Super Gordo
            phrases: ['Não falo no grupo', 'Vem pro Bentos'],
            skinTone: 'light'
        },
        {
            name: 'Andre Gluglu',
            color: '#f4c095', // Médio claro
            bodyFat: 7, // Gordo Médio
            phrases: ['Mamaki', 'Vou meter a porrada'],
            skinTone: 'medium'
        },
        {
            name: 'Max Carandiru',
            color: '#ffd5b4', // Branco
            bodyFat: 4, // Em forma
            phrases: ['Porrada!!!', 'So to organizado a pancadaria'],
            skinTone: 'light'
        },
        {
            name: 'Anik Bulfalo Suado',
            color: '#ffd5b4', // Branco
            bodyFat: 8, // Gordo
            phrases: ['Fala com minha escopeta', 'Cala boca Guido', 'Vai se foder Pelo'],
            skinTone: 'light'
        },
        {
            name: 'Kevencraw Jagunço',
            color: '#8d5524', // Negro
            bodyFat: 4, // Em forma
            phrases: ['Uso Capião, é Bão', 'Bora come cu de traveco'],
            skinTone: 'dark'
        }
    ];

    gameState.characters = defaultChars;
    loadCharactersFromStorage();
}

// Salvar/Carregar personagens do localStorage
function loadCharactersFromStorage() {
    const saved = localStorage.getItem('fightMafiaCharacters');
    if (saved) {
        const customChars = JSON.parse(saved);
        customChars.forEach(char => {
            if (char.photoData) {
                const img = new Image();
                img.src = char.photoData;
                char.photo = img;
            }
        });
        gameState.characters = [...gameState.characters, ...customChars];
    }
}

function saveCharactersToStorage() {
    const customChars = gameState.characters.slice(6); // Apenas personalizados (agora temos 6 padrão)
    const toSave = customChars.map(char => ({
        name: char.name,
        color: char.color,
        bodyFat: char.bodyFat,
        phrases: char.phrases,
        photoData: char.photoData
    }));
    localStorage.setItem('fightMafiaCharacters', JSON.stringify(toSave));
}

// Funções de navegação
function showMainMenu() {
    hideAllScreens();
    document.getElementById('main-menu').classList.add('active');
    stopGame();
}

function showCharacterSelect(mode) {
    gameState.mode = mode;

    // Se for multiplayer online, mostrar lobby ao invés de seleção direta
    if (mode === 'multiplayer') {
        initMultiplayer();
        return;
    }

    hideAllScreens();
    document.getElementById('character-select').classList.add('active');
    renderCharacterSelect();

    // Esconder controles P2 se for single player
    if (mode === 'singleplayer') {
        document.getElementById('p2-controls').style.display = 'none';
    } else {
        document.getElementById('p2-controls').style.display = 'block';
    }
}

function showStageSelect() {
    hideAllScreens();
    document.getElementById('stage-select').classList.add('active');
    renderStageSelect();
}

function showSettings() {
    hideAllScreens();
    document.getElementById('settings-screen').classList.add('active');
}

function hideAllScreens() {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
}

// Renderizar grid de personagens
let selectedP1 = null;
let selectedP2 = null;

function renderCharacterSelect() {
    const grid = document.getElementById('characters-grid');
    grid.innerHTML = '';

    gameState.characters.forEach((char, index) => {
        const card = document.createElement('div');
        card.className = 'character-card';
        card.innerHTML = `
            <div class="char-preview" style="background-color: ${char.color}">
                ${char.photo ? `<img src="${char.photo.src}">` : char.name[0]}
            </div>
            <div class="char-name">${char.name}</div>
        `;

        card.onclick = () => selectCharacter(index);
        grid.appendChild(card);
    });
}

function selectCharacter(index) {
    if (!selectedP1) {
        selectedP1 = index;
        console.log(`Player 1 selecionou: ${gameState.characters[index].name}`);

        if (gameState.mode === 'singleplayer') {
            // Selecionar oponente aleatório
            do {
                selectedP2 = Math.floor(Math.random() * gameState.characters.length);
            } while (selectedP2 === selectedP1);

            showStageSelect();
        }
    } else if (!selectedP2 && gameState.mode === 'multiplayer') {
        selectedP2 = index;
        console.log(`Player 2 selecionou: ${gameState.characters[index].name}`);
        showStageSelect();
    }
}

// Renderizar grid de cenários
function renderStageSelect() {
    const grid = document.getElementById('stages-grid');
    grid.innerHTML = '';

    gameState.stages.forEach((stage, index) => {
        const card = document.createElement('div');
        card.className = 'stage-card';
        card.style.background = `linear-gradient(${stage.skyColor}, ${stage.groundColor})`;
        card.innerHTML = `<div class="stage-name">${stage.name}</div>`;
        card.onclick = () => selectStage(index);
        grid.appendChild(card);
    });
}

function selectStage(index) {
    gameState.stage = gameState.stages[index];
    startGame();
}

// Adicionar personagem customizado
function addCharacter() {
    const name = document.getElementById('char-name').value;
    const color = document.getElementById('char-color').value;
    const bodyFat = parseInt(document.getElementById('char-body-fat').value);
    const phrases = document.getElementById('char-phrases').value.split('\n').filter(p => p.trim());
    const photoInput = document.getElementById('char-photo');

    if (!name) {
        console.warn('Nome do lutador não preenchido');
        showNotification('Digite um nome para o lutador!', 'error');
        return;
    }

    const newChar = { name, color, bodyFat, phrases };

    if (photoInput.files.length > 0) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const img = new Image();
            img.onload = function() {
                newChar.photo = img;
                newChar.photoData = e.target.result;
                gameState.characters.push(newChar);
                saveCharactersToStorage();
                console.log(`✅ ${name} adicionado com sucesso!`);
                showNotification(`${name} adicionado!`, 'success');
                clearCharacterForm();
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(photoInput.files[0]);
    } else {
        gameState.characters.push(newChar);
        saveCharactersToStorage();
        console.log(`✅ ${name} adicionado com sucesso!`);
        showNotification(`${name} adicionado!`, 'success');
        clearCharacterForm();
    }
}

function clearCharacterForm() {
    document.getElementById('char-name').value = '';
    document.getElementById('char-color').value = '#f4c095';
    document.getElementById('char-body-fat').value = 5;
    document.getElementById('body-fat-value').textContent = 5;
    document.getElementById('char-phrases').value = '';
    document.getElementById('char-photo').value = '';
}

// Funções auxiliares para seletor de tom de pele
function setSkinTone(color) {
    document.getElementById('char-color').value = color;
}

function updateBodyFatValue(value) {
    document.getElementById('body-fat-value').textContent = value;
}

// Iniciar jogo
function startGame() {
    hideAllScreens();
    document.getElementById('game-screen').classList.add('active');

    // Criar canvas
    if (!canvas) {
        canvas = document.getElementById('game-canvas');
        ctx = canvas.getContext('2d');
        canvas.width = GAME_CONFIG.canvasWidth;
        canvas.height = GAME_CONFIG.canvasHeight;
    }

    // Criar fighters
    const char1Data = gameState.characters[selectedP1];
    const char2Data = gameState.characters[selectedP2];

    gameState.player1 = new Fighter(char1Data, 1, false);
    gameState.player2 = new Fighter(char2Data, 2, gameState.mode === 'singleplayer');

    // Configurar HUD
    document.getElementById('player1-name').textContent = char1Data.name;
    document.getElementById('player2-name').textContent = char2Data.name;
    document.getElementById('player1-health').style.width = '100%';
    document.getElementById('player2-health').style.width = '100%';

    // Resetar timer
    gameState.timer = GAME_CONFIG.roundTime;
    document.getElementById('timer').textContent = gameState.timer;

    gameState.timerInterval = setInterval(() => {
        if (!gameState.paused) {
            gameState.timer--;
            document.getElementById('timer').textContent = gameState.timer;

            if (gameState.timer <= 0) {
                endGameByTime();
            }
        }
    }, 1000);

    // Iniciar loop
    gameState.paused = false;
    gameLoop();
}

// Loop principal do jogo
function gameLoop() {
    if (!gameState.paused) {
        // Limpar canvas
        ctx.clearRect(0, 0, GAME_CONFIG.canvasWidth, GAME_CONFIG.canvasHeight);

        // Desenhar cenário
        if (gameState.stage) {
            gameState.stage.draw();
        }

        // Atualizar e desenhar jogadores
        if (gameState.player1 && gameState.player2) {
            gameState.player1.update(gameState.player2);
            gameState.player2.update(gameState.player1);

            gameState.player1.draw();
            gameState.player2.draw();
        }
    }

    gameState.gameLoop = requestAnimationFrame(gameLoop);
}

// Sistema de debug
let debugMode = false;

function toggleDebug() {
    debugMode = !debugMode;
    const debugPanel = document.getElementById('key-debug');
    debugPanel.style.display = debugMode ? 'block' : 'none';
}

function updateDebugPanel() {
    if (!debugMode) return;

    const debugPanel = document.getElementById('key-debug');
    let debugText = '<strong>Debug de Teclas:</strong><br>';

    if (gameState.player1) {
        debugText += '<br>Player 1 Keys: ' + JSON.stringify(gameState.player1.keys) + '<br>';
        debugText += 'P1 State: ' + gameState.player1.state + '<br>';
        debugText += 'P1 Cooldown: ' + gameState.player1.attackCooldown;
    }

    if (gameState.player2 && !gameState.player2.isAI) {
        debugText += '<br><br>Player 2 Keys: ' + JSON.stringify(gameState.player2.keys) + '<br>';
        debugText += 'P2 State: ' + gameState.player2.state + '<br>';
        debugText += 'P2 Cooldown: ' + gameState.player2.attackCooldown;
    }

    debugPanel.innerHTML = debugText;
}

// Controles de teclado
document.addEventListener('keydown', (e) => {
    // Prevenir comportamento padrão das setas e espaço
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
    }

    if (gameState.player1 && !gameState.player1.isAI) {
        gameState.player1.keys[e.key.toLowerCase()] = true;
    }
    if (gameState.player2 && !gameState.player2.isAI) {
        gameState.player2.keys[e.key] = true;
    }

    updateDebugPanel();
});

document.addEventListener('keyup', (e) => {
    if (gameState.player1 && !gameState.player1.isAI) {
        gameState.player1.keys[e.key.toLowerCase()] = false;
    }
    if (gameState.player2 && !gameState.player2.isAI) {
        gameState.player2.keys[e.key] = false;
    }

    updateDebugPanel();
});

// Funções de controle do jogo
function pauseGame() {
    gameState.paused = true;
    document.getElementById('pause-menu').classList.add('active');
}

function resumeGame() {
    gameState.paused = false;
    document.getElementById('pause-menu').classList.remove('active');
}

function restartGame() {
    document.getElementById('pause-menu').classList.remove('active');
    stopGame();
    startGame();
}

function quitToMenu() {
    showMainMenu();
}

function stopGame() {
    if (gameState.gameLoop) {
        cancelAnimationFrame(gameState.gameLoop);
        gameState.gameLoop = null;
    }
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
        gameState.timerInterval = null;
    }
    selectedP1 = null;
    selectedP2 = null;
}

function endGame(winnerNum) {
    gameState.paused = true;

    const winner = winnerNum === 1 ? gameState.player1 : gameState.player2;

    document.getElementById('result-title').textContent = 'KNOCKOUT!';
    document.getElementById('winner-info').innerHTML = `
        <h3>${winner.name} VENCEU!</h3>
    `;

    document.getElementById('result-screen').classList.add('active');

    clearInterval(gameState.timerInterval);
}

function endGameByTime() {
    gameState.paused = true;

    let winner;
    if (gameState.player1.health > gameState.player2.health) {
        winner = gameState.player1;
    } else if (gameState.player2.health > gameState.player1.health) {
        winner = gameState.player2;
    } else {
        document.getElementById('result-title').textContent = 'EMPATE!';
        document.getElementById('winner-info').innerHTML = '<h3>Nenhum vencedor!</h3>';
        document.getElementById('result-screen').classList.add('active');
        clearInterval(gameState.timerInterval);
        return;
    }

    document.getElementById('result-title').textContent = 'TEMPO ESGOTADO!';
    document.getElementById('winner-info').innerHTML = `
        <h3>${winner.name} VENCEU POR PONTOS!</h3>
    `;

    document.getElementById('result-screen').classList.add('active');
    clearInterval(gameState.timerInterval);
}

function rematch() {
    document.getElementById('result-screen').classList.remove('active');
    stopGame();
    startGame();
}

// Sistema de Notificações Toast
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `toast-notification toast-${type}`;
    notification.textContent = message;

    document.body.appendChild(notification);

    // Animar entrada
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);

    // Remover após 3 segundos
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Inicialização
window.onload = function() {
    initStages();
    initDefaultCharacters();
};
