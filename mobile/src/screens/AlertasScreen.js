import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getAlertas } from '../services/api';
import RodapeNavegacao from '../components/RodapeNavegacao';
import { useTema } from '../theme';

const ICONE_TIPO = {
  DESVIO: 'trail-sign-outline',
  SUSPENSAO: 'alert-circle-outline',
  PARALISACAO: 'hand-left-outline',
  ALTERACAO_HORARIO: 'time-outline',
};

export default function AlertasScreen({ navigation }) {
  const { tema } = useTema();
  const [alertas, setAlertas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState(null);
  const [filtroTipo, setFiltroTipo] = useState('TODOS');
  const [, setIsAdmin] = useState(false);

  const carregarAlertas = useCallback(async () => {
    try {
      setErro(null);
      const dados = await getAlertas();
      setAlertas(Array.isArray(dados) ? dados : []);
    } catch (err) {
      console.error('Erro ao buscar alertas:', err);
      setErro('Não foi possível carregar os alertas vigentes no momento.');
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, []);

  useEffect(() => {
    carregarAlertas();
    async function checarAdmin() {
      const usuarioStorage = await AsyncStorage.getItem('@rotasdf_usuario');
      if (usuarioStorage) {
        try {
          const user = JSON.parse(usuarioStorage);
          if (user?.tipo === 'ADMIN' || user?.email?.includes('admin')) {
            setIsAdmin(true);
          }
        } catch (e) {
          console.error(e);
        }
      }
    }
    checarAdmin();
  }, [carregarAlertas]);

  const onRefresh = () => {
    setAtualizando(true);
    carregarAlertas();
  };

  const formatarData = (dataIso) => {
    if (!dataIso) return '';
    try {
      const d = new Date(dataIso);
      if (isNaN(d.getTime())) return dataIso;
      const dia = String(d.getDate()).padStart(2, '0');
      const mes = String(d.getMonth() + 1).padStart(2, '0');
      const ano = d.getFullYear();
      const horas = String(d.getHours()).padStart(2, '0');
      const minutos = String(d.getMinutes()).padStart(2, '0');
      return `${dia}/${mes}/${ano} às ${horas}:${minutos}`;
    } catch {
      return dataIso;
    }
  };

  const alertasFiltrados = alertas.filter((item) => {
    if (filtroTipo === 'TODOS') return true;
    return item.tipo === filtroTipo;
  });

  if (carregando) {
    return (
      <View style={[styles.containerCentered, { backgroundColor: tema.cores.fundo }]}>
        <ActivityIndicator size="large" color={tema.cores.primariaViva} />
        <Text style={[styles.textoCarregando, { color: tema.cores.textoSecundario }]}>
          Consultando alertas vigentes...
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: tema.cores.fundo }]}>
      <View
        style={[
          styles.filtrosWrapper,
          { backgroundColor: tema.cores.fundo, borderBottomColor: tema.cores.divisor },
        ]}
      >
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtrosContainer}>
          {[
            { id: 'TODOS', label: 'Todos' },
            { id: 'DESVIO', label: 'Desvios' },
            { id: 'SUSPENSAO', label: 'Suspensões' },
            { id: 'ALTERACAO_HORARIO', label: 'Horários' },
            { id: 'PARALISACAO', label: 'Paralisações' },
          ].map((f) => {
            const ativo = filtroTipo === f.id;
            return (
              <TouchableOpacity
                key={f.id}
                style={[
                  styles.filtroChip,
                  {
                    backgroundColor: ativo ? tema.cores.primaria : tema.cores.pill,
                    borderColor: ativo ? tema.cores.primaria : tema.cores.borda,
                  },
                ]}
                onPress={() => setFiltroTipo(f.id)}
              >
                <Text
                  style={[
                    styles.filtroChipTexto,
                    { color: ativo ? tema.cores.primariaTextoNoBotao : tema.cores.textoSecundario },
                    ativo && styles.filtroChipTextoAtivo,
                  ]}
                >
                  {f.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={alertasFiltrados}
        keyExtractor={(item) => String(item.id)}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listaConteudo}
        refreshControl={
          <RefreshControl
            refreshing={atualizando}
            onRefresh={onRefresh}
            colors={[tema.cores.primariaViva]}
          />
        }
        ListHeaderComponent={
          erro ? (
            <View
              style={[
                styles.erroCard,
                { backgroundColor: tema.cores.perigoFundo, borderColor: tema.cores.perigoBorda },
              ]}
            >
              <Ionicons name="warning" size={32} color={tema.cores.perigoTexto} />
              <Text style={[styles.erroTexto, { color: tema.cores.perigoTexto }]}>{erro}</Text>
              <TouchableOpacity
                style={[styles.botaoTentarNovamente, { backgroundColor: tema.cores.perigo }]}
                onPress={carregarAlertas}
              >
                <Text style={styles.botaoTentarNovamenteTexto}>Tentar novamente</Text>
              </TouchableOpacity>
            </View>
          ) : null
        }
        ListEmptyComponent={
          !erro && (
            <View
              style={[
                styles.emptyContainer,
                { backgroundColor: tema.cores.superficie, borderColor: tema.cores.borda },
              ]}
            >
              <View style={[styles.emptyIconCircle, { backgroundColor: tema.cores.primariaSuave }]}>
                <Ionicons name="checkmark-circle-outline" size={56} color={tema.cores.primariaSuaveTexto} />
              </View>
              <Text style={[styles.emptyTitulo, { color: tema.cores.textoPrincipal }]}>
                Operação Normal
              </Text>
              <Text style={[styles.emptyDescricao, { color: tema.cores.textoSecundario }]}>
                Não há nenhum alerta ou imprevisto vigente no momento. Todas as linhas e paradas estão operando normalmente.
              </Text>
              <TouchableOpacity
                style={[styles.botaoRecarregar, { backgroundColor: tema.cores.primariaSuave }]}
                onPress={onRefresh}
              >
                <Ionicons
                  name="refresh-outline"
                  size={18}
                  color={tema.cores.primariaSuaveTexto}
                  style={{ marginRight: 6 }}
                />
                <Text style={[styles.botaoRecarregarTexto, { color: tema.cores.primariaSuaveTexto }]}>
                  Atualizar agora
                </Text>
              </TouchableOpacity>
            </View>
          )
        }
        renderItem={({ item }) => {
          const configTema = tema.alertas[item.tipo];
          const config = configTema
            ? { ...configTema, icone: ICONE_TIPO[item.tipo] || 'information-circle-outline' }
            : {
                rotulo: item.tipo,
                cor: tema.cores.textoSecundario,
                badgeFundo: tema.cores.pill,
                borda: tema.cores.borda,
                icone: 'information-circle-outline',
              };

          return (
            <View
              style={[
                styles.card,
                { backgroundColor: tema.cores.superficie, borderColor: tema.cores.borda },
              ]}
            >
              <View style={styles.cardHeader}>
                <View style={[styles.badgeTipo, { backgroundColor: config.badgeFundo }]}>
                  <Ionicons name={config.icone} size={15} color={config.cor} style={{ marginRight: 6 }} />
                  <Text style={[styles.badgeTipoTexto, { color: config.cor }]}>
                    {config.rotulo.toUpperCase()}
                  </Text>
                </View>
              </View>

              {item.titulo ? (
                <Text style={[styles.tituloAlerta, { color: tema.cores.textoPrincipal }]}>
                  {item.titulo}
                </Text>
              ) : null}
              <Text style={[styles.descricao, { color: tema.cores.textoPrincipal }]}>
                {item.descricao}
              </Text>

              <View style={[styles.vigenciaContainer, { backgroundColor: tema.cores.superficieInput }]}>
                <Ionicons name="calendar-outline" size={15} color={tema.cores.textoSecundario} style={{ marginRight: 6 }} />
                <Text style={[styles.vigenciaTexto, { color: tema.cores.textoSecundario }]}>
                  Vigência: {formatarData(item.data_inicio)} até {formatarData(item.data_fim)}
                </Text>
              </View>

              {Array.isArray(item.linhas_afetadas) && item.linhas_afetadas.length > 0 && (
                <View style={styles.itensAfetadosSecao}>
                  <Text style={[styles.itensAfetadosTitulo, { color: tema.cores.textoSecundario }]}>
                    Linhas afetadas:
                  </Text>
                  <View style={styles.chipsContainer}>
                    {item.linhas_afetadas.map((l, idx) => (
                      <View key={idx} style={[styles.chipLinha, { backgroundColor: tema.cores.primaria }]}>
                        <Ionicons name="bus-outline" size={13} color="#FFF" style={{ marginRight: 4 }} />
                        <Text style={styles.chipLinhaTexto}>{l.codigo || l.nome}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {Array.isArray(item.paradas_afetadas) && item.paradas_afetadas.length > 0 && (
                <View style={styles.itensAfetadosSecao}>
                  <Text style={[styles.itensAfetadosTitulo, { color: tema.cores.textoSecundario }]}>
                    Paradas afetadas:
                  </Text>
                  <View style={styles.chipsContainer}>
                    {item.paradas_afetadas.map((p, idx) => (
                      <View
                        key={idx}
                        style={[
                          styles.chipParada,
                          {
                            backgroundColor: tema.cores.primariaSuave,
                            borderColor: tema.cores.primaria,
                          },
                        ]}
                      >
                        <Ionicons
                          name="location-outline"
                          size={13}
                          color={tema.cores.primariaSuaveTexto}
                          style={{ marginRight: 4 }}
                        />
                        <Text style={[styles.chipParadaTexto, { color: tema.cores.primariaSuaveTexto }]}>
                          {p.nome || p.codigo}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}
            </View>
          );
        }}
      />

      <RodapeNavegacao navigation={navigation} ativa="Alertas" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  containerCentered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  textoCarregando: { marginTop: 12, fontSize: 15 },
  filtrosWrapper: { borderBottomWidth: 1, paddingVertical: 10 },
  filtrosContainer: { paddingHorizontal: 16, gap: 8 },
  filtroChip: { paddingVertical: 7, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1 },
  filtroChipTexto: { fontSize: 13, fontWeight: '600' },
  filtroChipTextoAtivo: { fontWeight: '700' },
  listaConteudo: { padding: 16, paddingBottom: 16 },
  card: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 12 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  badgeTipo: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4, paddingHorizontal: 10, borderRadius: 999 },
  badgeTipoTexto: { fontSize: 11, fontWeight: '700' },
  tituloAlerta: { fontSize: 16, fontWeight: '700', marginBottom: 6 },
  descricao: { fontSize: 14, lineHeight: 21, marginBottom: 12 },
  vigenciaContainer: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 10, borderRadius: 10, marginBottom: 10 },
  vigenciaTexto: { fontSize: 12, flex: 1 },
  itensAfetadosSecao: { marginTop: 6 },
  itensAfetadosTitulo: { fontSize: 12, fontWeight: '600', marginBottom: 6 },
  chipsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chipLinha: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4, paddingHorizontal: 8, borderRadius: 8 },
  chipLinhaTexto: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  chipParada: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4, paddingHorizontal: 8, borderRadius: 8, borderWidth: 1 },
  chipParadaTexto: { fontSize: 12, fontWeight: '600' },
  emptyContainer: { alignItems: 'center', paddingVertical: 40, paddingHorizontal: 24, borderRadius: 16, borderWidth: 1, marginTop: 12 },
  emptyIconCircle: { width: 88, height: 88, borderRadius: 44, justifyContent: 'center', alignItems: 'center', marginBottom: 14 },
  emptyTitulo: { fontSize: 19, fontWeight: '700', marginBottom: 8 },
  emptyDescricao: { fontSize: 14, textAlign: 'center', lineHeight: 20, marginBottom: 18 },
  botaoRecarregar: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 999 },
  botaoRecarregarTexto: { fontSize: 14, fontWeight: '600' },
  erroCard: { borderWidth: 1, borderRadius: 14, padding: 16, alignItems: 'center', marginBottom: 16 },
  erroTexto: { fontSize: 14, textAlign: 'center', marginVertical: 10 },
  botaoTentarNovamente: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 10 },
  botaoTentarNovamenteTexto: { color: '#FFF', fontSize: 14, fontWeight: '700' },
});
