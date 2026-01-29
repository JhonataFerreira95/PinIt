const Comentario = require('../models/Comentario');

const createComentario = async (req, res) => {
    try {
        const { idPin, usuarioComentario } = req.body;
        const { idUsuario, idCorporacao, userType } = req.user;

        if (!idPin || !usuarioComentario) {
            return res.status(400).json({ 
                error: 'idPin e usuarioComentario são obrigatórios' 
            });
        }

        // Determinar quem está criando o comentário
        const comentarioData = {
            idPin,
            usuarioComentario,
            idUsuario: userType === 'usuario' ? idUsuario : null,
            idCorporacao: userType === 'corporacao' ? idCorporacao : null
        };

        const id = await Comentario.create(comentarioData);
        const comentario = await Comentario.findById(id);

        res.status(201).json({
            message: 'Comentário criado com sucesso',
            comentario
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const getComentario = async (req, res) => {
    try {
        const { id } = req.params;
        const comentario = await Comentario.findById(id);

        if (!comentario) {
            return res.status(404).json({ error: 'Comentário não encontrado' });
        }

        res.json(comentario);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const getComentariosByPin = async (req, res) => {
    try {
        const { idPin } = req.params;
        const comentarios = await Comentario.getByPin(idPin);
        res.json(comentarios);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const getComentariosByUsuario = async (req, res) => {
    try {
        const { idUsuario } = req.params;
        const comentarios = await Comentario.getByUsuario(idUsuario);
        res.json(comentarios);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const getComentariosByCorporacao = async (req, res) => {
    try {
        const { idCorporacao } = req.params;
        const comentarios = await Comentario.getByCorporacao(idCorporacao);
        res.json(comentarios);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const getAllComentarios = async (req, res) => {
    try {
        const comentarios = await Comentario.getAll();
        res.json(comentarios);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const updateComentario = async (req, res) => {
    try {
        const { id } = req.params;
        const { usuarioComentario } = req.body;
        const { idUsuario, idCorporacao, userType } = req.user;

        if (!usuarioComentario) {
            return res.status(400).json({ error: 'usuarioComentario é obrigatório' });
        }

        const comentario = await Comentario.findById(id);
        if (!comentario) {
            return res.status(404).json({ error: 'Comentário não encontrado' });
        }

        // Verificar se o usuário/corporação autenticado é o dono do comentário
        const isOwner = (userType === 'usuario' && comentario.idUsuario === idUsuario) ||
                        (userType === 'corporacao' && comentario.idCorporacao === idCorporacao);

        if (!isOwner) {
            return res.status(403).json({ error: 'Você não tem permissão para atualizar este comentário' });
        }

        await Comentario.update(id, { usuarioComentario });
        const updated = await Comentario.findById(id);

        res.json({
            message: 'Comentário atualizado com sucesso',
            comentario: updated
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const deleteComentario = async (req, res) => {
    try {
        const { id } = req.params;
        const { idUsuario, idCorporacao, userType } = req.user;

        const comentario = await Comentario.findById(id);
        if (!comentario) {
            return res.status(404).json({ error: 'Comentário não encontrado' });
        }

        // Verificar se o usuário/corporação autenticado é o dono do comentário
        const isOwner = (userType === 'usuario' && comentario.idUsuario === idUsuario) ||
                        (userType === 'corporacao' && comentario.idCorporacao === idCorporacao);

        if (!isOwner) {
            return res.status(403).json({ error: 'Você não tem permissão para deletar este comentário' });
        }

        await Comentario.delete(id);
        res.json({ message: 'Comentário deletado com sucesso' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    createComentario,
    getComentario,
    getComentariosByPin,
    getComentariosByUsuario,
    getComentariosByCorporacao,
    getAllComentarios,
    updateComentario,
    deleteComentario
};
