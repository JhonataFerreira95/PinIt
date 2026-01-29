const Karma = require('../models/Karma');
const { cleanDatabase, createTestUsuario, createTestCorporacao, createTestPin } = require('./helpers/database');

describe('Karma Model', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  afterAll(async () => {
    await cleanDatabase();
    const pool = require('../config/database');
    await pool.end();
  });

  describe('create', () => {
    test('deve criar voto positivo de usuário em um pin', async () => {
      const usuario = await createTestUsuario();
      const pin = await createTestPin();

      const id = await Karma.create({
        idUsuario: usuario.idUsuario,
        idPin: pin.idPin,
        voteKarma: true
      });

      expect(id).toBeDefined();
    });

    test('deve criar voto negativo de usuário em um pin', async () => {
      const usuario = await createTestUsuario();
      const pin = await createTestPin();

      const id = await Karma.create({
        idUsuario: usuario.idUsuario,
        idPin: pin.idPin,
        voteKarma: false
      });

      expect(id).toBeDefined();
    });

    test('deve atualizar voto existente ao invés de criar duplicado', async () => {
      const usuario = await createTestUsuario();
      const pin = await createTestPin();

      const id1 = await Karma.create({
        idUsuario: usuario.idUsuario,
        idPin: pin.idPin,
        voteKarma: true
      });

      // Tentar votar novamente no mesmo pin
      const id2 = await Karma.create({
        idUsuario: usuario.idUsuario,
        idPin: pin.idPin,
        voteKarma: false
      });

      // Deve retornar o mesmo ID (atualizou ao invés de criar novo)
      expect(id2).toBe(id1);
    });

    test('deve criar voto de corporação em um pin', async () => {
      const corporacao = await createTestCorporacao();
      const pin = await createTestPin();

      const id = await Karma.create({
        idCorporacaoVotante: corporacao.idCorporacao,
        idPin: pin.idPin,
        voteKarma: true
      });

      expect(id).toBeDefined();
    });
  });

  describe('getKarmaStats', () => {
    test('deve retornar estatísticas de karma de um pin', async () => {
      const usuario1 = await createTestUsuario();
      const usuario2 = await createTestUsuario();
      const usuario3 = await createTestUsuario();
      const pin = await createTestPin();

      // Criar votos
      await Karma.create({ idUsuario: usuario1.idUsuario, idPin: pin.idPin, voteKarma: true });
      await Karma.create({ idUsuario: usuario2.idUsuario, idPin: pin.idPin, voteKarma: true });
      await Karma.create({ idUsuario: usuario3.idUsuario, idPin: pin.idPin, voteKarma: false });

      const stats = await Karma.getKarmaStats(pin.idPin);
      expect(stats).toBeDefined();
      expect(parseInt(stats.positivos)).toBe(2);
      expect(parseInt(stats.negativos)).toBe(1);
      expect(parseInt(stats.total)).toBe(3);
    });
  });
});

