# Como Criar o Repositório no GitHub 🚀

## Opção 1: Via Interface Web (Mais Fácil)

### Passo 1: Criar Repositório no GitHub
1. Acesse https://github.com/new
2. Preencha:
   - **Repository name**: `fight-mafia`
   - **Description**: `🥊 Jogo de luta web estilo Mortal Kombat com personagens stick customizáveis. Suporte mobile com controles touch! 📱`
   - **Public** ✅ (selecionado)
   - **NÃO** adicione README, .gitignore ou license (já temos!)
3. Clique em **"Create repository"**

### Passo 2: Conectar Repositório Local
No terminal, execute:

```bash
cd "d:\Projetos de Softwares\FightMafia"
git remote add origin https://github.com/SEU_USUARIO/fight-mafia.git
git branch -M main
git push -u origin main
```

⚠️ **Substitua `SEU_USUARIO` pelo seu username do GitHub!**

---

## Opção 2: Via GitHub CLI (gh)

Se você tiver o GitHub CLI instalado:

```bash
cd "d:\Projetos de Softwares\FightMafia"
gh repo create fight-mafia --public --source=. --description="🥊 Jogo de luta web estilo Mortal Kombat com personagens stick customizáveis. Suporte mobile com controles touch! 📱" --push
```

---

## Opção 3: Comandos Manuais Completos

```bash
# 1. Ir para a pasta do projeto
cd "d:\Projetos de Softwares\FightMafia"

# 2. Verificar status
git status

# 3. Adicionar remote (APÓS criar repo no GitHub)
git remote add origin https://github.com/SEU_USUARIO/fight-mafia.git

# 4. Verificar branch
git branch -M main

# 5. Push inicial
git push -u origin main
```

---

## Verificar Sucesso ✅

Após o push, acesse:
```
https://github.com/SEU_USUARIO/fight-mafia
```

Você deve ver:
- ✅ 16 arquivos
- ✅ README.md renderizado
- ✅ Descrição do projeto
- ✅ Commits visíveis

---

## Configurar GitHub Pages (Opcional)

Para hospedar o jogo gratuitamente:

1. Vá em **Settings** > **Pages**
2. Source: **Deploy from a branch**
3. Branch: **main** / folder: **/ (root)**
4. Clique em **Save**
5. Aguarde 1-2 minutos
6. Acesse: `https://SEU_USUARIO.github.io/fight-mafia`

⚠️ **Nota**: O multiplayer não funcionará no GitHub Pages (precisa do servidor Node.js)

---

## Adicionar Topics/Tags

No repositório, clique em ⚙️ (Settings) e adicione topics:
- `game`
- `fighting-game`
- `canvas`
- `javascript`
- `multiplayer`
- `websocket`
- `mobile-game`
- `responsive`
- `stick-figures`

---

## README Badges (Opcional)

Adicione no topo do README.md:

```markdown
![GitHub](https://img.shields.io/github/license/SEU_USUARIO/fight-mafia)
![GitHub stars](https://img.shields.io/github/stars/SEU_USUARIO/fight-mafia)
![GitHub forks](https://img.shields.io/github/forks/SEU_USUARIO/fight-mafia)
![GitHub issues](https://img.shields.io/github/issues/SEU_USUARIO/fight-mafia)
```

---

## Problemas Comuns

### "Remote already exists"
```bash
git remote remove origin
git remote add origin https://github.com/SEU_USUARIO/fight-mafia.git
```

### "Authentication failed"
Configure suas credenciais do Git:
```bash
git config --global user.name "Seu Nome"
git config --global user.email "seu@email.com"
```

Ou use Personal Access Token:
https://github.com/settings/tokens

### "Permission denied"
Use HTTPS ao invés de SSH, ou configure SSH keys:
https://docs.github.com/en/authentication/connecting-to-github-with-ssh

---

## Estrutura Final do Repositório

```
fight-mafia/
├── .gitignore
├── CHANGELOG.md
├── GUIA_TONS_DE_PELE.md
├── MOBILE_GUIDE.md
├── PERSONAGENS.md
├── README.md
├── TESTE_FRASES.md
├── game.js
├── index.html
├── mobile-controls.js
├── multiplayer.js
├── package.json
├── server.js
├── styles.css
└── test.html
```

---

## Próximos Passos

Após criar o repositório:

1. ✅ Adicione um **LICENSE** (recomendo MIT)
2. ✅ Configure **Issues** para reportar bugs
3. ✅ Ative **Discussions** para comunidade
4. ✅ Adicione **Contributing Guidelines**
5. ✅ Configure **GitHub Actions** para CI/CD

---

## Compartilhar

Depois de publicado, compartilhe:
- 📱 Twitter/X
- 💬 Discord
- 📘 Facebook
- 🎮 Reddit (r/gamedev, r/WebGames)
- 📝 Dev.to

**Link do repo**: `https://github.com/SEU_USUARIO/fight-mafia`

---

🎉 **Repositório pronto para o mundo ver!** 🥊

*Fight Mafia - Open Source Fighting Game*
