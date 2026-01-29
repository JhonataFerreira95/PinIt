const errorHandler = (err, req, res, next) => {
    console.error('Erro:', err);

    // Erro de validação
    if (err.name === 'ValidationError') {
        return res.status(400).json({ error: err.message });
    }

    // Erros de banco (PostgreSQL / legados)
    if (err.code) {
        // Violação de unicidade
        if (err.code === '23505') {
            return res.status(409).json({
                error: 'Já existe um registro com os dados fornecidos',
                details: err.detail || err.message
            });
        }

        // Outras violações de integridade
        if (/^23/.test(err.code) || err.code.startsWith('SQLITE_')) {
            return res.status(400).json({
                error: 'Erro no banco de dados',
                details: err.detail || err.message
            });
        }
    }

    // Erro padrão
    res.status(err.status || 500).json({
        error: err.message || 'Erro interno do servidor'
    });
};

module.exports = errorHandler;

