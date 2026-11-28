import React, { useMemo, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AlertaBanner from '../components/AlertaBanner';
import MapaTrajeto from '../components/MapaTrajeto';
import { formatarDuracao } from '../utils/formatarDuracao';
import { construirDadosMapaTrajeto } from '../utils/mapaHtml';
import { useTema } from '../theme';

export default function TrajetoDetalheScreen({ route, navigation }) {
  const { tema } = useTema();
  const { opcaoTrajeto } = route.params;
  const [modoVisualizacao, setModoVisualizacao] = useState('ETAPAS');

  const etapas = Array.isArray(opcaoTrajeto?.etapas) ? opcaoTrajeto.etapas : [];
  const dadosMapa = useMemo(
    () => construirDadosMapaTrajeto(opcaoTrajeto),
    [opcaoTrajeto]
  );

  const renderEtapa = ({ item, index }) => {
    const isUltima = index === etapas.length - 1;
    const isOnibus = item.tipo === 'ONIBUS';

    return (
      <View style={styles.etapaContainer}>
        <View style={styles.linhaTempoContainer}>
          <View
            style={[
              styles.bolinha,
              {
                backgroundColor: isOnibus ? tema.cores.primariaViva : tema.cores.noCaminhada,
              },
            ]}
          >
            <Ionicons name={isOnibus ? 'bus' : 'walk'} size={18} color="#FFFFFF" />
          </View>
          {!isUltima && (
            <View
              style={[
                styles.linhaVertical,
                {
                  backgroundColor: isOnibus ? tema.cores.primariaViva : tema.cores.borda,
                },
              ]}
            />
          )}
        </View>

        <View
          style={[
            styles.etapaInfo,
            !isUltima && { borderBottomWidth: 1, borderBottomColor: tema.cores.divisor },
          ]}
        >
          <Text style={[styles.etapaInstrucao, { color: tema.cores.textoPrincipal }]}>
            {item.instrucao}
          </Text>
          <Text style={[styles.etapaDuracao, { color: tema.cores.textoSecundario }]}>
            {formatarDuracao(item.duracaoMinutos)}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: tema.cores.fundo }]}>
      <View
        style={[
          styles.headerCard,
          { backgroundColor: tema.cores.superficie, borderColor: tema.cores.borda },
        ]}
      >
        <Text style={[styles.tempoTotal, { color: tema.cores.textoPrincipal }]}>
          {formatarDuracao(opcaoTrajeto.duracaoMinutos)}
        </Text>
        <Text style={[styles.detalheTexto, { color: tema.cores.textoSecundario }]}>
          Partida: {opcaoTrajeto.partida} | Chegada: {opcaoTrajeto.chegada}
        </Text>
      </View>

      <AlertaBanner
        alertas={opcaoTrajeto.alertas}
        afetadaPorAlerta={Boolean(opcaoTrajeto.afetadaPorAlerta)}
        onPress={navigation ? () => navigation.navigate('Alertas') : undefined}
      />

      <View
        style={[
          styles.modoContainer,
          { backgroundColor: tema.cores.superficieInput, borderColor: tema.cores.borda },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.modoBotao,
            modoVisualizacao === 'ETAPAS' && { backgroundColor: tema.cores.primaria },
          ]}
          onPress={() => setModoVisualizacao('ETAPAS')}
        >
          <Text
            style={[
              styles.modoTexto,
              {
                color:
                  modoVisualizacao === 'ETAPAS'
                    ? tema.cores.primariaTextoNoBotao
                    : tema.cores.textoSecundario,
              },
            ]}
          >
            Etapas
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.modoBotao,
            modoVisualizacao === 'MAPA' && { backgroundColor: tema.cores.primaria },
          ]}
          onPress={() => setModoVisualizacao('MAPA')}
        >
          <Text
            style={[
              styles.modoTexto,
              {
                color:
                  modoVisualizacao === 'MAPA'
                    ? tema.cores.primariaTextoNoBotao
                    : tema.cores.textoSecundario,
              },
            ]}
          >
            Ver no mapa
          </Text>
        </TouchableOpacity>
      </View>

      {modoVisualizacao === 'MAPA' ? (
        <View style={{ flex: 1 }}>
          <MapaTrajeto
            trechos={dadosMapa.trechos}
            marcadores={dadosMapa.marcadores}
            mensagemVazio="Coordenadas indisponíveis para exibir este trajeto no mapa."
          />
        </View>
      ) : (
        <View
          style={[
            styles.gavetaEtapas,
            { backgroundColor: tema.cores.superficie, borderColor: tema.cores.borda },
          ]}
        >
          <Text style={[styles.tituloPassoAPasso, { color: tema.cores.textoSecundario }]}>
            Passo a passo:
          </Text>

          <FlatList
            data={etapas}
            keyExtractor={(item) => item.ordem.toString()}
            renderItem={renderEtapa}
            contentContainerStyle={styles.listaContent}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  headerCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 14,
  },
  tempoTotal: { fontSize: 26, fontWeight: '700', marginBottom: 4 },
  detalheTexto: { fontSize: 13, fontWeight: '500' },
  modoContainer: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    padding: 4,
    marginBottom: 14,
  },
  modoBotao: { flex: 1, paddingVertical: 8, borderRadius: 9, alignItems: 'center' },
  modoTexto: { fontSize: 14, fontWeight: '700' },
  gavetaEtapas: {
    flex: 1,
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  tituloPassoAPasso: { fontSize: 13, fontWeight: '700', marginBottom: 14 },
  listaContent: { paddingBottom: 16 },
  etapaContainer: { flexDirection: 'row' },
  linhaTempoContainer: { alignItems: 'center', width: 42, marginRight: 12 },
  bolinha: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  linhaVertical: { width: 2.5, flex: 1, marginVertical: 2 },
  etapaInfo: { flex: 1, paddingBottom: 14, marginBottom: 10 },
  etapaInstrucao: { fontSize: 15, fontWeight: '600', marginBottom: 4 },
  etapaDuracao: { fontSize: 13 },
});
