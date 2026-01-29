const pool = require('../config/database');

class Pin {
    static async create(data) {
        const {
            latitudePin,
            longitudePin,
            tituloPin,
            descricaoPin,
            categoriaPin,
            statusPin,
            idCorporacao,
            idUsuario
        } = data;

        const { rows } = await pool.query(`
            INSERT INTO "Pin" (
                "latitudePin", "longitudePin", "tituloPin", "descricaoPin",
                "categoriaPin", "statusPin", "idCorporacao", "idUsuario"
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            RETURNING "idPin"
        `, [
            latitudePin,
            longitudePin,
            tituloPin,
            descricaoPin,
            categoriaPin,
            statusPin !== undefined ? statusPin : true,
            idCorporacao || null,
            idUsuario || null
        ]);

        return rows[0].idPin;
    }

    static async findById(idPin) {
        const { rows } = await pool.query(`
            SELECT 
                p."idPin",
                p."latitudePin",
                p."longitudePin",
                p."tituloPin",
                p."descricaoPin",
                p."categoriaPin",
                p."statusPin",
                p."dataCriacaoPin",
                p."idCorporacao",
                p."idUsuario",
                c."nomeCorporacao",
                c."emailCoporacao",
                c."cnpjCoporacao",
                u."nomeUsuario",
                u."emailUsuario"
            FROM "Pin" p
            LEFT JOIN "Corporacao" c ON p."idCorporacao" = c."idCorporacao"
            LEFT JOIN "Usuario" u ON p."idUsuario" = u."idUsuario"
            WHERE p."idPin" = $1
        `, [idPin]);

        return rows[0];
    }

    static async getAll(filters = {}) {
        let query = `
            SELECT 
                p."idPin",
                p."latitudePin",
                p."longitudePin",
                p."tituloPin",
                p."descricaoPin",
                p."categoriaPin",
                p."statusPin",
                p."dataCriacaoPin",
                p."idCorporacao",
                p."idUsuario",
                c."nomeCorporacao",
                c."emailCoporacao",
                c."cnpjCoporacao",
                u."nomeUsuario",
                u."emailUsuario"
            FROM "Pin" p
            LEFT JOIN "Corporacao" c ON p."idCorporacao" = c."idCorporacao"
            LEFT JOIN "Usuario" u ON p."idUsuario" = u."idUsuario"
            WHERE 1=1
        `;

        const params = [];

        if (filters.categoriaPin) {
            params.push(filters.categoriaPin);
            query += ` AND p."categoriaPin" = $${params.length}`;
        }

        if (filters.statusPin !== undefined) {
            params.push(filters.statusPin);
            query += ` AND p."statusPin" = $${params.length}`;
        }

        if (filters.idCorporacao) {
            params.push(filters.idCorporacao);
            query += ` AND p."idCorporacao" = $${params.length}`;
        }

        if (filters.idUsuario) {
            params.push(filters.idUsuario);
            query += ` AND p."idUsuario" = $${params.length}`;
        }

        query += ' ORDER BY p."dataCriacaoPin" DESC';

        const { rows } = await pool.query(query, params);
        return rows;
    }

    static async update(idPin, data) {
        const columnsMap = {
            latitudePin: '"latitudePin"',
            longitudePin: '"longitudePin"',
            tituloPin: '"tituloPin"',
            descricaoPin: '"descricaoPin"',
            categoriaPin: '"categoriaPin"',
            statusPin: '"statusPin"',
            idCorporacao: '"idCorporacao"',
            idUsuario: '"idUsuario"'
        };

        const setClauses = [];
        const values = [];

        Object.entries(columnsMap).forEach(([key, column]) => {
            if (data[key] !== undefined) {
                values.push(data[key]);
                setClauses.push(`${column} = $${values.length}`);
            }
        });

        if (setClauses.length === 0) {
            return;
        }

        values.push(idPin);

        await pool.query(
            `UPDATE "Pin" SET ${setClauses.join(', ')} WHERE "idPin" = $${values.length}`,
            values
        );
    }

    static async delete(idPin) {
        await pool.query(
            'DELETE FROM "Pin" WHERE "idPin" = $1',
            [idPin]
        );
    }

    static async getByLocation(latitude, longitude, radius = 0.01) {
        const { rows } = await pool.query(`
            SELECT 
                p."idPin",
                p."latitudePin",
                p."longitudePin",
                p."tituloPin",
                p."descricaoPin",
                p."categoriaPin",
                p."statusPin",
                p."dataCriacaoPin",
                p."idCorporacao",
                p."idUsuario",
                c."nomeCorporacao",
                c."emailCoporacao",
                c."cnpjCoporacao",
                u."nomeUsuario",
                u."emailUsuario"
            FROM "Pin" p
            LEFT JOIN "Corporacao" c ON p."idCorporacao" = c."idCorporacao"
            LEFT JOIN "Usuario" u ON p."idUsuario" = u."idUsuario"
            WHERE ABS(CAST(p."latitudePin" AS DOUBLE PRECISION) - $1) <= $2
              AND ABS(CAST(p."longitudePin" AS DOUBLE PRECISION) - $3) <= $2
              AND p."statusPin" = TRUE
        `, [latitude, radius, longitude]);

        return rows;
    }
}

module.exports = Pin;
