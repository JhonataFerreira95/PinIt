const pool = require('../config/database');
const bcrypt = require('bcryptjs');

class Corporacao {
    static async create(data) {
        const { nomeCorporacao, senhaCorporacao, emailCoporacao, cnpjCoporacao } = data;

        // Hash da senha
        const senhaHash = bcrypt.hashSync(senhaCorporacao, 10);

        const { rows } = await pool.query(`
            INSERT INTO "Corporacao" ("nomeCorporacao", "senhaCorporacao", "emailCoporacao", "cnpjCoporacao")
            VALUES ($1, $2, $3, $4)
            RETURNING "idCorporacao"
        `, [nomeCorporacao, senhaHash, emailCoporacao, cnpjCoporacao]);

        return rows[0].idCorporacao;
    }

    static async findByEmail(emailCoporacao) {
        const { rows } = await pool.query(
            'SELECT * FROM "Corporacao" WHERE "emailCoporacao" = $1',
            [emailCoporacao]
        );
        return rows[0];
    }

    static async findByCnpj(cnpjCoporacao) {
        const { rows } = await pool.query(
            'SELECT * FROM "Corporacao" WHERE "cnpjCoporacao" = $1',
            [cnpjCoporacao]
        );
        return rows[0];
    }

    static async findById(idCorporacao) {
        const { rows } = await pool.query(`
            SELECT "idCorporacao", "nomeCorporacao", "emailCoporacao", "cnpjCoporacao"
            FROM "Corporacao"
            WHERE "idCorporacao" = $1
        `, [idCorporacao]);
        return rows[0];
    }

    static async getAll() {
        const { rows } = await pool.query(
            'SELECT "idCorporacao", "nomeCorporacao", "emailCoporacao", "cnpjCoporacao" FROM "Corporacao"'
        );
        return rows;
    }

    static async update(idCorporacao, data) {
        const { nomeCorporacao, emailCoporacao, cnpjCoporacao } = data;
        const updates = [];
        const values = [];
        let paramCount = 1;

        if (nomeCorporacao !== undefined) {
            updates.push(`"nomeCorporacao" = $${paramCount++}`);
            values.push(nomeCorporacao);
        }
        if (emailCoporacao !== undefined) {
            updates.push(`"emailCoporacao" = $${paramCount++}`);
            values.push(emailCoporacao);
        }
        if (cnpjCoporacao !== undefined) {
            updates.push(`"cnpjCoporacao" = $${paramCount++}`);
            values.push(cnpjCoporacao);
        }

        if (updates.length === 0) {
            return;
        }

        values.push(idCorporacao);
        await pool.query(`
            UPDATE "Corporacao"
            SET ${updates.join(', ')}
            WHERE "idCorporacao" = $${paramCount}
        `, values);
    }

    static async delete(idCorporacao) {
        await pool.query(
            'DELETE FROM "Corporacao" WHERE "idCorporacao" = $1',
            [idCorporacao]
        );
    }

    static verifyPassword(senhaCorporacao, hash) {
        return bcrypt.compareSync(senhaCorporacao, hash);
    }
}

module.exports = Corporacao;
