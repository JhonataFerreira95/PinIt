const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');
const Corporacao = require('../models/Corporacao');

const generateToken = (payload) => {
    return jwt.sign(
        payload,
        process.env.JWT_SECRET || 'seu_secret_key_aqui',
        { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );
};

const loginUsuario = async (req, res) => {
    try {
        const { emailUsuario, senhaUsuario } = req.body;

        console.log('🔐 [LOGIN USUÁRIO] Tentativa de login:', { emailUsuario });

        if (!emailUsuario || !senhaUsuario) {
            console.log('❌ [LOGIN USUÁRIO] Campos obrigatórios faltando');
            return res.status(400).json({ error: 'Email e senha são obrigatórios' });
        }

        const usuario = await Usuario.findByEmail(emailUsuario);
        if (!usuario) {
            console.log('❌ [LOGIN USUÁRIO] Usuário não encontrado:', emailUsuario);
            return res.status(401).json({ error: 'Credenciais inválidas' });
        }

        console.log('✅ [LOGIN USUÁRIO] Usuário encontrado:', { id: usuario.idUsuario, nome: usuario.nomeUsuario });

        if (!Usuario.verifyPassword(senhaUsuario, usuario.senhaUsuario)) {
            console.log('❌ [LOGIN USUÁRIO] Senha inválida para:', emailUsuario);
            return res.status(401).json({ error: 'Credenciais inválidas' });
        }

        console.log('✅ [LOGIN USUÁRIO] Senha válida, gerando token...');

        const token = generateToken({
            id: usuario.idUsuario,
            tipo: 'usuario',
            email: usuario.emailUsuario
        });

        console.log('✅ [LOGIN USUÁRIO] Login bem-sucedido:', {
            id: usuario.idUsuario,
            nome: usuario.nomeUsuario,
            email: usuario.emailUsuario
        });

        res.json({
            token,
            usuario: {
                id: usuario.idUsuario,
                nome: usuario.nomeUsuario,
                email: usuario.emailUsuario
            }
        });
    } catch (error) {
        console.error('❌ [LOGIN USUÁRIO] Erro:', error.message);
        res.status(500).json({ error: error.message });
    }
};

const loginCorporacao = async (req, res) => {
    try {
        const { emailCoporacao, senhaCorporacao } = req.body;

        console.log('🏢 [LOGIN CORPORAÇÃO] Tentativa de login:', { emailCoporacao });

        if (!emailCoporacao || !senhaCorporacao) {
            console.log('❌ [LOGIN CORPORAÇÃO] Campos obrigatórios faltando');
            return res.status(400).json({ error: 'Email e senha são obrigatórios' });
        }

        const corporacao = await Corporacao.findByEmail(emailCoporacao);
        if (!corporacao) {
            console.log('❌ [LOGIN CORPORAÇÃO] Corporação não encontrada:', emailCoporacao);
            return res.status(401).json({ error: 'Credenciais inválidas' });
        }

        console.log('✅ [LOGIN CORPORAÇÃO] Corporação encontrada:', {
            id: corporacao.idCorporacao,
            nome: corporacao.nomeCorporacao,
            email: corporacao.emailCoporacao,
            cnpj: corporacao.cnpjCoporacao
        });

        if (!Corporacao.verifyPassword(senhaCorporacao, corporacao.senhaCorporacao)) {
            console.log('❌ [LOGIN CORPORAÇÃO] Senha inválida para:', emailCoporacao);
            return res.status(401).json({ error: 'Credenciais inválidas' });
        }

        console.log('✅ [LOGIN CORPORAÇÃO] Senha válida, gerando token...');

        const token = generateToken({
            id: corporacao.idCorporacao,
            tipo: 'corporacao',
            email: corporacao.emailCoporacao
        });

        console.log('✅ [LOGIN CORPORAÇÃO] Login bem-sucedido:', {
            id: corporacao.idCorporacao,
            nome: corporacao.nomeCorporacao,
            email: corporacao.emailCoporacao,
            cnpj: corporacao.cnpjCoporacao
        });

        res.json({
            token,
            corporacao: {
                id: corporacao.idCorporacao,
                nome: corporacao.nomeCorporacao,
                email: corporacao.emailCoporacao,
                cnpj: corporacao.cnpjCoporacao
            }
        });
    } catch (error) {
        console.error('❌ [LOGIN CORPORAÇÃO] Erro:', error.message);
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    loginUsuario,
    loginCorporacao
};
