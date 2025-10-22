# Contribuindo para o Fight Mafia 🥊

Obrigado por considerar contribuir com o Fight Mafia! Este documento oferece diretrizes para tornar o processo de contribuição fácil e eficaz para todos.

## Código de Conduta

Seja respeitoso e inclusivo. Este é um projeto open source feito para diversão!

## Como Posso Contribuir?

### 🐛 Reportar Bugs

Encontrou um bug? Abra uma [issue](../../issues) com:
- Descrição clara do problema
- Passos para reproduzir
- Comportamento esperado vs atual
- Screenshots (se aplicável)
- Informações do sistema (browser, OS, mobile/desktop)

**Exemplo de issue:**
```
Título: Chutes não funcionam no Chrome mobile
Descrição: Ao tocar no botão de chute no Chrome Android 12...
```

### 💡 Sugerir Melhorias

Tem uma ideia? Abra uma [issue](../../issues) com a tag `enhancement`:
- Descrição da funcionalidade
- Por que seria útil
- Exemplos de uso
- Possível implementação (opcional)

### 🎨 Contribuir com Código

1. **Fork** o repositório
2. **Clone** seu fork:
   ```bash
   git clone https://github.com/SEU_USUARIO/fight-mafia.git
   ```
3. **Crie uma branch** para sua feature:
   ```bash
   git checkout -b feature/minha-funcionalidade
   ```
4. **Faça suas mudanças**
5. **Teste** tudo:
   - Desktop (Chrome, Firefox, Safari)
   - Mobile (Android, iOS)
   - Singleplayer e Multiplayer
6. **Commit** com mensagem clara:
   ```bash
   git commit -m "Adiciona sistema de combos"
   ```
7. **Push** para seu fork:
   ```bash
   git push origin feature/minha-funcionalidade
   ```
8. **Abra um Pull Request**

## Padrões de Código

### JavaScript
- Use ES6+ (const, let, arrow functions)
- Nomes descritivos de variáveis
- Comentários em português
- Indentação: 4 espaços

**Exemplo:**
```javascript
// BOM ✅
const calcularDano = (ataque, defesa) => {
    const danoFinal = ataque * (defesa ? 0.3 : 1.0);
    return Math.max(0, danoFinal);
};

// RUIM ❌
function c(a,d){return a*(d?.3:1)}
```

### CSS
- Classes descritivas
- Mobile-first quando possível
- Comentários para seções

**Exemplo:**
```css
/* BOM ✅ */
.action-btn {
    width: 60px;
    height: 60px;
    border-radius: 50%;
}

/* RUIM ❌ */
.btn1 { w: 60; }
```

### HTML
- Semântico
- Atributos data-* para JS
- Comentários para seções

## Estrutura do Projeto

```
fight-mafia/
├── index.html          # Interface principal
├── game.js             # Lógica core do jogo
├── mobile-controls.js  # Controles touch
├── multiplayer.js      # Sistema WebSocket
├── server.js           # Servidor Node.js
├── styles.css          # Estilos
└── docs/              # Documentação
```

## Áreas para Contribuir

### 🎯 Fácil (Good First Issue)
- Adicionar novos tons de pele
- Criar novos cenários
- Melhorar frases dos personagens
- Traduzir documentação
- Corrigir typos

### 🎯 Médio
- Adicionar efeitos visuais
- Implementar sistema de sons
- Melhorar IA
- Otimizar performance mobile
- Criar novos golpes

### 🎯 Difícil
- Sistema de combos
- Modo torneio
- Ranking online
- Replay system
- Editor de personagens avançado

## Testes

Antes de submeter PR, teste:

### Desktop
```bash
npm start
# Abra http://localhost:3000
# Teste todos os modos
```

### Mobile
```bash
# Use Chrome DevTools
# F12 > Toggle device toolbar
# Teste diferentes resoluções
```

### Multiplayer
```bash
# Abra 2 abas
# Crie sala em uma
# Entre com código na outra
# Teste sincronização
```

## Mensagens de Commit

Use commits descritivos:

**Formato:**
```
tipo: descrição curta

Descrição detalhada (opcional)
```

**Tipos:**
- `feat`: Nova funcionalidade
- `fix`: Correção de bug
- `docs`: Documentação
- `style`: Formatação, CSS
- `refactor`: Refatoração de código
- `test`: Adicionar testes
- `chore`: Tarefas gerais

**Exemplos:**
```bash
feat: adiciona sistema de combos

Implementa detecção de sequência de golpes para ativar combos especiais
```

```bash
fix: corrige bug de chutes no mobile

Os chutes não estavam registrando no touch. Ajustado evento touchend.
```

## Pull Request

Ao abrir PR, inclua:

**Checklist:**
- [ ] Código testado em desktop
- [ ] Código testado em mobile
- [ ] Sem console.errors
- [ ] Documentação atualizada
- [ ] Comentários adicionados
- [ ] Segue padrões do projeto

**Descrição:**
```markdown
## O que muda?
Adiciona sistema de super golpes

## Por que?
Para tornar o jogo mais dinâmico

## Como testar?
1. Inicie uma luta
2. Acerte 5 golpes seguidos
3. Pressione L+U juntos
4. Super golpe deve ativar
```

## Dúvidas?

- 📧 Abra uma issue com tag `question`
- 💬 Use Discussions no GitHub
- 📖 Leia o README.md completo

## Agradecimentos

Toda contribuição é valiosa! Seja código, documentação, bug reports ou sugestões.

**Contributors serão listados no README! ⭐**

---

## Roadmap

Veja o que está planejado:

### v1.3.0 - Sons e Efeitos
- [ ] Sistema de áudio
- [ ] Efeitos sonoros
- [ ] Músicas de fundo
- [ ] Vozes dos personagens

### v1.4.0 - Combos
- [ ] Detecção de sequência
- [ ] Combos especiais
- [ ] Animações de combo
- [ ] Lista de combos

### v1.5.0 - Progressão
- [ ] Sistema de níveis
- [ ] Desbloqueáveis
- [ ] Conquistas
- [ ] Ranking

### v2.0.0 - Expansão
- [ ] 12 personagens
- [ ] 8 cenários
- [ ] Modo história
- [ ] Editor completo

---

**Vamos juntos fazer o melhor jogo de luta web! 🥊**

*Fight Mafia - Open Source & Community Driven*
