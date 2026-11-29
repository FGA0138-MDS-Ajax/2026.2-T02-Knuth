import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getNotificacoesNaoLidas } from '../services/api';
import { favoritosStore } from '../utils/favoritosStore';
import FavoritosCarregador from '../components/FavoritosCarregador';
import FavoritosSecao from '../components/FavoritosSecao';
import MapaTrajeto from '../components/MapaTrajeto';
import MenuLateralConfiguracoes from '../components/MenuLateralConfiguracoes';
import RodapeNavegacao from '../components/RodapeNavegacao';
import LogoRotasDF from '../components/LogoRotasDF';
import { useTema } from '../theme';

const COORD_PADRAO_DF = { latitude: -15.793889, longitude: -47.882778 };

const ATALHOS_DESTINO = [
  { rotulo: 'UnB', destino: 'Campus Universitário Darcy Ribeiro' },
  { rotulo: 'Rodoviária', destino: 'Rodoviária do Plano Piloto' },
];

export default function HomeEspacialScreen({ navigation, store = favoritosStore }) {
  const { tema } = useTema();
  const [naoLidas, setNaoLidas] = useState(0);
  const [menuAberto, setMenuAberto] = useState(false);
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

  useEffect(() => {
    carregarAlertasNaoLidos();
    const removerFocus = navigation?.addListener?.('focus', carregarAlertasNaoLidos);
    return () => {
      if (typeof removerFocus === 'function') removerFocus();
    };
  }, [carregarAlertasNaoLidos, navigation]);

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
          pontoUsuario={COORD_PADRAO_DF}
          altura={240}
          ocultarLegenda
          semBorda
        />

        <TouchableOpacity
          accessibilityLabel="Abrir configurações e conta"
          style={[
            styles.botaoCircular,
            styles.topoEsquerda,
            { backgroundColor: tema.cores.botaoMapa, borderColor: tema.cores.borda },
          ]}
          onPress={() => setMenuAberto(true)}
        >
          <Ionicons name="menu" size={22} color={tema.cores.textoPrincipal} />
        </TouchableOpacity>

        <View
          pointerEvents="none"
          style={[
            styles.pilulaMarca,
            { backgroundColor: tema.cores.botaoMapa, borderColor: tema.cores.borda },
          ]}
        >
          <LogoRotasDF tamanho="mini" />
        </View>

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

          <FavoritosSecao navigation={navigation} store={store} />
        </ScrollView>

        <RodapeNavegacao navigation={navigation} ativa="HomeEspacial" />
      </View>

      <MenuLateralConfiguracoes
        visivel={menuAberto}
        aoFechar={() => setMenuAberto(false)}
        navigation={navigation}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  mapaArea: {
    flex: 0.92,
    position: 'relative',
  },
  topoEsquerda: {
    position: 'absolute',
    top: 44,
    left: 16,
  },
  pilulaMarca: {
    position: 'absolute',
    top: 44,
    alignSelf: 'center',
    height: 40,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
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
});
