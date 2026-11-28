import React from 'react';
import {
  render,
  screen,
  fireEvent,
  waitFor,
} from '@testing-library/react-native';

import LinhasScreen from '../../screens/LinhasScreen';
import { getLinhas } from '../../services/api';

// ----- Mocks -----

jest.mock('../../services/api');

jest.mock('../../utils/buscasRecentesStorage', () => ({
  listarLinhasRecentes: jest.fn().mockResolvedValue([]),
  salvarLinhaRecenteLocal: jest.fn().mockResolvedValue([]),
}));

jest.mock('@expo/vector-icons', () => ({
  Ionicons: 'Ionicons',
}));

// ----- Dados de teste -----

const linhasMock = [
  {
    id: '1',
    codigo: '0.600',
    nome: 'Planaltina',
    cor: '#FFF',
    afetadaPorAlerta: false,
    alertas: [],
  },
  {
    id: '2',
    codigo: '0.110',
    nome: 'UnB',
    cor: '#FFF',
    afetadaPorAlerta: false,
    alertas: [],
  },
];

// ----- Testes -----

describe('Integração - Tela de Linhas Mobile', () => {
  const mockNavigate = jest.fn();

  const mockNavigation = {
    navigate: mockNavigate,
    setOptions: jest.fn(),
    addListener: jest.fn().mockReturnValue(() => {}),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    getLinhas.mockResolvedValue(linhasMock);
  });

  // Função auxiliar para renderizar a tela
  function renderizarTela() {
    return render(
      <LinhasScreen navigation={mockNavigation} />
    );
  }

  it('Deve apresentar o estado de carregamento', async () => {
    renderizarTela();

    expect(
      screen.getByText('Carregando linhas...')
    ).toBeTruthy();

    await screen.findByText('0.600');

    expect(
      screen.queryByText('Carregando linhas...')
    ).toBeNull();
  });

  it('Deve consultar a API e renderizar as linhas retornadas', async () => {
    renderizarTela();

    await screen.findByText('0.600');

    expect(getLinhas).toHaveBeenCalled();

    expect(screen.getByText('0.600')).toBeTruthy();
    expect(screen.getByText('Planaltina')).toBeTruthy();
    expect(screen.getByText('0.110')).toBeTruthy();
    expect(screen.getByText('UnB')).toBeTruthy();
  });

  it('Deve filtrar as linhas pelo número', async () => {
    renderizarTela();

    await screen.findByText('0.600');

    const input = screen.getByPlaceholderText(
      'Pesquisar por número ou nome...'
    );

    fireEvent.changeText(input, '0.110');

    expect(screen.queryByText('0.600')).toBeNull();
    expect(screen.getByText('0.110')).toBeTruthy();
    expect(screen.getByText('UnB')).toBeTruthy();
  });

  it('Deve filtrar as linhas pelo nome', async () => {
    renderizarTela();

    await screen.findByText('0.600');

    const input = screen.getByPlaceholderText(
      'Pesquisar por número ou nome...'
    );

    fireEvent.changeText(input, 'Planaltina');

    expect(screen.getByText('0.600')).toBeTruthy();
    expect(screen.getByText('Planaltina')).toBeTruthy();
    expect(screen.queryByText('0.110')).toBeNull();
  });

  it('Deve exibir uma mensagem quando não encontrar resultados', async () => {
    renderizarTela();

    await screen.findByText('0.600');

    const input = screen.getByPlaceholderText(
      'Pesquisar por número ou nome...'
    );

    fireEvent.changeText(input, 'Linha Fantasma');

    expect(
      screen.getByText(
        'Nenhuma linha encontrada para "Linha Fantasma"'
      )
    ).toBeTruthy();

    expect(screen.queryByText('0.600')).toBeNull();
    expect(screen.queryByText('0.110')).toBeNull();
  });

  it('Deve restaurar a lista ao limpar a pesquisa', async () => {
    renderizarTela();

    await screen.findByText('0.600');

    const input = screen.getByPlaceholderText(
      'Pesquisar por número ou nome...'
    );

    fireEvent.changeText(input, '0.110');

    expect(screen.queryByText('0.600')).toBeNull();

    fireEvent.changeText(input, '');

    expect(screen.getByText('0.600')).toBeTruthy();
    expect(screen.getByText('0.110')).toBeTruthy();
  });

  it('Deve solicitar a navegação para a tela de horários', async () => {
    renderizarTela();

    const linha = await screen.findByText('0.600');

    fireEvent.press(linha);

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith(
        'Horarios',
        { linhaId: '1' }
      );
    });
  });
});
