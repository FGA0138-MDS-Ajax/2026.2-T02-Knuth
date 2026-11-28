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
    gaveta: 24,
    dock: 0,
    card: 14,
    input: 12,
    chip: 999,
    filete: 4,
    placa: 6,
  },
  espacos: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
  },
};

export const TEMA_CLARO = {
  modo: 'CLARO',
  ...METRICAS,
  cores: {
    fundo: '#F3EFE6',
    gaveta: '#FBF9F4',
    superficie: '#FBF9F4',
    superficieElevada: '#FFFFFF',
    superficieInput: '#EAE4D7',
    pill: '#EAE4D7',
    borda: '#DDD6C7',
    divisor: '#E6E0D3',
    dockFundo: '#FBF9F4',
    dockBorda: '#DDD6C7',
    botaoMapa: 'rgba(251, 249, 244, 0.94)',

    shell: '#0F4C9C',
    shellProfundo: '#0B3B7A',
    shellTexto: '#FFFFFF',
    shellSubtitulo: '#C9DCF5',
    azulejoA: '#2968BA',
    azulejoB: '#1C8C73',

    primaria: '#0F4C9C',
    primariaViva: '#0F4C9C',
    primariaSuave: '#E1ECFA',
    primariaTextoNoBotao: '#FFFFFF',
    primariaSuaveTexto: '#0B3B7A',
    secundaria: '#0D7A5F',
    secundariaSuave: '#DFF2EC',
    secundariaTexto: '#0D7A5F',

    textoPrincipal: '#141923',
    textoSecundario: '#5B6372',
    textoDesabilitado: '#8C93A0',

    noCaminhada: '#7A8291',
    ambarDestaque: '#C97A10',
    ambarFundo: '#FCF4E3',
    favoritoOuro: '#D97706',
    roxoDestaque: '#6D28D9',
    roxoFundo: '#EDE9FE',
    perigo: '#C0292B',
    perigoFundo: '#FBE7E7',
    perigoBorda: '#E7A3A3',
    perigoTexto: '#9B1C1C',
  },
  alertas: {
    DESVIO: { rotulo: 'Desvio', cor: '#9A5B06', borda: '#C97A10', fundo: '#FCF4E3', badgeFundo: '#F8E7C2' },
    SUSPENSAO: { rotulo: 'Suspensão', cor: '#9B1C1C', borda: '#C0292B', fundo: '#FBE7E7', badgeFundo: '#F7CECE' },
    PARALISACAO: { rotulo: 'Paralisação', cor: '#5B21B6', borda: '#7C3AED', fundo: '#F3EEFE', badgeFundo: '#E4D8FC' },
    ALTERACAO_HORARIO: { rotulo: 'Alteração de Horário', cor: '#0B3B7A', borda: '#0F4C9C', fundo: '#E1ECFA', badgeFundo: '#CCE0F7' },
    PADRAO: { rotulo: 'Alerta', cor: '#9A5B06', borda: '#C97A10', fundo: '#FCF4E3', badgeFundo: '#F8E7C2' },
  },
};

export const TEMA_ESCURO = {
  modo: 'ESCURO',
  ...METRICAS,
  cores: {
    fundo: '#12161E',
    gaveta: '#1A202C',
    superficie: '#1A202C',
    superficieElevada: '#222A3A',
    superficieInput: '#141923',
    pill: '#202736',
    borda: '#2A3447',
    divisor: '#232C3D',
    dockFundo: '#1A202C',
    dockBorda: '#2A3447',
    botaoMapa: 'rgba(26, 32, 44, 0.92)',

    shell: '#153B75',
    shellProfundo: '#0F2B57',
    shellTexto: '#F5F7FB',
    shellSubtitulo: '#B6CBEB',
    azulejoA: '#2557A3',
    azulejoB: '#208F72',

    primaria: '#3B82F6',
    primariaViva: '#3B82F6',
    primariaSuave: '#172B4D',
    primariaTextoNoBotao: '#FFFFFF',
    primariaSuaveTexto: '#8EB8FF',
    secundaria: '#26B08C',
    secundariaSuave: '#123029',
    secundariaTexto: '#5EEAD4',

    textoPrincipal: '#F2EFE9',
    textoSecundario: '#A2ACBD',
    textoDesabilitado: '#5A6478',

    noCaminhada: '#64748B',
    ambarDestaque: '#F2A922',
    ambarFundo: '#312510',
    favoritoOuro: '#F2A922',
    roxoDestaque: '#A78BFA',
    roxoFundo: '#1E1633',
    perigo: '#F05252',
    perigoFundo: '#36191D',
    perigoBorda: '#7F1D1D',
    perigoTexto: '#FCA5A5',
  },
  alertas: {
    DESVIO: { rotulo: 'Desvio', cor: '#F2A922', borda: '#9A670E', fundo: '#261D0D', badgeFundo: '#312510' },
    SUSPENSAO: { rotulo: 'Suspensão', cor: '#FCA5A5', borda: '#991B1B', fundo: '#2A1417', badgeFundo: '#36191D' },
    PARALISACAO: { rotulo: 'Paralisação', cor: '#C4B5FD', borda: '#6D28D9', fundo: '#1B142E', badgeFundo: '#251B40' },
    ALTERACAO_HORARIO: { rotulo: 'Alteração de Horário', cor: '#8EB8FF', borda: '#1D4ED8', fundo: '#101E36', badgeFundo: '#172B4D' },
    PADRAO: { rotulo: 'Alerta', cor: '#F2A922', borda: '#9A670E', fundo: '#261D0D', badgeFundo: '#312510' },
  },
};

const TemaContext = createContext({
  tema: TEMA_CLARO,
  modo: 'CLARO',
  alternarTema: () => {},
  definirModo: () => {},
});

export function TemaProvider({ children }) {
  const [modo, setModo] = useState('CLARO');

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
    definirModo(modo === 'CLARO' ? 'ESCURO' : 'CLARO');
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
