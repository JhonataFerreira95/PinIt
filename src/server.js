const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Importar rotas
const authRoutes = require('./routes/authRoutes');
const usuarioRoutes = require('./routes/usuarioRoutes');
const corporacaoRoutes = require('./routes/corporacaoRoutes');
const pinRoutes = require('./routes/pinRoutes');
const comentarioRoutes = require('./routes/comentarioRoutes');
const karmaRoutes = require('./routes/karmaRoutes');

// Importar middleware
const errorHandler = require('./middleware/errorHandler');

// Inicializar banco de dados
require('./config/database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rotas
app.use('/api/auth', authRoutes);
app.use('/api/usuarios', usuarioRoutes);
app.use('/api/corporacoes', corporacaoRoutes);
app.use('/api/pins', pinRoutes);
app.use('/api/comentarios', comentarioRoutes);
app.use('/api/karma', karmaRoutes);

// Rota de teste
app.get('/', (req, res) => {
    res.json({
        message: 'API PIN IT - Sistema de gerenciamento de pins geolocalizados',
        version: '1.0.0',
        endpoints: {
            auth: '/api/auth',
            usuarios: '/api/usuarios',
            corporacoes: '/api/corporacoes',
            pins: '/api/pins',
            comentarios: '/api/comentarios',
            karma: '/api/karma'
        }
    });
});

// Middleware de tratamento de erros
app.use(errorHandler);

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando na porta ${PORT}`);
    console.log(`📡 API disponível em http://localhost:${PORT}`);
});


