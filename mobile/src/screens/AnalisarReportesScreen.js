import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { listarReportesAdmin } from '../services/api';
import { mostrarAviso } from '../utils/dialogos';
import { useTema } from '../theme';

const FILTROS_STATUS = [
  { rotulo: 'Todos', valor: undefined },
  { rotulo: 'Pendentes', valor: 'PENDENTE' },
  { rotulo: 'Procedentes', valor: 'PROCEDENTE' },
  { rotulo: 'Improcedentes', valor: 'IMPROCEDENTE' },
];

const ROTULO_TIPO = {
  HORARIO: 'Horário',
  PARADA: 'Parada',
  ITINERARIO: 'Itinerário',
};

function obterEstiloStatus(status, tema) {
  if (status === 'PROCEDENTE') {
    return {
      rotulo: 'Procedente',
      corFundo: tema.cores.primariaSuave,
      corTexto: tema.cores.primariaSuaveTexto,
    };
  }
  if (status === 'IMPROCEDENTE') {
    return {
      rotulo: 'Improcedente',
      corFundo: tema.cores.perigoFundo,
      corTexto: tema.cores.perigoTexto,
    };
  }
  return {
    rotulo: 'Pendente',
    corFundo: tema.cores.ambarFundo,
    corTexto: tema.cores.ambarDestaque,
  };
}

// RF24 - Listagem e filtragem de reportes enviados pelos passageiros para análise do administrador
export default function AnalisarReportesScreen({ navigation }) {
  const { tema } = useTema();
  const [reportes, setReportes] = useState([]);
  const [filtroStatus, setFiltroStatus] = useState(undefined);
  const [carregando, setCarregando] = useState(true);

  useFocusEffect(
    useCallback(() => {
      const carregar = async () => {
        setCarregando(true);
        try {
          const token = await AsyncStorage.getItem('@rotasdf_token');
          const filtros = filtroStatus ? { status: filtroStatus } : {};
          const dados = await listarReportesAdmin(token, filtros);
          setReportes(Array.isArray(dados) ? dados : []);
        } catch (error) {
          const msg = error?.response?.data?.detalhes || 'Não foi possível carregar os reportes.';
          mostrarAviso('Erro', msg);
        } finally {
          setCarregando(false);
        }
      };

      carregar();
    }, [filtroStatus])
  );

  const renderItem = ({ item }) => {
    const statusInfo = obterEstiloStatus(item.status, tema);
    const tipoRotulo = ROTULO_TIPO[item.tipo] || item.tipo;
    const referencias = [
      item.linhaId ? `Linha: ${item.linhaId}` : null,
      item.paradaId ? `Parada: ${item.paradaId}` : null,
    ].filter(Boolean);

    return (
      <TouchableOpacity
        style={[
          styles.card,
          { backgroundColor: tema.cores.superficie, borderColor: tema.cores.borda },
        ]}
        onPress={() => navigation.navigate('DetalheReporte', { reporte: item })}
      >
        <View style={styles.cardCabecalho}>
          <Text style={[styles.tipo, { color: tema.cores.primariaSuaveTexto }]}>{tipoRotulo}</Text>
          <View style={[styles.badge, { backgroundColor: statusInfo.corFundo }]}>
            <Text style={[styles.badgeTexto, { color: statusInfo.corTexto }]}>
              {statusInfo.rotulo}
            </Text>
          </View>
        </View>

        <Text style={[styles.descricao, { color: tema.cores.textoPrincipal }]} numberOfLines={3}>
          {item.descricao}
        </Text>

        {referencias.length > 0 && (
          <Text style={[styles.referencia, { color: tema.cores.textoSecundario }]}>
            {referencias.join('  •  ')}
          </Text>
        )}

        <Text style={[styles.autor, { color: tema.cores.textoSecundario }]}>
          Enviado por: {item.usuarioNome || 'Passageiro anônimo'}
        </Text>

        {item.observacaoAdmin ? (
          <Text style={[styles.observacao, { color: tema.cores.primariaSuaveTexto }]} numberOfLines={2}>
            Correção / Obs.: {item.observacaoAdmin}
          </Text>
        ) : null}
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: tema.cores.fundo }]}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filtrosScroll}
        contentContainerStyle={styles.filtros}
      >
        {FILTROS_STATUS.map((opcao) => {
          const ativo = filtroStatus === opcao.valor;
          return (
            <TouchableOpacity
              key={opcao.rotulo}
              style={[
                styles.filtroBotao,
                {
                  backgroundColor: ativo ? tema.cores.primaria : tema.cores.pill,
                  borderColor: ativo ? tema.cores.primaria : tema.cores.borda,
                },
              ]}
              onPress={() => setFiltroStatus(opcao.valor)}
            >
              <Text
                style={[
                  styles.filtroTexto,
                  { color: ativo ? tema.cores.primariaTextoNoBotao : tema.cores.textoSecundario },
                  ativo && { fontWeight: '700' },
                ]}
              >
                {opcao.rotulo}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {carregando ? (
        <View style={styles.centralizado}>
          <ActivityIndicator size="large" color={tema.cores.primariaViva} />
        </View>
      ) : (
        <FlatList
          data={reportes}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.lista}
          ListEmptyComponent={
            <Text style={[styles.vazio, { color: tema.cores.textoSecundario }]}>
              Nenhum reporte encontrado para este filtro.
            </Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  filtrosScroll: { flexGrow: 0, paddingVertical: 12 },
  filtros: { paddingHorizontal: 16, gap: 8 },
  filtroBotao: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1 },
  filtroTexto: { fontSize: 13, fontWeight: '600' },
  centralizado: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  lista: { paddingHorizontal: 16, paddingBottom: 24 },
  card: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 12 },
  cardCabecalho: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  tipo: { fontSize: 14, fontWeight: '700' },
  badge: { paddingVertical: 4, paddingHorizontal: 10, borderRadius: 999 },
  badgeTexto: { fontSize: 12, fontWeight: '700' },
  descricao: { fontSize: 15, marginBottom: 8 },
  referencia: { fontSize: 13, fontWeight: '500', marginBottom: 4 },
  autor: { fontSize: 12 },
  observacao: { fontSize: 13, marginTop: 8, fontStyle: 'italic' },
  vazio: { textAlign: 'center', marginTop: 40, fontSize: 15 },
});
