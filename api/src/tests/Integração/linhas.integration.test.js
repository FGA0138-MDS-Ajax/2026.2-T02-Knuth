const request = require('supertest');
const { PostgreSqlContainer } = require('@testcontainers/postgresql');
const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

jest.setTimeout(60000);

let container;
let app;

// ----- Mocks -----

jest.mock('../../services/alertasService', () => ({
  listarAlertasVigentes: jest.fn().mockResolvedValue([]),
  vigentesPara: jest.fn().mockResolvedValue([]),
  filtrarAlertasParaItens: jest.fn().mockReturnValue([]),
}));

// ----- Testes -----

describe('Integração - API de Linhas e PostgreSQL', () => {

  beforeAll(async () => {
    // Inicializa o container PostgreSQL
    container = await new PostgreSqlContainer(
      'postgres:15-alpine'
    ).start();

    // Configura as variáveis de ambiente
    process.env.DB_HOST = container.getHost();
    process.env.DB_PORT = container.getPort();
    process.env.DB_USER = container.getUsername();
    process.env.DB_PASSWORD = container.getPassword();
    process.env.DB_NAME = container.getDatabase();

    const client = new Client({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
    });

    await client.connect();

    try {
      // Inicializa a estrutura do banco
      const initSqlPath = path.resolve(
        __dirname,
        '../../../../infrastructure/init.sql'
      );

      const initSql = fs.readFileSync(initSqlPath, 'utf8');

      await client.query(initSql);

      // Insere os dados necessários para os testes
      await client.query(`
        INSERT INTO calendario (id, tipo_dia, inicio, fim)
        VALUES
          ('C1', 'DIA_UTIL', '2026-01-01', '2026-12-31');

        INSERT INTO linhas (id, codigo, nome, cor)
        VALUES
          ('1', '0.600', 'Planaltina', '#FFF'),
          ('2', '0.110', 'UnB', '#FFF');

        INSERT INTO paradas (id, nome, latitude, longitude)
        VALUES
          ('P1', 'Terminal', -15.0, -47.0),
          ('P2', 'Rodoviária', -15.1, -47.1);

        INSERT INTO viagens (
          id, linha_id, calendario_id, sentido, destino
        )
        VALUES
          ('V1', '1', 'C1', 'IDA', 'Rodoviária');

        INSERT INTO horarios_paradas (
          viagem_id, parada_id, sequencia, partida, chegada
        )
        VALUES
          ('V1', 'P1', 1, '05:00:00', '05:00:00'),
          ('V1', 'P2', 2, '05:30:00', '05:30:00');
      `);

    } finally {
      await client.end();
    }

    // Importa a aplicação após configurar o banco
    app = require('../../app');
  });

  afterAll(async () => {
    try {
      if (app) {
        const pool = require('../../config/database');
        await pool.end();
      }
    } finally {
      if (container) {
        await container.stop();
      }
    }
  });

  // ----- RF07: Busca de linhas -----

  describe('GET /api/v1/linhas', () => {

    it('Deve listar as linhas cadastradas no banco', async () => {
      const response = await request(app)
        .get('/api/v1/linhas');

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);

      expect(response.body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            codigo: '0.600',
            nome: 'Planaltina',
          }),
          expect.objectContaining({
            codigo: '0.110',
            nome: 'UnB',
          }),
        ])
      );
    });

    it('Deve buscar uma linha pelo número', async () => {
      const response = await request(app)
        .get('/api/v1/linhas')
        .query({ busca: '0.600' });

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
      expect(response.body[0].codigo).toBe('0.600');
      expect(response.body[0].nome).toBe('Planaltina');
    });

    it('Deve buscar uma linha pelo nome', async () => {
      const response = await request(app)
        .get('/api/v1/linhas')
        .query({ busca: 'UnB' });

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
      expect(response.body[0].codigo).toBe('0.110');
      expect(response.body[0].nome).toBe('UnB');
    });

    it('Deve retornar uma lista vazia para uma busca inexistente', async () => {
      const response = await request(app)
        .get('/api/v1/linhas')
        .query({ busca: 'Linha Fantasma' });

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });
  });

  // ----- RF08: Consulta de itinerários -----

  describe('GET /api/v1/linhas/:id/itinerario', () => {

    it('Deve retornar o itinerário na sequência correta', async () => {
      const response = await request(app)
        .get('/api/v1/linhas/1/itinerario');

      expect(response.status).toBe(200);
      expect(response.body.codigo).toBe('0.600');

      expect(response.body.itinerario.IDA)
        .toHaveLength(2);

      expect(response.body.itinerario.IDA[0].nome)
        .toBe('Terminal');

      expect(response.body.itinerario.IDA[1].nome)
        .toBe('Rodoviária');
    });

    it('Deve retornar 404 ao consultar o itinerário de uma linha inexistente', async () => {
      const response = await request(app)
        .get('/api/v1/linhas/999999/itinerario');

      expect(response.status).toBe(404);
    });
  });

  // ----- RF10: Consulta de horários -----

  describe('GET /api/v1/linhas/:id/horarios', () => {

    it('Deve retornar os horários agrupados por sentido e tipo de dia', async () => {
      const response = await request(app)
        .get('/api/v1/linhas/1/horarios');

      expect(response.status).toBe(200);

      expect(response.body).toHaveProperty(
        'quadroHorarios.IDA.DIA_UTIL'
      );

      expect(
        response.body.quadroHorarios.IDA.DIA_UTIL[0]
      ).toBe('05:00');
    });

    it('Deve retornar 404 ao consultar os horários de uma linha inexistente', async () => {
      const response = await request(app)
        .get('/api/v1/linhas/999999/horarios');

      expect(response.status).toBe(404);
    });
  });
});