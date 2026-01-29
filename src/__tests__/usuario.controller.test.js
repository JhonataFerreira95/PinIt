const request = require('supertest');
const express = require('express');
const usuarioRoutes = require('../routes/usuarioRoutes');
const { cleanDatabase } = require('./helpers/database');

const app = express();
app.use(express.json());
app.use('/api/usuarios', usuarioRoutes);

describe('Usuario Controller', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  afterAll(async () => {
    await cleanDatabase();
    const pool = require('../config/database');
    await pool.end();
  });

  describe('POST /api/usuarios', () => {
    test('deve criar um novo usuário', async () => {
      const response = await request(app)
        .post('/api/usuarios')
        .send({
          nomeUsuario: 'Novo Usuario',
          emailUsuario: 'novo@teste.com',
          senhaUsuario: 'senha123'
        })
        .expect(201);

      expect(response.body).toHaveProperty('message');
      expect(response.body).toHaveProperty('usuario');
      expect(response.body.usuario.nomeUsuario).toBe('Novo Usuario');
      expect(response.body.usuario.emailUsuario).toBe('novo@teste.com');
    });

    test('deve retornar 400 para campos faltando', async () => {
      await request(app)
        .post('/api/usuarios')
        .send({
          nomeUsuario: 'Teste'
          // email e senha faltando
        })
        .expect(400);
    });

    test('deve retornar 409 para email duplicado', async () => {
      const email = 'duplicado@teste.com';

      // Criar primeiro usuário
      await request(app)
        .post('/api/usuarios')
        .send({
          nomeUsuario: 'Usuario 1',
          emailUsuario: email,
          senhaUsuario: 'senha123'
        })
        .expect(201);

      // Tentar criar segundo com mesmo email
      await request(app)
        .post('/api/usuarios')
        .send({
          nomeUsuario: 'Usuario 2',
          emailUsuario: email,
          senhaUsuario: 'senha123'
        })
        .expect(409);
    });
  });

  describe('GET /api/usuarios', () => {
    test('deve retornar lista de usuários', async () => {
      // Criar alguns usuários
      await request(app)
        .post('/api/usuarios')
        .send({
          nomeUsuario: 'Usuario 1',
          emailUsuario: 'user1@teste.com',
          senhaUsuario: 'senha123'
        });

      await request(app)
        .post('/api/usuarios')
        .send({
          nomeUsuario: 'Usuario 2',
          emailUsuario: 'user2@teste.com',
          senhaUsuario: 'senha123'
        });

      const response = await request(app)
        .get('/api/usuarios')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('GET /api/usuarios/:id', () => {
    test('deve retornar usuário por ID', async () => {
      const createResponse = await request(app)
        .post('/api/usuarios')
        .send({
          nomeUsuario: 'Busca Usuario',
          emailUsuario: 'busca@teste.com',
          senhaUsuario: 'senha123'
        });

      const userId = createResponse.body.usuario.idUsuario;

      const response = await request(app)
        .get(`/api/usuarios/${userId}`)
        .expect(200);

      expect(response.body.idUsuario).toBe(userId);
      expect(response.body.nomeUsuario).toBe('Busca Usuario');
    });

    test('deve retornar 404 para ID não existente', async () => {
      await request(app)
        .get('/api/usuarios/99999')
        .expect(404);
    });
  });

  describe('PUT /api/usuarios/:id', () => {
    test('deve atualizar usuário', async () => {
      const createResponse = await request(app)
        .post('/api/usuarios')
        .send({
          nomeUsuario: 'Usuario Original',
          emailUsuario: 'original@teste.com',
          senhaUsuario: 'senha123'
        });

      const userId = createResponse.body.usuario.idUsuario;

      const response = await request(app)
        .put(`/api/usuarios/${userId}`)
        .send({
          nomeUsuario: 'Usuario Atualizado',
          emailUsuario: 'atualizado@teste.com'
        })
        .expect(200);

      expect(response.body.usuario.nomeUsuario).toBe('Usuario Atualizado');
      expect(response.body.usuario.emailUsuario).toBe('atualizado@teste.com');
    });
  });

  describe('DELETE /api/usuarios/:id', () => {
    test('deve deletar usuário', async () => {
      const createResponse = await request(app)
        .post('/api/usuarios')
        .send({
          nomeUsuario: 'Usuario Delete',
          emailUsuario: 'delete@teste.com',
          senhaUsuario: 'senha123'
        });

      const userId = createResponse.body.usuario.idUsuario;

      await request(app)
        .delete(`/api/usuarios/${userId}`)
        .expect(200);

      // Verificar que foi deletado
      await request(app)
        .get(`/api/usuarios/${userId}`)
        .expect(404);
    });
  });
});



