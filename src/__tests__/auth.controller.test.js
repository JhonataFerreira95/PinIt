const request = require('supertest');
const express = require('express');
const authRoutes = require('../routes/authRoutes');
const { cleanDatabase, createTestUsuario, createTestCorporacao } = require('./helpers/database');

// Criar app de teste
const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);

describe('Auth Controller', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  afterAll(async () => {
    await cleanDatabase();
    const pool = require('../config/database');
    await pool.end();
  });

  describe('POST /api/auth/usuario', () => {
    test('deve fazer login com credenciais válidas', async () => {
      await createTestUsuario({
        emailUsuario: 'gustavorocha.dev@hotmail.com',
        senhaUsuario: 'asdasd'
      });

      const response = await request(app)
        .post('/api/auth/usuario')
        .send({
          emailUsuario: 'gustavorocha.dev@hotmail.com',
          senhaUsuario: 'asdasd'
        })
        .expect(200);

      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('usuario');
      expect(response.body.usuario.emailUsuario).toBe('login@teste.com');
    });

    test('deve retornar 401 para senha incorreta', async () => {
      await createTestUsuario({
        emailUsuario: 'login@teste.com',
        senhaUsuario: 'senha123'
      });

      await request(app)
        .post('/api/auth/usuario')
        .send({
          emailUsuario: 'login@teste.com',
          senhaUsuario: 'senhaErrada'
        })
        .expect(401);
    });

    test('deve retornar 401 para email não existente', async () => {
      await request(app)
        .post('/api/auth/usuario')
        .send({
          emailUsuario: 'naoexiste@teste.com',
          senhaUsuario: 'senha123'
        })
        .expect(401);
    });

    test('deve retornar 400 para campos faltando', async () => {
      await request(app)
        .post('/api/auth/usuario')
        .send({
          emailUsuario: 'teste@teste.com'
          // senha faltando
        })
        .expect(400);
    });
  });

  describe('POST /api/auth/corporacao', () => {
    test('deve fazer login de corporação com credenciais válidas', async () => {
      await createTestCorporacao({
        emailCoporacao: 'corp@teste.com',
        senhaCorporacao: 'senha123'
      });

      const response = await request(app)
        .post('/api/auth/corporacao')
        .send({
          emailCoporacao: 'corp@teste.com',
          senhaCorporacao: 'senha123'
        })
        .expect(200);

      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('corporacao');
      expect(response.body.corporacao.emailCoporacao).toBe('corp@teste.com');
    });

    test('deve retornar 401 para senha incorreta', async () => {
      await createTestCorporacao({
        emailCoporacao: 'corp@teste.com',
        senhaCorporacao: 'senha123'
      });

      await request(app)
        .post('/api/auth/corporacao')
        .send({
          emailCoporacao: 'corp@teste.com',
          senhaCorporacao: 'senhaErrada'
        })
        .expect(401);
    });
  });
});



