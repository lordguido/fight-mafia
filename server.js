// Servidor WebSocket para Multiplayer
const WebSocket = require('ws');
const http = require('http');
const express = require('express');
const path = require('path');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Servir arquivos estáticos
app.use(express.static(__dirname));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Gerenciamento de salas
const rooms = new Map();

class GameRoom {
    constructor(roomId) {
        this.roomId = roomId;
        this.players = [];
        this.maxPlayers = 2;
        this.gameState = null;
    }

    addPlayer(ws, playerData) {
        if (this.players.length >= this.maxPlayers) {
            return false;
        }

        this.players.push({
            ws: ws,
            playerNum: this.players.length + 1,
            data: playerData,
            ready: false
        });

        return true;
    }

    removePlayer(ws) {
        const index = this.players.findIndex(p => p.ws === ws);
        if (index !== -1) {
            this.players.splice(index, 1);
        }

        // Se a sala ficar vazia, pode ser removida
        return this.players.length === 0;
    }

    isFull() {
        return this.players.length >= this.maxPlayers;
    }

    broadcast(message, excludeWs = null) {
        this.players.forEach(player => {
            if (player.ws !== excludeWs && player.ws.readyState === WebSocket.OPEN) {
                player.ws.send(JSON.stringify(message));
            }
        });
    }

    sendToPlayer(playerNum, message) {
        const player = this.players.find(p => p.playerNum === playerNum);
        if (player && player.ws.readyState === WebSocket.OPEN) {
            player.ws.send(JSON.stringify(message));
        }
    }
}

// Gerenciar conexões WebSocket
wss.on('connection', (ws) => {
    console.log('Novo cliente conectado');

    let currentRoom = null;
    let playerNum = null;

    ws.on('message', (message) => {
        try {
            const data = JSON.parse(message);

            switch (data.type) {
                case 'create_room':
                    handleCreateRoom(ws, data);
                    break;

                case 'join_room':
                    handleJoinRoom(ws, data);
                    break;

                case 'select_character':
                    handleSelectCharacter(ws, data);
                    break;

                case 'select_stage':
                    handleSelectStage(ws, data);
                    break;

                case 'player_ready':
                    handlePlayerReady(ws, data);
                    break;

                case 'game_state':
                    handleGameState(ws, data);
                    break;

                case 'attack':
                    handleAttack(ws, data);
                    break;

                case 'leave_room':
                    handleLeaveRoom(ws);
                    break;
            }
        } catch (error) {
            console.error('Erro ao processar mensagem:', error);
        }
    });

    ws.on('close', () => {
        console.log('Cliente desconectado');
        handleLeaveRoom(ws);
    });

    function handleCreateRoom(ws, data) {
        const roomId = generateRoomId();
        const room = new GameRoom(roomId);

        if (room.addPlayer(ws, data.playerData)) {
            rooms.set(roomId, room);
            currentRoom = room;
            playerNum = 1;

            ws.send(JSON.stringify({
                type: 'room_created',
                roomId: roomId,
                playerNum: 1
            }));

            console.log(`Sala ${roomId} criada`);
        }
    }

    function handleJoinRoom(ws, data) {
        const room = rooms.get(data.roomId);

        if (!room) {
            ws.send(JSON.stringify({
                type: 'error',
                message: 'Sala não encontrada'
            }));
            return;
        }

        if (room.isFull()) {
            ws.send(JSON.stringify({
                type: 'error',
                message: 'Sala cheia'
            }));
            return;
        }

        if (room.addPlayer(ws, data.playerData)) {
            currentRoom = room;
            playerNum = 2;

            ws.send(JSON.stringify({
                type: 'room_joined',
                roomId: data.roomId,
                playerNum: 2
            }));

            // Notificar o outro jogador
            room.broadcast({
                type: 'player_joined',
                playerNum: 2
            }, ws);

            console.log(`Jogador 2 entrou na sala ${data.roomId}`);
        }
    }

    function handleSelectCharacter(ws, data) {
        if (!currentRoom) return;

        currentRoom.broadcast({
            type: 'opponent_character_selected',
            playerNum: playerNum,
            character: data.character
        }, ws);
    }

    function handleSelectStage(ws, data) {
        if (!currentRoom) return;

        currentRoom.broadcast({
            type: 'stage_selected',
            stage: data.stage
        }, ws);
    }

    function handlePlayerReady(ws, data) {
        if (!currentRoom) return;

        const player = currentRoom.players.find(p => p.ws === ws);
        if (player) {
            player.ready = true;
        }

        // Verificar se ambos estão prontos
        if (currentRoom.players.every(p => p.ready)) {
            currentRoom.broadcast({
                type: 'game_start'
            });
        }
    }

    function handleGameState(ws, data) {
        if (!currentRoom) return;

        // Sincronizar estado do jogo
        currentRoom.broadcast({
            type: 'sync_game_state',
            playerNum: playerNum,
            state: data.state
        }, ws);
    }

    function handleAttack(ws, data) {
        if (!currentRoom) return;

        // Transmitir ataque para o outro jogador
        currentRoom.broadcast({
            type: 'opponent_attack',
            playerNum: playerNum,
            attackType: data.attackType
        }, ws);
    }

    function handleLeaveRoom(ws) {
        if (currentRoom) {
            const isEmpty = currentRoom.removePlayer(ws);

            // Notificar o outro jogador
            currentRoom.broadcast({
                type: 'player_left',
                playerNum: playerNum
            });

            if (isEmpty) {
                rooms.delete(currentRoom.roomId);
                console.log(`Sala ${currentRoom.roomId} removida`);
            }

            currentRoom = null;
            playerNum = null;
        }
    }
});

function generateRoomId() {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
}

// Listar salas ativas (endpoint REST)
app.get('/rooms', (req, res) => {
    const activeRooms = Array.from(rooms.values()).map(room => ({
        roomId: room.roomId,
        players: room.players.length,
        maxPlayers: room.maxPlayers
    }));

    res.json(activeRooms);
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
    console.log(`WebSocket disponível em ws://localhost:${PORT}`);
});
