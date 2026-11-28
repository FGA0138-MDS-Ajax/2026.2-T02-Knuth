import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { favoritosStore } from '../utils/favoritosStore';
import FavoritosCarregador from '../components/FavoritosCarregador';
import FavoritosSecao from '../components/FavoritosSecao';
import AvisosSecao from '../components/AvisosSecao';
import RodapeNavegacao from '../components/RodapeNavegacao';
import { useTema } from '../theme';

export default function FavoritosScreen({ navigation, store = favoritosStore }) {
  const { tema } = useTema();
  const [logado, setLogado] = useState(store.obter().logado);

  useEffect(() => {
    const atualizar = () => setLogado(store.obter().logado);
    atualizar();
    return store.inscrever(atualizar);
  }, [store]);

  return (
    <View style={[styles.container, { backgroundColor: tema.cores.fundo }]}>
      <FavoritosCarregador navigation={navigation} store={store} />

      <ScrollView contentContainerStyle={styles.conteudo}>
        {logado && <AvisosSecao />}
        {logado ? (
          <FavoritosSecao navigation={navigation} store={store} />
        ) : (
          <View
            style={[
              styles.aviso,
              { backgroundColor: tema.cores.superficie, borderColor: tema.cores.borda },
            ]}
          >
            <Text style={[styles.avisoTexto, { color: tema.cores.textoSecundario }]}>
              Entre na sua conta para ver seus favoritos.
            </Text>
            <TouchableOpacity
              style={[styles.botao, { backgroundColor: tema.cores.primaria }]}
              onPress={() => navigation.navigate('Login')}
            >
              <Text style={[styles.botaoTexto, { color: tema.cores.primariaTextoNoBotao }]}>
                Fazer login
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      <RodapeNavegacao navigation={navigation} ativa="Favoritos" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  conteudo: { padding: 16 },
  aviso: {
    alignItems: 'center',
    marginTop: 32,
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
  },
  avisoTexto: { fontSize: 15, textAlign: 'center', marginBottom: 16 },
  botao: { paddingVertical: 11, paddingHorizontal: 26, borderRadius: 12 },
  botaoTexto: { fontWeight: '700', fontSize: 15 },
});
