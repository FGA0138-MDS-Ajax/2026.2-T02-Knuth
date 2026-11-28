import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { favoritosStore } from '../utils/favoritosStore';
import FavoritoEstrela from './FavoritoEstrela';
import { useTema } from '../theme';

// RF17 - Exibe linhas, paradas e trajetos favoritos em lista agrupada no padrão Placa Brasília
export default function FavoritosSecao({ navigation, store = favoritosStore }) {
  const { tema } = useTema();
  const [estado, setEstado] = useState(store.obter());

  useEffect(() => {
    const atualizar = () => setEstado(store.obter());
    atualizar();
    return store.inscrever(atualizar);
  }, [store]);

  if (!estado.logado) {
    return null;
  }

  const linhas = estado.favoritos.filter((favorito) => favorito.tipo === 'LINHA');
  const paradas = estado.favoritos.filter((favorito) => favorito.tipo === 'PARADA');
  const trajetos = estado.favoritos.filter((favorito) => favorito.tipo === 'TRAJETO');
  const semFavoritos = linhas.length === 0 && paradas.length === 0 && trajetos.length === 0;
  const total = linhas.length + paradas.length + trajetos.length;
  let indiceLinha = 0;

  const estiloDivisor = (ultimo) =>
    ultimo ? null : { borderBottomWidth: 1, borderBottomColor: tema.cores.divisor };

  return (
    <View style={styles.secao}>
      <View style={styles.titulo}>
        <Ionicons name="star" size={18} color={tema.cores.favoritoOuro} />
        <Text style={[styles.tituloTexto, { color: tema.cores.textoPrincipal }]}>Favoritos</Text>
      </View>

      {semFavoritos ? (
        <Text style={[styles.dica, { color: tema.cores.textoSecundario }]}>
          Toque na estrela de uma linha, parada ou trajeto para salvá-lo aqui.
        </Text>
      ) : (
        <View
          style={[
            styles.grupo,
            { backgroundColor: tema.cores.superficie, borderColor: tema.cores.borda },
          ]}
        >
          {linhas.map((favorito) => {
            indiceLinha += 1;
            const ultimo = indiceLinha === total;
            return (
              <TouchableOpacity
                key={favorito.id}
                style={[styles.linhaItem, estiloDivisor(ultimo)]}
                onPress={() => navigation.navigate('Horarios', { linhaId: favorito.linhaId })}
              >
                <View style={[styles.filete, { backgroundColor: tema.cores.primariaViva }]} />
                <Text style={[styles.codigoGrande, { color: tema.cores.textoPrincipal }]}>
                  {favorito.linhaCodigo}
                </Text>
                <Text style={[styles.nomeItem, { color: tema.cores.textoSecundario }]} numberOfLines={2}>
                  {favorito.linhaNome}
                </Text>
                <FavoritoEstrela item={{ tipo: 'LINHA', linhaId: favorito.linhaId }} store={store} />
              </TouchableOpacity>
            );
          })}

          {paradas.map((favorito) => {
            indiceLinha += 1;
            const ultimo = indiceLinha === total;
            const nomeParada = favorito.paradaNome || favorito.paradaCodigo || favorito.paradaId;
            return (
              <TouchableOpacity
                key={favorito.id}
                style={[styles.linhaItem, estiloDivisor(ultimo)]}
                onPress={() => navigation.navigate('BuscarTrajeto', { origem: nomeParada })}
              >
                <View style={[styles.filete, { backgroundColor: tema.cores.secundaria }]} />
                <View style={styles.infoItem}>
                  <View style={styles.linhaTopo}>
                    <View style={[styles.tagTipo, { backgroundColor: tema.cores.secundariaSuave }]}>
                      <Text style={[styles.tagTexto, { color: tema.cores.secundariaTexto }]}>
                        {favorito.paradaCodigo || 'Parada'}
                      </Text>
                    </View>
                    <Text style={[styles.nomeDestaque, { color: tema.cores.textoPrincipal }]} numberOfLines={2}>
                      {nomeParada}
                    </Text>
                  </View>
                  <Text style={[styles.subtituloItem, { color: tema.cores.textoSecundario }]}>
                    Parada favorita • Toque para planejar
                  </Text>
                </View>
                <TouchableOpacity
                  style={[styles.botaoPartidas, { backgroundColor: tema.cores.primaria }]}
                  onPress={() =>
                    navigation.navigate('ProximasPartidas', {
                      paradaId: favorito.paradaId,
                      paradaNome: nomeParada,
                      paradaCodigo: favorito.paradaCodigo,
                    })
                  }
                >
                  <Text style={[styles.botaoPartidasTexto, { color: tema.cores.primariaTextoNoBotao }]}>
                    Partidas
                  </Text>
                </TouchableOpacity>
                <FavoritoEstrela
                  item={{ tipo: 'PARADA', paradaId: favorito.paradaId }}
                  store={store}
                />
              </TouchableOpacity>
            );
          })}

          {trajetos.map((favorito) => {
            indiceLinha += 1;
            const ultimo = indiceLinha === total;
            return (
              <TouchableOpacity
                key={favorito.id}
                style={[styles.linhaItem, estiloDivisor(ultimo)]}
                onPress={() =>
                  navigation.navigate('BuscarTrajeto', {
                    origem: favorito.origem,
                    destino: favorito.destino,
                  })
                }
              >
                <View style={[styles.filete, { backgroundColor: tema.cores.ambarDestaque }]} />
                <View style={styles.infoItem}>
                  <View style={[styles.tagTipo, { backgroundColor: tema.cores.ambarFundo }]}>
                    <Text style={[styles.tagTexto, { color: tema.cores.ambarDestaque }]}>Trajeto</Text>
                  </View>
                  <Text style={[styles.nomeDestaque, { color: tema.cores.textoPrincipal }]} numberOfLines={2}>
                    {favorito.origem} → {favorito.destino}
                  </Text>
                  <Text style={[styles.subtituloItem, { color: tema.cores.textoSecundario }]}>
                    Trajeto favorito • Toque para consultar
                  </Text>
                </View>
                <FavoritoEstrela
                  item={{ tipo: 'TRAJETO', origem: favorito.origem, destino: favorito.destino }}
                  store={store}
                />
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  secao: { marginBottom: 16 },
  titulo: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  tituloTexto: { fontSize: 16, fontWeight: '700', marginLeft: 6 },
  dica: { fontSize: 13 },
  grupo: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  linhaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  filete: {
    width: 5,
    alignSelf: 'stretch',
    borderRadius: 3,
    marginRight: 12,
    minHeight: 28,
  },
  codigoGrande: {
    fontSize: 18,
    fontWeight: '700',
    marginRight: 10,
    fontVariant: ['tabular-nums'],
  },
  infoItem: { flex: 1, marginRight: 8 },
  linhaTopo: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  tagTipo: {
    alignSelf: 'flex-start',
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 999,
    marginBottom: 2,
  },
  tagTexto: { fontSize: 11, fontWeight: '700' },
  nomeItem: { flex: 1, fontSize: 14, fontWeight: '500', marginRight: 8 },
  nomeDestaque: { flexShrink: 1, fontSize: 14, fontWeight: '600' },
  subtituloItem: { fontSize: 12, marginTop: 2 },
  botaoPartidas: { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 999, marginRight: 8 },
  botaoPartidasTexto: { fontSize: 12, fontWeight: '600' },
});
