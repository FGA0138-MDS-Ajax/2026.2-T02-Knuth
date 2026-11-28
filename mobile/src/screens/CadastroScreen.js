import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { cadastrarUsuario } from '../services/api';
import { mostrarAviso } from '../utils/dialogos';
import LogoRotasDF from '../components/LogoRotasDF';
import { useTema } from '../theme';

export default function CadastroScreen({ navigation }) {
  const { tema } = useTema();
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);

  const cadastrar = async () => {
    if (!nome || !email || !senha) {
      mostrarAviso('Atenção', 'Preencha todos os campos.');
      return;
    }

    setCarregando(true);
    try {
      await cadastrarUsuario(nome, email, senha);
      mostrarAviso('Sucesso', 'Conta criada! Faça login para continuar.');
      navigation.navigate('Login');
    } catch (error) {
      const msg = error.response?.data?.detalhes || 'Erro ao cadastrar.';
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

        <Text style={[styles.titulo, { color: tema.cores.textoPrincipal }]}>Criar Conta</Text>

        <TextInput
          style={estiloInput}
          placeholder="Nome completo"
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
          placeholder="Senha"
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

        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
          <Text style={[styles.link, { color: tema.cores.primariaSuaveTexto }]}>
            Já tenho conta. Fazer login.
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
  titulo: { fontSize: 21, fontWeight: '700', marginBottom: 20, textAlign: 'center' },
  input: { padding: 14, borderRadius: 12, borderWidth: 1, fontSize: 15, marginBottom: 14 },
  botao: { padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 8 },
  botaoTexto: { fontSize: 16, fontWeight: '700' },
  link: { textAlign: 'center', marginTop: 18, fontSize: 14, fontWeight: '600' },
});
