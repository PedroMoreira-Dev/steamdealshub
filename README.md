# SteamDealsHub

Site estático em HTML + CSS + JavaScript puros, com promoções da Steam em reais (BRL).

## 🖥 Preview do Projeto
###  Video Sobre o Site
![video](./video/video0.gif)

###  Tela do home
![Home](./video/print1.png)

###  Tela das Promoções
![Promo](./video/print2.png)

### Informações do Jogo
![Jogos](./video/print3.png)

### Detalhes do jogo
![Detalhes](./video/print4.png)






## Estrutura

```
steamdealshub/
├── index.html          # Página inicial com destaques
├── deals.html          # Lista completa com filtros
├── game.html           # Detalhes do jogo (?id=APPID)
├── favorites.html      # Seus jogos favoritos
├── login.html          # Login demo (localStorage)
├── css/
│   └── styles.css      # Todo o tema visual
└── js/
    ├── steam.js        # Núcleo: API Steam + favoritos
    ├── home.js
    ├── deals.js
    ├── game.js
    ├── favorites.js
    └── login.js
```

## Como rodar localmente

A API da Steam não permite CORS direto, então usamos o proxy público
`https://corsproxy.io`. Por causa disso, **abra o site por um servidor local**
(não por duplo clique no `index.html`, que usaria `file://`).

### Opção 1 — Python (mais simples)

Dentro da pasta do projeto:

```bash
python3 -m http.server 8000
```

Depois abra: <http://localhost:8000>

### Opção 2 — Node.js

```bash
npx serve .
```

### Opção 3 — VS Code

Instale a extensão **Live Server** e clique em "Go Live".

## Notas

- Favoritos ficam salvos no `localStorage` do seu navegador.
- O "Histórico de Preços" na tela do jogo é uma **estimativa** gerada a
  partir do preço atual (Steam não expõe histórico oficial).
- Se quiser trocar o proxy CORS, edite a constante `CORS_PROXY` em
  `js/steam.js`.
