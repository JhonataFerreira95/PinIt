const Karma = require('../models/Karma');

const createKarma = async (req, res) => {
    try {
        const { IdCorporacao, idPin, idComentario, voteKarma } = req.body;
        const { idUsuario, idCorporacao: idCorporacaoFromUser, userType, id } = req.user;

        console.log('👍 [KARMA] Tentativa de voto:', {
            body: req.body,
            user: req.user,
            userType,
            id,
            idUsuario,
            idCorporacaoFromUser
        });

        if (voteKarma === undefined) {
            console.log('❌ [KARMA] voteKarma não fornecido');
            return res.status(400).json({ 
                error: 'voteKarma é obrigatório' 
            });
        }

        // Verificar se pelo menos um alvo foi fornecido
        const targetCount = [IdCorporacao, idPin, idComentario].filter(Boolean).length;
        if (targetCount !== 1) {
            console.log('❌ [KARMA] Alvo inválido:', { IdCorporacao, idPin, idComentario, targetCount });
            return res.status(400).json({ 
                error: 'Exatamente um dos seguintes deve ser fornecido: IdCorporacao, idPin ou idComentario' 
            });
        }

        // Determinar quem está votando - usar id diretamente se idCorporacao não estiver disponível
        const idCorporacaoVotante = userType === 'corporacao' 
            ? (idCorporacaoFromUser || id) 
            : null;
        const idUsuarioVotante = userType === 'usuario' 
            ? (idUsuario || id) 
            : null;

        const karmaData = {
            voteKarma,
            idUsuario: idUsuarioVotante,
            idCorporacaoVotante: idCorporacaoVotante,
            IdCorporacao: IdCorporacao || null,
            idPin: idPin || null,
            idComentario: idComentario || null
        };

        console.log('✅ [KARMA] Dados do karma:', karmaData);

        if (!idUsuarioVotante && !idCorporacaoVotante) {
            console.log('❌ [KARMA] Nenhum ID de votante encontrado');
            return res.status(400).json({ 
                error: 'Não foi possível identificar o votante' 
            });
        }

        const karmaId = await Karma.create(karmaData);
        const karma = await Karma.findById(karmaId);

        console.log('✅ [KARMA] Karma criado com sucesso:', { id: karmaId, karma });

        res.status(201).json({
            message: 'Karma registrado com sucesso',
            karma
        });
    } catch (error) {
        console.error('❌ [KARMA] Erro:', error.message);
        console.error('❌ [KARMA] Stack:', error.stack);
        res.status(500).json({ error: error.message });
    }
};

const getKarma = async (req, res) => {
    try {
        const { id } = req.params;
        const karma = await Karma.findById(id);

        if (!karma) {
            return res.status(404).json({ error: 'Karma não encontrado' });
        }

        res.json(karma);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const getKarmaByPin = async (req, res) => {
    try {
        const { idPin } = req.params;
        const karmas = await Karma.getByPin(idPin);
        res.json(karmas);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const getKarmaByCorporacao = async (req, res) => {
    try {
        const { IdCorporacao } = req.params;
        const karmas = await Karma.getByCorporacao(IdCorporacao);
        res.json(karmas);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const getKarmaByComentario = async (req, res) => {
    try {
        const { idComentario } = req.params;
        const karmas = await Karma.getByComentario(idComentario);
        res.json(karmas);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const getKarmaStats = async (req, res) => {
    try {
        const { idPin, IdCorporacao, idComentario } = req.query;
        const stats = await Karma.getKarmaStats(idPin, IdCorporacao, idComentario);
        res.json(stats);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const deleteKarma = async (req, res) => {
    try {
        const { id } = req.params;
        const karma = await Karma.findById(id);

        if (!karma) {
            return res.status(404).json({ error: 'Karma não encontrado' });
        }

        await Karma.delete(id);
        res.json({ message: 'Karma deletado com sucesso' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    createKarma,
    getKarma,
    getKarmaByPin,
    getKarmaByCorporacao,
    getKarmaByComentario,
    getKarmaStats,
    deleteKarma
};
