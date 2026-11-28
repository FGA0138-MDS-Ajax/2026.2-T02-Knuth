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
    <View
      testID="rodape-navegacao"
      style={[
        styles.envoltorio,
        {
          backgroundColor: tema.cores.dockFundo,
          borderTopColor: tema.cores.dockBorda,
          paddingBottom,
        },
      ]}
    >
      <View style={styles.dock}>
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
              <View
                style={[
                  styles.fileteAtivo,
                  { backgroundColor: selecionada ? tema.cores.primaria : 'transparent' },
                ]}
              />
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
    borderTopWidth: 1,
    paddingHorizontal: 6,
  },
  dock: {
    flexDirection: 'row',
    paddingBottom: 4,
  },
  aba: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    paddingTop: 6,
  },
  fileteAtivo: {
    position: 'absolute',
    top: -1,
    width: 36,
    height: 3,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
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
