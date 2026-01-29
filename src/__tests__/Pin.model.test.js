const Pin = require('../models/Pin');
const { cleanDatabase, createTestCorporacao, createTestUsuario, createTestPin } = require('./helpers/database');

describe('Pin Model', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  afterAll(async () => {
    await cleanDatabase();
    const pool = require('../config/database');
    await pool.end();
  });

  describe('create', () => {
    test('deve criar um pin com corporação', async () => {
      const corporacao = await createTestCorporacao();

      const data = {
        latitudePin: '-23.5505',
        longitudePin: '-46.6333',
        tituloPin: 'Pin Teste',
        descricaoPin: 'Descrição teste',
        categoriaPin: 'Parque',
        statusPin: true,
        idCorporacao: corporacao.idCorporacao
      };

      const id = await Pin.create(data);
      expect(id).toBeDefined();

      const pin = await Pin.findById(id);
      expect(pin).toBeDefined();
      expect(pin.tituloPin).toBe(data.tituloPin);
      expect(pin.idCorporacao).toBe(corporacao.idCorporacao);
    });

    test('deve criar um pin com usuário', async () => {
      const usuario = await createTestUsuario();

      const data = {
        latitudePin: '-23.5505',
        longitudePin: '-46.6333',
        tituloPin: 'Pin Usuario',
        descricaoPin: 'Descrição',
        categoriaPin: 'Lazer',
        statusPin: true,
        idUsuario: usuario.idUsuario
      };

      const id = await Pin.create(data);
      const pin = await Pin.findById(id);
      expect(pin.idUsuario).toBe(usuario.idUsuario);
    });
  });

  describe('findById', () => {
    test('deve encontrar pin por ID com dados da corporação', async () => {
      const corporacao = await createTestCorporacao();
      const pin = await createTestPin({ idCorporacao: corporacao.idCorporacao });

      const found = await Pin.findById(pin.idPin);
      expect(found).toBeDefined();
      expect(found.idPin).toBe(pin.idPin);
      expect(found.nomeCorporacao).toBe(corporacao.nomeCorporacao);
    });

    test('deve encontrar pin por ID com dados do usuário', async () => {
      const usuario = await createTestUsuario();
      const pin = await createTestPin({ idUsuario: usuario.idUsuario });

      const found = await Pin.findById(pin.idPin);
      expect(found).toBeDefined();
      expect(found.nomeUsuario).toBe(usuario.nomeUsuario);
    });
  });

  describe('getAll', () => {
    test('deve retornar todos os pins', async () => {
      await createTestPin({ tituloPin: 'Pin 1' });
      await createTestPin({ tituloPin: 'Pin 2' });
      await createTestPin({ tituloPin: 'Pin 3' });

      const pins = await Pin.getAll();
      expect(pins.length).toBeGreaterThanOrEqual(3);
    });

    test('deve filtrar por categoria', async () => {
      await createTestPin({ categoriaPin: 'Parque' });
      await createTestPin({ categoriaPin: 'Restaurante' });
      await createTestPin({ categoriaPin: 'Parque' });

      const pins = await Pin.getAll({ categoriaPin: 'Parque' });
      expect(pins.length).toBeGreaterThanOrEqual(2);
      pins.forEach(pin => {
        expect(pin.categoriaPin).toBe('Parque');
      });
    });

    test('deve filtrar por status', async () => {
      await createTestPin({ statusPin: true });
      await createTestPin({ statusPin: false });
      await createTestPin({ statusPin: true });

      const pins = await Pin.getAll({ statusPin: true });
      expect(pins.length).toBeGreaterThanOrEqual(2);
      pins.forEach(pin => {
        expect(pin.statusPin).toBe(true);
      });
    });
  });
});



