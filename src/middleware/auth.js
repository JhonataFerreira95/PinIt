const jwt = require('jsonwebtoken');

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
        console.log('🔒 [AUTH] Token não fornecido para:', req.method, req.path);
        return res.status(401).json({ error: 'Token de acesso não fornecido' });
    }

    jwt.verify(token, process.env.JWT_SECRET || 'seu_secret_key_aqui', (err, user) => {
        if (err) {
            console.log('❌ [AUTH] Token inválido ou expirado:', err.message);
            return res.status(403).json({ error: 'Token inválido ou expirado' });
        }
        console.log('✅ [AUTH] Token válido:', { id: user.id, tipo: user.tipo, email: user.email });
        req.user = {
            ...user,
            idUsuario: user.tipo === 'usuario' ? user.id : null,
            idCorporacao: user.tipo === 'corporacao' ? user.id : null,
            userType: user.tipo
        };
        next();
    });
};

module.exports = { authenticateToken };


