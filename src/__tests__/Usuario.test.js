// Este arquivo foi movido para Usuario.model.test.js
// Mantido apenas para compatibilidade - os testes completos estão em:
// - src/__tests__/Usuario.model.test.js (testes do model)
// - src/__tests__/usuario.controller.test.js (testes do controller)

const Usuario = require('../models/Usuario');

describe('Usuario Model - Testes Básicos (sem banco)', () => {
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

