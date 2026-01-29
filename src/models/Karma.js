const pool = require('../config/database');

class Karma {
    static async create(data) {
        const { idUsuario, idCorporacaoVotante, IdCorporacao, idPin, idComentario, voteKarma } = data;
        const normalizedVote = (voteKarma === true || voteKarma === 'true' || voteKarma === 1 || voteKarma === '1');

        // Verificar se já existe voto do mesmo usuário/corporação no mesmo alvo
        let existing;
        const checkParams = [];
        let checkQuery = 'SELECT * FROM "Karma" WHERE ';

        // Verificar quem está votando
        if (idUsuario) {
            checkQuery += `"idUsuario" = $${checkParams.length + 1} AND "idCorporacaoVotante" IS NULL`;
            checkParams.push(idUsuario);
        } else if (idCorporacaoVotante) {
            checkQuery += `"idUsuario" IS NULL AND "idCorporacaoVotante" = $${checkParams.length + 1}`;
            checkParams.push(idCorporacaoVotante);
        } else {
            // Se não tem nem idUsuario nem idCorporacaoVotante, não pode votar
            throw new Error('É necessário um idUsuario ou idCorporacaoVotante para votar');
        }

        // Verificar o alvo do voto
        if (IdCorporacao) {
            checkQuery += ` AND "IdCorporacao" = $${checkParams.length + 1} AND "idPin" IS NULL AND "idComentario" IS NULL`;
            checkParams.push(IdCorporacao);
        } else if (idPin) {
            checkQuery += ` AND "IdCorporacao" IS NULL AND "idPin" = $${checkParams.length + 1} AND "idComentario" IS NULL`;
            checkParams.push(idPin);
        } else if (idComentario) {
            checkQuery += ` AND "IdCorporacao" IS NULL AND "idPin" IS NULL AND "idComentario" = $${checkParams.length + 1}`;
            checkParams.push(idComentario);
        } else {
            throw new Error('É necessário um IdCorporacao, idPin ou idComentario como alvo do voto');
        }

        const { rows: existingRows } = await pool.query(checkQuery, checkParams);
        existing = existingRows[0];

        if (existing) {
            await pool.query(`
                UPDATE "Karma"
                SET "voteKarma" = $1, "dataKarma" = CURRENT_TIMESTAMP
                WHERE "idKarma" = $2
            `, [normalizedVote, existing.idKarma]);
            return existing.idKarma;
        }

        const { rows: newRows } = await pool.query(`
            INSERT INTO "Karma" ("idUsuario", "idCorporacaoVotante", "IdCorporacao", "idPin", "idComentario", "voteKarma")
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING "idKarma"
        `, [
            idUsuario || null,
            idCorporacaoVotante || null,
            IdCorporacao || null,
            idPin || null,
            idComentario || null,
            normalizedVote
        ]);

        return newRows[0].idKarma;
    }

    static async findById(idKarma) {
        const { rows } = await pool.query(`
            SELECT k."idKarma",
                   k."idUsuario",
                   k."idCorporacaoVotante",
                   k."IdCorporacao",
                   k."idPin",
                   k."idComentario",
                   k."voteKarma",
                   k."dataKarma",
                   u."nomeUsuario",
                   c."emailCoporacao",
                   cVotante."emailCoporacao" AS "emailCoporacaoVotante",
                   p."tituloPin",
                   com."usuarioComentario"
            FROM "Karma" k
            LEFT JOIN "Usuario" u ON k."idUsuario" = u."idUsuario"
            LEFT JOIN "Corporacao" c ON k."IdCorporacao" = c."idCorporacao"
            LEFT JOIN "Corporacao" cVotante ON k."idCorporacaoVotante" = cVotante."idCorporacao"
            LEFT JOIN "Pin" p ON k."idPin" = p."idPin"
            LEFT JOIN "Comentario" com ON k."idComentario" = com."idComentario"
            WHERE k."idKarma" = $1
        `, [idKarma]);

        return rows[0];
    }

    static async getByPin(idPin) {
        const { rows } = await pool.query(`
            SELECT k."idKarma",
                   k."idUsuario",
                   k."idCorporacaoVotante",
                   k."voteKarma",
                   k."dataKarma",
                   u."nomeUsuario",
                   c."emailCoporacao" AS "emailCoporacaoVotante"
            FROM "Karma" k
            LEFT JOIN "Usuario" u ON k."idUsuario" = u."idUsuario"
            LEFT JOIN "Corporacao" c ON k."idCorporacaoVotante" = c."idCorporacao"
            WHERE k."idPin" = $1
            ORDER BY k."dataKarma" DESC
        `, [idPin]);

        return rows;
    }

    static async getByCorporacao(IdCorporacao) {
        const { rows } = await pool.query(`
            SELECT k."idKarma",
                   k."idUsuario",
                   k."idCorporacaoVotante",
                   k."voteKarma",
                   k."dataKarma",
                   u."nomeUsuario",
                   c."emailCoporacao" AS "emailCoporacaoVotante"
            FROM "Karma" k
            LEFT JOIN "Usuario" u ON k."idUsuario" = u."idUsuario"
            LEFT JOIN "Corporacao" c ON k."idCorporacaoVotante" = c."idCorporacao"
            WHERE k."IdCorporacao" = $1
            ORDER BY k."dataKarma" DESC
        `, [IdCorporacao]);

        return rows;
    }

    static async getByComentario(idComentario) {
        const { rows } = await pool.query(`
            SELECT k."idKarma",
                   k."idUsuario",
                   k."idCorporacaoVotante",
                   k."voteKarma",
                   k."dataKarma",
                   u."nomeUsuario",
                   c."emailCoporacao" AS "emailCoporacaoVotante"
            FROM "Karma" k
            LEFT JOIN "Usuario" u ON k."idUsuario" = u."idUsuario"
            LEFT JOIN "Corporacao" c ON k."idCorporacaoVotante" = c."idCorporacao"
            WHERE k."idComentario" = $1
            ORDER BY k."dataKarma" DESC
        `, [idComentario]);

        return rows;
    }

    static async getKarmaStats(idPin = null, IdCorporacao = null, idComentario = null) {
        let query = `
            SELECT 
                SUM(CASE WHEN k."voteKarma" = TRUE THEN 1 ELSE 0 END) AS "positivos",
                SUM(CASE WHEN k."voteKarma" = FALSE THEN 1 ELSE 0 END) AS "negativos",
                COUNT(*) AS "total"
            FROM "Karma" k
        `;
        const params = [];

        if (idPin) {
            params.push(idPin);
            query += ` WHERE k."idPin" = $${params.length}`;
        } else if (IdCorporacao) {
            params.push(IdCorporacao);
            query += ` WHERE k."IdCorporacao" = $${params.length}`;
        } else if (idComentario) {
            params.push(idComentario);
            query += ` WHERE k."idComentario" = $${params.length}`;
        }

        const { rows } = await pool.query(query, params);
        return rows[0];
    }

    static async delete(idKarma) {
        await pool.query(
            'DELETE FROM "Karma" WHERE "idKarma" = $1',
            [idKarma]
        );
    }
}

module.exports = Karma;
