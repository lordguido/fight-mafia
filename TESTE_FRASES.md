# Como Testar as Frases

## Correções Aplicadas ✅

### 1. Intervalo Reduzido
- **Antes**: 10-30 segundos entre frases
- **Agora**: 3-8 segundos entre frases
- **Primeira frase**: 2-5 segundos após início da luta

### 2. Duração da Frase
- Cada frase fica visível por **4 segundos**
- Tempo suficiente para ler

### 3. Visibilidade Melhorada
- Bolhas maiores e mais destacadas
- z-index: 100 (sempre no topo)
- Borda preta grossa (4px)
- Sombra para destacar
- `!important` no opacity para garantir

### 4. Debug Ativo
- Console.log mostra quando personagem fala
- Mensagem de erro se bolha não existir
- Log ao criar personagem com número de frases

## Como Testar

### 1. Inicie o Jogo
```bash
npm start
```

### 2. Abra o Console do Navegador
- **Chrome/Edge**: F12 > Console
- **Firefox**: F12 > Console

### 3. Jogue uma Partida
- Escolha SINGLEPLAYER
- Escolha qualquer personagem
- Inicie a luta

### 4. Observe no Console
Você deve ver mensagens como:
```
Pelox Daphine criado com 4 frases
Davi Jupiter criado com 2 frases
🗣️ Pelox Daphine: "Vixi, True e Estouro"
🗣️ Davi Jupiter: "Não falo no grupo"
🗣️ Pelox Daphine: "Madereira faliuu"
```

### 5. Observe as Bolhas na Tela
- Bolhas brancas aparecem acima de cada personagem
- Aparecem a cada 3-8 segundos
- Primeira frase em 2-5 segundos

## Frases por Personagem

### Pelox Daphine (4 frases)
- "Vixi, True e Estouro"
- "Madereira faliuu"
- "Vou chamar minha mãe"
- "Me da uma vaga na pizzaria"

### Davi Jupiter (2 frases)
- "Não falo no grupo"
- "Vem pro Bentos"

### Andre Gluglu (2 frases)
- "Mamaki"
- "Vou meter a porrada"

### Max Carandiru (2 frases)
- "Porrada!!!"
- "So to organizado a pancadaria"

### Anik Bulfalo Suado (3 frases)
- "Fala com minha escopeta"
- "Cala boca Guido"
- "Vai se foder Pelo"

### Kevencraw Jagunço (2 frases)
- "Uso Capião, é Bão"
- "Bora come cu de traveco"

## Solução de Problemas

### Frases não aparecem?
1. Abra o console (F12)
2. Veja se há logs de "🗣️"
3. Se aparecer "Bolha não encontrada", recarregue a página

### Aparece no console mas não na tela?
1. Verifique se as bolhas estão sendo criadas (inspecionar elemento)
2. Limpe o cache do navegador (Ctrl+Shift+Delete)
3. Recarregue a página (Ctrl+F5)

### Quer testar mais rápido?
Edite `game.js` linha 9-10 e coloque:
```javascript
speechMinInterval: 1000, // 1 segundo
speechMaxInterval: 3000  // 3 segundos
```

## Posição das Bolhas

- **Player 1 (esquerda)**: Top 120px, Left 80px
- **Player 2 (direita)**: Top 120px, Right 80px

Elas ficam acima dos personagens, bem visíveis!

## Estatísticas de Aparição

Com os novos valores:
- **Primeira frase**: 2-5 segundos após início
- **Próximas frases**: 3-8 segundos entre cada
- **Em 99 segundos de luta**: ~12-30 frases no total
- **Por personagem**: ~6-15 frases cada

Isso garante muitas risadas durante a luta! 😂

---

**Agora é só jogar e ver a zueira rolando!** 🎮🗣️
