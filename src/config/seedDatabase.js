const pool = require('./database');
const bcrypt = require('bcryptjs');

async function seedDatabase() {
    try {
        console.log('🌱 Inserindo dados de exemplo...\n');

        // Hash das senhas
        const senhaUsuario = bcrypt.hashSync('senha123', 10);
        const senhaCorporacao = bcrypt.hashSync('senha123', 10);

        await pool.query('BEGIN');

        // Inserir usuário
        const usuarioResult = await pool.query(`
            INSERT INTO "Usuario" ("nomeUsuario", "emailUsuario", "senhaUsuario")
            VALUES ($1, $2, $3)
            ON CONFLICT ("emailUsuario") DO UPDATE
            SET "nomeUsuario" = EXCLUDED."nomeUsuario",
                "senhaUsuario" = EXCLUDED."senhaUsuario"
            RETURNING "idUsuario"
        `, ['João Silva', 'joao@email.com', senhaUsuario]);

        console.log('✅ Usuário criado:');
        console.log('   ID:', usuarioResult.rows[0].idUsuario);
        console.log('   Nome: João Silva');
        console.log('   Email: joao@email.com');
        console.log('   Senha: senha123\n');

        // Inserir corporação
        const corporacaoResult = await pool.query(`
            INSERT INTO "Corporacao" ("nomeCorporacao", "senhaCorporacao", "emailCoporacao", "cnpjCoporacao")
            VALUES ($1, $2, $3, $4)
            ON CONFLICT ("emailCoporacao") DO UPDATE
            SET "nomeCorporacao" = EXCLUDED."nomeCorporacao",
                "senhaCorporacao" = EXCLUDED."senhaCorporacao",
                "cnpjCoporacao" = EXCLUDED."cnpjCoporacao"
            RETURNING "idCorporacao"
        `, ['Empresa Exemplo LTDA', senhaCorporacao, 'empresa@email.com', '12.345.678/0001-90']);

        console.log('✅ Corporação criada:');
        console.log('   ID:', corporacaoResult.rows[0].idCorporacao);
        console.log('   Nome: Empresa Exemplo LTDA');
        console.log('   Email: empresa@email.com');
        console.log('   CNPJ: 12.345.678/0001-90');
        console.log('   Senha: senha123\n');

        await pool.query('COMMIT');

        console.log('✨ Dados de exemplo inseridos com sucesso!');
        console.log('\n📝 Credenciais para login:');
        console.log('   Usuário:');
        console.log('     Email: joao@email.com');
        console.log('     Senha: senha123');
        console.log('   Corporação:');
        console.log('     Email: empresa@email.com');
        console.log('     Senha: senha123');

    } catch (error) {
        await pool.query('ROLLBACK');
        console.error('❌ Erro ao inserir dados:', error.message);
        process.exit(1);
    } finally {
        await pool.end();
        process.exit(0);
    }
}

seedDatabase();
