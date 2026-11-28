import React, { useContext } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import SeloAvisos from './SeloAvisos';
import { useTema } from '../theme';

const ABAS = [
  { nome: 'HomeEspacial', rotulo: 'Início', icone: 'home-outline', iconeAtivo: 'home' },
  { nome: 'BuscarTrajeto', rotulo: 'Rota', icone: 'git-compare-outline', iconeAtivo: 'git-compare' },
  { nome: 'Linhas', rotulo: 'Linhas', icone: 'list-outline', iconeAtivo: 'list' },
  { nome: 'Alertas', rotulo: 'Alertas', icone: 'notifications-outline', iconeAtivo: 'notifications' },
];

export default function RodapeNavegacao({ navigation, ativa, onPressAtiva }) {
  const { tema } = useTema();
  const insets = useContext(SafeAreaInsetsContext);
  const paddingBottom = Math.max(insets?.bottom || 0, 8) + 6;

  return (
    <View testID="rodape-navegacao" style={[styles.envoltorio, { paddingBottom }]}>
      <View
        style={[
          styles.dock,
          {
            backgroundColor: tema.cores.dockFundo,
            borderColor: tema.cores.dockBorda,
            borderRadius: tema.raios.dock,
          },
        ]}
      >
        {ABAS.map((aba) => {
          const selecionada = aba.nome === ativa;
          const cor = selecionada ? tema.cores.primariaViva : tema.cores.textoSecundario;

          return (
            <TouchableOpacity
              key={aba.nome}
              style={styles.aba}
              accessibilityLabel={`Aba ${aba.rotulo}`}
              accessibilityState={{ selected: selecionada }}
              onPress={() => {
                if (!selecionada) {
                  navigation.navigate(aba.nome);
                } else if (typeof onPressAtiva === 'function') {
                  onPressAtiva();
                }
              }}
            >
              <Ionicons name={selecionada ? aba.iconeAtivo : aba.icone} size={21} color={cor} />
              <Text style={[styles.texto, { color: cor }, selecionada && styles.textoAtivo]}>
                {aba.rotulo}
              </Text>
              {aba.nome === 'Alertas' && !selecionada && ativa !== 'Favoritos' ? (
                <SeloAvisos navigation={navigation} />
              ) : null}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  envoltorio: {
    paddingHorizontal: 14,
    paddingTop: 6,
  },
  dock: {
    flexDirection: 'row',
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
  },
  aba: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  texto: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  textoAtivo: {
    fontWeight: '700',
  },
});
