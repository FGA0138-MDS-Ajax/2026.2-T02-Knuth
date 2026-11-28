import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import RodapeNavegacao from '../components/RodapeNavegacao';

jest.mock('@expo/vector-icons', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return {
    Ionicons: ({ name }) => React.createElement(Text, null, name),
  };
});

describe('RodapeNavegacao', () => {
  let navigation;

  beforeEach(() => {
    jest.resetAllMocks();
    navigation = { navigate: jest.fn() };
  });

  const renderRodape = (ativa) => render(<RodapeNavegacao navigation={navigation} ativa={ativa} />);

  it('mostra as quatro abas do Floating Pill Dock', () => {
    const { getByText } = renderRodape('HomeEspacial');

    expect(getByText('Início')).toBeTruthy();
    expect(getByText('Rota')).toBeTruthy();
    expect(getByText('Linhas')).toBeTruthy();
    expect(getByText('Alertas')).toBeTruthy();
  });

  it('marca a aba selecionada corretamente', () => {
    const { getByLabelText } = renderRodape('Linhas');

    expect(getByLabelText('Aba Linhas').props.accessibilityState).toMatchObject({ selected: true });
    expect(getByLabelText('Aba Início').props.accessibilityState).toMatchObject({ selected: false });
    expect(getByLabelText('Aba Rota').props.accessibilityState).toMatchObject({ selected: false });
    expect(getByLabelText('Aba Alertas').props.accessibilityState).toMatchObject({ selected: false });
  });

  it('marca a aba Início como selecionada e mostra o ícone cheio', () => {
    const { getByLabelText, getByText } = renderRodape('HomeEspacial');

    expect(getByLabelText('Aba Início').props.accessibilityState).toMatchObject({ selected: true });
    expect(getByText('home')).toBeTruthy();
  });

  it('navega ao tocar em cada uma das outras abas', () => {
    const { getByLabelText } = renderRodape('HomeEspacial');

    fireEvent.press(getByLabelText('Aba Rota'));
    expect(navigation.navigate).toHaveBeenCalledWith('BuscarTrajeto');

    fireEvent.press(getByLabelText('Aba Linhas'));
    expect(navigation.navigate).toHaveBeenCalledWith('Linhas');

    fireEvent.press(getByLabelText('Aba Alertas'));
    expect(navigation.navigate).toHaveBeenCalledWith('Alertas');
  });

  it('não navega ao tocar na aba que já está aberta e chama onPressAtiva quando informado', () => {
    const onPressAtiva = jest.fn();
    const { getByLabelText } = render(
      <RodapeNavegacao navigation={navigation} ativa="Linhas" onPressAtiva={onPressAtiva} />
    );

    fireEvent.press(getByLabelText('Aba Linhas'));

    expect(navigation.navigate).not.toHaveBeenCalled();
    expect(onPressAtiva).toHaveBeenCalledTimes(1);
  });

  it('aplica paddingBottom respeitando o recuo inferior da safe area do dispositivo', () => {
    const { getByTestId } = render(
      <SafeAreaInsetsContext.Provider value={{ top: 0, right: 0, bottom: 48, left: 0 }}>
        <RodapeNavegacao navigation={navigation} ativa="Linhas" />
      </SafeAreaInsetsContext.Provider>
    );

    expect(getByTestId('rodape-navegacao').props.style).toEqual(
      expect.arrayContaining([expect.objectContaining({ paddingBottom: 54 })])
    );
  });
});
