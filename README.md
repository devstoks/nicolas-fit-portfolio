# 🎨 Nicolas Fitzner Portfolio

Sistema Full Stack desenvolvido para o artista **Nicolas Fitzner**, com o objetivo de apresentar seus projetos, artes e ilustrações de forma profissional. A plataforma permitirá o gerenciamento do portfólio por meio de uma área administrativa, possibilitando cadastrar, editar, organizar e publicar projetos, além de destacar trabalhos na página inicial.

> Projeto desenvolvido utilizando **Spring Boot** no back-end e **React** no front-end.

---

# 🚀 Tecnologias

## Back-end

- Java 25
- Spring Boot
- Spring MVC
- Spring Data JPA
- Bean Validation
- Maven
- MariaDB

## Front-end

- React
- Vite
- JavaScript
- HTML5
- CSS3

## Ferramentas

- IntelliJ IDEA
- VS Code
- Git
- GitHub
- Insomnia

---

# 📂 Estrutura do Projeto

```
portfolio-fit
│
├── src/                    # Back-end Spring Boot
│
├── portfolio-fit-web/      # Front-end React
│
├── pom.xml
└── README.md
```

---

# 📌 Funcionalidades

## Em desenvolvimento

- Landing Page
- Cadastro de usuários
- Comunicação Front-end ↔ API REST
- Persistência de dados no banco
- Painel administrativo
- Gerenciamento de conteúdos
- Integração com banco de dados MariaDB

---

# 📡 Arquitetura

```
React
   │
   │ HTTP (Axios / Fetch)
   ▼
Spring Boot REST API
   │
   ▼
Service
   │
   ▼
Repository
   │
   ▼
MariaDB
```

---

# 📖 Organização do Back-end

```
controller
│
├── recebe requisições HTTP

service
│
├── regras de negócio

repository
│
├── acesso ao banco de dados

domain
│
├── entidades

configuration
│
├── configurações do Spring
```

---

# 📖 Organização do Front-end

```
portfolio-fit-web
│
├── public
│
├── src
│   ├── assets
│   ├── components
│   ├── pages
│   ├── services
│   ├── hooks
│   ├── styles
│   ├── routes
│   ├── App.jsx
│   └── main.jsx
│
└── package.json
```

---

# ⚙️ Como executar

## Clone o projeto

```bash
git clone https://github.com/devstoks/nicolas-fit-portfolio.git
```

---

## Back-end

Entre na pasta do projeto:

```bash
cd portfolio-fit
```

Execute:

```bash
./mvnw spring-boot:run
```

A API ficará disponível em:

```
http://localhost:8080
```

---

## Front-end

Entre na pasta:

```bash
cd portfolio-fit-web
```

Instale as dependências:

```bash
npm install
```

Execute:

```bash
npm run dev
```

O React ficará disponível em:

```
http://localhost:5173
```

---

# 🎯 Objetivos do projeto

- Aprimorar conhecimentos em Spring Boot
- Aprender React na prática
- Desenvolver uma aplicação Full Stack completa
- Construir uma arquitetura escalável
- Integrar API REST com banco de dados
- Aplicar boas práticas de desenvolvimento

---

# 📚 Aprendizados

Durante o desenvolvimento deste projeto estão sendo estudados:

- Spring Boot
- Injeção de Dependências
- API REST
- React
- Componentização
- Hooks
- Requisições HTTP
- JPA
- Hibernate
- Banco de Dados
- Git Flow
- Arquitetura Full Stack

---

# 👨‍💻 Desenvolvedor

**Matheus Camilo Borba**

GitHub:
https://github.com/devstoks

---

# 📄 Licença

Projeto desenvolvido para fins de estudo e portfólio.
