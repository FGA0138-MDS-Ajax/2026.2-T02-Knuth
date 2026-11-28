import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getLinhas } from '../services/api';
import {
  listarLinhasRecentes,
  salvarLinhaRecenteLocal,
} from '../utils/buscasRecentesStorage';
import {
  formatarOperadora,
  formatarTarifa,
  obterCorLinha,
} from '../utils/formatarMetadadosLinha';
import { AlertaBadge } from '../components/AlertaBanner';
import FavoritosCarregador from '../components/FavoritosCarregador';
import FavoritosSecao from '../components/FavoritosSecao';
import FavoritoEstrela from '../components/FavoritoEstrela';
import RodapeNavegacao from '../components/RodapeNavegacao';
import { useTema } from '../theme';

export default function LinhasScreen({ navigation }) {
  const { tema } = useTema();
  const listaRef = useRef(null);
  const [busca, setBusca] = useState('');
  const [linhas, setLinhas] = useState([]);
  const [linhasRecentes, setLinhasRecentes] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity onPress={() => navigation.navigate('Alertas')} style={{ marginRight: 16 }}>
            <Ionicons name="warning-outline" size={24} color={tema.cores.textoPrincipal} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('Configuracoes')} style={{ marginRight: 16 }}>
            <Ionicons name="settings-outline" size={24} color={tema.cores.textoPrincipal} />
          </TouchableOpacity>
        </View>
      ),
    });
  }, [navigation, tema]);

  useEffect(() => {
    const carregarRecentes = () => {
      listarLinhasRecentes()
        .then(setLinhasRecentes)
        .catch(() => {});
    };

    carregarRecentes();
    const removerListener = navigation?.addListener?.('focus', carregarRecentes);

    async function carregarLinhas() {
      try {
        const dados = await getLinhas();
        setLinhas(dados);
      } catch (error) {
        console.error(error);
      } finally {
        setCarregando(false);
      }
    }
    carregarLinhas();

    return () => {
      if (typeof removerListener === 'function') removerListener();
    };
  }, [navigation]);

  const registrarTermoPesquisado = () => {
    const termoLimpo = busca.trim();
    if (termoLimpo.length < 2) return;
    salvarLinhaRecenteLocal({ termo: termoLimpo })
      .then(setLinhasRecentes)
      .catch(() => {});
  };

  const abrirLinha = (item) => {
    salvarLinhaRecenteLocal({
      termo: busca.trim() || item.codigo,
      linhaId: item.id,
      codigo: item.codigo,
      nome: item.nome,
    })
      .then(setLinhasRecentes)
      .catch(() => {});
    navigation.navigate('Horarios', { linhaId: item.id });
  };

  const selecionarLinhaRecente = (item) => {
    if (item.linhaId) {
      navigation.navigate('Horarios', { linhaId: item.linhaId });
      return;
    }
    if (item.termo) {
      setBusca(item.termo);
    }
  };

  const linhasFiltradas = linhas.filter(
    (item) =>
      item.codigo.toLowerCase().includes(busca.toLowerCase()) ||
      item.nome.toLowerCase().includes(busca.toLowerCase())
  );

  if (carregando) {
    return (
      <View style={[styles.containerCentered, { backgroundColor: tema.cores.fundo }]}>
        <ActivityIndicator size="large" color={tema.cores.primariaViva} />
        <Text style={{ marginTop: 10, color: tema.cores.textoSecundario }}>
          Carregando linhas...
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: tema.cores.fundo }]}>
      <FlatList
        ref={listaRef}
        data={linhasFiltradas}
        keyExtractor={(item) => item.id.toString()}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listaConteudo}
        ListHeaderComponent={
          <View>
            <FavoritosCarregador navigation={navigation} />
            <FavoritosSecao navigation={navigation} />

            <View style={styles.botoesAcaoContainer}>
              <TouchableOpacity
                style={[styles.botaoTrajeto, { backgroundColor: tema.cores.primaria }]}
                onPress={() => navigation.navigate('BuscarTrajeto')}
              >
                <Ionicons name="navigate-outline" size={18} color={tema.cores.primariaTextoNoBotao} style={{ marginRight: 6 }} />
                <Text style={[styles.botaoTrajetoTexto, { color: tema.cores.primariaTextoNoBotao }]}>
                  Planejar Viagem
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.botaoAlertas,
                  { backgroundColor: tema.cores.ambarFundo, borderColor: tema.cores.ambarDestaque },
                ]}
                onPress={() => navigation.navigate('Alertas')}
              >
                <Ionicons name="warning-outline" size={18} color={tema.cores.ambarDestaque} style={{ marginRight: 6 }} />
                <Text style={[styles.botaoAlertasTexto, { color: tema.cores.ambarDestaque }]}>
                  Alertas
                </Text>
              </TouchableOpacity>
            </View>

            <View
              style={[
                styles.searchContainer,
                { backgroundColor: tema.cores.superficieInput, borderColor: tema.cores.borda },
              ]}
            >
              <Ionicons name="search-outline" size={20} color={tema.cores.textoSecundario} style={styles.searchIcon} />
              <TextInput
                style={[styles.searchInput, { color: tema.cores.textoPrincipal }]}
                placeholder="Pesquisar por número ou nome..."
                placeholderTextColor={tema.cores.textoSecundario}
                value={busca}
                onChangeText={setBusca}
                onSubmitEditing={registrarTermoPesquisado}
                returnKeyType="search"
              />
              {busca.length > 0 && (
                <TouchableOpacity onPress={() => setBusca('')} style={styles.clearIcon}>
                  <Ionicons name="close-circle" size={20} color={tema.cores.textoSecundario} />
                </TouchableOpacity>
              )}
            </View>

            {busca.length === 0 && linhasRecentes.length > 0 ? (
              <View style={styles.recentesContainer}>
                <Text style={[styles.recentesTitulo, { color: tema.cores.textoSecundario }]}>
                  Buscas recentes
                </Text>
                <View style={styles.recentesChips}>
                  {linhasRecentes.map((item, idx) => (
                    <TouchableOpacity
                      key={`${item.linhaId || item.termo}-${idx}`}
                      style={[
                        styles.recenteChip,
                        { backgroundColor: tema.cores.pill, borderColor: tema.cores.borda },
                      ]}
                      onPress={() => selecionarLinhaRecente(item)}
                    >
                      <Text style={[styles.recenteChipTexto, { color: tema.cores.primariaSuaveTexto }]} numberOfLines={1}>
                        {item.codigo ? `${item.codigo}${item.nome ? ` · ${item.nome}` : ''}` : item.termo}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          <View style={styles.containerCentered}>
            <Ionicons name="bus-outline" size={50} color={tema.cores.textoDesabilitado} />
            <Text style={[styles.textoVazio, { color: tema.cores.textoSecundario }]}>
              Nenhuma linha encontrada para "{busca}"
            </Text>
          </View>
        }
        renderItem={({ item, index }) => {
          const temAlerta = Boolean(
            item.afetadaPorAlerta || (Array.isArray(item.alertas) && item.alertas.length > 0)
          );
          const corBarra = obterCorLinha(item.cor, item.operadora);
          const tarifaFormatada = formatarTarifa(item.tarifa);
          const operadoraFormatada = formatarOperadora(item.operadora);
          const ultima = index === linhasFiltradas.length - 1;

          return (
            <TouchableOpacity
              style={[
                styles.linhaItem,
                !ultima && { borderBottomWidth: 1, borderBottomColor: tema.cores.divisor },
                temAlerta && {
                  backgroundColor: tema.alertas.DESVIO.fundo,
                  borderRadius: 12,
                  paddingHorizontal: 10,
                },
              ]}
              onPress={() => abrirLinha(item)}
            >
              <View style={[styles.placaLinha, { backgroundColor: corBarra }]}>
                <Text style={styles.placaLinhaTexto} numberOfLines={1}>
                  {item.codigo}
                </Text>
              </View>
              <View style={styles.infoContainer}>
                <Text style={[styles.nomeLinha, { color: tema.cores.textoPrincipal }]} numberOfLines={2}>
                  {item.nome}
                </Text>
                {tarifaFormatada || operadoraFormatada ? (
                  <Text style={[styles.metadadosLinha, { color: tema.cores.primariaSuaveTexto }]} numberOfLines={1}>
                    {[tarifaFormatada, operadoraFormatada].filter(Boolean).join(' • ')}
                  </Text>
                ) : null}
                <Text style={[styles.toqueDetalhes, { color: tema.cores.textoSecundario }]}>
                  Toque para ver horários
                </Text>
                <AlertaBadge alertas={item.alertas} afetadaPorAlerta={item.afetadaPorAlerta} />
              </View>
              <FavoritoEstrela item={{ tipo: 'LINHA', linhaId: item.id }} />
              <Ionicons name="chevron-forward" size={18} color={tema.cores.textoDesabilitado} style={{ marginLeft: 4 }} />
            </TouchableOpacity>
          );
        }}
      />
      <RodapeNavegacao
        navigation={navigation}
        ativa="Linhas"
        onPressAtiva={() => listaRef.current?.scrollToOffset({ offset: 0, animated: true })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  listaConteudo: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 8 },
  containerCentered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  botoesAcaoContainer: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  botaoTrajeto: {
    flex: 1,
    flexDirection: 'row',
    padding: 13,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botaoTrajetoTexto: { fontSize: 15, fontWeight: '700' },
  botaoAlertas: {
    flexDirection: 'row',
    padding: 13,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  botaoAlertasTexto: { fontSize: 15, fontWeight: '700' },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 14,
    paddingHorizontal: 12,
  },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, paddingVertical: 13, fontSize: 15 },
  clearIcon: { padding: 4 },
  recentesContainer: { marginBottom: 12 },
  recentesTitulo: { fontSize: 12, fontWeight: '700', marginBottom: 8 },
  recentesChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  recenteChip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    maxWidth: '100%',
  },
  recenteChipTexto: { fontSize: 12, fontWeight: '600' },
  textoVazio: { fontSize: 15, textAlign: 'center', marginTop: 12 },
  linhaItem: {
    flexDirection: 'row',
    paddingVertical: 14,
    paddingHorizontal: 4,
    alignItems: 'center',
  },
  placaLinha: {
    minWidth: 66,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  placaLinhaTexto: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 15,
    fontVariant: ['tabular-nums'],
  },
  infoContainer: { flex: 1, marginRight: 6 },
  nomeLinha: { fontSize: 15, fontWeight: '600', marginBottom: 3 },
  metadadosLinha: { fontSize: 12, fontWeight: '600', marginBottom: 2 },
  toqueDetalhes: { fontSize: 12 },
});
