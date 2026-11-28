import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import * as Location from 'expo-location';
import HomeEspacialScreen from '../screens/HomeEspacialScreen';
import {
  getNotificacoesNaoLidas,
  getParadaProxima,
  getProximasPartidasParada,
} from '../services/api';

jest.mock('expo-location', () => ({
  Accuracy: { Balanced: 3 },
  requestForegroundPermissionsAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
}));

jest.mock('../services/api', () => ({
  getNotificacoesNaoLidas: jest.fn(),
  getParadaProxima: jest.fn(),
  getProximasPartidasParada: jest.fn(),
}));

jest.mock('../components/FavoritosCarregador', () => () => null);

jest.mock('@expo/vector-icons', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return {
    Ionicons: ({ name }) => React.createElement(Text, null, name),
  };
});

describe('HomeEspacialScreen', () => {
  let navigation;
  let store;

  beforeEach(() => {
    jest.resetAllMocks();
    navigation = {
      navigate: jest.fn(),
      addListener: jest.fn(() => () => {}),
    };
    store = {
      obter: jest.fn(() => ({ logado: false, favoritos: [] })),
      inscrever: jest.fn(() => () => {}),
    };
    Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'granted' });
    Location.getCurrentPositionAsync.mockResolvedValue({
      coords: { latitude: -15.763, longitude: -47.871 },
    });
    getParadaProxima.mockResolvedValue({
      id: 10,
      codigo: 'P-101',
      nome: 'Parada UnB',
      latitude: -15.764,
      longitude: -47.872,
    });
    getProximasPartidasParada.mockResolvedValue({
      partidas: [
        {
          linhaId: 1,
          linhaCodigo: '0.110',
          linhaNome: 'Rodoviária / UnB',
          destino: 'Rodoviária',
          horario: '14:15',
          minutosRestantes: 7,
        },
      ],
    });
    getNotificacoesNaoLidas.mockResolvedValue({ naoLidas: 0 });
  });

  it('exibe a gaveta "Para onde vamos?", atalhos e partidas próximas', async () => {
    const { getByText, findByText, getByTestId } = render(
      <HomeEspacialScreen navigation={navigation} store={store} />
    );

    expect(getByText('Para onde vamos?')).toBeTruthy();
    expect(getByText('Favoritos')).toBeTruthy();
    expect(getByText('UnB')).toBeTruthy();
    expect(getByTestId('mapa-webview')).toBeTruthy();

    expect(await findByText('0.110')).toBeTruthy();
    expect(getByText('7 min')).toBeTruthy();
  });

  it('navega para BuscarTrajeto ao tocar na busca e para Configuracoes pelo perfil', async () => {
    const { getByLabelText, findByText } = render(
      <HomeEspacialScreen navigation={navigation} store={store} />
    );
    await findByText('0.110');

    fireEvent.press(getByLabelText('Buscar parada, linha ou destino'));
    expect(navigation.navigate).toHaveBeenCalledWith('BuscarTrajeto');

    fireEvent.press(getByLabelText('Abrir configurações e conta'));
    expect(navigation.navigate).toHaveBeenCalledWith('Configuracoes');
  });

  it('abre Favoritos ao tocar na pílula Favoritos e Horarios ao tocar na linha', async () => {
    const { getByText, findByText } = render(
      <HomeEspacialScreen navigation={navigation} store={store} />
    );
    await findByText('0.110');

    fireEvent.press(getByText('Favoritos'));
    expect(navigation.navigate).toHaveBeenCalledWith('Favoritos');

    fireEvent.press(getByText('0.110'));
    expect(navigation.navigate).toHaveBeenCalledWith('Horarios', { linhaId: 1 });
  });
});
