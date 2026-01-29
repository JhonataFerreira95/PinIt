const pool = require('./database');

async function migrateDatabase() {
    try {
        console.log('🔄 Executando migração do banco de dados (PostgreSQL)...\n');
        await pool.query('BEGIN');

        // 1. Migração para permitir usuários criarem pins
        await pool.query(`
            ALTER TABLE "Pin"
            ADD COLUMN IF NOT EXISTS "idUsuario" INTEGER REFERENCES "Usuario"("idUsuario") ON DELETE CASCADE
        `);

        await pool.query(`
            ALTER TABLE "Pin"
            ALTER COLUMN "idCorporacao" DROP NOT NULL
        `);

        await pool.query(`
            ALTER TABLE "Pin"
            DROP CONSTRAINT IF EXISTS pin_creator_check
        `);

        await pool.query(`
            ALTER TABLE "Pin"
            ADD CONSTRAINT pin_creator_check
            CHECK (
                ("idCorporacao" IS NOT NULL AND "idUsuario" IS NULL)
                OR ("idCorporacao" IS NULL AND "idUsuario" IS NOT NULL)
            )
        `);

        await pool.query(`
            CREATE INDEX IF NOT EXISTS idx_pin_usuario ON "Pin"("idUsuario")
        `);

        // 2. Migração para permitir corporações comentarem
        await pool.query(`
            ALTER TABLE "Comentario"
            ADD COLUMN IF NOT EXISTS "idCorporacao" INTEGER REFERENCES "Corporacao"("idCorporacao") ON DELETE CASCADE
        `);

        await pool.query(`
            ALTER TABLE "Comentario"
            ALTER COLUMN "idUsuario" DROP NOT NULL
        `);

        await pool.query(`
            ALTER TABLE "Comentario"
            DROP CONSTRAINT IF EXISTS comentario_creator_check
        `);

        await pool.query(`
            ALTER TABLE "Comentario"
            ADD CONSTRAINT comentario_creator_check
            CHECK (
                ("idUsuario" IS NOT NULL AND "idCorporacao" IS NULL)
                OR ("idUsuario" IS NULL AND "idCorporacao" IS NOT NULL)
            )
        `);

        await pool.query(`
            CREATE INDEX IF NOT EXISTS idx_comentario_corporacao ON "Comentario"("idCorporacao")
        `);

        // 3. Migração para permitir karma em comentários e votos de corporações
        await pool.query(`
            ALTER TABLE "Karma"
            ADD COLUMN IF NOT EXISTS "idCorporacaoVotante" INTEGER REFERENCES "Corporacao"("idCorporacao") ON DELETE CASCADE
        `);

        await pool.query(`
            ALTER TABLE "Karma"
            ADD COLUMN IF NOT EXISTS "idComentario" INTEGER REFERENCES "Comentario"("idComentario") ON DELETE CASCADE
        `);

        await pool.query(`
            ALTER TABLE "Karma"
            ALTER COLUMN "idUsuario" DROP NOT NULL
        `);

        await pool.query(`
            ALTER TABLE "Karma"
            DROP CONSTRAINT IF EXISTS karma_votante_check
        `);

        await pool.query(`
            ALTER TABLE "Karma"
            ADD CONSTRAINT karma_votante_check
            CHECK (
                ("idUsuario" IS NOT NULL AND "idCorporacaoVotante" IS NULL)
                OR ("idUsuario" IS NULL AND "idCorporacaoVotante" IS NOT NULL)
            )
        `);

        await pool.query(`
            ALTER TABLE "Karma"
            DROP CONSTRAINT IF EXISTS karma_target_check
        `);

        await pool.query(`
            ALTER TABLE "Karma"
            ADD CONSTRAINT karma_target_check
            CHECK (
                ("IdCorporacao" IS NOT NULL AND "idPin" IS NULL AND "idComentario" IS NULL)
                OR ("IdCorporacao" IS NULL AND "idPin" IS NOT NULL AND "idComentario" IS NULL)
                OR ("IdCorporacao" IS NULL AND "idPin" IS NULL AND "idComentario" IS NOT NULL)
            )
        `);

        await pool.query(`
            CREATE INDEX IF NOT EXISTS idx_karma_corporacao_votante ON "Karma"("idCorporacaoVotante")
        `);

        await pool.query(`
            CREATE INDEX IF NOT EXISTS idx_karma_comentario ON "Karma"("idComentario")
        `);

        // 4. Migração para adicionar nomeCorporacao
        await pool.query(`
            ALTER TABLE "Corporacao"
            ADD COLUMN IF NOT EXISTS "nomeCorporacao" VARCHAR(255)
        `);

        // Se a coluna foi criada agora (não existia), definir um valor padrão para registros existentes
        await pool.query(`
            UPDATE "Corporacao"
            SET "nomeCorporacao" = COALESCE("nomeCorporacao", "emailCoporacao")
            WHERE "nomeCorporacao" IS NULL
        `);

        // Tornar a coluna NOT NULL após preencher valores
        await pool.query(`
            ALTER TABLE "Corporacao"
            ALTER COLUMN "nomeCorporacao" SET NOT NULL
        `);

        await pool.query('COMMIT');
        console.log('✅ Migração concluída com sucesso!');
        console.log('\n📋 Mudanças aplicadas:');
        console.log('   - Usuários podem criar pins');
        console.log('   - Corporações podem criar comentários');
        console.log('   - Corporações podem votar (karma)');
        console.log('   - Comentários podem receber karma');
        console.log('   - Adicionada coluna nomeCorporacao na tabela Corporacao');
    } catch (error) {
        await pool.query('ROLLBACK');
        console.error('❌ Erro ao atualizar banco de dados:', error.message);
        process.exit(1);
    } finally {
        await pool.end();
        process.exit(0);
    }
}

migrateDatabase();

