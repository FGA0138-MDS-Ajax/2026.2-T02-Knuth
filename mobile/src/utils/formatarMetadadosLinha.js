const COR_PADRAO = '#006666';
const COR_STPCR = '#0D7A5F';
const REGEX_HEX = /^#?[0-9a-fA-F]{6}$/;

const REGRAS_BACIAS = [
  {
    chaves: ['PIRACICABANA', 'BACIA 01', 'BACIA - 01'],
    rotulo: 'Piracicabana · Bacia 01',
    cor: '#1565C0',
  },
  {
    chaves: ['COOBRATAETE'],
    rotulo: 'Coobrataete · Bacia 02',
    cor: '#1B7A4A',
  },
  {
    chaves: ['PIONEIRA', 'BACIA 02', 'BACIA - 02'],
    rotulo: 'Pioneira · Bacia 02',
    cor: '#1B7A4A',
  },
  {
    chaves: ['URBI', 'BACIA 03', 'BACIA - 03'],
    rotulo: 'Urbi · Bacia 03',
    cor: '#B87503',
  },
  {
    chaves: ['MARECHAL', 'BACIA 04', 'BACIA - 04'],
    rotulo: 'Marechal · Bacia 04',
    cor: '#C75000',
  },
  {
    chaves: ['SÃO JOSÉ', 'SAO JOSE', 'BSBUS', 'BACIA 05', 'BACIA - 05'],
    rotulo: 'São José · Bacia 05',
    cor: '#8E244D',
  },
];

function identificarBacia(operadora) {
  if (!operadora || typeof operadora !== 'string') {
    return null;
  }
  const limpa = operadora.trim();
  if (!limpa) {
    return null;
  }
  const upper = limpa.toUpperCase();
  const encontrada = REGRAS_BACIAS.find((regra) =>
    regra.chaves.some((chave) => upper.includes(chave))
  );
  if (encontrada) {
    return encontrada;
  }
  return { rotulo: 'Transporte Complementar (STPCR)', cor: COR_STPCR };
}

export function obterCorLinha(cor, operadora = null) {
  if (cor && typeof cor === 'string') {
    const limpa = cor.trim();
    if (REGEX_HEX.test(limpa)) {
      const comHash = limpa.startsWith('#') ? limpa.toUpperCase() : `#${limpa.toUpperCase()}`;
      if (comHash !== '#FFFFFF') {
        return comHash;
      }
    }
  }

  const bacia = identificarBacia(operadora);
  return bacia ? bacia.cor : COR_PADRAO;
}

export function formatarTarifa(tarifa) {
  if (tarifa === null || tarifa === undefined || tarifa === '') {
    return null;
  }
  const numero = Number(tarifa);
  if (Number.isNaN(numero) || numero <= 0) {
    return null;
  }
  return `R$ ${numero.toFixed(2).replace('.', ',')}`;
}

export function formatarExtensao(extensaoKm) {
  if (extensaoKm === null || extensaoKm === undefined || extensaoKm === '') {
    return null;
  }
  const numero = Number(extensaoKm);
  if (Number.isNaN(numero) || numero <= 0) {
    return null;
  }
  return `${numero.toFixed(1).replace('.', ',')} km`;
}

export function formatarOperadora(operadora) {
  const bacia = identificarBacia(operadora);
  return bacia ? bacia.rotulo : null;
}
