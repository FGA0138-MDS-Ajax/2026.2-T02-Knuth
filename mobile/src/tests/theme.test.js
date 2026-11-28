import React from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TEMA_CLARO, TEMA_ESCURO, TemaProvider, useTema } from '../theme';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
}));

function ConsumidorTema() {
  const { tema, modo, alternarTema } = useTema();
  return (
    <TouchableOpacity onPress={alternarTema} testID="alternar-tema">
      <Text testID="modo-atual">{modo}</Text>
      <Text testID="cor-fundo">{tema.cores.fundo}</Text>
    </TouchableOpacity>
  );
}

describe('TemaProvider e useTema', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    AsyncStorage.getItem.mockResolvedValue(null);
    AsyncStorage.setItem.mockResolvedValue();
  });

  it('retorna TEMA_CLARO (Concreto Solar) como padrão fora do provider', () => {
    const { getByTestId } = render(<ConsumidorTema />);
    expect(getByTestId('modo-atual').children[0]).toBe('CLARO');
    expect(getByTestId('cor-fundo').children[0]).toBe(TEMA_CLARO.cores.fundo);
  });

  it('carrega o tema salvo do AsyncStorage e alterna entre ESCURO e CLARO', async () => {
    AsyncStorage.getItem.mockResolvedValue('ESCURO');

    const { getByTestId } = render(
      <TemaProvider>
        <ConsumidorTema />
      </TemaProvider>
    );

    await waitFor(() =>
      expect(getByTestId('modo-atual').children[0]).toBe('ESCURO')
    );
    expect(getByTestId('cor-fundo').children[0]).toBe(TEMA_ESCURO.cores.fundo);

    fireEvent.press(getByTestId('alternar-tema'));
    expect(getByTestId('modo-atual').children[0]).toBe('CLARO');
    expect(AsyncStorage.setItem).toHaveBeenCalledWith('@rotasdf_tema', 'CLARO');
  });
});
