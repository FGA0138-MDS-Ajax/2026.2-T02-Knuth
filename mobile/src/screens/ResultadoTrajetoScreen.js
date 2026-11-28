import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AlertaBadge } from '../components/AlertaBanner';
import BarraProporcionalViagem from '../components/BarraProporcionalViagem';
import FavoritoEstrela from '../components/FavoritoEstrela';
import { formatarDuracao } from '../utils/formatarDuracao';
import { formatarResumoPlanejamento } from '../utils/planejamentoHorario';
import { obterCorLinha } from '../utils/formatarMetadadosLinha';
import {
  OPCOES_ORDENACAO,
  ordenarEFiltrarTrajetos,
  formatarCaminhada,
  obterSeloMelhorOpcao,
} from '../utils/ordenarTrajetos';
import { useTema } from '../theme';

function formatarBaldeacoes(quantidade) {
  if (quantidade === 0) return 'Direto';
  if (quantidade === 1) return '1 baldeação';
  return `${quantidade} baldeações`;
}

export default function ResultadoTrajetoScreen({ route, navigation }) {
  const { tema } = useTema();
  const {
    opcoes = [],
    origem,
    destino,
    planejamentoHorario,
  } = route.params || {};

  const resumoHorario = formatarResumoPlanejamento(planejamentoHorario);
  const [criterioOrdenacao, setCriterioOrdenacao] = useState(null);
  const [somenteDiretos, setSomenteDiretos] = useState(false);

  const opcoesExibidas = useMemo(
    () =>
      ordenarEFiltrarTrajetos(opcoes, {
        criterio: criterioOrdenacao,
        somenteDiretos,
      }),
    [opcoes, criterioOrdenacao, somenteDiretos]
  );

  const seloMelhor = obterSeloMelhorOpcao(criterioOrdenacao);

  const renderOpcao = ({ item, index }) => {
    const temAlerta = Boolean(
      item.afetadaPorAlerta ||
      (Array.isArray(item.alertas) && item.alertas.length > 0)
    );

    const resumoAlerta =
      Array.isArray(item.alertas) && item.alertas.length > 0
        ? item.alertas[0].titulo || item.alertas[0].descricao
        : null;

    const textoCaminhada = formatarCaminhada(item.caminhadaMetros);
    const exibirSeloMelhor = Boolean(
      seloMelhor &&
      index === 0 &&
      opcoesExibidas.length > 1
    );
    const etapas = Array.isArray(item.etapas) ? item.etapas : [];

    return (
      <TouchableOpacity
        style={[
          styles.card,
          { backgroundColor: tema.cores.superficie, borderColor: tema.cores.borda },
          temAlerta && {
            backgroundColor: tema.alertas.DESVIO.fundo,
            borderColor: tema.cores.ambarDestaque,
          },
        ]}
        onPress={() =>
          navigation.navigate('TrajetoDetalhe', {
            opcaoTrajeto: item,
          })
        }
      >
        {exibirSeloMelhor ? (
          <View style={[styles.seloMelhor, { backgroundColor: tema.cores.primariaSuave }]}>
            <Text style={[styles.seloMelhorTexto, { color: tema.cores.primariaSuaveTexto }]}>
              {seloMelhor}
            </Text>
          </View>
        ) : null}

        <View style={styles.headerCard}>
          <Text style={[styles.tempoTotal, { color: tema.cores.textoPrincipal }]}>
            {formatarDuracao(item.duracaoMinutos)}
          </Text>

          <Text style={[styles.horario, { color: tema.cores.textoSecundario }]}>
            {item.partida} - {item.chegada}
          </Text>
        </View>

        <View style={styles.detalhes}>
          <Text style={[styles.detalheTexto, { color: tema.cores.textoPrincipal }]}>
            {formatarBaldeacoes(item.baldeacoes)}
          </Text>

          {textoCaminhada ? (
            <Text style={[styles.caminhadaTexto, { color: tema.cores.textoSecundario }]}>
              • {textoCaminhada}
            </Text>
          ) : null}
        </View>

        {etapas.length > 0 ? (
          <>
            <BarraProporcionalViagem etapas={etapas} duracaoTotal={item.duracaoMinutos} />
            <View style={[styles.trechosRow, { borderTopColor: tema.cores.divisor }]}>
              {etapas.slice(0, 4).map((etapa, idx) => {
                const isOnibus = etapa.tipo === 'ONIBUS';
                const corTrecho = obterCorLinha(etapa.cor, etapa.operadora);
                return (
                  <React.Fragment key={`${etapa.ordem || idx}-${idx}`}>
                    {idx > 0 ? (
                      <Text style={[styles.setaTrecho, { color: tema.cores.textoSecundario }]}>
                        ›
                      </Text>
                    ) : null}
                    {isOnibus ? (
                      <View
                        style={[
                          styles.pilulaLinha,
                          { backgroundColor: tema.cores.pill, borderColor: tema.cores.borda },
                        ]}
                      >
                        <View style={[styles.fileteLinha, { backgroundColor: corTrecho }]} />
                        <Text style={[styles.pilulaLinhaTexto, { color: tema.cores.textoPrincipal }]}>
                          {etapa.linhaCodigo || 'Ônibus'}
                        </Text>
                      </View>
                    ) : (
                      <View
                        style={[
                          styles.pilulaPe,
                          { backgroundColor: tema.cores.pill, borderColor: tema.cores.borda },
                        ]}
                      >
                        <Ionicons name="walk" size={12} color={tema.cores.textoSecundario} />
                        <Text style={[styles.pilulaPeTexto, { color: tema.cores.textoSecundario }]}>
                          {formatarDuracao(etapa.duracaoMinutos)}
                        </Text>
                      </View>
                    )}
                  </React.Fragment>
                );
              })}
            </View>
          </>
        ) : null}

        <AlertaBadge
          alertas={item.alertas}
          afetadaPorAlerta={item.afetadaPorAlerta}
          textoPadrao="Trajeto afetado por alerta"
        />

        {resumoAlerta ? (
          <Text style={[styles.alertaResumo, { color: tema.cores.ambarDestaque }]} numberOfLines={2}>
            {resumoAlerta}
          </Text>
        ) : null}
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: tema.cores.fundo }]}>
      <Text style={[styles.titulo, { color: tema.cores.textoPrincipal }]}>
        Opções Encontradas
      </Text>

      {origem && destino ? (
        <View
          style={[
            styles.resumoTrajeto,
            { backgroundColor: tema.cores.superficie, borderColor: tema.cores.borda },
          ]}
        >
          <Text
            style={[styles.resumoTrajetoTexto, { color: tema.cores.textoPrincipal }]}
            numberOfLines={2}
          >
            {origem} → {destino}
          </Text>

          <FavoritoEstrela
            item={{
              tipo: 'TRAJETO',
              origem,
              destino,
            }}
          />
        </View>
      ) : null}

      {resumoHorario ? (
        <View style={[styles.planejamentoBadge, { backgroundColor: tema.cores.primariaSuave }]}>
          <Text style={[styles.planejamentoBadgeTexto, { color: tema.cores.primariaSuaveTexto }]}>
            Planejamento: {resumoHorario}
          </Text>
        </View>
      ) : null}

      {Array.isArray(opcoes) && opcoes.length > 0 ? (
        <View style={styles.filtrosContainer}>
          <Text style={[styles.filtrosLabel, { color: tema.cores.textoSecundario }]}>
            Ordenar por:
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsRow}
          >
            {OPCOES_ORDENACAO.map((opcao) => {
              const ativo = criterioOrdenacao === opcao.id;

              return (
                <TouchableOpacity
                  key={opcao.id}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: ativo ? tema.cores.primaria : tema.cores.pill,
                      borderColor: ativo ? tema.cores.primaria : tema.cores.borda,
                    },
                  ]}
                  onPress={() => setCriterioOrdenacao(opcao.id)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: ativo }}
                >
                  <Text
                    style={[
                      styles.chipTexto,
                      { color: ativo ? tema.cores.primariaTextoNoBotao : tema.cores.textoSecundario },
                    ]}
                  >
                    {opcao.label}
                  </Text>
                </TouchableOpacity>
              );
            })}

            <TouchableOpacity
              style={[
                styles.chip,
                {
                  backgroundColor: somenteDiretos ? tema.cores.primaria : tema.cores.pill,
                  borderColor: somenteDiretos ? tema.cores.primaria : tema.cores.borda,
                },
              ]}
              onPress={() => setSomenteDiretos((atual) => !atual)}
              accessibilityRole="button"
              accessibilityState={{ selected: somenteDiretos }}
            >
              <Text
                style={[
                  styles.chipTexto,
                  {
                    color: somenteDiretos
                      ? tema.cores.primariaTextoNoBotao
                      : tema.cores.textoSecundario,
                  },
                ]}
              >
                Somente diretos
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      ) : null}

      {Array.isArray(opcoes) &&
      opcoes.length > 0 &&
      opcoesExibidas.length === 0 ? (
        <View
          style={[
            styles.estadoVazioFiltro,
            { backgroundColor: tema.cores.superficie, borderColor: tema.cores.borda },
          ]}
        >
          <Text style={[styles.estadoVazioTexto, { color: tema.cores.textoSecundario }]}>
            Nenhuma opção direta encontrada para este trajeto.
          </Text>

          <TouchableOpacity
            style={[styles.botaoLimparFiltro, { backgroundColor: tema.cores.primaria }]}
            onPress={() => setSomenteDiretos(false)}
          >
            <Text style={[styles.botaoLimparFiltroTexto, { color: tema.cores.primariaTextoNoBotao }]}>
              Mostrar todas as opções
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={opcoesExibidas}
          keyExtractor={(item, index) =>
            `${item.partida || ''}-${item.chegada || ''}-${item.duracaoMinutos || ''}-${item.baldeacoes || 0}-${index}`
          }
          renderItem={renderOpcao}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  titulo: { fontSize: 22, fontWeight: '700', marginBottom: 12 },
  resumoTrajeto: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 13,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 12,
  },
  resumoTrajetoTexto: { flex: 1, fontSize: 14, fontWeight: '600', marginRight: 10 },
  planejamentoBadge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 12,
  },
  planejamentoBadgeTexto: { fontSize: 12, fontWeight: '700' },
  filtrosContainer: { marginBottom: 12 },
  filtrosLabel: { fontSize: 12, fontWeight: '600', marginBottom: 8 },
  chipsRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingRight: 8 },
  chip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  chipTexto: { fontSize: 12, fontWeight: '700' },
  card: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
  },
  seloMelhor: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 8,
  },
  seloMelhorTexto: { fontSize: 11, fontWeight: '700' },
  headerCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  tempoTotal: { fontSize: 23, fontWeight: '700' },
  horario: { fontSize: 14, fontWeight: '600', fontVariant: ['tabular-nums'] },
  detalhes: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  detalheTexto: { fontSize: 14, fontWeight: '600' },
  caminhadaTexto: { fontSize: 13 },
  trechosRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    borderTopWidth: 1,
    marginTop: 10,
    paddingTop: 10,
  },
  setaTrecho: { fontSize: 14, fontWeight: '700' },
  pilulaPe: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  pilulaPeTexto: { fontSize: 11, fontWeight: '600' },
  pilulaLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    paddingRight: 9,
    paddingLeft: 5,
    paddingVertical: 4,
  },
  fileteLinha: { width: 4, height: 14, borderRadius: 2, marginRight: 6 },
  pilulaLinhaTexto: { fontSize: 12, fontWeight: '700', fontVariant: ['tabular-nums'] },
  alertaResumo: { fontSize: 12, marginTop: 6, fontWeight: '600' },
  estadoVazioFiltro: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
    marginTop: 8,
  },
  estadoVazioTexto: { fontSize: 14, textAlign: 'center', marginBottom: 12 },
  botaoLimparFiltro: { borderRadius: 12, paddingHorizontal: 16, paddingVertical: 10 },
  botaoLimparFiltroTexto: { fontSize: 14, fontWeight: '700' },
});
