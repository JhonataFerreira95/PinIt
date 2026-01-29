# Documentação Completa - PIN IT

Esta documentação fornece uma visão completa do sistema PIN IT, incluindo requisitos, arquitetura, funcionalidades, estrutura do projeto, API, banco de dados, testes e procedimentos de deploy e manutenção.

## Índice

1. [Visão Geral](#visão-geral)
2. [Levantamento de Requisitos](#levantamento-de-requisitos)
3. [Arquitetura e Tecnologias](#arquitetura-e-tecnologias)
4. [Ambiente de Desenvolvimento](#ambiente-de-desenvolvimento)
5. [Funcionalidades](#funcionalidades)
6. [Estrutura do Projeto](#estrutura-do-projeto)
7. [API e Endpoints](#api-e-endpoints)
8. [Banco de Dados](#banco-de-dados)
9. [Sistema de Testes](#sistema-de-testes)
10. [Deploy e Produção](#deploy-e-produção)

---

## Visão Geral

Esta seção apresenta uma visão geral do sistema PIN IT, seus objetivos principais e características fundamentais.

**PIN IT** é um sistema de gerenciamento de pins geolocalizados que permite a criação, visualização e interação com pontos de interesse em um mapa interativo. O sistema suporta dois tipos de usuários: **Usuários Comuns** e **Corporações**, cada um com permissões e funcionalidades específicas.

### Objetivo do Sistema

Permitir que corporações criem e gerenciem pins geolocalizados, enquanto usuários comuns podem visualizar, comentar e avaliar esses pins através de um sistema de karma (like/dislike).

### Principais Características

- Sistema de autenticação com JWT
- Gestão de pins geolocalizados
- Sistema de comentários
- Sistema de karma (avaliação positiva/negativa)
- Interface web interativa com mapas
- API REST completa
- Testes automatizados com cobertura de código

---

## Levantamento de Requisitos

Esta seção detalha todos os requisitos funcionais e não funcionais do sistema, especificando o que o sistema deve fazer e quais são as características de qualidade esperadas.

### Requisitos Funcionais

#### RF01 - Autenticação e Autorização
- **RF01.1**: Sistema deve permitir cadastro de usuários comuns
- **RF01.2**: Sistema deve permitir cadastro de corporações
- **RF01.3**: Sistema deve autenticar usuários via email e senha
- **RF01.4**: Sistema deve autenticar corporações via email e senha
- **RF01.5**: Sistema deve gerar tokens JWT para sessões autenticadas
- **RF01.6**: Sistema deve proteger rotas que requerem autenticação

#### RF02 - Gestão de Pins
- **RF02.1**: Corporações devem poder criar pins geolocalizados
- **RF02.2**: Usuários comuns devem poder criar pins geolocalizados
- **RF02.3**: Sistema deve armazenar coordenadas geográficas (latitude/longitude)
- **RF02.4**: Sistema deve permitir definir título, descrição e categoria do pin
- **RF02.5**: Sistema deve permitir ativar/desativar pins
- **RF02.6**: Sistema deve permitir listar todos os pins ativos
- **RF02.7**: Sistema deve permitir buscar pins por localização (raio)
- **RF02.8**: Sistema deve permitir filtrar pins por categoria e status
- **RF02.9**: Corporações devem poder atualizar seus próprios pins
- **RF02.10**: Corporações devem poder deletar seus próprios pins

#### RF03 - Sistema de Comentários
- **RF03.1**: Usuários comuns devem poder comentar em pins
- **RF03.2**: Corporações devem poder comentar em pins
- **RF03.3**: Sistema deve armazenar data/hora do comentário
- **RF03.4**: Sistema deve permitir listar comentários de um pin
- **RF03.5**: Sistema deve permitir atualizar comentários próprios
- **RF03.6**: Sistema deve permitir deletar comentários próprios

#### RF04 - Sistema de Karma
- **RF04.1**: Usuários comuns devem poder votar (like/dislike) em pins
- **RF04.2**: Corporações devem poder votar (like/dislike) em pins
- **RF04.3**: Usuários devem poder votar em corporações
- **RF04.4**: Sistema deve permitir votar em comentários
- **RF04.5**: Sistema deve atualizar voto existente ao invés de criar duplicado
- **RF04.6**: Sistema deve calcular estatísticas de karma (positivos, negativos, total)

#### RF05 - Interface Web
- **RF05.1**: Sistema deve exibir mapa interativo com pins
- **RF05.2**: Sistema deve permitir criar pins clicando no mapa
- **RF05.3**: Sistema deve exibir detalhes do pin em modal
- **RF05.4**: Sistema deve permitir filtrar pins por categoria
- **RF05.5**: Sistema deve exibir comentários e karma de cada pin

### Requisitos Não Funcionais

#### RNF01 - Performance
- Sistema deve responder requisições em menos de 2 segundos
- Sistema deve suportar múltiplas requisições simultâneas

#### RNF02 - Segurança
- Senhas devem ser armazenadas com hash (bcrypt)
- Tokens JWT devem expirar após período configurável
- API deve validar entrada de dados

#### RNF03 - Disponibilidade
- Sistema deve estar disponível 24/7
- Sistema deve ter mecanismo de recuperação de erros

#### RNF04 - Escalabilidade
- Arquitetura deve permitir escalar horizontalmente
- Banco de dados deve suportar crescimento de dados

#### RNF05 - Testabilidade
- Código deve ter cobertura de testes mínima de 60%
- Testes devem ser executáveis independentemente

---

## Arquitetura e Tecnologias

Esta seção descreve a arquitetura do sistema, as tecnologias utilizadas, padrões de design aplicados e o fluxo de requisições através das camadas da aplicação.

### Stack Tecnológico

#### Backend
- **Node.js** (v18+) - Runtime JavaScript
- **Express.js** (v4.18.2) - Framework web
- **PostgreSQL** (v12+) - Banco de dados relacional
- **JWT** (jsonwebtoken v9.0.2) - Autenticação
- **bcryptjs** (v2.4.3) - Hash de senhas
- **CORS** (v2.8.5) - Cross-Origin Resource Sharing
- **dotenv** (v16.3.1) - Gerenciamento de variáveis de ambiente

#### Frontend
- **HTML5** - Estrutura
- **CSS3** - Estilização
- **JavaScript (ES6+)** - Lógica
- **Leaflet.js** - Biblioteca de mapas interativos

#### Testes
- **Jest** (v29.7.0) - Framework de testes
- **Supertest** (v6.3.3) - Testes de API HTTP

#### Ferramentas de Desenvolvimento
- **Nodemon** (v3.0.2) - Auto-reload em desenvolvimento
- **PM2** - Gerenciador de processos em produção
- **Nginx** - Servidor web reverso e proxy

### Arquitetura do Sistema

```
┌─────────────────┐
│   Frontend      │
│  (HTML/CSS/JS)  │
│   + Leaflet     │
└────────┬────────┘
         │ HTTP/REST
         │
┌────────▼────────┐
│   Nginx         │
│  (Reverse Proxy)│
└────────┬────────┘
         │
┌────────▼────────┐
│   Node.js API   │
│   (Express)     │
└────────┬────────┘
         │
┌────────▼────────┐
│   PostgreSQL    │
│   (Database)    │
└─────────────────┘
```

### Padrões de Arquitetura

- **MVC (Model-View-Controller)**: Separação de responsabilidades
- **RESTful API**: Endpoints seguindo padrões REST
- **Repository Pattern**: Models abstraem acesso ao banco
- **Middleware Pattern**: Interceptação de requisições

### Fluxo de Requisição

Diagrama do fluxo de uma requisição HTTP:

```mermaid
sequenceDiagram
    participant C as Cliente<br/>(Frontend)
    participant N as Nginx<br/>(Reverse Proxy)
    participant S as Express Server
    participant A as Auth Middleware
    participant R as Routes
    participant Ctrl as Controller
    participant M as Model
    participant DB as PostgreSQL

    C->>N: HTTP Request
    N->>S: Proxy Request
    S->>A: Verifica Autenticação<br/>(se rota protegida)
    
    alt Token Válido ou Rota Pública
        A->>R: Roteia para endpoint
        R->>Ctrl: Chama controller
        Ctrl->>M: Chama model
        M->>DB: Query SQL
        DB-->>M: Resultado
        M-->>Ctrl: Dados processados
        Ctrl-->>R: Response JSON
        R-->>S: Response
        S-->>N: Response
        N-->>C: HTTP Response
    else Token Inválido
        A-->>S: 401 Unauthorized
        S-->>N: Error Response
        N-->>C: HTTP 401
    end
```

---

## Ambiente de Desenvolvimento

Esta seção fornece instruções detalhadas para configurar o ambiente de desenvolvimento, incluindo instalação de dependências, configuração de variáveis de ambiente, inicialização do banco de dados e informações sobre a infraestrutura utilizada (PostgreSQL, Nginx, PM2).

### Pré-requisitos

- **Node.js** v18 ou superior
- **PostgreSQL** v12 ou superior
- **NPM** ou **Yarn**
- **Git**
- **VPN** (para acesso ao banco de dados em ambiente de desenvolvimento)

### Configuração do Ambiente

#### 1. Clonar Repositório
```bash
git clone <url-do-repositorio>
cd "Projeto Valerio"
```

#### 2. Instalar Dependências
```bash
npm install
```

#### 3. Configurar Variáveis de Ambiente

Copie o arquivo de exemplo:
```bash
cp env.example .env
```

Edite o arquivo `.env` com suas configurações:

```env
# Servidor
PORT=3000

# Banco de Dados PostgreSQL
DB_HOST=seu_host_postgres
DB_PORT=5432
DB_USER=seu_usuario
DB_PASSWORD=sua_senha
DB_NAME=nome_do_banco

# JWT
JWT_SECRET=sua_chave_secreta_jwt_aqui
JWT_EXPIRES_IN=24h

# Ambiente
NODE_ENV=development
```

**IMPORTANTE**: Em ambiente de desenvolvimento, é necessário:
- **Conectar à VPN** antes de acessar o banco de dados
- Configurar `DB_HOST` com o endereço do servidor PostgreSQL acessível via VPN
- Verificar credenciais de acesso ao banco

#### 4. Inicializar Banco de Dados

**Primeira vez (banco novo):**
```bash
npm run init-db
```

**Banco existente (aplicar migrações):**
```bash
npm run migrate
```

**Popular com dados de exemplo (opcional):**
```bash
npm run seed
```

#### 5. Iniciar Servidor de Desenvolvimento

```bash
npm run dev
```

O servidor estará disponível em `http://localhost:3000`

### Infraestrutura de Desenvolvimento

#### PostgreSQL
- Banco de dados relacional principal
- Acesso via VPN em ambiente de desenvolvimento
- Porta padrão: 5432
- Suporta transações ACID
- Índices para otimização de queries

#### Nginx (Produção/Staging)
- Servidor web reverso
- Proxy reverso para API Node.js
- Balanceamento de carga (se múltiplas instâncias)
- SSL/TLS termination
- Cache de arquivos estáticos

#### PM2 (Produção)
- Gerenciador de processos Node.js
- Auto-restart em caso de falha
- Logs centralizados
- Monitoramento de recursos
- Cluster mode para múltiplas instâncias

**Comandos PM2:**
```bash
# Iniciar aplicação
pm2 start src/server.js --name pinit-api

# Parar aplicação
pm2 stop pinit-api

# Reiniciar aplicação
pm2 restart pinit-api

# Ver logs
pm2 logs pinit-api

# Monitorar
pm2 monit

# Salvar configuração
pm2 save

# Iniciar na inicialização do sistema
pm2 startup
```

---

## Funcionalidades

Esta seção descreve em detalhes todas as funcionalidades do sistema, organizadas por módulos principais: autenticação, gestão de pins, sistema de comentários, sistema de karma e interface web.

### 1. Autenticação e Autorização

#### Cadastro de Usuário
- Campos: nome, email, senha
- Validação de email único
- Hash de senha com bcrypt
- Retorno de token JWT após cadastro

#### Cadastro de Corporação
- Campos: nome, email, senha, CNPJ
- Validação de email e CNPJ únicos
- Hash de senha com bcrypt
- Retorno de token JWT após cadastro

#### Login
- Login de usuário: email + senha
- Login de corporação: email + senha
- Geração de token JWT válido por 24h
- Retorno de dados do usuário/corporação

#### Proteção de Rotas
- Middleware de autenticação JWT
- Validação de token em rotas protegidas
- Extração de informações do usuário do token

### 2. Gestão de Pins

#### Criar Pin
- Coordenadas geográficas (latitude, longitude)
- Título (obrigatório)
- Descrição (opcional)
- Categoria
- Status (ativo/inativo)
- Criador: usuário ou corporação

#### Listar Pins
- Lista todos os pins ativos
- Filtros: categoria, status, criador
- Ordenação por data de criação
- Inclusão de dados do criador (nome, email)

#### Buscar Pin por Localização
- Parâmetros: latitude, longitude, raio
- Cálculo de distância geográfica
- Retorno de pins dentro do raio especificado

#### Atualizar Pin
- Apenas o criador pode atualizar
- Campos atualizáveis: título, descrição, categoria, status
- Validação de permissões

#### Deletar Pin
- Apenas o criador pode deletar
- Deleção em cascata de comentários e karma relacionados

### 3. Sistema de Comentários

#### Criar Comentário
- Texto do comentário
- Associação a um pin
- Criador: usuário ou corporação
- Data/hora automática

#### Listar Comentários
- Comentários de um pin específico
- Comentários de um usuário específico
- Comentários de uma corporação específica
- Ordenação por data (mais recentes primeiro)
- Inclusão de dados do criador

#### Atualizar Comentário
- Apenas o criador pode atualizar
- Atualização do texto do comentário

#### Deletar Comentário
- Apenas o criador pode deletar
- Deleção em cascata de karma relacionado

### 4. Sistema de Karma

#### Criar/Atualizar Voto
- Voto positivo (like) ou negativo (dislike)
- Alvo: pin, comentário ou corporação
- Votante: usuário ou corporação
- Atualização automática se voto já existe

#### Estatísticas de Karma
- Total de votos positivos
- Total de votos negativos
- Total geral de votos
- Cálculo por pin, comentário ou corporação

#### Listar Votos
- Votos de um pin específico
- Votos de uma corporação específica
- Votos de um comentário específico
- Inclusão de dados do votante

### 5. Interface Web

#### Mapa Interativo
- Visualização de mapa usando Leaflet
- Marcadores para cada pin ativo
- Popup com informações básicas do pin
- Modal com detalhes completos

#### Criação de Pins
- Clique no mapa para definir localização
- Formulário para preencher dados
- Validação de campos obrigatórios
- Feedback visual de sucesso/erro

#### Visualização de Pins
- Lista de pins com filtros
- Detalhes: título, descrição, categoria, criador
- Comentários do pin
- Estatísticas de karma

#### Interação
- Comentar em pins (usuários)
- Votar em pins (like/dislike)
- Filtrar por categoria
- Buscar por localização

---

## Estrutura do Projeto

Esta seção apresenta a organização completa dos arquivos e diretórios do projeto, incluindo diagramas da arquitetura do backend e descrição detalhada de cada componente.

```
Projeto Valerio/
├── src/
│   ├── __tests__/              # Testes automatizados
│   │   ├── helpers/
│   │   │   └── database.js      # Helpers para testes
│   │   ├── auth.controller.test.js
│   │   ├── usuario.controller.test.js
│   │   ├── Usuario.model.test.js
│   │   ├── Corporacao.model.test.js
│   │   ├── Pin.model.test.js
│   │   ├── Comentario.model.test.js
│   │   └── Karma.model.test.js
│   ├── config/
│   │   ├── database.js          # Configuração do banco
│   │   ├── initDatabase.js     # Script de inicialização
│   │   ├── migrateDatabase.js   # Script de migração
│   │   └── seedDatabase.js     # Script de seed
│   ├── controllers/
│   │   ├── authController.js    # Autenticação
│   │   ├── usuarioController.js # CRUD usuários
│   │   ├── corporacaoController.js # CRUD corporações
│   │   ├── pinController.js     # CRUD pins
│   │   ├── comentarioController.js # CRUD comentários
│   │   └── karmaController.js   # CRUD karma
│   ├── models/
│   │   ├── Usuario.js           # Model usuário
│   │   ├── Corporacao.js        # Model corporação
│   │   ├── Pin.js               # Model pin
│   │   ├── Comentario.js        # Model comentário
│   │   └── Karma.js             # Model karma
│   ├── routes/
│   │   ├── authRoutes.js        # Rotas de autenticação
│   │   ├── usuarioRoutes.js    # Rotas de usuários
│   │   ├── corporacaoRoutes.js # Rotas de corporações
│   │   ├── pinRoutes.js         # Rotas de pins
│   │   ├── comentarioRoutes.js  # Rotas de comentários
│   │   └── karmaRoutes.js      # Rotas de karma
│   ├── middleware/
│   │   ├── auth.js              # Middleware de autenticação
│   │   └── errorHandler.js      # Tratamento de erros
│   └── server.js                # Arquivo principal
├── frontend/
│   ├── index.html               # Página principal
│   ├── styles.css               # Estilos
│   ├── app.js                   # Inicialização
│   ├── config.js                # Configurações
│   ├── auth.js                  # Autenticação
│   ├── map.js                   # Mapa Leaflet
│   ├── pins.js                  # Gerenciamento de pins
│   ├── comments.js              # Comentários
│   └── karma.js                 # Sistema de karma
├── coverage/                    # Relatórios de cobertura
├── node_modules/                # Dependências
├── .env                         # Variáveis de ambiente
├── .env.example                 # Exemplo de .env
├── .gitignore                   # Arquivos ignorados pelo git
├── package.json                 # Dependências e scripts
├── jest.config.js               # Configuração do Jest
├── README.md                    # Documentação básica
├── DOCUMENTACAO_COMPLETA.md     # Esta documentação
├── COMANDOS_TESTES.md           # Guia de testes
├── TESTES.md                    # Documentação de testes
└── EXEMPLOS_API.md              # Exemplos de uso da API
```

### Estrutura do Back-End

Diagrama da arquitetura do backend:

```mermaid
graph TB
    subgraph "Cliente"
        A[Frontend<br/>HTML/CSS/JS]
    end
    
    subgraph "Servidor Web"
        B[Nginx<br/>Reverse Proxy]
    end
    
    subgraph "API Node.js"
        C[server.js<br/>Express App]
        
        subgraph "Middleware"
            D[auth.js<br/>Autenticação JWT]
            E[errorHandler.js<br/>Tratamento de Erros]
        end
        
        subgraph "Routes"
            F[authRoutes.js]
            G[usuarioRoutes.js]
            H[corporacaoRoutes.js]
            I[pinRoutes.js]
            J[comentarioRoutes.js]
            K[karmaRoutes.js]
        end
        
        subgraph "Controllers"
            L[authController.js]
            M[usuarioController.js]
            N[corporacaoController.js]
            O[pinController.js]
            P[comentarioController.js]
            Q[karmaController.js]
        end
        
        subgraph "Models"
            R[Usuario.js]
            S[Corporacao.js]
            T[Pin.js]
            U[Comentario.js]
            V[Karma.js]
        end
        
        subgraph "Config"
            W[database.js<br/>Pool Connection]
            X[initDatabase.js]
            Y[migrateDatabase.js]
        end
    end
    
    subgraph "Banco de Dados"
        Z[(PostgreSQL<br/>Database)]
    end
    
    A -->|HTTP Requests| B
    B -->|Proxy| C
    C --> D
    C --> E
    C --> F
    C --> G
    C --> H
    C --> I
    C --> J
    C --> K
    
    F --> L
    G --> M
    H --> N
    I --> O
    J --> P
    K --> Q
    
    L --> R
    L --> S
    M --> R
    N --> S
    O --> T
    P --> U
    Q --> V
    
    R --> W
    S --> W
    T --> W
    U --> W
    V --> W
    
    W --> Z
    X --> Z
    Y --> Z
    
    style A fill:#e1f5ff
    style B fill:#fff4e1
    style C fill:#e8f5e9
    style Z fill:#f3e5f5
```

### Descrição dos Diretórios

#### `src/`
Contém todo o código-fonte do backend.

#### `src/__tests__/`
Testes automatizados organizados por funcionalidade.

#### `src/config/`
Configurações e scripts de inicialização do banco de dados.

#### `src/controllers/`
Lógica de negócio e tratamento de requisições HTTP.

#### `src/models/`
Abstração de acesso ao banco de dados (Repository Pattern).

#### `src/routes/`
Definição de rotas e associação com controllers.

#### `src/middleware/`
Interceptadores de requisições (autenticação, tratamento de erros).

#### `frontend/`
Interface web do sistema.

---

## API e Endpoints

Esta seção documenta todos os endpoints da API REST, incluindo métodos HTTP, parâmetros de requisição, exemplos de payload, respostas esperadas e códigos de status HTTP.

### Base URL
```
http://localhost:3000/api
```

### Autenticação

Todas as rotas protegidas requerem o header:
```
Authorization: Bearer <token_jwt>
```

### Endpoints

#### Autenticação

##### `POST /api/auth/usuario`
Login de usuário comum.

**Request:**
```json
{
  "emailUsuario": "usuario@email.com",
  "senhaUsuario": "senha123"
}
```

**Response (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "usuario": {
    "id": 1,
    "nome": "João Silva",
    "email": "usuario@email.com"
  }
}
```

##### `POST /api/auth/corporacao`
Login de corporação.

**Request:**
```json
{
  "emailCoporacao": "empresa@email.com",
  "senhaCorporacao": "senha123"
}
```

**Response (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "corporacao": {
    "id": 1,
    "nome": "Empresa XYZ",
    "email": "empresa@email.com",
    "cnpj": "12.345.678/0001-90"
  }
}
```

#### Usuários

##### `POST /api/usuarios`
Criar novo usuário (público).

**Request:**
```json
{
  "nomeUsuario": "João Silva",
  "emailUsuario": "joao@email.com",
  "senhaUsuario": "senha123"
}
```

##### `GET /api/usuarios`
Listar todos os usuários (protegido).

##### `GET /api/usuarios/:id`
Buscar usuário por ID (protegido).

##### `PUT /api/usuarios/:id`
Atualizar usuário (protegido).

##### `DELETE /api/usuarios/:id`
Deletar usuário (protegido).

#### Corporações

##### `POST /api/corporacoes`
Criar nova corporação (público).

**Request:**
```json
{
  "nomeCorporacao": "Empresa XYZ",
  "emailCoporacao": "empresa@email.com",
  "senhaCorporacao": "senha123",
  "cnpjCoporacao": "12.345.678/0001-90"
}
```

##### `GET /api/corporacoes`
Listar todas as corporações (protegido).

##### `GET /api/corporacoes/:id`
Buscar corporação por ID (protegido).

##### `PUT /api/corporacoes/:id`
Atualizar corporação (protegido).

##### `DELETE /api/corporacoes/:id`
Deletar corporação (protegido).

#### Pins

##### `GET /api/pins`
Listar todos os pins (público).

**Query Parameters:**
- `categoria`: Filtrar por categoria
- `status`: Filtrar por status (true/false)
- `idCorporacao`: Filtrar por corporação
- `idUsuario`: Filtrar por usuário

##### `GET /api/pins/location`
Buscar pins por localização (público).

**Query Parameters:**
- `latitude`: Latitude do ponto central
- `longitude`: Longitude do ponto central
- `radius`: Raio em graus (padrão: 0.01)

##### `GET /api/pins/:id`
Buscar pin por ID (público).

##### `POST /api/pins`
Criar novo pin (protegido).

**Request:**
```json
{
  "latitudePin": "-23.5505",
  "longitudePin": "-46.6333",
  "tituloPin": "Parque Ibirapuera",
  "descricaoPin": "Um dos principais parques de São Paulo",
  "categoriaPin": "Parque",
  "statusPin": true,
  "idCorporacao": 1
}
```

##### `PUT /api/pins/:id`
Atualizar pin (protegido - apenas criador).

##### `DELETE /api/pins/:id`
Deletar pin (protegido - apenas criador).

#### Comentários

##### `GET /api/comentarios`
Listar todos os comentários (público).

##### `GET /api/comentarios/pin/:idPin`
Listar comentários de um pin (público).

##### `GET /api/comentarios/usuario/:idUsuario`
Listar comentários de um usuário (público).

##### `GET /api/comentarios/:id`
Buscar comentário por ID (público).

##### `POST /api/comentarios`
Criar novo comentário (protegido).

**Request:**
```json
{
  "idPin": 1,
  "idUsuario": 1,
  "usuarioComentario": "Ótimo lugar para passear!"
}
```

##### `PUT /api/comentarios/:id`
Atualizar comentário (protegido - apenas criador).

##### `DELETE /api/comentarios/:id`
Deletar comentário (protegido - apenas criador).

#### Karma

##### `GET /api/karma/stats`
Estatísticas de karma (público).

**Query Parameters:**
- `idPin`: Estatísticas de um pin
- `IdCorporacao`: Estatísticas de uma corporação
- `idComentario`: Estatísticas de um comentário

**Response:**
```json
{
  "positivos": 10,
  "negativos": 2,
  "total": 12
}
```

##### `GET /api/karma/pin/:idPin`
Listar votos de um pin (público).

##### `GET /api/karma/corporacao/:IdCorporacao`
Listar votos de uma corporação (público).

##### `POST /api/karma`
Criar/atualizar voto (protegido).

**Request:**
```json
{
  "idUsuario": 1,
  "idPin": 1,
  "voteKarma": true
}
```

##### `DELETE /api/karma/:id`
Deletar voto (protegido).

### Códigos de Status HTTP

- `200` - Sucesso
- `201` - Criado com sucesso
- `400` - Requisição inválida
- `401` - Não autenticado
- `403` - Não autorizado
- `404` - Não encontrado
- `409` - Conflito (ex: email duplicado)
- `500` - Erro interno do servidor

---

## Banco de Dados

Esta seção descreve a estrutura completa do banco de dados PostgreSQL, incluindo diagramas de relacionamento (ER), detalhamento de todas as tabelas, campos, tipos de dados, constraints, índices e relacionamentos entre entidades.

### PostgreSQL

Sistema utiliza PostgreSQL como banco de dados relacional principal.

### Estrutura das Tabelas

#### Tabela: `Usuario`

Armazena informações dos usuários comuns do sistema.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `idUsuario` | INTEGER (PK) | Identificador único |
| `nomeUsuario` | VARCHAR(255) | Nome do usuário |
| `emailUsuario` | VARCHAR(255) UNIQUE | Email único do usuário |
| `senhaUsuario` | VARCHAR(255) | Senha hasheada (bcrypt) |

#### Tabela: `Corporacao`

Armazena informações das corporações.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `idCorporacao` | INTEGER (PK) | Identificador único |
| `nomeCorporacao` | VARCHAR(255) | Nome da corporação |
| `emailCoporacao` | VARCHAR(255) UNIQUE | Email único da corporação |
| `senhaCorporacao` | VARCHAR(255) | Senha hasheada (bcrypt) |
| `cnpjCoporacao` | VARCHAR(18) UNIQUE | CNPJ único da corporação |

#### Tabela: `Pin`

Armazena os pins geolocalizados.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `idPin` | INTEGER (PK) | Identificador único |
| `latitudePin` | DECIMAL(10,8) | Latitude da localização |
| `longitudePin` | DECIMAL(11,8) | Longitude da localização |
| `tituloPin` | VARCHAR(255) | Título do pin |
| `descricaoPin` | TEXT | Descrição do pin |
| `categoriaPin` | VARCHAR(100) | Categoria do pin |
| `statusPin` | BOOLEAN | Status ativo/inativo |
| `dataCriacaoPin` | TIMESTAMP | Data de criação |
| `idCorporacao` | INTEGER (FK) | Referência à corporação (opcional) |
| `idUsuario` | INTEGER (FK) | Referência ao usuário (opcional) |

**Constraint**: Um pin deve ter `idCorporacao` OU `idUsuario`, mas não ambos.

#### Tabela: `Comentario`

Armazena comentários nos pins.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `idComentario` | INTEGER (PK) | Identificador único |
| `idPin` | INTEGER (FK) | Referência ao pin |
| `idUsuario` | INTEGER (FK) | Referência ao usuário (opcional) |
| `idCorporacao` | INTEGER (FK) | Referência à corporação (opcional) |
| `usuarioComentario` | TEXT | Texto do comentário |
| `dataComentario` | TIMESTAMP | Data do comentário |

**Constraint**: Um comentário deve ter `idUsuario` OU `idCorporacao`, mas não ambos.

#### Tabela: `Karma`

Armazena os votos de karma.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `idKarma` | INTEGER (PK) | Identificador único |
| `idUsuario` | INTEGER (FK) | Referência ao usuário votante (opcional) |
| `idCorporacaoVotante` | INTEGER (FK) | Referência à corporação votante (opcional) |
| `IdCorporacao` | INTEGER (FK) | Referência à corporação alvo (opcional) |
| `idPin` | INTEGER (FK) | Referência ao pin alvo (opcional) |
| `idComentario` | INTEGER (FK) | Referência ao comentário alvo (opcional) |
| `voteKarma` | BOOLEAN | Voto positivo (true) ou negativo (false) |
| `dataKarma` | TIMESTAMP | Data do voto |

**Constraints**:
- Um voto deve ter `idUsuario` OU `idCorporacaoVotante` como votante
- Um voto deve ter `IdCorporacao` OU `idPin` OU `idComentario` como alvo

### Diagrama Entidade-Relacionamento (DER)

Diagrama ER completo do banco de dados mostrando todas as entidades, atributos e relacionamentos:

```mermaid
erDiagram
    Usuario ||--o{ Pin : "cria (0..1)"
    Usuario ||--o{ Comentario : "escreve (0..1)"
    Usuario ||--o{ Karma : "vota como (0..1)"
    
    Corporacao ||--o{ Pin : "cria (0..1)"
    Corporacao ||--o{ Comentario : "escreve (0..1)"
    Corporacao ||--o{ Karma : "vota como (0..1)"
    Corporacao ||--o{ Karma : "recebe (0..1)"
    
    Pin ||--o{ Comentario : "tem (1..N)"
    Pin ||--o{ Karma : "recebe (0..N)"
    
    Comentario ||--o{ Karma : "recebe (0..N)"
    
    Usuario {
        INTEGER idUsuario PK "Identificador único"
        VARCHAR nomeUsuario "Nome completo"
        VARCHAR emailUsuario UK "Email único"
        VARCHAR senhaUsuario "Hash bcrypt"
    }
    
    Corporacao {
        INTEGER idCorporacao PK "Identificador único"
        VARCHAR nomeCorporacao "Nome da empresa"
        VARCHAR emailCoporacao UK "Email único"
        VARCHAR senhaCorporacao "Hash bcrypt"
        VARCHAR cnpjCoporacao UK "CNPJ único"
    }
    
    Pin {
        INTEGER idPin PK "Identificador único"
        DECIMAL latitudePin "Coordenada latitude"
        DECIMAL longitudePin "Coordenada longitude"
        VARCHAR tituloPin "Título do pin"
        TEXT descricaoPin "Descrição detalhada"
        VARCHAR categoriaPin "Categoria/classificação"
        BOOLEAN statusPin "Ativo/Inativo"
        TIMESTAMP dataCriacaoPin "Data de criação"
        INTEGER idCorporacao FK "Criador corporação (opcional)"
        INTEGER idUsuario FK "Criador usuário (opcional)"
    }
    
    Comentario {
        INTEGER idComentario PK "Identificador único"
        INTEGER idPin FK "Pin comentado"
        INTEGER idUsuario FK "Autor usuário (opcional)"
        INTEGER idCorporacao FK "Autor corporação (opcional)"
        TEXT usuarioComentario "Texto do comentário"
        TIMESTAMP dataComentario "Data do comentário"
    }
    
    Karma {
        INTEGER idKarma PK "Identificador único"
        INTEGER idUsuario FK "Votante usuário (opcional)"
        INTEGER idCorporacaoVotante FK "Votante corporação (opcional)"
        INTEGER IdCorporacao FK "Alvo corporação (opcional)"
        INTEGER idPin FK "Alvo pin (opcional)"
        INTEGER idComentario FK "Alvo comentário (opcional)"
        BOOLEAN voteKarma "Voto positivo/negativo"
        TIMESTAMP dataKarma "Data do voto"
    }
```

**Legenda do Diagrama:**
- `PK` = Primary Key (Chave Primária)
- `FK` = Foreign Key (Chave Estrangeira)
- `UK` = Unique Key (Chave Única)
- `||--o{` = Relacionamento um-para-muitos (opcional)
- `||--||` = Relacionamento um-para-um
- `(0..1)` = Zero ou um (opcional)
- `(1..N)` = Um ou muitos (obrigatório)

### Diagrama de Classes

Diagrama de classes mostrando a estrutura das classes/models do sistema e seus métodos:

```mermaid
classDiagram
    class Usuario {
        +idUsuario
        +nomeUsuario
        +emailUsuario
        +senhaUsuario
        +create()
        +findByEmail()
        +findById()
        +getAll()
        +update()
        +delete()
        +verifyPassword()
    }
    
    class Corporacao {
        +idCorporacao
        +nomeCorporacao
        +emailCoporacao
        +senhaCorporacao
        +cnpjCoporacao
        +create()
        +findByEmail()
        +findByCnpj()
        +findById()
        +getAll()
        +update()
        +delete()
        +verifyPassword()
    }
    
    class Pin {
        +idPin
        +latitudePin
        +longitudePin
        +tituloPin
        +descricaoPin
        +categoriaPin
        +statusPin
        +dataCriacaoPin
        +idCorporacao
        +idUsuario
        +create()
        +findById()
        +getAll()
        +getByLocation()
        +update()
        +delete()
    }
    
    class Comentario {
        +idComentario
        +idPin
        +idUsuario
        +idCorporacao
        +usuarioComentario
        +dataComentario
        +create()
        +findById()
        +getByPin()
        +getByUsuario()
        +getByCorporacao()
        +getAll()
        +update()
        +delete()
    }
    
    class Karma {
        +idKarma
        +idUsuario
        +idCorporacaoVotante
        +IdCorporacao
        +idPin
        +idComentario
        +voteKarma
        +dataKarma
        +create()
        +findById()
        +getByPin()
        +getByCorporacao()
        +getByComentario()
        +getKarmaStats()
        +delete()
    }
    
    class DatabasePool {
        +query()
    }
    
    Usuario --> DatabasePool : uses
    Corporacao --> DatabasePool : uses
    Pin --> DatabasePool : uses
    Comentario --> DatabasePool : uses
    Karma --> DatabasePool : uses
    
    Usuario "1" --> "*" Pin : creates
    Corporacao "1" --> "*" Pin : creates
    Usuario "1" --> "*" Comentario : writes
    Corporacao "1" --> "*" Comentario : writes
    Pin "1" --> "*" Comentario : has
    Usuario "1" --> "*" Karma : votes
    Corporacao "1" --> "*" Karma : votes
    Pin "1" --> "*" Karma : receives
    Comentario "1" --> "*" Karma : receives
    Corporacao "1" --> "*" Karma : receives
```

**Legenda do Diagrama de Classes:**
- `+` = Método/atributo público
- `-` = Método/atributo privado
- `#` = Método/atributo protegido
- `-->` = Dependência/relacionamento
- `"1" --> "*"` = Cardinalidade (um para muitos)
- Todas as classes são estáticas (não requerem instanciação)
- Relacionamentos indicam dependências e associações entre classes

### Relacionamentos

**Relacionamentos em texto:**

- `Usuario (1) ────< (N) Pin` - Um usuário pode criar vários pins
- `Usuario (1) ────< (N) Comentario` - Um usuário pode escrever vários comentários
- `Usuario (1) ────< (N) Karma` - Um usuário pode votar várias vezes

- `Corporacao (1) ────< (N) Pin` - Uma corporação pode criar vários pins
- `Corporacao (1) ────< (N) Comentario` - Uma corporação pode escrever vários comentários
- `Corporacao (1) ────< (N) Karma (votante)` - Uma corporação pode votar várias vezes
- `Corporacao (1) ────< (N) Karma (alvo)` - Uma corporação pode receber vários votos

- `Pin (1) ────< (N) Comentario` - Um pin pode ter vários comentários
- `Pin (1) ────< (N) Karma` - Um pin pode receber vários votos

- `Comentario (1) ────< (N) Karma` - Um comentário pode receber vários votos

### Índices

Índices criados para otimização:

- `Usuario.emailUsuario` (UNIQUE)
- `Corporacao.emailCoporacao` (UNIQUE)
- `Corporacao.cnpjCoporacao` (UNIQUE)
- `Pin.idCorporacao`
- `Pin.idUsuario`
- `Pin.statusPin`
- `Comentario.idPin`
- `Comentario.idUsuario`
- `Comentario.idCorporacao`
- `Karma.idPin`
- `Karma.idComentario`
- `Karma.idCorporacaoVotante`

### Migrações

O sistema possui script de migração (`migrateDatabase.js`) que adiciona:

1. Suporte para usuários criarem pins
2. Suporte para corporações comentarem
3. Suporte para corporações votarem (karma)
4. Suporte para karma em comentários
5. Coluna `nomeCorporacao` na tabela `Corporacao`

---

## Sistema de Testes

Esta seção explica a estrutura de testes automatizados do projeto, como executar os testes, quais testes estão implementados, como funciona a cobertura de código e os helpers disponíveis para facilitar a escrita de testes.

### Estrutura de Testes

O projeto utiliza **Jest** como framework de testes e **Supertest** para testes de API HTTP.

### Configuração

Arquivo `jest.config.js` configura:
- Ambiente Node.js
- Padrões de busca de testes
- Cobertura de código
- Relatórios (text, lcov, html)

### Executando Testes

#### Todos os Testes
```bash
npm test
```

#### Modo Watch (re-executa ao salvar)
```bash
npm run test:watch
```

#### Com Cobertura
```bash
npm run test:coverage
```

#### Abrir Relatório HTML
```bash
# Windows
start coverage\lcov-report\index.html

# Linux/Mac
open coverage/lcov-report/index.html
```

### Testes Implementados

#### Testes de Models

##### `Usuario.model.test.js`
- Criar usuário
- Buscar por email
- Buscar por ID
- Listar todos
- Atualizar
- Deletar
- Verificar senha

##### `Corporacao.model.test.js`
- Criar corporação
- Buscar por email
- Buscar por CNPJ
- Buscar por ID
- Listar todas
- Atualizar
- Deletar
- Verificar senha

##### `Pin.model.test.js`
- Criar pin (com corporação)
- Criar pin (com usuário)
- Buscar por ID
- Listar todos
- Filtrar por categoria
- Filtrar por status

##### `Comentario.model.test.js`
- Criar comentário (usuário)
- Criar comentário (corporação)
- Listar comentários de um pin

##### `Karma.model.test.js`
- Criar voto positivo
- Criar voto negativo
- Atualizar voto existente
- Voto de corporação
- Estatísticas de karma

#### Testes de Controllers

##### `auth.controller.test.js`
- Login de usuário (sucesso)
- Login de usuário (senha errada)
- Login de usuário (email não existe)
- Login de corporação (sucesso)
- Login de corporação (senha errada)
- Validação de campos obrigatórios

##### `usuario.controller.test.js`
- Criar usuário (POST)
- Listar usuários (GET)
- Buscar usuário por ID (GET)
- Atualizar usuário (PUT)
- Deletar usuário (DELETE)
- Validação de campos
- Prevenção de email duplicado

### Helpers de Teste

Arquivo `src/__tests__/helpers/database.js` fornece:

- `cleanDatabase()`: Limpa todas as tabelas
- `createTestUsuario()`: Cria usuário de teste
- `createTestCorporacao()`: Cria corporação de teste
- `createTestPin()`: Cria pin de teste

### Cobertura de Código

O sistema gera relatórios de cobertura em:
- **Terminal**: Resumo durante execução
- **HTML**: `coverage/lcov-report/index.html`
- **LCOV**: `coverage/lcov.info` (para CI/CD)

### Limpeza Automática

Os testes limpam automaticamente o banco de dados:
- **Antes de cada teste**: `beforeEach()` limpa todas as tabelas
- **Depois de todos os testes**: `afterAll()` limpa e fecha conexão

**IMPORTANTE**: Os testes usam o banco de dados real (não mocks). Certifique-se de:
- Conectar à VPN antes de executar
- Usar banco de teste ou aceitar que dados serão deletados
- Configurar `.env` corretamente

---

## Deploy e Produção

Esta seção fornece instruções completas para fazer o deploy do sistema em ambiente de produção, incluindo configuração de variáveis de ambiente, setup do Nginx como reverse proxy, configuração do PM2 para gerenciamento de processos, checklist de deploy e monitoramento.

### Configuração de Produção

#### Variáveis de Ambiente

```env
NODE_ENV=production
PORT=3000
DB_HOST=servidor_producao
DB_PORT=5432
DB_USER=usuario_producao
DB_PASSWORD=senha_producao
DB_NAME=pinit_producao
JWT_SECRET=chave_secreta_forte_aqui
JWT_EXPIRES_IN=24h
```

#### Nginx Configuration

Exemplo de configuração Nginx como reverse proxy:

```nginx
server {
    listen 80;
    server_name api.pinit.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

#### PM2 Configuration

Arquivo `ecosystem.config.js`:

```javascript
module.exports = {
  apps: [{
    name: 'pinit-api',
    script: 'src/server.js',
    instances: 2,
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    merge_logs: true,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G'
  }]
};
```

Iniciar com PM2:
```bash
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

### Checklist de Deploy

- [ ] Configurar variáveis de ambiente
- [ ] Executar migrações do banco de dados
- [ ] Testar conexão com banco de dados
- [ ] Configurar Nginx
- [ ] Configurar PM2
- [ ] Configurar SSL/TLS (certificado)
- [ ] Configurar firewall
- [ ] Configurar backup do banco de dados
- [ ] Configurar monitoramento
- [ ] Testar endpoints críticos
- [ ] Documentar procedimentos de rollback

### Monitoramento

#### PM2 Monitoring
```bash
pm2 monit
```

#### Logs
```bash
pm2 logs pinit-api
```

#### Status
```bash
pm2 status
```

---

**Última atualização**: Dezembro 2024
**Versão**: 1.0.0

