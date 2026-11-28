import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getProximasPartidasParada } from '../services/api';
import AlertaBanner from '../components/AlertaBanner';
import FavoritoEstrela from '../components/FavoritoEstrela';
import FavoritosCarregador from '../components/FavoritosCarregador';
import { formatarDuracao } from '../utils/formatarDuracao';
import { obterCorLinha } from '../utils/formatarMetadadosLinha';
import { useTema } from '../theme';

const ROTULO_TIPO_DIA = {
  DIA_UTIL: 'Dia útil',
  SABADO: 'Sábado',
  DOMINGO_FERIADO: 'Domingo / Feriado',
};

const MENSAGEM_SEM_PARTIDAS = 'Não há mais partidas previstas para hoje nesta parada.';

function formatarTempoRestante(minutos) {
  if (minutos === null || minutos === undefined) return '';
  if (Number(minutos) <= 0) return 'Agora';
  return `em ${formatarDuracao(minutos)}`;
}

// RF11 - Consulta próximas partidas programadas em uma parada em ordem cronológica
export default function ProximasPartidasScreen({ route, navigation }) {
  const { tema } = useTema();
  const { paradaId, paradaNome, paradaCodigo } = route?.params || {};
  const [dados, setDados] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState(null);

  const carregarPartidas = useCallback(
    async (silencioso = false) => {
      if (!paradaId) {
        setErro('Parada não informada.');
        setCarregando(false);
        setAtualizando(false);
        return;
      }

      if (silencioso) {
        setAtualizando(true);
      } else {
        setCarregando(true);
      }
      setErro(null);

      try {
        const resposta = await getProximasPartidasParada(paradaId);
        setDados(resposta);
      } catch (err) {
        console.error('Erro ao carregar próximas partidas da parada:', err);
        setErro('Não foi possível carregar as próximas partidas desta parada.');
      } finally {
        setCarregando(false);
        setAtualizando(false);
      }
    },
    [paradaId]
  );

  useEffect(() => {
    carregarPartidas(false);
  }, [carregarPartidas]);

  const nomeExibido = dados?.parada?.nome || paradaNome || 'Parada';
  const codigoExibido = dados?.parada?.codigo || paradaCodigo || null;
  const partidas = Array.isArray(dados?.partidas) ? dados.partidas : [];
  const rotuloDia = dados?.tipoDia ? ROTULO_TIPO_DIA[dados.tipoDia] || dados.tipoDia : null;

  const renderPartida = ({ item, index }) => {
    const sentidoTexto = item.sentido === 'VOLTA' ? 'Volta' : 'Ida';
    const tempoRestante = formatarTempoRestante(item.minutosRestantes);
    const corBarra = obterCorLinha(item.cor, item.operadora);
    const urgente = Number(item.minutosRestantes) <= 10;
    const ultima = index === partidas.length - 1;

    return (
      <TouchableOpacity
        style={[
          styles.partidaItem,
          !ultima && { borderBottomWidth: 1, borderBottomColor: tema.cores.divisor },
        ]}
        onPress={() => navigation?.navigate('Horarios', { linhaId: item.linhaId })}
      >
        <View style={[styles.filete, { backgroundColor: corBarra }]} />
        <Text style={[styles.linhaCodigo, { color: tema.cores.textoPrincipal }]}>
          {item.linhaCodigo}
        </Text>

        <View style={styles.partidaInfo}>
          <Text style={[styles.linhaNome, { color: tema.cores.textoPrincipal }]} numberOfLines={2}>
            {item.linhaNome}
          </Text>
          <Text style={[styles.sentidoTexto, { color: tema.cores.textoSecundario }]} numberOfLines={1}>
            Sentido {sentidoTexto}
            {item.destino ? ` • ${item.destino}` : ''}
          </Text>
        </View>

        <View style={styles.horarioColuna}>
          <Text style={[styles.horarioTexto, { color: tema.cores.textoPrincipal }]}>
            {item.horario}
          </Text>
          {tempoRestante ? (
            <Text
              style={[
                styles.restanteTexto,
                { color: urgente ? tema.cores.ambarDestaque : tema.cores.primariaSuaveTexto },
              ]}
            >
              {tempoRestante}
            </Text>
          ) : null}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: tema.cores.fundo }]}>
      <FavoritosCarregador navigation={navigation} />

      <View
        style={[
          styles.headerCard,
          { backgroundColor: tema.cores.superficie, borderColor: tema.cores.borda },
        ]}
      >
        <View style={styles.headerTopo}>
          <View style={styles.headerTextos}>
            <Text style={[styles.paradaNome, { color: tema.cores.textoPrincipal }]}>
              {nomeExibido}
            </Text>
            {codigoExibido ? (
              <Text style={[styles.paradaCodigo, { color: tema.cores.textoSecundario }]}>
                Parada {codigoExibido}
              </Text>
            ) : null}
          </View>
          {paradaId ? (
            <FavoritoEstrela item={{ tipo: 'PARADA', paradaId: String(paradaId) }} tamanho={22} />
          ) : null}
        </View>

        <View style={[styles.headerRodape, { borderTopColor: tema.cores.divisor }]}>
          <Text style={[styles.referenciaTexto, { color: tema.cores.textoSecundario }]}>
            {dados?.horarioReferencia
              ? `A partir de ${dados.horarioReferencia}${rotuloDia ? ` • ${rotuloDia}` : ''}`
              : 'Consultando horário atual...'}
          </Text>
          <TouchableOpacity
            style={[styles.botaoAtualizar, { backgroundColor: tema.cores.primariaSuave }]}
            onPress={() => carregarPartidas(true)}
            disabled={carregando || atualizando}
          >
            <Ionicons name="refresh" size={14} color={tema.cores.primariaSuaveTexto} />
            <Text style={[styles.botaoAtualizarTexto, { color: tema.cores.primariaSuaveTexto }]}>
              Atualizar
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <AlertaBanner
        alertas={dados?.alertas}
        afetadaPorAlerta={Boolean(dados?.afetadaPorAlerta)}
        onPress={navigation ? () => navigation.navigate('Alertas') : undefined}
      />

      {carregando ? (
        <View style={styles.centralizado}>
          <ActivityIndicator size="large" color={tema.cores.primariaViva} />
        </View>
      ) : erro ? (
        <View
          style={[
            styles.estadoCaixa,
            { backgroundColor: tema.cores.superficie, borderColor: tema.cores.borda },
          ]}
        >
          <Text style={[styles.erroTexto, { color: tema.cores.perigoTexto }]}>{erro}</Text>
          <TouchableOpacity
            style={[styles.botaoTentar, { backgroundColor: tema.cores.primaria }]}
            onPress={() => carregarPartidas(false)}
          >
            <Text style={[styles.botaoTentarTexto, { color: tema.cores.primariaTextoNoBotao }]}>
              Tentar novamente
            </Text>
          </TouchableOpacity>
        </View>
      ) : partidas.length === 0 ? (
        <View
          style={[
            styles.estadoCaixa,
            { backgroundColor: tema.cores.superficie, borderColor: tema.cores.borda },
          ]}
        >
          <Ionicons name="time-outline" size={36} color={tema.cores.textoSecundario} style={styles.iconeVazio} />
          <Text style={[styles.vazioTexto, { color: tema.cores.textoSecundario }]}>
            {dados?.mensagem || MENSAGEM_SEM_PARTIDAS}
          </Text>
        </View>
      ) : (
        <FlatList
          data={partidas}
          keyExtractor={(item, index) => `${item.linhaId}-${item.sentido}-${item.horario}-${index}`}
          renderItem={renderPartida}
          refreshing={atualizando}
          onRefresh={() => carregarPartidas(true)}
          contentContainerStyle={styles.listaConteudo}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  headerCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 14,
  },
  headerTopo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  headerTextos: { flex: 1, marginRight: 10 },
  paradaNome: { fontSize: 18, fontWeight: '700' },
  paradaCodigo: { fontSize: 13, marginTop: 2 },
  headerRodape: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  referenciaTexto: { fontSize: 12, flex: 1, marginRight: 8 },
  botaoAtualizar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 999,
  },
  botaoAtualizarTexto: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  centralizado: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  estadoCaixa: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    marginTop: 12,
  },
  iconeVazio: { marginBottom: 10 },
  vazioTexto: { fontSize: 15, textAlign: 'center', lineHeight: 22 },
  erroTexto: { fontSize: 14, textAlign: 'center', marginBottom: 14 },
  botaoTentar: {
    paddingVertical: 9,
    paddingHorizontal: 18,
    borderRadius: 999,
  },
  botaoTentarTexto: { fontWeight: '700', fontSize: 14 },
  listaConteudo: { paddingBottom: 16 },
  partidaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 4,
  },
  filete: {
    width: 5,
    alignSelf: 'stretch',
    minHeight: 34,
    borderRadius: 3,
    marginRight: 12,
  },
  linhaCodigo: {
    fontWeight: '700',
    fontSize: 18,
    marginRight: 12,
    minWidth: 54,
    fontVariant: ['tabular-nums'],
  },
  partidaInfo: { flex: 1, marginRight: 10 },
  linhaNome: { fontSize: 14, fontWeight: '600' },
  sentidoTexto: { fontSize: 12, marginTop: 2 },
  horarioColuna: { alignItems: 'flex-end' },
  horarioTexto: { fontSize: 18, fontWeight: '700', fontVariant: ['tabular-nums'] },
  restanteTexto: { fontSize: 12, fontWeight: '700', marginTop: 2 },
});
