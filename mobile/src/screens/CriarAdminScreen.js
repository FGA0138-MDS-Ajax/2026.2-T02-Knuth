import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { criarAdministrador } from '../services/api';
import { useTema } from '../theme';

export default function CriarAdminScreen({ navigation }) {
  const { tema } = useTema();
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);

  const cadastrar = async () => {
    if (!nome || !email || !senha) {
      Alert.alert('Atenção', 'Preencha todos os campos.');
      return;
    }

    setCarregando(true);
    try {
      const token = await AsyncStorage.getItem('@rotasdf_token');
      const admin = await criarAdministrador(token, nome, email, senha);
      Alert.alert('Sucesso', `Administrador ${admin.nome} cadastrado.`);
      navigation.goBack();
    } catch (error) {
      const msg = error.response?.data?.detalhes || 'Não foi possível cadastrar o administrador.';
      Alert.alert('Erro', msg);
    } finally {
      setCarregando(false);
    }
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
    <View style={[styles.container, { backgroundColor: tema.cores.fundo }]}>
      <View
        style={[
          styles.card,
          { backgroundColor: tema.cores.superficie, borderColor: tema.cores.borda },
        ]}
      >
        <Text style={[styles.titulo, { color: tema.cores.textoPrincipal }]}>
          Novo administrador
        </Text>

        <TextInput
          style={estiloInput}
          placeholder="Nome"
          placeholderTextColor={tema.cores.textoSecundario}
          value={nome}
          onChangeText={setNome}
        />
        <TextInput
          style={estiloInput}
          placeholder="E-mail"
          placeholderTextColor={tema.cores.textoSecundario}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <TextInput
          style={estiloInput}
          placeholder="Senha (mínimo 6 caracteres)"
          placeholderTextColor={tema.cores.textoSecundario}
          value={senha}
          onChangeText={setSenha}
          secureTextEntry
        />

        <TouchableOpacity
          style={[styles.botao, { backgroundColor: tema.cores.primaria }]}
          onPress={cadastrar}
          disabled={carregando}
        >
          {carregando ? (
            <ActivityIndicator color={tema.cores.primariaTextoNoBotao} />
          ) : (
            <Text style={[styles.botaoTexto, { color: tema.cores.primariaTextoNoBotao }]}>
              Cadastrar
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center' },
  card: { padding: 24, borderRadius: 20, borderWidth: 1 },
  titulo: { fontSize: 22, fontWeight: '700', marginBottom: 22, textAlign: 'center' },
  input: { padding: 14, borderRadius: 12, borderWidth: 1, fontSize: 15, marginBottom: 14 },
  botao: { padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 8 },
  botaoTexto: { fontSize: 16, fontWeight: '700' },
});
