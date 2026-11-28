import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTema } from '../theme';

/**
 * Motivo geométrico 2x2 discreto inspirado nos azulejos de Athos Bulcão para cabeçalhos Azul Azulejo.
 */
export default function MotivoAzulejo({ tamanho = 36, style }) {
  const { tema } = useTema();
  const bloco = tamanho / 2;

  return (
    <View
      pointerEvents="none"
      style={[styles.grade, { width: tamanho, height: tamanho }, style]}
    >
      <View style={styles.linha}>
        <View
          style={{
            width: bloco,
            height: bloco,
            backgroundColor: tema.cores.azulejoA,
            borderTopLeftRadius: bloco,
            opacity: 0.75,
          }}
        />
        <View
          style={{
            width: bloco,
            height: bloco,
            backgroundColor: tema.cores.azulejoB,
            borderBottomLeftRadius: bloco,
            opacity: 0.85,
          }}
        />
      </View>
      <View style={styles.linha}>
        <View
          style={{
            width: bloco,
            height: bloco,
            backgroundColor: tema.cores.azulejoB,
            borderTopRightRadius: bloco,
            opacity: 0.85,
          }}
        />
        <View
          style={{
            width: bloco,
            height: bloco,
            backgroundColor: tema.cores.azulejoA,
            borderBottomRightRadius: bloco,
            opacity: 0.75,
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  grade: {
    overflow: 'hidden',
  },
  linha: {
    flexDirection: 'row',
  },
});
