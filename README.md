# Fight Mafia - Jogo de Luta Web 🥊📱

Jogo de luta no estilo Mortal Kombat com personagens stick (boneco de palito) e cabeças customizáveis usando fotos dos seus amigos!

**Featuring a galera do rolê:** Pelox, Davi Jupiter, Andre Gluglu, Max Carandiru, Anik Bulfalo Suado e Kevencraw Jagunço!

✨ **AGORA COM SUPORTE MOBILE!** Jogue no celular com controles touch! 📲

## Características

- **6 Personagens Padrão**: A galera do rolê pronta pra porrada!
  - Pelox Daphine (magrelo)
  - Davi Jupiter (super gordo)
  - Andre Gluglu (gordo médio)
  - Max Carandiru (em forma)
  - Anik Bulfalo Suado (gordo)
  - Kevencraw Jagunço (em forma)
- **Personagens Stick Customizáveis**: Corpo estilo boneco de palito com cabeça PNG transparente
- **Sistema de Combate Completo**: 2 tipos de soco, 2 tipos de chute, pulo, agachar e defender
- **4 Cenários Únicos**: Arena do Submundo, Telhado Urbano, Dojo Tradicional, Rua da Favela
- **Frases Aleatórias**: Personagens soltam frases durante a luta (muito engraçado!)
- **Modo Singleplayer**: Lute contra IA
- **Modo Multiplayer Online**: Jogue com amigos via WebSocket
- **Customização**: Defina cor do corpo e gordura corporal dos personagens
- **Sistema de Debug**: Veja os comandos em tempo real
- **📱 Totalmente Responsivo**: Jogue no celular com joystick virtual e botões touch
- **🔔 Notificações Toast**: Sem alerts irritantes, notificações elegantes

## Instalação

1. Certifique-se de ter o Node.js instalado
2. No terminal, navegue até a pasta do jogo
3. Instale as dependências:

```bash
npm install
```

## Como Jogar

### Iniciar o Servidor

```bash
npm start
```

O servidor estará disponível em: http://localhost:3000

### Controles

**Player 1:**
- **Movimentação**: WASD (W=pular, A=esquerda, S=agachar, D=direita)
- **Socos**: J (soco leve), K (soco forte)
- **Chutes**: U (chute leve), I (chute forte)
- **Defender**: L

**Player 2 (Multiplayer Local):**
- **Movimentação**: Setas (↑=pular, ←=esquerda, ↓=agachar, →=direita)
- **Socos**: 1 (soco leve), 2 (soco forte)
- **Chutes**: 4 (chute leve), 5 (chute forte)
- **Defender**: 3

## Adicionar Personagens

1. No menu principal, clique em "CONFIGURAÇÕES"
2. Preencha os dados do personagem:
   - **Nome**: Nome do lutador
   - **Foto**: Imagem PNG transparente da cabeça (recomendado: foto recortada do rosto)
   - **Tom de Pele**: Escolha entre 6 tons de pele realistas (clara, média clara, média, morena, morena escura, negra)
   - **Cor Personalizada**: Se preferir, escolha qualquer cor customizada
   - **Gordura Corporal**: Slider de 1-10 (afeta espessura do corpo stick)
   - **Frases**: Digite uma frase por linha (serão faladas aleatoriamente durante a luta)
3. Clique em "ADICIONAR"

### Dicas para Fotos:

- Use PNG com fundo transparente para melhor resultado
- Recorte apenas o rosto/cabeça
- Tamanho recomendado: 100x100 pixels
- Pode usar sites como remove.bg para remover o fundo
- **Sem foto?** Não tem problema! O jogo gera um rosto básico automaticamente com olhos, boca e tom de pele escolhido

### Rosto Automático (sem PNG):

Quando você não adiciona uma foto, o personagem recebe:
- Cabeça com o tom de pele selecionado
- Olhos animados que olham na direção do oponente
- Boca que muda de expressão:
  - Sorriso normal quando com vida cheia
  - Boca aberta gritando durante ataques
  - Boca triste quando com pouca vida (menos de 30%)

## Modos de Jogo

### Singleplayer
Lute contra a IA do computador. A dificuldade da IA é balanceada para proporcionar desafio.

### Multiplayer Online
1. Um jogador cria uma sala e recebe um código
2. Outro jogador usa esse código para entrar
3. Ambos selecionam personagens e cenário
4. A luta começa quando ambos estão prontos

## Sistema de Combate

- **Socos Leves (J/1)**: Dano baixo, recuperação rápida
- **Socos Fortes (K/2)**: Dano médio, recuperação moderada
- **Chutes Leves (U/4)**: Dano médio, alcance maior
- **Chutes Fortes (I/5)**: Dano alto, alcance maior, recuperação lenta
- **Defesa (L/3)**: Reduz 70% do dano recebido, mas imobiliza o personagem

### Mecânicas:

- Cada ataque tem cooldown para evitar spam
- Ataques precisam estar no alcance e na direção certa
- Pular permite evitar ataques baixos
- Agachar reduz a hitbox

## Cenários

1. **Arena do Submundo**: Ambiente infernal com chamas
2. **Telhado Urbano**: Prédios da cidade ao fundo
3. **Dojo Tradicional**: Tatame japonês clássico
4. **Rua da Favela**: Casas coloridas brasileiras

## Estrutura de Arquivos

```
FightMafia/
├── index.html          # Interface principal
├── game.js             # Lógica do jogo e física
├── multiplayer.js      # Sistema WebSocket multiplayer
├── styles.css          # Estilos visuais
├── server.js           # Servidor Node.js + WebSocket
├── package.json        # Dependências
└── README.md           # Este arquivo
```

## Tecnologias Utilizadas

- **HTML5 Canvas**: Renderização dos gráficos
- **JavaScript ES6+**: Lógica do jogo
- **WebSocket (ws)**: Multiplayer em tempo real
- **Express**: Servidor web
- **LocalStorage**: Persistência de personagens customizados

## Melhorias Futuras

- Sistema de ranking online
- Mais golpes especiais
- Combos
- Itens e power-ups
- Sons e efeitos sonoros
- Músicas de fundo
- Animações mais suaves
- Mobile touch controls
- Modo torneio
- Replay de lutas

## Solução de Problemas

**O multiplayer não conecta:**
- Verifique se o servidor está rodando (`npm start`)
- Certifique-se de usar o mesmo endereço IP/porta
- Verifique o firewall

**As fotos não aparecem:**
- Use imagens PNG com fundo transparente
- Verifique o tamanho da imagem (recomendado: até 500KB)

**O jogo está lento:**
- Feche outras abas do navegador
- Use um navegador moderno (Chrome, Firefox, Edge)
- Reduza o tamanho da janela

## Créditos

Desenvolvido com Claude AI - Fight Mafia v1.0

Divirta-se lutando com seus amigos! 🥊👊🤜
