import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import {
  getNotificacoesNaoLidas,
  getParadaProxima,
  getProximasPartidasParada,
} from '../services/api';
import { formatarDuracao } from '../utils/formatarDuracao';
import { obterCorLinha } from '../utils/formatarMetadadosLinha';
import { favoritosStore } from '../utils/favoritosStore';
import FavoritosCarregador from '../components/FavoritosCarregador';
import MapaTrajeto from '../components/MapaTrajeto';
import RodapeNavegacao from '../components/RodapeNavegacao';
import { useTema } from '../theme';

const COORD_PADRAO_DF = { latitude: -15.793889, longitude: -47.882778 };

const ATALHOS_DESTINO = [
  { rotulo: 'UnB', destino: 'Campus Universitário Darcy Ribeiro' },
  { rotulo: 'Rodoviária', destino: 'Rodoviária do Plano Piloto' },
];

function formatarMinutos(minutos) {
  if (minutos === null || minutos === undefined) return '';
  if (Number(minutos) <= 0) return 'Agora';
  return formatarDuracao(minutos);
}

export default function HomeEspacialScreen({ navigation, store = favoritosStore }) {
  const { tema } = useTema();
  const [pontoUsuario, setPontoUsuario] = useState(COORD_PADRAO_DF);
  const [paradaProxima, setParadaProxima] = useState(null);
  const [partidas, setPartidas] = useState([]);
  const [carregandoProximas, setCarregandoProximas] = useState(true);
  const [naoLidas, setNaoLidas] = useState(0);
  const [favoritosEstado, setFavoritosEstado] = useState(store.obter());

  useEffect(() => {
    const atualizar = () => setFavoritosEstado(store.obter());
    atualizar();
    return store.inscrever(atualizar);
  }, [store]);

  const carregarAlertasNaoLidos = useCallback(async () => {
    try {
      const modulo = require('@react-native-async-storage/async-storage');
      const AsyncStorage = modulo?.default || modulo;
      const token = await AsyncStorage?.getItem?.('@rotasdf_token');
      if (!token) {
        setNaoLidas(0);
        return;
      }
      const res = await getNotificacoesNaoLidas(token);
      setNaoLidas(Number(res?.naoLidas || 0));
    } catch {
      setNaoLidas(0);
    }
  }, []);

  const carregarPertoDeVoce = useCallback(async () => {
    setCarregandoProximas(true);
    try {
      let coords = COORD_PADRAO_DF;
      const perm = await Location.requestForegroundPermissionsAsync();
      if (perm?.status === 'granted') {
        const pos = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy?.Balanced,
        });
        if (pos?.coords) {
          coords = {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          };
        }
      }
      setPontoUsuario(coords);

      const paradaRes = await getParadaProxima(coords.latitude, coords.longitude);
      const parada = Array.isArray(paradaRes) ? paradaRes[0] : paradaRes;
      if (parada?.id) {
        setParadaProxima(parada);
        const partidasRes = await getProximasPartidasParada(parada.id, { limite: 4 });
        setPartidas(Array.isArray(partidasRes?.partidas) ? partidasRes.partidas : []);
      } else {
        setParadaProxima(null);
        setPartidas([]);
      }
    } catch {
      setParadaProxima(null);
      setPartidas([]);
    } finally {
      setCarregandoProximas(false);
    }
  }, []);

  useEffect(() => {
    carregarPertoDeVoce();
    carregarAlertasNaoLidos();
    const removerFocus = navigation?.addListener?.('focus', carregarAlertasNaoLidos);
    return () => {
      if (typeof removerFocus === 'function') removerFocus();
    };
  }, [carregarPertoDeVoce, carregarAlertasNaoLidos, navigation]);

  const marcadoresMapa = useMemo(() => {
    if (!paradaProxima?.latitude || !paradaProxima?.longitude) return [];
    return [
      {
        tipo: 'EMBARQUE',
        titulo: 'Parada mais próxima',
        nome: paradaProxima.nome || paradaProxima.codigo || 'Parada',
        latitude: Number(paradaProxima.latitude),
        longitude: Number(paradaProxima.longitude),
      },
    ];
  }, [paradaProxima]);

  const paradasFavoritas = useMemo(
    () =>
      (favoritosEstado?.favoritos || [])
        .filter((f) => f.tipo === 'PARADA')
        .slice(0, 2),
    [favoritosEstado]
  );

  return (
    <View style={[styles.container, { backgroundColor: tema.cores.fundo }]}>
      <FavoritosCarregador navigation={navigation} store={store} />

      <View style={styles.mapaArea}>
        <MapaTrajeto
          pontoUsuario={pontoUsuario}
          marcadores={marcadoresMapa}
          altura={240}
          ocultarLegenda
          semBorda
        />

        <View style={styles.topoBotoes}>
          <TouchableOpacity
            accessibilityLabel="Abrir alertas de serviço"
            style={[
              styles.botaoCircular,
              { backgroundColor: tema.cores.botaoMapa, borderColor: tema.cores.borda },
            ]}
            onPress={() => navigation.navigate('Alertas')}
          >
            <Ionicons name="notifications-outline" size={20} color={tema.cores.textoPrincipal} />
            {naoLidas > 0 ? (
              <View style={[styles.badgeTopo, { backgroundColor: tema.cores.ambarDestaque }]}>
                <Text style={styles.badgeTopoTexto}>{naoLidas > 9 ? '9+' : String(naoLidas)}</Text>
              </View>
            ) : null}
          </TouchableOpacity>

          <TouchableOpacity
            accessibilityLabel="Abrir configurações e conta"
            style={[
              styles.botaoCircular,
              { backgroundColor: tema.cores.botaoMapa, borderColor: tema.cores.borda },
            ]}
            onPress={() => navigation.navigate('Configuracoes')}
          >
            <Ionicons name="person-circle-outline" size={22} color={tema.cores.textoPrincipal} />
          </TouchableOpacity>
        </View>
      </View>

      <View
        style={[
          styles.gaveta,
          {
            backgroundColor: tema.cores.gaveta,
            borderTopColor: tema.cores.borda,
            borderTopLeftRadius: tema.raios.gaveta,
            borderTopRightRadius: tema.raios.gaveta,
          },
        ]}
      >
        <View style={[styles.handle, { backgroundColor: tema.cores.borda }]} />

        <ScrollView
          style={styles.gavetaScroll}
          contentContainerStyle={styles.gavetaConteudo}
          showsVerticalScrollIndicator={false}
        >
          <Text style={[styles.titulo, { color: tema.cores.textoPrincipal }]}>
            Para onde vamos?
          </Text>

          <TouchableOpacity
            accessibilityLabel="Buscar parada, linha ou destino"
            style={[
              styles.barraBusca,
              {
                backgroundColor: tema.cores.superficieInput,
                borderColor: tema.cores.borda,
                borderRadius: tema.raios.input,
              },
            ]}
            onPress={() => navigation.navigate('BuscarTrajeto')}
          >
            <Ionicons name="search-outline" size={18} color={tema.cores.textoSecundario} />
            <Text style={[styles.barraBuscaTexto, { color: tema.cores.textoSecundario }]}>
              Buscar parada, linha ou destino
            </Text>
          </TouchableOpacity>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.pilulasRow}
          >
            <TouchableOpacity
              style={[
                styles.pilula,
                { backgroundColor: tema.cores.pill, borderColor: tema.cores.borda },
              ]}
              onPress={() => navigation.navigate('Favoritos')}
            >
              <Ionicons name="star" size={13} color={tema.cores.favoritoOuro} style={{ marginRight: 5 }} />
              <Text style={[styles.pilulaTexto, { color: tema.cores.textoPrincipal }]}>
                Favoritos
              </Text>
            </TouchableOpacity>

            {paradasFavoritas.map((fav) => {
              const nome = fav.paradaNome || fav.paradaCodigo || 'Parada';
              return (
                <TouchableOpacity
                  key={fav.id}
                  style={[
                    styles.pilula,
                    { backgroundColor: tema.cores.pill, borderColor: tema.cores.borda },
                  ]}
                  onPress={() => navigation.navigate('BuscarTrajeto', { destino: nome })}
                >
                  <Text style={[styles.pilulaTexto, { color: tema.cores.textoPrincipal }]}>
                    {nome}
                  </Text>
                </TouchableOpacity>
              );
            })}

            {ATALHOS_DESTINO.map((atalho) => (
              <TouchableOpacity
                key={atalho.rotulo}
                style={[
                  styles.pilula,
                  { backgroundColor: tema.cores.pill, borderColor: tema.cores.borda },
                ]}
                onPress={() =>
                  navigation.navigate('BuscarTrajeto', { destino: atalho.destino })
                }
              >
                <Text style={[styles.pilulaTexto, { color: tema.cores.textoPrincipal }]}>
                  {atalho.rotulo}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View style={styles.secaoCabecalho}>
            <Text style={[styles.secaoTitulo, { color: tema.cores.textoSecundario }]}>
              Perto de você
            </Text>
            {paradaProxima?.id ? (
              <TouchableOpacity
                onPress={() =>
                  navigation.navigate('ProximasPartidas', {
                    paradaId: paradaProxima.id,
                    paradaNome: paradaProxima.nome,
                    paradaCodigo: paradaProxima.codigo,
                  })
                }
              >
                <Text style={[styles.secaoLink, { color: tema.cores.primariaSuaveTexto }]}>
                  {paradaProxima.nome || paradaProxima.codigo} ›
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>

          {carregandoProximas ? (
            <View style={styles.estadoPerto}>
              <ActivityIndicator size="small" color={tema.cores.primariaViva} />
              <Text style={[styles.estadoPertoTexto, { color: tema.cores.textoSecundario }]}>
                Localizando paradas próximas...
              </Text>
            </View>
          ) : partidas.length === 0 ? (
            <View style={[styles.estadoVazioCard, { borderColor: tema.cores.divisor }]}>
              <Text style={[styles.estadoPertoTexto, { color: tema.cores.textoSecundario }]}>
                {paradaProxima
                  ? 'Sem partidas previstas agora nesta parada.'
                  : 'Explore todas as linhas ou planeje sua rota acima.'}
              </Text>
            </View>
          ) : (
            <View>
              {partidas.map((item, idx) => {
                const ultimo = idx === partidas.length - 1;
                const corBarra = obterCorLinha(item.cor);
                const tempo = formatarMinutos(item.minutosRestantes);
                const urgente = Number(item.minutosRestantes) <= 10;

                return (
                  <TouchableOpacity
                    key={`${item.linhaId}-${item.horario}-${idx}`}
                    style={[
                      styles.linhaFrameless,
                      !ultimo && { borderBottomWidth: 1, borderBottomColor: tema.cores.divisor },
                    ]}
                    onPress={() => navigation.navigate('Horarios', { linhaId: item.linhaId })}
                  >
                    <View style={[styles.filete, { backgroundColor: corBarra }]} />
                    <Text style={[styles.codigoGrande, { color: tema.cores.textoPrincipal }]}>
                      {item.linhaCodigo}
                    </Text>
                    <Text
                      style={[styles.nomeDestino, { color: tema.cores.textoSecundario }]}
                      numberOfLines={1}
                    >
                      {item.destino || item.linhaNome}
                    </Text>
                    <Text
                      style={[
                        styles.tempoTexto,
                        {
                          color: urgente
                            ? tema.cores.ambarDestaque
                            : tema.cores.primariaSuaveTexto,
                        },
                      ]}
                    >
                      {tempo || item.horario}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </ScrollView>

        <RodapeNavegacao navigation={navigation} ativa="HomeEspacial" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  mapaArea: {
    flex: 0.92,
    position: 'relative',
  },
  topoBotoes: {
    position: 'absolute',
    top: 44,
    right: 16,
    flexDirection: 'row',
    gap: 10,
  },
  botaoCircular: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeTopo: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeTopoTexto: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  gaveta: {
    flex: 1.08,
    marginTop: -24,
    borderTopWidth: 1,
    paddingTop: 10,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 12,
  },
  gavetaScroll: {
    flex: 1,
  },
  gavetaConteudo: {
    paddingHorizontal: 18,
    paddingBottom: 12,
  },
  titulo: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 12,
  },
  barraBusca: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 13,
    marginBottom: 12,
    gap: 10,
  },
  barraBuscaTexto: {
    fontSize: 14,
  },
  pilulasRow: {
    gap: 8,
    paddingBottom: 14,
  },
  pilula: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  pilulaTexto: {
    fontSize: 13,
    fontWeight: '600',
  },
  secaoCabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  secaoTitulo: {
    fontSize: 13,
    fontWeight: '600',
  },
  secaoLink: {
    fontSize: 12,
    fontWeight: '600',
  },
  estadoPerto: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 16,
  },
  estadoVazioCard: {
    paddingVertical: 14,
    borderTopWidth: 1,
  },
  estadoPertoTexto: {
    fontSize: 13,
  },
  linhaFrameless: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  filete: {
    width: 5,
    height: 28,
    borderRadius: 3,
    marginRight: 12,
  },
  codigoGrande: {
    fontSize: 21,
    fontWeight: '700',
    marginRight: 12,
    fontVariant: ['tabular-nums'],
  },
  nomeDestino: {
    flex: 1,
    fontSize: 14,
    marginRight: 8,
  },
  tempoTexto: {
    fontSize: 14,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
});
