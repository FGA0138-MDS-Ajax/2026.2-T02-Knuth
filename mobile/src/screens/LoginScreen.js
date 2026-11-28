import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { loginUsuario } from '../services/api';
import { mostrarAviso } from '../utils/dialogos';
import LogoRotasDF from '../components/LogoRotasDF';
import { useTema } from '../theme';

export default function LoginScreen({ navigation }) {
  const { tema } = useTema();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);

  const entrar = async () => {
    if (!email || !senha) {
      mostrarAviso('Atenção', 'Preencha todos os campos.');
      return;
    }

    setCarregando(true);
    try {
      const dados = await loginUsuario(email, senha);

      await AsyncStorage.setItem('@rotasdf_token', dados.token);
      await AsyncStorage.setItem('@rotasdf_usuario', JSON.stringify(dados.usuario));

      mostrarAviso('Bem-vindo!', `Olá, ${dados.usuario.nome}`);
      navigation.goBack();
    } catch (error) {
      const msg = error.response?.data?.detalhes || 'Email ou senha incorretos.';
      mostrarAviso('Erro', msg);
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
        <View style={styles.logoTopo}>
          <LogoRotasDF tamanho="medio" mostrarSubtitulo centralizado />
        </View>

        <Text style={[styles.titulo, { color: tema.cores.textoPrincipal }]}>
          Acesse sua conta
        </Text>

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
          placeholder="Senha"
          placeholderTextColor={tema.cores.textoSecundario}
          value={senha}
          onChangeText={setSenha}
          secureTextEntry
        />

        <TouchableOpacity
          style={[styles.botao, { backgroundColor: tema.cores.primaria }]}
          onPress={entrar}
          disabled={carregando}
        >
          {carregando ? (
            <ActivityIndicator color={tema.cores.primariaTextoNoBotao} />
          ) : (
            <Text style={[styles.botaoTexto, { color: tema.cores.primariaTextoNoBotao }]}>
              Entrar
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('RecuperarSenha', { email: email.trim() })}>
          <Text style={[styles.link, { color: tema.cores.primariaSuaveTexto }]}>
            Esqueci minha senha
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Cadastro')}>
          <Text style={[styles.link, { color: tema.cores.primariaSuaveTexto }]}>
            Não tem conta? Cadastre-se.
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center' },
  card: { padding: 24, borderRadius: 16, borderWidth: 1 },
  logoTopo: { marginBottom: 18, alignItems: 'center' },
  titulo: { fontSize: 20, fontWeight: '700', marginBottom: 20, textAlign: 'center' },
  input: { padding: 14, borderRadius: 12, borderWidth: 1, fontSize: 15, marginBottom: 14 },
  botao: { padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 8 },
  botaoTexto: { fontSize: 16, fontWeight: '700' },
  link: { textAlign: 'center', marginTop: 18, fontSize: 14, fontWeight: '600' },
});
