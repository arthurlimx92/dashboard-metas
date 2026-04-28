# 🚀 Dashboard de Metas Pessoais

Aplicação **full stack** para gerenciamento de metas pessoais, permitindo criar e visualizar objetivos de forma simples e intuitiva.

🔗 **Acesse o projeto:**
👉 https://arthurlimx92.github.io/dashboard-metas/

---

## 🧠 Sobre o projeto

Este projeto foi desenvolvido com o objetivo de praticar e consolidar conhecimentos em desenvolvimento **frontend + backend**, incluindo deploy em produção.

A aplicação permite:

* Criar metas pessoais
* Visualizar metas cadastradas
* Comunicação com API via requisições HTTP

---

## ⚙️ Tecnologias utilizadas

### Frontend

* HTML5
* Tailwind
* JavaScript (Vanilla)

### Backend

* Node.js
* Express

### Deploy

* Frontend: GitHub Pages
* Backend: Render

---

## 🔗 Integração

O frontend se comunica com o backend através de uma API REST:

* `GET /metas` → lista todas as metas
* `POST /metas` → cria uma nova meta

---

## 📁 Estrutura do projeto

```
/
├── index.html
├── style.css
├── script.js
└── backend/
    ├── server.js
    ├── package.json
```

---

## ▶️ Como rodar localmente

### 1. Clonar o repositório

```bash
git clone https://github.com/arthurlimx92/dashboard-metas.git
```

### 2. Acessar o backend

```bash
cd backend
npm install
npm start
```

### 3. Abrir o frontend

Basta abrir o arquivo `index.html` no navegador.

---

## ⚠️ Observações

* As metas são armazenadas em memória (não há banco de dados)
* Os dados são perdidos quando o servidor reinicia
* Projeto focado em aprendizado e estrutura full stack

---

## 🚀 Melhorias futuras

* Integração com banco de dados (MongoDB)
* Sistema de autenticação (login)
* Metas por usuário
* Dashboard com métricas e progresso
* UI/UX mais avançado

---

## 👨‍💻 Autor

Desenvolvido por **Arthur Lima**
🔗 https://github.com/arthurlimx92

---

## ⭐ Contribuição

Sinta-se à vontade para abrir issues ou enviar pull requests!
