const Corporacao = require('../models/Corporacao');

const createCorporacao = async (req, res) => {
    try {
        const { nomeCorporacao, senhaCorporacao, emailCoporacao, cnpjCoporacao } = req.body;

        console.log('🏢 [REGISTRO CORPORAÇÃO] Tentativa de registro:', { nomeCorporacao, emailCoporacao, cnpjCoporacao });

        if (!nomeCorporacao || !senhaCorporacao || !emailCoporacao || !cnpjCoporacao) {
            console.log('❌ [REGISTRO CORPORAÇÃO] Campos obrigatórios faltando');
            return res.status(400).json({ error: 'Todos os campos são obrigatórios' });
        }

        // Verifica se o email já existe
        const existingEmail = await Corporacao.findByEmail(emailCoporacao);
        if (existingEmail) {
            console.log('❌ [REGISTRO CORPORAÇÃO] Email já cadastrado:', emailCoporacao);
            return res.status(409).json({ error: 'Email já cadastrado' });
        }

        // Verifica se o CNPJ já existe
        const existingCnpj = await Corporacao.findByCnpj(cnpjCoporacao);
        if (existingCnpj) {
            console.log('❌ [REGISTRO CORPORAÇÃO] CNPJ já cadastrado:', cnpjCoporacao);
            return res.status(409).json({ error: 'CNPJ já cadastrado' });
        }

        console.log('✅ [REGISTRO CORPORAÇÃO] Email e CNPJ disponíveis, criando corporação...');

        const id = await Corporacao.create({ nomeCorporacao, senhaCorporacao, emailCoporacao, cnpjCoporacao });
        const corporacao = await Corporacao.findById(id);

        console.log('✅ [REGISTRO CORPORAÇÃO] Corporação criada com sucesso:', {
            id: corporacao.idCorporacao,
            nome: corporacao.nomeCorporacao,
            email: corporacao.emailCoporacao,
            cnpj: corporacao.cnpjCoporacao
        });

        res.status(201).json({
            message: 'Corporação criada com sucesso',
            corporacao
        });
    } catch (error) {
        console.error('❌ [REGISTRO CORPORAÇÃO] Erro:', error.message);
        res.status(500).json({ error: error.message });
    }
};

const getCorporacao = async (req, res) => {
    try {
        const { id } = req.params;
        const corporacao = await Corporacao.findById(id);

        if (!corporacao) {
            return res.status(404).json({ error: 'Corporação não encontrada' });
        }

        res.json(corporacao);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const getAllCorporacoes = async (req, res) => {
    try {
        const corporacoes = await Corporacao.getAll();
        res.json(corporacoes);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const updateCorporacao = async (req, res) => {
    try {
        const { id } = req.params;
        const { nomeCorporacao, emailCoporacao, cnpjCoporacao } = req.body;

        const corporacao = await Corporacao.findById(id);
        if (!corporacao) {
            return res.status(404).json({ error: 'Corporação não encontrada' });
        }

        // Verifica se o email já está em uso
        if (emailCoporacao) {
            const existing = await Corporacao.findByEmail(emailCoporacao);
            if (existing && existing.idCorporacao !== parseInt(id)) {
                return res.status(409).json({ error: 'Email já está em uso' });
            }
        }

        // Verifica se o CNPJ já está em uso
        if (cnpjCoporacao) {
            const existing = await Corporacao.findByCnpj(cnpjCoporacao);
            if (existing && existing.idCorporacao !== parseInt(id)) {
                return res.status(409).json({ error: 'CNPJ já está em uso' });
            }
        }

        await Corporacao.update(id, { nomeCorporacao, emailCoporacao, cnpjCoporacao });
        const updated = await Corporacao.findById(id);

        res.json({
            message: 'Corporação atualizada com sucesso',
            corporacao: updated
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const deleteCorporacao = async (req, res) => {
    try {
        const { id } = req.params;
        const corporacao = await Corporacao.findById(id);

        if (!corporacao) {
            return res.status(404).json({ error: 'Corporação não encontrada' });
        }

        await Corporacao.delete(id);
        res.json({ message: 'Corporação deletada com sucesso' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    createCorporacao,
    getCorporacao,
    getAllCorporacoes,
    updateCorporacao,
    deleteCorporacao
};
