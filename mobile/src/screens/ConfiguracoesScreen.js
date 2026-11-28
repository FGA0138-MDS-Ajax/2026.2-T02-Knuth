import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Alert, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useTema } from '../theme';

export default function ConfiguracoesScreen({ navigation }) {
  const { tema, modo, alternarTema } = useTema();
  const [usuario, setUsuario] = useState(null);

  useFocusEffect(
    useCallback(() => {
      async function carregarUsuario() {
        const userStorage = await AsyncStorage.getItem('@rotasdf_usuario');
        if (userStorage) {
          setUsuario(JSON.parse(userStorage));
        } else {
          setUsuario(null);
        }
      }
      carregarUsuario();
    }, [])
  );

  const limparHistorico = async () => {
    try {
      await AsyncStorage.removeItem('@rotasdf_buscas_recentes');
      if (Platform.OS === 'web') {
        window.alert('Histórico de buscas limpo!');
      } else {
        Alert.alert('Sucesso', 'Histórico de buscas limpo!');
      }
    } catch (error) {
      console.error(error);
    }
  };

  const executarLogout = async () => {
    await AsyncStorage.removeItem('@rotasdf_token');
    await AsyncStorage.removeItem('@rotasdf_usuario');
    setUsuario(null);
    navigation.navigate('Linhas');
  };

  const sair = async () => {
    if (Platform.OS === 'web') {
      const confirmou = window.confirm('Deseja realmente sair da conta?');
      if (confirmou) {
        await executarLogout();
      }
    } else {
      Alert.alert('Sair', 'Deseja realmente sair da conta?', [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Sair', style: 'destructive', onPress: executarLogout },
      ]);
    }
  };

  const corDivisor = { borderBottomWidth: 1, borderBottomColor: tema.cores.divisor };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: tema.cores.fundo }]}
      contentContainerStyle={styles.conteudo}
    >
      <View
        style={[
          styles.perfilCard,
          { backgroundColor: tema.cores.superficie, borderColor: tema.cores.borda },
        ]}
      >
        <Ionicons
          name={usuario ? 'person-circle' : 'person-circle-outline'}
          size={72}
          color={tema.cores.primariaViva}
        />
        <Text style={[styles.nome, { color: tema.cores.textoPrincipal }]}>
          {usuario ? usuario.nome : 'Passageiro Anônimo'}
        </Text>
        <Text style={[styles.email, { color: tema.cores.textoSecundario }]}>
          {usuario ? usuario.email : 'Você não está logado'}
        </Text>

        {!usuario && (
          <TouchableOpacity
            style={[styles.botaoLogin, { backgroundColor: tema.cores.primaria }]}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={[styles.botaoLoginTexto, { color: tema.cores.primariaTextoNoBotao }]}>
              Fazer Login
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <View
        style={[
          styles.opcoesContainer,
          { backgroundColor: tema.cores.superficie, borderColor: tema.cores.borda },
        ]}
      >
        <TouchableOpacity style={[styles.opcaoItem, corDivisor]} onPress={alternarTema}>
          <Ionicons
            name={modo === 'CLARO' ? 'sunny-outline' : 'moon-outline'}
            size={22}
            color={tema.cores.primariaViva}
          />
          <Text style={[styles.opcaoTexto, { color: tema.cores.textoPrincipal }]}>
            Tema do aplicativo
          </Text>
          <View style={[styles.temaBadge, { backgroundColor: tema.cores.pill, borderColor: tema.cores.borda }]}>
            <Text style={[styles.temaBadgeTexto, { color: tema.cores.primariaSuaveTexto }]}>
              {modo === 'CLARO' ? 'Claro' : 'Escuro'}
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.opcaoItem, corDivisor]}
          onPress={() => navigation.navigate('Favoritos')}
        >
          <Ionicons name="star-outline" size={22} color={tema.cores.favoritoOuro} />
          <Text style={[styles.opcaoTexto, { color: tema.cores.textoPrincipal }]}>
            Meus favoritos
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.opcaoItem, corDivisor]}
          onPress={() => navigation.navigate('Alertas')}
        >
          <Ionicons name="warning-outline" size={22} color={tema.cores.textoSecundario} />
          <Text style={[styles.opcaoTexto, { color: tema.cores.textoPrincipal }]}>
            Alertas de serviço
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.opcaoItem, corDivisor]}
          onPress={() => navigation.navigate('ReportarDivergencia')}
        >
          <Ionicons name="flag-outline" size={22} color={tema.cores.textoSecundario} />
          <Text style={[styles.opcaoTexto, { color: tema.cores.textoPrincipal }]}>
            Reportar divergência
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.opcaoItem, corDivisor]} onPress={limparHistorico}>
          <Ionicons name="trash-outline" size={22} color={tema.cores.textoSecundario} />
          <Text style={[styles.opcaoTexto, { color: tema.cores.textoPrincipal }]}>
            Limpar histórico de buscas
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.opcaoItem, usuario && corDivisor]}
          onPress={() => navigation.navigate('Admin')}
        >
          <Ionicons name="shield-checkmark-outline" size={22} color={tema.cores.textoSecundario} />
          <Text style={[styles.opcaoTexto, { color: tema.cores.textoPrincipal }]}>
            Área do administrador
          </Text>
        </TouchableOpacity>

        {usuario && usuario.tipo !== 'ADMIN' && (
          <TouchableOpacity
            style={[styles.opcaoItem, corDivisor]}
            onPress={() => navigation.navigate('ExcluirConta')}
          >
            <Ionicons name="person-remove-outline" size={22} color={tema.cores.textoSecundario} />
            <Text style={[styles.opcaoTexto, { color: tema.cores.textoPrincipal }]}>
              Excluir minha conta
            </Text>
          </TouchableOpacity>
        )}

        {usuario && (
          <TouchableOpacity style={styles.opcaoItem} onPress={sair}>
            <Ionicons name="log-out-outline" size={22} color={tema.cores.perigoTexto} />
            <Text style={[styles.opcaoTexto, { color: tema.cores.perigoTexto }]}>
              Sair da conta
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  conteudo: { padding: 18 },
  perfilCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 22,
    alignItems: 'center',
    marginBottom: 18,
  },
  nome: { fontSize: 20, fontWeight: '700', marginTop: 10 },
  email: { fontSize: 13, marginTop: 4, marginBottom: 14 },
  botaoLogin: { paddingVertical: 10, paddingHorizontal: 24, borderRadius: 999 },
  botaoLoginTexto: { fontWeight: '700', fontSize: 15 },
  opcoesContainer: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    overflow: 'hidden',
  },
  opcaoItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 15 },
  opcaoTexto: { flex: 1, fontSize: 15, marginLeft: 14, fontWeight: '500' },
  temaBadge: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  temaBadgeTexto: { fontSize: 12, fontWeight: '700' },
});
