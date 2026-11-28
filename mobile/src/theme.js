import React, { createContext, useContext, useEffect, useState } from 'react';

const CHAVE_TEMA = '@rotasdf_tema';

function obterAsyncStorage() {
  try {
    const modulo = require('@react-native-async-storage/async-storage');
    return modulo?.default || modulo || null;
  } catch {
    return null;
  }
}

const METRICAS = {
  raios: {
    gaveta: 28,
    dock: 27,
    card: 16,
    input: 12,
    chip: 999,
    filete: 3,
  },
  espacos: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
  },
};

export const TEMA_ESCURO = {
  modo: 'ESCURO',
  ...METRICAS,
  cores: {
    fundo: '#0B100E',
    gaveta: '#131A17',
    superficie: '#131A17',
    superficieElevada: '#1A231F',
    superficieInput: '#0D1311',
    pill: '#1E2824',
    borda: '#24312B',
    divisor: '#1D2722',
    dockFundo: '#151D1A',
    dockBorda: '#283630',
    botaoMapa: 'rgba(19, 26, 23, 0.88)',

    primaria: '#168F68',
    primariaViva: '#1D9E75',
    primariaSuave: '#103227',
    primariaTextoNoBotao: '#FFFFFF',
    primariaSuaveTexto: '#34D399',
    secundaria: '#2563EB',
    secundariaSuave: '#0E203D',
    secundariaTexto: '#93C5FD',

    textoPrincipal: '#F1F5F3',
    textoSecundario: '#899A93',
    textoDesabilitado: '#475750',

    noCaminhada: '#4B5867',
    ambarDestaque: '#E59922',
    ambarFundo: '#2A200D',
    favoritoOuro: '#FBBF24',
    roxoDestaque: '#A78BFA',
    roxoFundo: '#1E1633',
    perigo: '#EF4444',
    perigoFundo: '#2A1215',
    perigoBorda: '#7F1D1D',
    perigoTexto: '#FCA5A5',
  },
  alertas: {
    DESVIO: { rotulo: 'Desvio', cor: '#FBBF24', borda: '#854D0E', fundo: '#1F180B', badgeFundo: '#2A200D' },
    SUSPENSAO: { rotulo: 'Suspensão', cor: '#FCA5A5', borda: '#991B1B', fundo: '#231113', badgeFundo: '#2A1215' },
    PARALISACAO: { rotulo: 'Paralisação', cor: '#C4B5FD', borda: '#6D28D9', fundo: '#1B142E', badgeFundo: '#251B40' },
    ALTERACAO_HORARIO: { rotulo: 'Alteração de Horário', cor: '#93C5FD', borda: '#1D4ED8', fundo: '#0E1B30', badgeFundo: '#152745' },
    PADRAO: { rotulo: 'Alerta', cor: '#FBBF24', borda: '#854D0E', fundo: '#1F180B', badgeFundo: '#2A200D' },
  },
};

export const TEMA_CLARO = {
  modo: 'CLARO',
  ...METRICAS,
  cores: {
    fundo: '#F4F7F5',
    gaveta: '#FFFFFF',
    superficie: '#FFFFFF',
    superficieElevada: '#FFFFFF',
    superficieInput: '#EDF2EF',
    pill: '#EDF2EF',
    borda: '#DCE5E0',
    divisor: '#E5ECE8',
    dockFundo: '#FFFFFF',
    dockBorda: '#D5E0DA',
    botaoMapa: 'rgba(255, 255, 255, 0.92)',

    primaria: '#118460',
    primariaViva: '#118460',
    primariaSuave: '#E2F5EE',
    primariaTextoNoBotao: '#FFFFFF',
    primariaSuaveTexto: '#0B6649',
    secundaria: '#2563EB',
    secundariaSuave: '#DBEAFE',
    secundariaTexto: '#1D4ED8',

    textoPrincipal: '#0F1A16',
    textoSecundario: '#5E7169',
    textoDesabilitado: '#9EB0A8',

    noCaminhada: '#64748B',
    ambarDestaque: '#D97706',
    ambarFundo: '#FEF3C7',
    favoritoOuro: '#F59E0B',
    roxoDestaque: '#6D28D9',
    roxoFundo: '#EDE9FE',
    perigo: '#DC2626',
    perigoFundo: '#FEE2E2',
    perigoBorda: '#FECACA',
    perigoTexto: '#B91C1C',
  },
  alertas: {
    DESVIO: { rotulo: 'Desvio', cor: '#B45309', borda: '#F59E0B', fundo: '#FFFBEB', badgeFundo: '#FEF3C7' },
    SUSPENSAO: { rotulo: 'Suspensão', cor: '#B91C1C', borda: '#EF4444', fundo: '#FEF2F2', badgeFundo: '#FEE2E2' },
    PARALISACAO: { rotulo: 'Paralisação', cor: '#6D28D9', borda: '#8B5CF6', fundo: '#F5F3FF', badgeFundo: '#EDE9FE' },
    ALTERACAO_HORARIO: { rotulo: 'Alteração de Horário', cor: '#1D4ED8', borda: '#3B82F6', fundo: '#EFF6FF', badgeFundo: '#DBEAFE' },
    PADRAO: { rotulo: 'Alerta', cor: '#B45309', borda: '#F59E0B', fundo: '#FFFBEB', badgeFundo: '#FEF3C7' },
  },
};

const TemaContext = createContext({
  tema: TEMA_ESCURO,
  modo: 'ESCURO',
  alternarTema: () => {},
  definirModo: () => {},
});

export function TemaProvider({ children }) {
  const [modo, setModo] = useState('ESCURO');

  useEffect(() => {
    const storage = obterAsyncStorage();
    if (!storage?.getItem) return;
    storage
      .getItem(CHAVE_TEMA)
      .then((salvo) => {
        if (salvo === 'CLARO' || salvo === 'ESCURO') {
          setModo(salvo);
        }
      })
      .catch(() => {});
  }, []);

  const definirModo = (novoModo) => {
    if (novoModo !== 'CLARO' && novoModo !== 'ESCURO') return;
    setModo(novoModo);
    const storage = obterAsyncStorage();
    if (storage?.setItem) {
      Promise.resolve(storage.setItem(CHAVE_TEMA, novoModo)).catch(() => {});
    }
  };

  const alternarTema = () => {
    definirModo(modo === 'ESCURO' ? 'CLARO' : 'ESCURO');
  };

  return (
    <TemaContext.Provider
      value={{
        tema: modo === 'CLARO' ? TEMA_CLARO : TEMA_ESCURO,
        modo,
        alternarTema,
        definirModo,
      }}
    >
      {children}
    </TemaContext.Provider>
  );
}

export function useTema() {
  return useContext(TemaContext);
}
