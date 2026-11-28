import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import HomeEspacialScreen from '../screens/HomeEspacialScreen';
import { getNotificacoesNaoLidas } from '../services/api';

jest.mock('../services/api', () => ({
  getNotificacoesNaoLidas: jest.fn(),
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
    getNotificacoesNaoLidas.mockResolvedValue({ naoLidas: 0 });
  });

  it('exibe a gaveta "Para onde vamos?", atalhos e o mapa inicial', () => {
    const { getByText, getByTestId, queryByText } = render(
      <HomeEspacialScreen navigation={navigation} store={store} />
    );

    expect(getByText('Para onde vamos?')).toBeTruthy();
    expect(getByText('Favoritos')).toBeTruthy();
    expect(getByText('UnB')).toBeTruthy();
    expect(getByTestId('mapa-webview')).toBeTruthy();
    expect(queryByText('Perto de você')).toBeNull();
  });

  it('navega para BuscarTrajeto ao tocar na busca e abre menu lateral de configurações pelos 3 tracinhos', async () => {
    const { getByLabelText, getByText, findByText } = render(
      <HomeEspacialScreen navigation={navigation} store={store} />
    );

    fireEvent.press(getByLabelText('Buscar parada, linha ou destino'));
    expect(navigation.navigate).toHaveBeenCalledWith('BuscarTrajeto');

    fireEvent.press(getByLabelText('Abrir configurações e conta'));
    expect(await findByText('Tema do aplicativo')).toBeTruthy();
    expect(getByText('Meus favoritos')).toBeTruthy();

    fireEvent.press(getByText('Área do administrador'));
    expect(navigation.navigate).toHaveBeenCalledWith('Admin');
  });

  it('abre Favoritos ao tocar na pílula Favoritos e BuscarTrajeto ao tocar em UnB', () => {
    const { getByText } = render(
      <HomeEspacialScreen navigation={navigation} store={store} />
    );

    fireEvent.press(getByText('Favoritos'));
    expect(navigation.navigate).toHaveBeenCalledWith('Favoritos');

    fireEvent.press(getByText('UnB'));
    expect(navigation.navigate).toHaveBeenCalledWith('BuscarTrajeto', {
      destino: 'Campus Universitário Darcy Ribeiro',
    });
  });
});
