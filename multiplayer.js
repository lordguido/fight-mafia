// Sistema de Multiplayer com WebSocket
class MultiplayerManager {
    constructor() {
        this.ws = null;
        this.connected = false;
        this.roomId = null;
        this.playerNum = null;
        this.opponentData = null;
        this.isHost = false;
    }

    connect(serverUrl = 'ws://localhost:3000') {
        return new Promise((resolve, reject) => {
            try {
                this.ws = new WebSocket(serverUrl);

                this.ws.onopen = () => {
                    console.log('Conectado ao servidor');
                    this.connected = true;
                    resolve();
                };

                this.ws.onerror = (error) => {
                    console.error('Erro na conexão WebSocket:', error);
                    reject(error);
                };

                this.ws.onclose = () => {
                    console.log('Desconectado do servidor');
                    this.connected = false;
                    this.handleDisconnect();
                };

                this.ws.onmessage = (event) => {
                    this.handleMessage(JSON.parse(event.data));
                };
            } catch (error) {
                reject(error);
            }
        });
    }

    createRoom(playerData) {
        if (!this.connected) return;

        this.isHost = true;
        this.send({
            type: 'create_room',
            playerData: playerData
        });
    }

    joinRoom(roomId, playerData) {
        if (!this.connected) return;

        this.send({
            type: 'join_room',
            roomId: roomId,
            playerData: playerData
        });
    }

    selectCharacter(character) {
        if (!this.connected) return;

        this.send({
            type: 'select_character',
            character: character
        });
    }

    selectStage(stage) {
        if (!this.connected) return;

        this.send({
            type: 'select_stage',
            stage: stage
        });
    }

    playerReady() {
        if (!this.connected) return;

        this.send({
            type: 'player_ready'
        });
    }

    syncGameState(state) {
        if (!this.connected) return;

        this.send({
            type: 'game_state',
            state: state
        });
    }

    sendAttack(attackType) {
        if (!this.connected) return;

        this.send({
            type: 'attack',
            attackType: attackType
        });
    }

    leaveRoom() {
        if (!this.connected) return;

        this.send({
            type: 'leave_room'
        });

        this.roomId = null;
        this.playerNum = null;
        this.opponentData = null;
    }

    send(data) {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify(data));
        }
    }

    handleMessage(data) {
        switch (data.type) {
            case 'room_created':
                this.roomId = data.roomId;
                this.playerNum = data.playerNum;
                this.onRoomCreated(data);
                break;

            case 'room_joined':
                this.roomId = data.roomId;
                this.playerNum = data.playerNum;
                this.onRoomJoined(data);
                break;

            case 'player_joined':
                this.onPlayerJoined(data);
                break;

            case 'opponent_character_selected':
                this.onOpponentCharacterSelected(data);
                break;

            case 'stage_selected':
                this.onStageSelected(data);
                break;

            case 'game_start':
                this.onGameStart();
                break;

            case 'sync_game_state':
                this.onSyncGameState(data);
                break;

            case 'opponent_attack':
                this.onOpponentAttack(data);
                break;

            case 'player_left':
                this.onPlayerLeft(data);
                break;

            case 'error':
                this.onError(data);
                break;
        }
    }

    handleDisconnect() {
        if (gameState.mode === 'multiplayer' && this.roomId) {
            alert('Conexão perdida com o servidor!');
            showMainMenu();
        }
    }

    // Callbacks (serão implementados no game.js)
    onRoomCreated(data) {
        console.log('Sala criada:', data);
        showMultiplayerLobby();
    }

    onRoomJoined(data) {
        console.log('Entrou na sala:', data);
    }

    onPlayerJoined(data) {
        console.log('Jogador entrou:', data);
        if (multiplayerUI) {
            multiplayerUI.updateLobby();
        }
    }

    onOpponentCharacterSelected(data) {
        console.log('Oponente selecionou personagem:', data);
        this.opponentData = data.character;
    }

    onStageSelected(data) {
        console.log('Cenário selecionado:', data);
        gameState.stage = gameState.stages[data.stage];
    }

    onGameStart() {
        console.log('Jogo iniciando...');
        startMultiplayerGame();
    }

    onSyncGameState(data) {
        // Sincronizar estado do oponente
        if (gameState.mode === 'multiplayer') {
            const opponent = data.playerNum === 1 ? gameState.player1 : gameState.player2;

            if (opponent && data.state) {
                opponent.x = data.state.x;
                opponent.y = data.state.y;
                opponent.velocityX = data.state.velocityX;
                opponent.velocityY = data.state.velocityY;
                opponent.state = data.state.state;
                opponent.facing = data.state.facing;
                opponent.health = data.state.health;
                opponent.isDefending = data.state.isDefending;
            }
        }
    }

    onOpponentAttack(data) {
        console.log('Oponente atacou:', data);
        // O ataque já será detectado pela sincronização de estado
    }

    onPlayerLeft(data) {
        console.log('Jogador saiu:', data);
        alert('O outro jogador saiu da partida!');
        showMainMenu();
    }

    onError(data) {
        console.error('Erro do servidor:', data.message);
        alert(`Erro: ${data.message}`);
    }

    disconnect() {
        if (this.ws) {
            this.ws.close();
            this.ws = null;
            this.connected = false;
        }
    }
}

// UI para Multiplayer
class MultiplayerUI {
    constructor() {
        this.createMultiplayerMenu();
    }

    createMultiplayerMenu() {
        // Criar tela de lobby
        const lobbyScreen = document.createElement('div');
        lobbyScreen.id = 'multiplayer-lobby';
        lobbyScreen.className = 'screen';
        lobbyScreen.innerHTML = `
            <div class="lobby-content">
                <h2>MULTIPLAYER ONLINE</h2>
                <div id="lobby-options">
                    <button class="menu-btn" onclick="createOnlineRoom()">CRIAR SALA</button>
                    <input type="text" id="room-id-input" placeholder="Código da Sala">
                    <button class="menu-btn" onclick="joinOnlineRoom()">ENTRAR NA SALA</button>
                </div>
                <div id="room-info" style="display: none;">
                    <h3>Código da Sala: <span id="room-code"></span></h3>
                    <p>Aguardando outro jogador...</p>
                    <p id="players-status">Jogadores: 1/2</p>
                </div>
                <button class="back-btn" onclick="cancelMultiplayer()">VOLTAR</button>
            </div>
        `;

        document.getElementById('game-container').appendChild(lobbyScreen);
    }

    showLobby() {
        hideAllScreens();
        document.getElementById('multiplayer-lobby').classList.add('active');
    }

    updateLobby() {
        if (multiplayerManager.roomId) {
            document.getElementById('lobby-options').style.display = 'none';
            document.getElementById('room-info').style.display = 'block';
            document.getElementById('room-code').textContent = multiplayerManager.roomId;
            document.getElementById('players-status').textContent =
                multiplayerManager.playerNum === 2 ? 'Jogadores: 2/2' : 'Jogadores: 1/2';
        }
    }
}

// Instâncias globais
let multiplayerManager = new MultiplayerManager();
let multiplayerUI = null;

// Funções globais para multiplayer
function showMultiplayerLobby() {
    if (!multiplayerUI) {
        multiplayerUI = new MultiplayerUI();
    }
    multiplayerUI.showLobby();
}

async function initMultiplayer() {
    try {
        await multiplayerManager.connect();
        showMultiplayerLobby();
    } catch (error) {
        alert('Erro ao conectar ao servidor. Certifique-se de que o servidor está rodando!');
        console.error(error);
        showMainMenu();
    }
}

function createOnlineRoom() {
    const playerData = {
        // Dados do jogador serão adicionados após seleção de personagem
    };

    multiplayerManager.createRoom(playerData);
    multiplayerUI.updateLobby();
}

function joinOnlineRoom() {
    const roomId = document.getElementById('room-id-input').value.trim().toUpperCase();

    if (!roomId) {
        alert('Digite o código da sala!');
        return;
    }

    const playerData = {
        // Dados do jogador serão adicionados após seleção de personagem
    };

    multiplayerManager.joinRoom(roomId, playerData);
}

function cancelMultiplayer() {
    multiplayerManager.leaveRoom();
    showMainMenu();
}

function startMultiplayerGame() {
    // Iniciar jogo com dados sincronizados
    hideAllScreens();
    document.getElementById('game-screen').classList.add('active');

    // O restante da inicialização é similar ao startGame() normal
    if (!canvas) {
        canvas = document.getElementById('game-canvas');
        ctx = canvas.getContext('2d');
        canvas.width = GAME_CONFIG.canvasWidth;
        canvas.height = GAME_CONFIG.canvasHeight;
    }

    // Criar fighters (ambos jogadores reais via rede)
    const char1Data = gameState.characters[selectedP1];
    const char2Data = multiplayerManager.opponentData ?
        gameState.characters[multiplayerManager.opponentData] :
        gameState.characters[selectedP2];

    gameState.player1 = new Fighter(char1Data, 1, false);
    gameState.player2 = new Fighter(char2Data, 2, false);

    // Modificar update para sincronizar pela rede
    const originalUpdate1 = gameState.player1.update;
    gameState.player1.update = function(opponent) {
        originalUpdate1.call(this, opponent);

        // Enviar estado pela rede
        if (multiplayerManager.playerNum === 1) {
            multiplayerManager.syncGameState({
                x: this.x,
                y: this.y,
                velocityX: this.velocityX,
                velocityY: this.velocityY,
                state: this.state,
                facing: this.facing,
                health: this.health,
                isDefending: this.isDefending
            });
        }
    };

    const originalUpdate2 = gameState.player2.update;
    gameState.player2.update = function(opponent) {
        originalUpdate2.call(this, opponent);

        // Enviar estado pela rede
        if (multiplayerManager.playerNum === 2) {
            multiplayerManager.syncGameState({
                x: this.x,
                y: this.y,
                velocityX: this.velocityX,
                velocityY: this.velocityY,
                state: this.state,
                facing: this.facing,
                health: this.health,
                isDefending: this.isDefending
            });
        }
    };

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
