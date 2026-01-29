const pool = require('./database');
const fs = require('fs');
const path = require('path');

async function initDatabase() {
    try {
        const sqlPath = path.join(__dirname, '../../database.sql');
        const sql = fs.readFileSync(sqlPath, 'utf8');
        
        // Executa o script SQL
        await pool.query(sql);
        
        console.log('✅ Banco de dados inicializado com sucesso!');
        
        // Lista as tabelas criadas
        const { rows } = await pool.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
            ORDER BY table_name
        `);
        console.log(`\n📊 Tabelas existentes: ${rows.length}`);
        rows.forEach(table => {
            console.log(`   - ${table.table_name}`);
        });
        
    } catch (error) {
        console.error('❌ Erro ao inicializar banco de dados:', error.message);
        process.exit(1);
    } finally {
        await pool.end();
        process.exit(0);
    }
}

initDatabase();
