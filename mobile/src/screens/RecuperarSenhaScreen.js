import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import { solicitarRecuperacaoSenha, redefinirSenha } from '../services/api';
import { mostrarAviso } from '../utils/dialogos';
import { useTema } from '../theme';

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CODIGO_VALIDO = /^\d{6}$/;
const TAMANHO_MINIMO_SENHA = 6;
const MSG_CODIGO_ENVIADO = 'Se o e-mail estiver cadastrado, você receberá um código de recuperação.';

// RF16 - Recuperação de senha do passageiro em duas etapas
export default function RecuperarSenhaScreen({ navigation, route }) {
  const { tema } = useTema();
  const [etapa, setEtapa] = useState('email');
  const [email, setEmail] = useState(route?.params?.email || '');
  const [codigo, setCodigo] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmacao, setConfirmacao] = useState('');
  const [carregando, setCarregando] = useState(false);

  const enviarCodigo = async () => {
    const emailInformado = email.trim();

    if (!emailInformado) {
      mostrarAviso('Atenção', 'Informe o e-mail da sua conta.');
      return;
    }
    if (!EMAIL_VALIDO.test(emailInformado)) {
      mostrarAviso('Atenção', 'Informe um e-mail válido.');
      return;
    }

    setCarregando(true);
    try {
      const dados = await solicitarRecuperacaoSenha(emailInformado);
      let mensagem = dados?.mensagem || MSG_CODIGO_ENVIADO;
      if (dados?.codigoDev) {
        mensagem += `\n\nCódigo (ambiente de desenvolvimento): ${dados.codigoDev}`;
      }

      mostrarAviso('Verifique seu e-mail', mensagem);
      setEmail(emailInformado);
      setEtapa('codigo');
    } catch (error) {
      const msg = error.response?.data?.detalhes || 'Não foi possível enviar o código. Tente novamente.';
      mostrarAviso('Erro', msg);
    } finally {
      setCarregando(false);
    }
  };

  const redefinir = async () => {
    const codigoInformado = codigo.trim();

    if (!codigoInformado || !novaSenha || !confirmacao) {
      mostrarAviso('Atenção', 'Preencha todos os campos.');
      return;
    }
    if (!CODIGO_VALIDO.test(codigoInformado)) {
      mostrarAviso('Atenção', 'O código deve ter 6 dígitos.');
      return;
    }
    if (novaSenha.length < TAMANHO_MINIMO_SENHA) {
      mostrarAviso('Atenção', `A nova senha deve ter pelo menos ${TAMANHO_MINIMO_SENHA} caracteres.`);
      return;
    }
    if (novaSenha !== confirmacao) {
      mostrarAviso('Atenção', 'As senhas não conferem.');
      return;
    }

    setCarregando(true);
    try {
      await redefinirSenha(email, codigoInformado, novaSenha);
      mostrarAviso('Senha redefinida', 'Sua senha foi alterada. Faça login com a nova senha.');
      navigation.navigate('Login');
    } catch (error) {
      const msg = error.response?.data?.detalhes || 'Não foi possível redefinir a senha. Tente novamente.';
      mostrarAviso('Erro', msg);
    } finally {
      setCarregando(false);
    }
  };

  const usarOutroEmail = () => {
    setCodigo('');
    setNovaSenha('');
    setConfirmacao('');
    setEtapa('email');
  };

  const estiloInput = [
    styles.input,
    {
      backgroundColor: tema.cores.superficieInput,
      borderColor: tema.cores.borda,
      color: tema.cores.textoPrincipal,
    },
  ];

  if (etapa === 'email') {
    return (
      <ScrollView
        style={{ backgroundColor: tema.cores.fundo }}
        contentContainerStyle={[styles.container, { backgroundColor: tema.cores.fundo }]}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={[
            styles.card,
            { backgroundColor: tema.cores.superficie, borderColor: tema.cores.borda },
          ]}
        >
          <Text style={[styles.titulo, { color: tema.cores.textoPrincipal }]}>Recuperar senha</Text>
          <Text style={[styles.texto, { color: tema.cores.textoSecundario }]}>
            Informe o e-mail da sua conta. Enviaremos um código para você criar uma nova senha.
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

          <TouchableOpacity
            style={[styles.botao, { backgroundColor: tema.cores.primaria }]}
            onPress={enviarCodigo}
            disabled={carregando}
          >
            {carregando ? (
              <ActivityIndicator color={tema.cores.primariaTextoNoBotao} />
            ) : (
              <Text style={[styles.botaoTexto, { color: tema.cores.primariaTextoNoBotao }]}>
                Enviar código
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={[styles.link, { color: tema.cores.primariaSuaveTexto }]}>
              Voltar para o login
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={{ backgroundColor: tema.cores.fundo }}
      contentContainerStyle={[styles.container, { backgroundColor: tema.cores.fundo }]}
      keyboardShouldPersistTaps="handled"
    >
      <View
        style={[
          styles.card,
          { backgroundColor: tema.cores.superficie, borderColor: tema.cores.borda },
        ]}
      >
        <Text style={[styles.titulo, { color: tema.cores.textoPrincipal }]}>Criar nova senha</Text>
        <Text style={[styles.texto, { color: tema.cores.textoSecundario }]}>
          Digite o código enviado para {email} e escolha uma nova senha.
        </Text>

        <TextInput
          style={estiloInput}
          placeholder="Código de 6 dígitos"
          placeholderTextColor={tema.cores.textoSecundario}
          value={codigo}
          onChangeText={setCodigo}
          keyboardType="number-pad"
          maxLength={6}
        />
        <TextInput
          style={estiloInput}
          placeholder="Nova senha"
          placeholderTextColor={tema.cores.textoSecundario}
          value={novaSenha}
          onChangeText={setNovaSenha}
          secureTextEntry
        />
        <TextInput
          style={estiloInput}
          placeholder="Confirmar nova senha"
          placeholderTextColor={tema.cores.textoSecundario}
          value={confirmacao}
          onChangeText={setConfirmacao}
          secureTextEntry
        />

        <TouchableOpacity
          style={[styles.botao, { backgroundColor: tema.cores.primaria }]}
          onPress={redefinir}
          disabled={carregando}
        >
          {carregando ? (
            <ActivityIndicator color={tema.cores.primariaTextoNoBotao} />
          ) : (
            <Text style={[styles.botaoTexto, { color: tema.cores.primariaTextoNoBotao }]}>
              Redefinir senha
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={enviarCodigo} disabled={carregando}>
          <Text style={[styles.link, { color: tema.cores.primariaSuaveTexto }]}>
            Não recebeu? Reenviar código
          </Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={usarOutroEmail}>
          <Text style={[styles.link, { color: tema.cores.primariaSuaveTexto }]}>
            Usar outro e-mail
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, justifyContent: 'center' },
  card: { padding: 24, borderRadius: 20, borderWidth: 1 },
  titulo: { fontSize: 22, fontWeight: '700', marginBottom: 10, textAlign: 'center' },
  texto: { fontSize: 14, marginBottom: 20, textAlign: 'center', lineHeight: 20 },
  input: { padding: 14, borderRadius: 12, borderWidth: 1, fontSize: 15, marginBottom: 14 },
  botao: { padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 8 },
  botaoTexto: { fontSize: 16, fontWeight: '700' },
  link: { textAlign: 'center', marginTop: 18, fontSize: 14, fontWeight: '600' },
});
