const Comentario = require('../models/Comentario');
const { cleanDatabase, createTestUsuario, createTestCorporacao, createTestPin } = require('./helpers/database');

describe('Comentario Model', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  afterAll(async () => {
    await cleanDatabase();
    const pool = require('../config/database');
    await pool.end();
  });

  describe('create', () => {
    test('deve criar comentário de usuário em um pin', async () => {
      const usuario = await createTestUsuario();
      const pin = await createTestPin();

      const id = await Comentario.create({
        idPin: pin.idPin,
        idUsuario: usuario.idUsuario,
        usuarioComentario: 'Comentário teste'
      });

      expect(id).toBeDefined();

      const comentario = await Comentario.findById(id);
      expect(comentario).toBeDefined();
      expect(comentario.usuarioComentario).toBe('Comentário teste');
      expect(comentario.nomeUsuario).toBe(usuario.nomeUsuario);
    });

    test('deve criar comentário de corporação em um pin', async () => {
      const corporacao = await createTestCorporacao();
      const pin = await createTestPin();

      const id = await Comentario.create({
        idPin: pin.idPin,
        idCorporacao: corporacao.idCorporacao,
        usuarioComentario: 'Comentário da corporação'
      });

      const comentario = await Comentario.findById(id);
      expect(comentario).toBeDefined();
      expect(comentario.nomeCorporacao).toBe(corporacao.nomeCorporacao);
    });
  });

  describe('getByPin', () => {
    test('deve retornar comentários de um pin', async () => {
      const pin = await createTestPin();
      const usuario1 = await createTestUsuario();
      const usuario2 = await createTestUsuario();

      await Comentario.create({
        idPin: pin.idPin,
        idUsuario: usuario1.idUsuario,
        usuarioComentario: 'Comentário 1'
      });

      await Comentario.create({
        idPin: pin.idPin,
        idUsuario: usuario2.idUsuario,
        usuarioComentario: 'Comentário 2'
      });

      const comentarios = await Comentario.getByPin(pin.idPin);
      expect(comentarios.length).toBe(2);
    });
  });
});



