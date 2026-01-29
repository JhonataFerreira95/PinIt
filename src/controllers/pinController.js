const Pin = require('../models/Pin');

const createPin = async (req, res) => {
    try {
        const {
            latitudePin,
            longitudePin,
            tituloPin,
            descricaoPin,
            categoriaPin,
            statusPin,
            idCorporacao,
            idUsuario
        } = req.body;

        if (!latitudePin || !longitudePin || !tituloPin) {
            return res.status(400).json({ 
                error: 'Latitude, longitude e título são obrigatórios' 
            });
        }

        // Verificar se o usuário está autenticado e obter o ID
        const user = req.user;
        let finalIdCorporacao = idCorporacao || null;
        let finalIdUsuario = idUsuario || null;

        // Se o usuário logado é uma corporação, usar o ID da corporação
        const parsedUserId = Number(user.id);

        if (user.tipo === 'corporacao' && !Number.isNaN(parsedUserId)) {
            finalIdCorporacao = parsedUserId;
        }
        // Se o usuário logado é um usuário, usar o ID do usuário
        else if (user.tipo === 'usuario' && !Number.isNaN(parsedUserId)) {
            finalIdUsuario = parsedUserId;
        }

        // Garantir que pelo menos um dos dois está preenchido
        if (!finalIdCorporacao && !finalIdUsuario) {
            return res.status(400).json({ 
                error: 'É necessário estar autenticado para criar um pin' 
            });
        }

        const normalizedStatus = statusPin === undefined
            ? undefined
            : (statusPin === true || statusPin === 'true' || statusPin === 1 || statusPin === '1');

        const id = await Pin.create({
            latitudePin,
            longitudePin,
            tituloPin,
            descricaoPin,
            categoriaPin,
            statusPin: normalizedStatus,
            idCorporacao: finalIdCorporacao,
            idUsuario: finalIdUsuario
        });

        const pin = await Pin.findById(id);
        res.status(201).json({
            message: 'Pin criado com sucesso',
            pin
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const getPin = async (req, res) => {
    try {
        const { id } = req.params;
        const pin = await Pin.findById(id);

        if (!pin) {
            return res.status(404).json({ error: 'Pin não encontrado' });
        }

        res.json(pin);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const getAllPins = async (req, res) => {
    try {
        const statusParam = req.query.status;
        const filters = {
            categoriaPin: req.query.categoria,
            statusPin: statusParam !== undefined ? (statusParam === '1' || statusParam === 'true') : undefined,
            idCorporacao: req.query.corporacao,
            idUsuario: req.query.usuario
        };

        // Remove undefined values
        Object.keys(filters).forEach(key => 
            filters[key] === undefined && delete filters[key]
        );

        const pins = await Pin.getAll(filters);
        res.json(pins);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const getPinsByLocation = async (req, res) => {
    try {
        const { latitude, longitude, radius } = req.query;

        if (!latitude || !longitude) {
            return res.status(400).json({ 
                error: 'Latitude e longitude são obrigatórios' 
            });
        }

        const pins = await Pin.getByLocation(
            parseFloat(latitude),
            parseFloat(longitude),
            radius ? parseFloat(radius) : 0.01
        );

        res.json(pins);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const updatePin = async (req, res) => {
    try {
        const { id } = req.params;
        const pin = await Pin.findById(id);

        if (!pin) {
            return res.status(404).json({ error: 'Pin não encontrado' });
        }

        // Verificar se o usuário tem permissão para atualizar
        const user = req.user;
        const userId = Number(user.id);
        const pinCorporacaoId = pin.idCorporacao !== null ? Number(pin.idCorporacao) : null;
        const pinUsuarioId = pin.idUsuario !== null ? Number(pin.idUsuario) : null;
        const canUpdate = 
            (user.tipo === 'corporacao' && pinCorporacaoId === userId) ||
            (user.tipo === 'usuario' && pinUsuarioId === userId);

        if (!canUpdate) {
            return res.status(403).json({ 
                error: 'Você não tem permissão para atualizar este pin' 
            });
        }

        await Pin.update(id, req.body);
        const updated = await Pin.findById(id);

        res.json({
            message: 'Pin atualizado com sucesso',
            pin: updated
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const deletePin = async (req, res) => {
    try {
        const { id } = req.params;
        const pin = await Pin.findById(id);

        if (!pin) {
            return res.status(404).json({ error: 'Pin não encontrado' });
        }

        // Verificar se o usuário tem permissão para deletar
        const user = req.user;
        const userId = Number(user.id);
        const pinCorporacaoId = pin.idCorporacao !== null ? Number(pin.idCorporacao) : null;
        const pinUsuarioId = pin.idUsuario !== null ? Number(pin.idUsuario) : null;
        const canDelete = 
            (user.tipo === 'corporacao' && pinCorporacaoId === userId) ||
            (user.tipo === 'usuario' && pinUsuarioId === userId);

        if (!canDelete) {
            return res.status(403).json({ 
                error: 'Você não tem permissão para deletar este pin' 
            });
        }

        await Pin.delete(id);
        res.json({ message: 'Pin deletado com sucesso' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    createPin,
    getPin,
    getAllPins,
    getPinsByLocation,
    updatePin,
    deletePin
};
