import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { atualizarUsuario, excluirUsuario } from '../services/api';
import { useTema } from '../theme';

export default function EditarUsuarioScreen({ route, navigation }) {
  const { tema } = useTema();
  const { usuario, ehVoce } = route.params;

  const [nome, setNome] = useState(usuario.nome);
  const [email, setEmail] = useState(usuario.email);
  const [senha, setSenha] = useState('');
  const [tipo, setTipo] = useState(usuario.tipo);
  const [salvando, setSalvando] = useState(false);

  const mensagemDeErro = (error) =>
    error?.response?.data?.detalhes || 'Não foi possível completar a ação.';

  const salvar = async () => {
    setSalvando(true);
    try {
      const token = await AsyncStorage.getItem('@rotasdf_token');
      const dados = { nome, email, tipo };
      if (senha) dados.senha = senha;
      await atualizarUsuario(token, usuario.id, dados);
      Alert.alert('Pronto', 'Usuário atualizado.');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Erro', mensagemDeErro(error));
    } finally {
      setSalvando(false);
    }
  };

  const confirmarExclusao = () => {
    Alert.alert('Excluir usuário', `Tem certeza que deseja excluir ${usuario.nome}?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            const token = await AsyncStorage.getItem('@rotasdf_token');
            await excluirUsuario(token, usuario.id);
            navigation.goBack();
          } catch (error) {
            Alert.alert('Erro', mensagemDeErro(error));
          }
        },
      },
    ]);
  };

  const estiloInput = [
    styles.input,
    {
      backgroundColor: tema.cores.superficieInput,
      borderColor: tema.cores.borda,
      color: tema.cores.textoPrincipal,
    },
  ];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: tema.cores.fundo }]}
      contentContainerStyle={{ padding: 20 }}
    >
      <Text style={[styles.label, { color: tema.cores.textoSecundario }]}>Nome</Text>
      <TextInput style={estiloInput} value={nome} onChangeText={setNome} />

      <Text style={[styles.label, { color: tema.cores.textoSecundario }]}>E-mail</Text>
      <TextInput
        style={estiloInput}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <Text style={[styles.label, { color: tema.cores.textoSecundario }]}>Nova senha (opcional)</Text>
      <TextInput
        style={estiloInput}
        value={senha}
        onChangeText={setSenha}
        secureTextEntry
        placeholder="Deixe em branco para não alterar"
        placeholderTextColor={tema.cores.textoSecundario}
      />

      <Text style={[styles.label, { color: tema.cores.textoSecundario }]}>Tipo</Text>
      <View style={styles.tipos}>
        {['PASSAGEIRO', 'ADMIN'].map((t) => {
          const ativo = tipo === t;
          return (
            <TouchableOpacity
              key={t}
              disabled={ehVoce}
              style={[
                styles.tipo,
                {
                  backgroundColor: ativo ? tema.cores.primaria : tema.cores.pill,
                  borderColor: ativo ? tema.cores.primaria : tema.cores.borda,
                },
                ehVoce && { opacity: 0.5 },
              ]}
              onPress={() => setTipo(t)}
            >
              <Text
                style={[
                  styles.tipoTexto,
                  { color: ativo ? tema.cores.primariaTextoNoBotao : tema.cores.textoSecundario },
                  ativo && { fontWeight: '700' },
                ]}
              >
                {t === 'ADMIN' ? 'Administrador' : 'Passageiro'}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
      {ehVoce && (
        <Text style={[styles.aviso, { color: tema.cores.textoSecundario }]}>
          Esta é a sua conta: você não pode alterar seu tipo nem excluí-la.
        </Text>
      )}

      <TouchableOpacity
        style={[styles.botaoSalvar, { backgroundColor: tema.cores.primaria }]}
        onPress={salvar}
        disabled={salvando}
      >
        <Text style={[styles.botaoSalvarTexto, { color: tema.cores.primariaTextoNoBotao }]}>
          {salvando ? 'Salvando...' : 'Salvar alterações'}
        </Text>
      </TouchableOpacity>

      {!ehVoce && (
        <TouchableOpacity
          style={[
            styles.botaoExcluir,
            { backgroundColor: tema.cores.perigoFundo, borderColor: tema.cores.perigoBorda },
          ]}
          onPress={confirmarExclusao}
        >
          <Text style={[styles.botaoExcluirTexto, { color: tema.cores.perigoTexto }]}>
            Excluir usuário
          </Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  label: { fontSize: 13, fontWeight: '700', marginBottom: 6, marginTop: 14 },
  input: { borderRadius: 12, borderWidth: 1, padding: 13, fontSize: 15 },
  tipos: { flexDirection: 'row', gap: 8 },
  tipo: { paddingVertical: 9, paddingHorizontal: 16, borderRadius: 999, borderWidth: 1 },
  tipoTexto: { fontSize: 13, fontWeight: '600' },
  aviso: { fontSize: 13, marginTop: 10 },
  botaoSalvar: { borderRadius: 12, padding: 15, alignItems: 'center', marginTop: 24 },
  botaoSalvarTexto: { fontSize: 16, fontWeight: '700' },
  botaoExcluir: { borderRadius: 12, borderWidth: 1, padding: 15, alignItems: 'center', marginTop: 12 },
  botaoExcluirTexto: { fontSize: 16, fontWeight: '700' },
});
