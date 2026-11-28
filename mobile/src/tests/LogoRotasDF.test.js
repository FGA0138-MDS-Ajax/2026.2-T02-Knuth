import React from 'react';
import { render } from '@testing-library/react-native';
import LogoRotasDF from '../components/LogoRotasDF';
import BarraProporcionalViagem from '../components/BarraProporcionalViagem';

describe('LogoRotasDF e BarraProporcionalViagem', () => {
  it('renderiza o wordmark Rotas + DF e subtítulo opcional', () => {
    const { getByTestId, getByText, queryByText } = render(<LogoRotasDF tamanho="medio" />);
    expect(getByTestId('logo-rotasdf')).toBeTruthy();
    expect(getByText('Rotas')).toBeTruthy();
    expect(getByText('DF')).toBeTruthy();
    expect(queryByText('Mobilidade no Distrito Federal')).toBeNull();

    const comSub = render(<LogoRotasDF tamanho="grande" mostrarSubtitulo variante="shell" />);
    expect(comSub.getByText('Mobilidade no Distrito Federal')).toBeTruthy();
  });

  it('oculta o texto quando somenteSimbolo é verdadeiro', () => {
    const { getByLabelText, queryByText } = render(<LogoRotasDF somenteSimbolo />);
    expect(getByLabelText('Símbolo RotasDF')).toBeTruthy();
    expect(queryByText('Rotas')).toBeNull();
  });

  it('renderiza a barra proporcional com etapas a pé e de ônibus', () => {
    const { getByTestId, getByText } = render(
      <BarraProporcionalViagem
        duracaoTotal={28}
        etapas={[
          { ordem: 1, tipo: 'CAMINHADA', duracaoMinutos: 4 },
          { ordem: 2, tipo: 'ONIBUS', linhaCodigo: '0.110', cor: '#1565C0', duracaoMinutos: 21 },
          { ordem: 3, tipo: 'CAMINHADA', duracaoMinutos: 3 },
        ]}
      />
    );

    expect(getByTestId('barra-proporcional-viagem')).toBeTruthy();
    expect(getByText('0.110')).toBeTruthy();
    expect(getByText('4m')).toBeTruthy();
    expect(getByText('3m')).toBeTruthy();
  });

  it('retorna nulo na barra proporcional quando não há etapas', () => {
    const { queryByTestId } = render(<BarraProporcionalViagem etapas={[]} />);
    expect(queryByTestId('barra-proporcional-viagem')).toBeNull();
  });
});
