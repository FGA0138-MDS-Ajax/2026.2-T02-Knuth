const pool = require('./database');

const COMANDOS_COLUNAS_ENRIQUECIDAS = [
  'ALTER TABLE linhas ADD COLUMN IF NOT EXISTS tarifa NUMERIC(6,2);',
  'ALTER TABLE linhas ADD COLUMN IF NOT EXISTS faixa_tarifaria VARCHAR(50);',
  'ALTER TABLE linhas ADD COLUMN IF NOT EXISTS operadora VARCHAR(120);',
  'ALTER TABLE linhas ADD COLUMN IF NOT EXISTS extensao_km NUMERIC(8,2);',
  'ALTER TABLE paradas ADD COLUMN IF NOT EXISTS tipo VARCHAR(50);',
  'ALTER TABLE paradas ADD COLUMN IF NOT EXISTS estrutura VARCHAR(80);',
  `CREATE TABLE IF NOT EXISTS reportes_divergencia (
    id SERIAL PRIMARY KEY,
    tipo VARCHAR(30) NOT NULL CHECK (tipo IN ('HORARIO', 'PARADA', 'ITINERARIO')),
    descricao TEXT NOT NULL,
    linha_id VARCHAR(50),
    parada_id VARCHAR(50),
    usuario_id INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDENTE' CHECK (status IN ('PENDENTE', 'PROCEDENTE', 'IMPROCEDENTE')),
    observacao_admin TEXT,
    criado_em TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    analisado_em TIMESTAMP WITH TIME ZONE
  );`,
  'ALTER TABLE reportes_divergencia ADD COLUMN IF NOT EXISTS observacao_admin TEXT;',
  'ALTER TABLE reportes_divergencia ADD COLUMN IF NOT EXISTS analisado_em TIMESTAMP WITH TIME ZONE;',
  'CREATE INDEX IF NOT EXISTS idx_reportes_divergencia_status ON reportes_divergencia(status);',
];

async function garantirColunasEnriquecidas(dbPool = pool) {
  try {
    for (const sql of COMANDOS_COLUNAS_ENRIQUECIDAS) {
      await dbPool.query(sql);
    }
    return true;
  } catch (erro) {
    console.error('Aviso ao garantir colunas enriquecidas no banco:', erro.message || erro);
    return false;
  }
}

module.exports = {
  COMANDOS_COLUNAS_ENRIQUECIDAS,
  garantirColunasEnriquecidas,
};
