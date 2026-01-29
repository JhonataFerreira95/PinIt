const pool = require('../config/database');

class Comentario {
    static async create(data) {
        const { idPin, idUsuario, idCorporacao, usuarioComentario } = data;

        const { rows } = await pool.query(`
            INSERT INTO "Comentario" ("idPin", "idUsuario", "idCorporacao", "usuarioComentario")
            VALUES ($1, $2, $3, $4)
            RETURNING "idComentario"
        `, [idPin, idUsuario || null, idCorporacao || null, usuarioComentario]);

        return rows[0].idComentario;
    }

    static async findById(idComentario) {
        const { rows } = await pool.query(`
            SELECT c."idComentario",
                   c."idPin",
                   c."idUsuario",
                   c."idCorporacao",
                   c."usuarioComentario",
                   c."dataComentario",
                   u."nomeUsuario",
                   u."emailUsuario",
                   corp."nomeCorporacao",
                   corp."emailCoporacao",
                   corp."cnpjCoporacao",
                   p."tituloPin"
            FROM "Comentario" c
            LEFT JOIN "Usuario" u ON c."idUsuario" = u."idUsuario"
            LEFT JOIN "Corporacao" corp ON c."idCorporacao" = corp."idCorporacao"
            LEFT JOIN "Pin" p ON c."idPin" = p."idPin"
            WHERE c."idComentario" = $1
        `, [idComentario]);

        return rows[0];
    }

    static async getByPin(idPin) {
        const { rows } = await pool.query(`
            SELECT c."idComentario",
                   c."idPin",
                   c."idUsuario",
                   c."idCorporacao",
                   c."usuarioComentario",
                   c."dataComentario",
                   u."nomeUsuario",
                   u."emailUsuario",
                   corp."nomeCorporacao",
                   corp."emailCoporacao",
                   corp."cnpjCoporacao"
            FROM "Comentario" c
            LEFT JOIN "Usuario" u ON c."idUsuario" = u."idUsuario"
            LEFT JOIN "Corporacao" corp ON c."idCorporacao" = corp."idCorporacao"
            WHERE c."idPin" = $1
            ORDER BY c."dataComentario" DESC
        `, [idPin]);

        return rows;
    }

    static async getByUsuario(idUsuario) {
        const { rows } = await pool.query(`
            SELECT c."idComentario",
                   c."idPin",
                   c."idUsuario",
                   c."idCorporacao",
                   c."usuarioComentario",
                   c."dataComentario",
                   p."tituloPin",
                   p."latitudePin",
                   p."longitudePin"
            FROM "Comentario" c
            LEFT JOIN "Pin" p ON c."idPin" = p."idPin"
            WHERE c."idUsuario" = $1
            ORDER BY c."dataComentario" DESC
        `, [idUsuario]);

        return rows;
    }

    static async getByCorporacao(idCorporacao) {
        const { rows } = await pool.query(`
            SELECT c."idComentario",
                   c."idPin",
                   c."idUsuario",
                   c."idCorporacao",
                   c."usuarioComentario",
                   c."dataComentario",
                   p."tituloPin",
                   p."latitudePin",
                   p."longitudePin"
            FROM "Comentario" c
            LEFT JOIN "Pin" p ON c."idPin" = p."idPin"
            WHERE c."idCorporacao" = $1
            ORDER BY c."dataComentario" DESC
        `, [idCorporacao]);

        return rows;
    }

    static async getAll() {
        const { rows } = await pool.query(`
            SELECT c."idComentario",
                   c."idPin",
                   c."idUsuario",
                   c."idCorporacao",
                   c."usuarioComentario",
                   c."dataComentario",
                   u."nomeUsuario",
                   u."emailUsuario",
                   corp."nomeCorporacao",
                   corp."emailCoporacao",
                   corp."cnpjCoporacao",
                   p."tituloPin"
            FROM "Comentario" c
            LEFT JOIN "Usuario" u ON c."idUsuario" = u."idUsuario"
            LEFT JOIN "Corporacao" corp ON c."idCorporacao" = corp."idCorporacao"
            LEFT JOIN "Pin" p ON c."idPin" = p."idPin"
            ORDER BY c."dataComentario" DESC
        `);

        return rows;
    }

    static async update(idComentario, data) {
        const { usuarioComentario } = data;
        await pool.query(`
            UPDATE "Comentario"
            SET "usuarioComentario" = $1
            WHERE "idComentario" = $2
        `, [usuarioComentario, idComentario]);
    }

    static async delete(idComentario) {
        await pool.query(
            'DELETE FROM "Comentario" WHERE "idComentario" = $1',
            [idComentario]
        );
    }
}

module.exports = Comentario;
