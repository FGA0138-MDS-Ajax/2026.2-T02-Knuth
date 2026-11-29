import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { excluirMinhaConta } from '../services/api';
import { mostrarAviso, confirmarAcao } from '../utils/dialogos';
import { useTema } from '../theme';

const CHAVES_SESSAO = ['@rotasdf_token', '@rotasdf_usuario', '@rotasdf_buscas_recentes'];

// RF16 - Exclusão da própria conta pelo passageiro, com confirmação de senha.
export default function ExcluirContaScreen({ navigation }) {
  const { tema } = useTema();
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);

  const excluir = async () => {
    setCarregando(true);
    try {
      const token = await AsyncStorage.getItem('@rotasdf_token');
      if (!token) {
        mostrarAviso('Sessão expirada', 'Entre novamente na sua conta para excluí-la.');
        navigation.navigate('Login');
        return;
      }

      await excluirMinhaConta(token, senha);
      for (const chave of CHAVES_SESSAO) {
        await AsyncStorage.removeItem(chave);
      }

      mostrarAviso('Conta excluída', 'Sua conta foi excluída com sucesso.');
      navigation.navigate('Linhas');
    } catch (error) {
      const msg = error.response?.data?.detalhes || 'Não foi possível excluir a conta. Tente novamente.';
      mostrarAviso('Erro', msg);
    } finally {
      setCarregando(false);
    }
  };

  const solicitarExclusao = () => {
    if (!senha) {
      mostrarAviso('Atenção', 'Informe sua senha para confirmar.');
      return;
    }

    confirmarAcao(
      'Excluir conta',
      'Tem certeza que deseja excluir sua conta? Esta ação não pode ser desfeita.',
      'Excluir',
      excluir
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: tema.cores.fundo }]}>
      <View
        style={[
          styles.card,
          { backgroundColor: tema.cores.superficie, borderColor: tema.cores.borda },
        ]}
      >
        <Text style={[styles.titulo, { color: tema.cores.textoPrincipal }]}>
          Excluir minha conta
        </Text>
        <Text style={[styles.aviso, { color: tema.cores.perigoTexto }]}>
          Esta ação é permanente. Seus dados de cadastro e seu histórico de buscas serão apagados e não
          poderão ser recuperados.
        </Text>

        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: tema.cores.superficieInput,
              borderColor: tema.cores.borda,
              color: tema.cores.textoPrincipal,
            },
          ]}
          placeholder="Senha atual"
          placeholderTextColor={tema.cores.textoSecundario}
          value={senha}
          onChangeText={setSenha}
          secureTextEntry
        />

        <TouchableOpacity
          style={[styles.botaoExcluir, { backgroundColor: tema.cores.perigo }]}
          onPress={solicitarExclusao}
          disabled={carregando}
        >
          {carregando ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.botaoExcluirTexto}>Excluir conta definitivamente</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.goBack()} disabled={carregando}>
          <Text style={[styles.link, { color: tema.cores.primariaSuaveTexto }]}>Cancelar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center' },
  card: { padding: 24, borderRadius: 20, borderWidth: 1 },
  titulo: { fontSize: 22, fontWeight: '700', marginBottom: 12, textAlign: 'center' },
  aviso: { fontSize: 14, marginBottom: 22, textAlign: 'center', lineHeight: 20 },
  input: { padding: 14, borderRadius: 12, borderWidth: 1, fontSize: 15, marginBottom: 14 },
  botaoExcluir: { padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 8 },
  botaoExcluirTexto: { color: '#FFF', fontSize: 15, fontWeight: '700' },
  link: { textAlign: 'center', marginTop: 18, fontSize: 14, fontWeight: '600' },
});
