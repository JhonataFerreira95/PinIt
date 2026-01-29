const Corporacao = require('../models/Corporacao');
const { cleanDatabase, createTestCorporacao } = require('./helpers/database');

describe('Corporacao Model', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  afterAll(async () => {
    await cleanDatabase();
    const pool = require('../config/database');
    await pool.end();
  });

  describe('create', () => {
    test('deve criar uma nova corporação', async () => {
      const data = {
        nomeCorporacao: 'Empresa Teste',
        emailCoporacao: 'empresa@teste.com',
        senhaCorporacao: 'senha123',
        cnpjCoporacao: '12345678000190'
      };

      const id = await Corporacao.create(data);
      expect(id).toBeDefined();
      expect(typeof id).toBe('number');

      const corporacao = await Corporacao.findById(id);
      expect(corporacao).toBeDefined();
      expect(corporacao.nomeCorporacao).toBe(data.nomeCorporacao);
      expect(corporacao.emailCoporacao).toBe(data.emailCoporacao);
      expect(corporacao.cnpjCoporacao).toBe(data.cnpjCoporacao);
    });
  });

  describe('findByEmail', () => {
    test('deve encontrar corporação por email', async () => {
      const corporacao = await createTestCorporacao({ emailCoporacao: 'busca@teste.com' });

      const found = await Corporacao.findByEmail('busca@teste.com');
      expect(found).toBeDefined();
      expect(found.idCorporacao).toBe(corporacao.idCorporacao);
      expect(found.emailCoporacao).toBe('busca@teste.com');
    });
  });

  describe('findByCnpj', () => {
    test('deve encontrar corporação por CNPJ', async () => {
      const cnpj = '98765432000111';
      const corporacao = await createTestCorporacao({ cnpjCoporacao: cnpj });

      const found = await Corporacao.findByCnpj(cnpj);
      expect(found).toBeDefined();
      expect(found.idCorporacao).toBe(corporacao.idCorporacao);
      expect(found.cnpjCoporacao).toBe(cnpj);
    });
  });

  describe('findById', () => {
    test('deve encontrar corporação por ID', async () => {
      const corporacao = await createTestCorporacao();

      const found = await Corporacao.findById(corporacao.idCorporacao);
      expect(found).toBeDefined();
      expect(found.idCorporacao).toBe(corporacao.idCorporacao);
    });
  });

  describe('getAll', () => {
    test('deve retornar todas as corporações', async () => {
      await createTestCorporacao({ nomeCorporacao: 'Corp 1' });
      await createTestCorporacao({ nomeCorporacao: 'Corp 2' });

      const corporacoes = await Corporacao.getAll();
      expect(corporacoes.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('update', () => {
    test('deve atualizar dados da corporação', async () => {
      const corporacao = await createTestCorporacao();

      await Corporacao.update(corporacao.idCorporacao, {
        nomeCorporacao: 'Nome Atualizado',
        emailCoporacao: 'novoemail@teste.com'
      });

      const updated = await Corporacao.findById(corporacao.idCorporacao);
      expect(updated.nomeCorporacao).toBe('Nome Atualizado');
      expect(updated.emailCoporacao).toBe('novoemail@teste.com');
    });
  });

  describe('delete', () => {
    test('deve deletar uma corporação', async () => {
      const corporacao = await createTestCorporacao();
      const id = corporacao.idCorporacao;

      await Corporacao.delete(id);

      const found = await Corporacao.findById(id);
      expect(found).toBeUndefined();
    });
  });

  describe('verifyPassword', () => {
    test('deve verificar senha corretamente', () => {
      const bcrypt = require('bcryptjs');
      const senha = 'senha123';
      const hash = bcrypt.hashSync(senha, 10);

      expect(Corporacao.verifyPassword(senha, hash)).toBe(true);
      expect(Corporacao.verifyPassword('senhaErrada', hash)).toBe(false);
    });
  });
});



