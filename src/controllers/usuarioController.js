const Usuario = require('../models/Usuario');

const createUsuario = async (req, res) => {
    try {
        const { nomeUsuario, emailUsuario, senhaUsuario } = req.body;

        console.log('👤 [REGISTRO USUÁRIO] Tentativa de registro:', { nomeUsuario, emailUsuario });

        if (!nomeUsuario || !emailUsuario || !senhaUsuario) {
            console.log('❌ [REGISTRO USUÁRIO] Campos obrigatórios faltando');
            return res.status(400).json({ error: 'Todos os campos são obrigatórios' });
        }

        // Verifica se o email já existe
        const existing = await Usuario.findByEmail(emailUsuario);
        if (existing) {
            console.log('❌ [REGISTRO USUÁRIO] Email já cadastrado:', emailUsuario);
            return res.status(409).json({ error: 'Email já cadastrado' });
        }

        console.log('✅ [REGISTRO USUÁRIO] Email disponível, criando usuário...');

        const id = await Usuario.create({ nomeUsuario, emailUsuario, senhaUsuario });
        const usuario = await Usuario.findById(id);

        console.log('✅ [REGISTRO USUÁRIO] Usuário criado com sucesso:', {
            id: usuario.idUsuario,
            nome: usuario.nomeUsuario,
            email: usuario.emailUsuario
        });

        res.status(201).json({
            message: 'Usuário criado com sucesso',
            usuario
        });
    } catch (error) {
        console.error('❌ [REGISTRO USUÁRIO] Erro:', error.message);
        res.status(500).json({ error: error.message });
    }
};

const getUsuario = async (req, res) => {
    try {
        const { id } = req.params;
        const usuario = await Usuario.findById(id);

        if (!usuario) {
            return res.status(404).json({ error: 'Usuário não encontrado' });
        }

        res.json(usuario);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const getAllUsuarios = async (req, res) => {
    try {
        const usuarios = await Usuario.getAll();
        res.json(usuarios);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const updateUsuario = async (req, res) => {
    try {
        const { id } = req.params;
        const { nomeUsuario, emailUsuario } = req.body;

        const usuario = await Usuario.findById(id);
        if (!usuario) {
            return res.status(404).json({ error: 'Usuário não encontrado' });
        }

        // Verifica se o email já está em uso por outro usuário
        if (emailUsuario) {
            const existing = await Usuario.findByEmail(emailUsuario);
            if (existing && existing.idUsuario !== parseInt(id)) {
                return res.status(409).json({ error: 'Email já está em uso' });
            }
        }

        await Usuario.update(id, { nomeUsuario, emailUsuario });
        const updated = await Usuario.findById(id);

        res.json({
            message: 'Usuário atualizado com sucesso',
            usuario: updated
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const deleteUsuario = async (req, res) => {
    try {
        const { id } = req.params;
        const usuario = await Usuario.findById(id);

        if (!usuario) {
            return res.status(404).json({ error: 'Usuário não encontrado' });
        }

        await Usuario.delete(id);
        res.json({ message: 'Usuário deletado com sucesso' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    createUsuario,
    getUsuario,
    getAllUsuarios,
    updateUsuario,
    deleteUsuario
};
