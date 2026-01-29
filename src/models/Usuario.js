const pool = require('../config/database');
const bcrypt = require('bcryptjs');

class Usuario {
    static async create(data) {
        const { nomeUsuario, emailUsuario, senhaUsuario } = data;

        // Hash da senha
        const senhaHash = bcrypt.hashSync(senhaUsuario, 10);

        const { rows } = await pool.query(`
            INSERT INTO "Usuario" ("nomeUsuario", "emailUsuario", "senhaUsuario")
            VALUES ($1, $2, $3)
            RETURNING "idUsuario"
        `, [nomeUsuario, emailUsuario, senhaHash]);

        return rows[0].idUsuario;
    }

    static async findByEmail(emailUsuario) {
        const { rows } = await pool.query(
            'SELECT * FROM "Usuario" WHERE "emailUsuario" = $1',
            [emailUsuario]
        );
        return rows[0];
    }

    static async findById(idUsuario) {
        const { rows } = await pool.query(
            'SELECT "idUsuario", "nomeUsuario", "emailUsuario" FROM "Usuario" WHERE "idUsuario" = $1',
            [idUsuario]
        );
        return rows[0];
    }

    static async getAll() {
        const { rows } = await pool.query(
            'SELECT "idUsuario", "nomeUsuario", "emailUsuario" FROM "Usuario"'
        );
        return rows;
    }

    static async update(idUsuario, data) {
        const { nomeUsuario, emailUsuario } = data;
        await pool.query(`
            UPDATE "Usuario"
            SET "nomeUsuario" = $1, "emailUsuario" = $2
            WHERE "idUsuario" = $3
        `, [nomeUsuario, emailUsuario, idUsuario]);
    }

    static async delete(idUsuario) {
        await pool.query(
            'DELETE FROM "Usuario" WHERE "idUsuario" = $1',
            [idUsuario]
        );
    }

    static verifyPassword(senhaUsuario, hash) {
        return bcrypt.compareSync(senhaUsuario, hash);
    }
}

module.exports = Usuario;
