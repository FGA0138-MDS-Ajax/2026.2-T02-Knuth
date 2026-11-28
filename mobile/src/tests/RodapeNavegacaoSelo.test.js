import React from 'react';
import { render } from '@testing-library/react-native';
import RodapeNavegacao from '../components/RodapeNavegacao';

jest.mock('@expo/vector-icons', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return {
    Ionicons: ({ name }) => React.createElement(Text, null, name),
  };
});

jest.mock('../components/SeloAvisos', () => {
  const { Text } = require('react-native');
  return () => require('react').createElement(Text, null, 'selo de avisos');
});

describe('RodapeNavegacao com selo de avisos', () => {
  const navigation = { navigate: jest.fn() };

  it('mostra o selo na aba Alertas quando outra aba está ativa', () => {
    const { getAllByText } = render(
      <RodapeNavegacao navigation={navigation} ativa="Linhas" />
    );

    expect(getAllByText('selo de avisos')).toHaveLength(1);
  });

  it('esconde o selo quando a aba Alertas ou Favoritos está ativa', () => {
    const { queryByText } = render(
      <RodapeNavegacao navigation={navigation} ativa="Alertas" />
    );
    expect(queryByText('selo de avisos')).toBeNull();

    const favoritosRender = render(
      <RodapeNavegacao navigation={navigation} ativa="Favoritos" />
    );
    expect(favoritosRender.queryByText('selo de avisos')).toBeNull();
  });
});
