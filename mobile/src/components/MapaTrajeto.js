import React, { useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, Platform } from 'react-native';
import { WebView } from 'react-native-webview';
import { gerarHtmlMapaLeaflet } from '../utils/mapaHtml';
import { useTema } from '../theme';

const COR_MARCADOR = {
  EMBARQUE: '#16A34A',
  BALDEACAO: '#EA580C',
  DESEMBARQUE: '#DC2626',
};

const LETRA_MARCADOR = {
  EMBARQUE: 'E',
  BALDEACAO: 'B',
  DESEMBARQUE: 'D',
};

// RF04 / RF08 - Renderiza mapa interativo (Leaflet/CARTO) com suporte a tema Claro/Escuro
export default function MapaTrajeto({
  trechos = [],
  marcadores = [],
  pontoUsuario = null,
  altura = 360,
  ocultarLegenda = false,
  semBorda = false,
  mensagemVazio = 'Coordenadas indisponíveis para exibir o mapa deste percurso.',
}) {
  const { tema } = useTema();

  const temPontos = useMemo(() => {
    const emTrechos = trechos.some((t) => Array.isArray(t.pontos) && t.pontos.length >= 2);
    return emTrechos || marcadores.length > 0 || Boolean(pontoUsuario);
  }, [trechos, marcadores, pontoUsuario]);

  const html = useMemo(() => {
    if (!temPontos) return '';
    return gerarHtmlMapaLeaflet({ trechos, marcadores, modo: tema.modo, pontoUsuario });
  }, [temPontos, trechos, marcadores, tema.modo, pontoUsuario]);

  if (!temPontos) {
    return (
      <View
        style={[
          styles.vazioBox,
          { backgroundColor: tema.cores.superficie, borderColor: tema.cores.borda },
        ]}
      >
        <Text style={[styles.vazioTexto, { color: tema.cores.textoSecundario }]}>
          {mensagemVazio}
        </Text>
      </View>
    );
  }

  const trechosOnibus = trechos.filter((t) => t.tipo === 'ONIBUS');
  const temCaminhada = trechos.some((t) => t.tipo === 'CAMINHADA');

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.mapaWrapper,
          semBorda && styles.mapaWrapperSemBorda,
          { backgroundColor: tema.cores.fundo, borderColor: tema.cores.borda },
          altura ? { minHeight: Math.min(altura, 280) } : null,
        ]}
      >
        {Platform.OS === 'web' ? (
          <iframe
            title="Mapa do percurso"
            srcDoc={html}
            style={{ width: '100%', height: '100%', border: 0 }}
          />
        ) : (
          <WebView
            testID="mapa-webview"
            originWhitelist={['*']}
            source={{ html }}
            javaScriptEnabled
            domStorageEnabled
            nestedScrollEnabled
            scrollEnabled={false}
            bounces={false}
            overScrollMode="never"
            style={styles.webview}
          />
        )}
      </View>

      {!ocultarLegenda ? (
        <ScrollView
          style={[
            styles.legendaScroll,
            { backgroundColor: tema.cores.superficie, borderColor: tema.cores.borda },
          ]}
          contentContainerStyle={styles.legendaCard}
          nestedScrollEnabled
        >
          <Text style={[styles.legendaTitulo, { color: tema.cores.textoSecundario }]}>
            Legenda do percurso
          </Text>
          <View style={styles.legendaItens}>
            {trechosOnibus.map((trecho, idx) => (
              <View key={`onibus-${trecho.linhaCodigo || idx}-${idx}`} style={styles.legendaItem}>
                <View style={[styles.linhaSolida, { backgroundColor: trecho.cor || tema.cores.primariaViva }]} />
                <Text style={[styles.legendaTexto, { color: tema.cores.textoPrincipal }]}>
                  {trecho.linhaCodigo ? `Linha ${trecho.linhaCodigo}` : trecho.titulo || 'Ônibus'}
                </Text>
              </View>
            ))}
            {temCaminhada ? (
              <View style={styles.legendaItem}>
                <View style={[styles.linhaTracejada, { borderColor: tema.cores.noCaminhada }]} />
                <Text style={[styles.legendaTexto, { color: tema.cores.textoPrincipal }]}>
                  Trecho a pé / baldeação
                </Text>
              </View>
            ) : null}
          </View>

          {marcadores.length > 0 ? (
            <View style={[styles.marcadoresLista, { borderTopColor: tema.cores.divisor }]}>
              {marcadores.map((marcador, idx) => {
                const cor = COR_MARCADOR[marcador.tipo] || tema.cores.primariaViva;
                const letra = LETRA_MARCADOR[marcador.tipo] || 'P';
                return (
                  <View key={`${marcador.tipo}-${idx}`} style={styles.marcadorLinha}>
                    <View style={[styles.marcadorBadge, { backgroundColor: cor }]}>
                      <Text style={styles.marcadorBadgeTexto}>{letra}</Text>
                    </View>
                    <View style={styles.marcadorInfo}>
                      <Text style={[styles.marcadorTitulo, { color: tema.cores.textoPrincipal }]}>
                        {marcador.titulo}
                      </Text>
                      <Text style={[styles.marcadorNome, { color: tema.cores.textoSecundario }]} numberOfLines={2}>
                        {marcador.nome}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          ) : null}
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  mapaWrapper: {
    flex: 1,
    minHeight: 280,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    marginBottom: 10,
  },
  mapaWrapperSemBorda: {
    borderRadius: 0,
    borderWidth: 0,
    marginBottom: 0,
  },
  webview: { flex: 1, backgroundColor: 'transparent' },
  vazioBox: {
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
  },
  vazioTexto: { fontSize: 14, textAlign: 'center' },
  legendaScroll: {
    maxHeight: 165,
    flexGrow: 0,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 8,
  },
  legendaCard: {
    padding: 12,
  },
  legendaTitulo: { fontSize: 12, fontWeight: '700', marginBottom: 8 },
  legendaItens: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 8 },
  legendaItem: { flexDirection: 'row', alignItems: 'center' },
  linhaSolida: { width: 20, height: 4, borderRadius: 2, marginRight: 6 },
  linhaTracejada: {
    width: 20,
    height: 0,
    borderTopWidth: 3,
    borderStyle: 'dashed',
    marginRight: 6,
  },
  legendaTexto: { fontSize: 12, fontWeight: '600' },
  marcadoresLista: {
    borderTopWidth: 1,
    paddingTop: 8,
    gap: 8,
  },
  marcadorLinha: { flexDirection: 'row', alignItems: 'center' },
  marcadorBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  marcadorBadgeTexto: { color: '#FFF', fontSize: 11, fontWeight: 'bold' },
  marcadorInfo: { flex: 1 },
  marcadorTitulo: { fontSize: 12, fontWeight: 'bold' },
  marcadorNome: { fontSize: 12 },
});
