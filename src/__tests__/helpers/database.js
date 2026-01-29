const pool = require('../../config/database');

/**
 * Limpa dados de teste do banco de dados
 * Execute antes e depois dos testes para manter o banco limpo
 */
async function cleanDatabase() {
  try {
    // Deletar em ordem (respeitando foreign keys)
    await pool.query('DELETE FROM "Karma"');
    await pool.query('DELETE FROM "Comentario"');
    await pool.query('DELETE FROM "Pin"');
    await pool.query('DELETE FROM "Usuario"');
    await pool.query('DELETE FROM "Corporacao"');
    console.log('✅ Banco de dados limpo');
  } catch (error) {
    console.error('❌ Erro ao limpar banco:', error.message);
    throw error;
  }
}

/**
 * Cria um usuário de teste
 */
async function createTestUsuario(data = {}) {
  const Usuario = require('../../models/Usuario');
  const defaultData = {
    nomeUsuario: 'Usuario Teste',
    emailUsuario: `teste${Date.now()}@teste.com`,
    senhaUsuario: 'senha123'
  };
  const usuarioData = { ...defaultData, ...data };
  const id = await Usuario.create(usuarioData);
  return await Usuario.findById(id);
}

/**
 * Cria uma corporação de teste
 */
async function createTestCorporacao(data = {}) {
  const Corporacao = require('../../models/Corporacao');
  const defaultData = {
    nomeCorporacao: 'Corporacao Teste',
    emailCoporacao: `corp${Date.now()}@teste.com`,
    senhaCorporacao: 'senha123',
    cnpjCoporacao: `${Date.now()}`
  };
  const corporacaoData = { ...defaultData, ...data };
  const id = await Corporacao.create(corporacaoData);
  return await Corporacao.findById(id);
}

/**
 * Cria um pin de teste
 */
async function createTestPin(data = {}) {
  const Pin = require('../../models/Pin');
  const defaultData = {
    latitudePin: '-23.5505',
    longitudePin: '-46.6333',
    tituloPin: 'Pin Teste',
    descricaoPin: 'Descrição do pin teste',
    categoriaPin: 'Teste',
    statusPin: true
  };
  const pinData = { ...defaultData, ...data };
  const id = await Pin.create(pinData);
  return await Pin.findById(id);
}

module.exports = {
  cleanDatabase,
  createTestUsuario,
  createTestCorporacao,
  createTestPin
};



