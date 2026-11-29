import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import { getItinerario } from '../services/api';
import AlertaBanner, { AlertaBadge } from '../components/AlertaBanner';
import FavoritoEstrela from '../components/FavoritoEstrela';
import FavoritosCarregador from '../components/FavoritosCarregador';
import {
  formatarOperadora,
  formatarTarifa,
  obterCorLinha,
} from '../utils/formatarMetadadosLinha';
import MapaTrajeto from '../components/MapaTrajeto';
import { construirDadosMapaItinerario } from '../utils/mapaHtml';
import { useTema } from '../theme';

export default function ItinerarioScreen({ route, navigation }) {
  const { tema } = useTema();
  const { linhaId } = route.params;
  const [dados, setDados] = useState(null);
  const [sentido, setSentido] = useState('IDA');
  const [modoVisualizacao, setModoVisualizacao] = useState('LISTA');
  const [erro, setErro] = useState(null);

  useEffect(() => {
    async function carregar() {
      try {
        const res = await getItinerario(linhaId);
        setDados(res);
      } catch (err) {
        console.error('Erro ao carregar itinerário:', err);
        setErro('Não foi possível carregar o itinerário.');
      }
    }
    carregar();
  }, [linhaId]);

  const paradas = dados?.itinerario?.[sentido] || [];
  const linhaRef = dados?.codigo || String(linhaId);
  const corLinha = obterCorLinha(dados?.cor, dados?.operadora);
  const tarifaTexto = formatarTarifa(dados?.tarifa);
  const operadoraTexto = formatarOperadora(dados?.operadora);
  const resumoMetadados = [tarifaTexto, operadoraTexto].filter(Boolean).join(' • ');
  const dadosMapa = useMemo(
    () => construirDadosMapaItinerario(paradas, dados?.codigo, dados?.cor),
    [paradas, dados?.codigo, dados?.cor]
  );

  return (
    <View style={[styles.container, { backgroundColor: tema.cores.fundo }]}>
      <FavoritosCarregador navigation={navigation} />

      <View
        style={[
          styles.headerCard,
          { backgroundColor: tema.cores.superficie, borderColor: tema.cores.borda },
        ]}
      >
        <View style={[styles.filete, { backgroundColor: corLinha }]} />
        <View style={styles.headerConteudo}>
          <Text style={[styles.numeroLinha, { color: tema.cores.textoPrincipal }]}>
            {dados?.codigo || '---'}
          </Text>
          <Text style={[styles.nomeLinha, { color: tema.cores.textoSecundario }]}>
            {dados?.nome || 'Carregando...'}
          </Text>
          {resumoMetadados ? (
            <Text style={[styles.metadadosLinha, { color: tema.cores.primariaSuaveTexto }]}>
              {resumoMetadados}
            </Text>
          ) : null}
        </View>
      </View>

      <AlertaBanner
        alertas={dados?.alertas}
        afetadaPorAlerta={Boolean(dados?.afetadaPorAlerta)}
        onPress={navigation ? () => navigation.navigate('Alertas') : undefined}
      />

      <TouchableOpacity
        style={[
          styles.botaoReportarLinha,
          { backgroundColor: tema.cores.perigoFundo, borderColor: tema.cores.perigoBorda },
        ]}
        onPress={() =>
          navigation?.navigate('ReportarDivergencia', {
            tipo: 'ITINERARIO',
            linhaId: linhaRef,
          })
        }
      >
        <Text style={[styles.botaoReportarLinhaTexto, { color: tema.cores.perigoTexto }]}>
          Reportar divergência
        </Text>
      </TouchableOpacity>

      <View style={styles.controlesRow}>
        <View style={styles.tabContainer}>
          {['IDA', 'VOLTA'].map((s) => {
            const ativo = sentido === s;
            return (
              <TouchableOpacity
                key={s}
                style={[
                  styles.tab,
                  {
                    backgroundColor: ativo ? tema.cores.primaria : tema.cores.pill,
                    borderColor: ativo ? tema.cores.primaria : tema.cores.borda,
                  },
                ]}
                onPress={() => setSentido(s)}
              >
                <Text
                  style={[
                    styles.tabTexto,
                    { color: ativo ? tema.cores.primariaTextoNoBotao : tema.cores.textoSecundario },
                  ]}
                >
                  {s === 'IDA' ? 'Ida' : 'Volta'}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View
          style={[
            styles.modoContainer,
            { backgroundColor: tema.cores.superficieInput, borderColor: tema.cores.borda },
          ]}
        >
          {['LISTA', 'MAPA'].map((modo) => {
            const ativo = modoVisualizacao === modo;
            return (
              <TouchableOpacity
                key={modo}
                style={[styles.modoBotao, ativo && { backgroundColor: tema.cores.primaria }]}
                onPress={() => setModoVisualizacao(modo)}
              >
                <Text
                  style={[
                    styles.modoTexto,
                    { color: ativo ? tema.cores.primariaTextoNoBotao : tema.cores.textoSecundario },
                  ]}
                >
                  {modo === 'LISTA' ? 'Lista' : 'Mapa'}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {erro && <Text style={[styles.erro, { color: tema.cores.perigoTexto }]}>{erro}</Text>}
      {!dados && !erro && <ActivityIndicator size="large" color={tema.cores.primariaViva} />}
      {dados && paradas.length === 0 && (
        <Text style={[styles.vazio, { color: tema.cores.textoSecundario }]}>
          Nenhuma parada neste sentido.
        </Text>
      )}

      {modoVisualizacao === 'MAPA' && dados && paradas.length > 0 ? (
        <View style={{ flex: 1 }}>
          <MapaTrajeto
            trechos={dadosMapa.trechos}
            marcadores={dadosMapa.marcadores}
            mensagemVazio="Coordenadas indisponíveis para exibir o itinerário no mapa."
          />
        </View>
      ) : (
        <FlatList
          data={paradas}
          keyExtractor={(item) => `${item.sequencia}-${item.paradaId}`}
          renderItem={({ item }) => {
            const temAlerta = Boolean(
              item.afetadaPorAlerta || (Array.isArray(item.alertas) && item.alertas.length > 0)
            );
            return (
              <View
                style={[
                  styles.paradaCard,
                  { borderBottomColor: tema.cores.divisor },
                  temAlerta && {
                    backgroundColor: tema.alertas.DESVIO.fundo,
                    borderLeftWidth: 4,
                    borderLeftColor: tema.cores.ambarDestaque,
                    paddingHorizontal: 10,
                    borderRadius: 12,
                    marginBottom: 6,
                  },
                ]}
              >
                <View style={[styles.seqBadge, { backgroundColor: corLinha }]}>
                  <Text style={styles.seqTexto}>{item.sequencia}</Text>
                </View>
                <TouchableOpacity
                  style={styles.paradaInfo}
                  onPress={() =>
                    navigation?.navigate('ProximasPartidas', {
                      paradaId: item.paradaId,
                      paradaNome: item.nome,
                      paradaCodigo: item.codigo,
                    })
                  }
                >
                  <Text style={[styles.paradaNome, { color: tema.cores.textoPrincipal }]}>
                    {item.nome}
                  </Text>
                  <Text style={[styles.paradaCodigo, { color: tema.cores.textoSecundario }]}>
                    Parada {item.codigo}
                  </Text>
                  <Text style={[styles.paradaAcao, { color: tema.cores.primariaSuaveTexto }]}>
                    Ver próximas partidas ›
                  </Text>
                  <AlertaBadge alertas={item.alertas} afetadaPorAlerta={item.afetadaPorAlerta} />
                  {Array.isArray(item.alertas) && item.alertas[0]?.descricao ? (
                    <Text style={[styles.paradaAlertaDescricao, { color: tema.cores.ambarDestaque }]} numberOfLines={2}>
                      {item.alertas[0].descricao}
                    </Text>
                  ) : null}
                </TouchableOpacity>
                <FavoritoEstrela
                  item={{ tipo: 'PARADA', paradaId: String(item.paradaId) }}
                  tamanho={20}
                />
                <TouchableOpacity
                  style={[
                    styles.botaoReportarParada,
                    { borderColor: tema.cores.perigoBorda, backgroundColor: tema.cores.perigoFundo },
                  ]}
                  onPress={() =>
                    navigation?.navigate('ReportarDivergencia', {
                      tipo: 'PARADA',
                      linhaId: linhaRef,
                      paradaId: item.codigo || String(item.paradaId),
                    })
                  }
                >
                  <Text style={[styles.botaoReportarParadaTexto, { color: tema.cores.perigoTexto }]}>
                    Reportar
                  </Text>
                </TouchableOpacity>
              </View>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  headerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
  },
  filete: { width: 5, alignSelf: 'stretch', borderRadius: 3, marginRight: 14 },
  headerConteudo: { flex: 1 },
  numeroLinha: { fontSize: 24, fontWeight: '700', fontVariant: ['tabular-nums'] },
  nomeLinha: { fontSize: 15, fontWeight: '600', marginTop: 2 },
  metadadosLinha: { fontSize: 12, fontWeight: '600', marginTop: 4 },
  botaoReportarLinha: {
    alignSelf: 'center',
    paddingVertical: 7,
    paddingHorizontal: 16,
    borderRadius: 999,
    borderWidth: 1,
    marginBottom: 14,
  },
  botaoReportarLinhaTexto: { fontWeight: '700', fontSize: 13 },
  controlesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    flexWrap: 'wrap',
    gap: 8,
  },
  tabContainer: { flexDirection: 'row' },
  tab: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 999,
    borderWidth: 1,
    marginRight: 8,
  },
  tabTexto: { fontWeight: '700', fontSize: 13 },
  modoContainer: { flexDirection: 'row', borderRadius: 999, borderWidth: 1, padding: 3 },
  modoBotao: { paddingVertical: 5, paddingHorizontal: 14, borderRadius: 999 },
  modoTexto: { fontSize: 13, fontWeight: '700' },
  erro: { marginVertical: 16 },
  vazio: { marginVertical: 16 },
  paradaCard: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1 },
  seqBadge: {
    borderRadius: 15,
    minWidth: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    paddingHorizontal: 6,
  },
  seqTexto: { color: '#FFF', fontWeight: 'bold', fontSize: 12 },
  paradaInfo: { flex: 1, marginRight: 6 },
  paradaNome: { fontSize: 15, fontWeight: '600' },
  paradaCodigo: { fontSize: 12 },
  paradaAcao: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  paradaAlertaDescricao: { fontSize: 12, marginTop: 4 },
  botaoReportarParada: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
    marginLeft: 8,
  },
  botaoReportarParadaTexto: { fontSize: 12, fontWeight: '600' },
});
