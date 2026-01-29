const Usuario = require('../models/Usuario');
const { cleanDatabase, createTestUsuario } = require('./helpers/database');

describe('Usuario Model', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  afterAll(async () => {
    await cleanDatabase();
    const pool = require('../config/database');
    await pool.end();
  });

  describe('create', () => {
    test('deve criar um novo usuário', async () => {
      const data = {
        nomeUsuario: 'João Silva',
        emailUsuario: 'joao@teste.com',
        senhaUsuario: 'senha123'
      };

      const id = await Usuario.create(data);
      expect(id).toBeDefined();
      expect(typeof id).toBe('number');

      const usuario = await Usuario.findById(id);
      expect(usuario).toBeDefined();
      expect(usuario.nomeUsuario).toBe(data.nomeUsuario);
      expect(usuario.emailUsuario).toBe(data.emailUsuario);
      expect(usuario.senhaUsuario).not.toBe(data.senhaUsuario); // Deve estar hasheado
    });
  });

  describe('findByEmail', () => {
    test('deve encontrar usuário por email', async () => {
      const usuario = await createTestUsuario({ emailUsuario: 'busca@teste.com' });

      const found = await Usuario.findByEmail('busca@teste.com');
      expect(found).toBeDefined();
      expect(found.idUsuario).toBe(usuario.idUsuario);
      expect(found.emailUsuario).toBe('busca@teste.com');
    });

    test('deve retornar undefined para email não existente', async () => {
      const found = await Usuario.findByEmail('naoexiste@teste.com');
      expect(found).toBeUndefined();
    });
  });

  describe('findById', () => {
    test('deve encontrar usuário por ID', async () => {
      const usuario = await createTestUsuario();

      const found = await Usuario.findById(usuario.idUsuario);
      expect(found).toBeDefined();
      expect(found.idUsuario).toBe(usuario.idUsuario);
      expect(found.nomeUsuario).toBe(usuario.nomeUsuario);
      expect(found.emailUsuario).toBe(usuario.emailUsuario);
    });

    test('deve retornar undefined para ID não existente', async () => {
      const found = await Usuario.findById(99999);
      expect(found).toBeUndefined();
    });
  });

  describe('getAll', () => {
    test('deve retornar todos os usuários', async () => {
      await createTestUsuario({ nomeUsuario: 'Usuario 1' });
      await createTestUsuario({ nomeUsuario: 'Usuario 2' });
      await createTestUsuario({ nomeUsuario: 'Usuario 3' });

      const usuarios = await Usuario.getAll();
      expect(usuarios).toHaveLength(3);
    });

    test('deve retornar array vazio quando não há usuários', async () => {
      const usuarios = await Usuario.getAll();
      expect(usuarios).toHaveLength(0);
    });
  });

  describe('update', () => {
    test('deve atualizar nome e email do usuário', async () => {
      const usuario = await createTestUsuario();

      await Usuario.update(usuario.idUsuario, {
        nomeUsuario: 'Nome Atualizado',
        emailUsuario: 'novoemail@teste.com'
      });

      const updated = await Usuario.findById(usuario.idUsuario);
      expect(updated.nomeUsuario).toBe('Nome Atualizado');
      expect(updated.emailUsuario).toBe('novoemail@teste.com');
    });

    test('deve atualizar apenas o nome', async () => {
      const usuario = await createTestUsuario();

      await Usuario.update(usuario.idUsuario, {
        nomeUsuario: 'Apenas Nome'
      });

      const updated = await Usuario.findById(usuario.idUsuario);
      expect(updated.nomeUsuario).toBe('Apenas Nome');
      expect(updated.emailUsuario).toBe(usuario.emailUsuario);
    });
  });

  describe('delete', () => {
    test('deve deletar um usuário', async () => {
      const usuario = await createTestUsuario();
      const id = usuario.idUsuario;

      await Usuario.delete(id);

      const found = await Usuario.findById(id);
      expect(found).toBeUndefined();
    });
  });

  describe('verifyPassword', () => {
    test('deve retornar true para senha correta', () => {
      const bcrypt = require('bcryptjs');
      const senha = 'senha123';
      const hash = bcrypt.hashSync(senha, 10);

      const result = Usuario.verifyPassword(senha, hash);
      expect(result).toBe(true);
    });

    test('deve retornar false para senha incorreta', () => {
      const bcrypt = require('bcryptjs');
      const senhaCorreta = 'senha123';
      const senhaErrada = 'senhaErrada';
      const hash = bcrypt.hashSync(senhaCorreta, 10);

      const result = Usuario.verifyPassword(senhaErrada, hash);
      expect(result).toBe(false);
    });
  });
});



