import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { getPerfilAdmin } from '../services/api';
import { useTema } from '../theme';

export default function AdminScreen({ navigation }) {
  const { tema } = useTema();
  const [status, setStatus] = useState('carregando');
  const [nome, setNome] = useState('');

  useFocusEffect(
    useCallback(() => {
      const verificar = async () => {
        setStatus('carregando');
        try {
          const token = await AsyncStorage.getItem('@rotasdf_token');
          if (!token) {
            setStatus('negado');
            return;
          }

          await getPerfilAdmin(token);

          const usuarioSalvo = await AsyncStorage.getItem('@rotasdf_usuario');
          setNome(usuarioSalvo ? JSON.parse(usuarioSalvo).nome : '');
          setStatus('liberado');
        } catch (error) {
          setStatus('negado');
        }
      };

      verificar();
    }, [])
  );

  const sair = async () => {
    await AsyncStorage.removeItem('@rotasdf_token');
    await AsyncStorage.removeItem('@rotasdf_usuario');
    setStatus('negado');
  };

  if (status === 'carregando') {
    return (
      <View style={[styles.container, { backgroundColor: tema.cores.fundo }]}>
        <ActivityIndicator size="large" color={tema.cores.primariaViva} />
      </View>
    );
  }

  if (status === 'negado') {
    return (
      <View style={[styles.container, { backgroundColor: tema.cores.fundo }]}>
        <View
          style={[
            styles.card,
            { backgroundColor: tema.cores.superficie, borderColor: tema.cores.borda },
          ]}
        >
          <Text style={[styles.titulo, { color: tema.cores.textoPrincipal }]}>
            Acesso restrito
          </Text>
          <Text style={[styles.texto, { color: tema.cores.textoSecundario }]}>
            Esta área é exclusiva para administradores. Entre com uma conta de administrador para continuar.
          </Text>
          <TouchableOpacity
            style={[styles.botao, { backgroundColor: tema.cores.primaria }]}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={[styles.botaoTexto, { color: tema.cores.primariaTextoNoBotao }]}>
              Entrar
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const acoes = [
    { titulo: 'Cadastrar administrador', rota: 'CriarAdmin' },
    { titulo: 'Gerenciar usuários', rota: 'GerenciarUsuarios' },
    { titulo: 'Gerenciar alertas', rota: 'GerenciarAlertas' },
    { titulo: 'Manter linhas, paradas e horários', rota: 'ManterLinhasParadas' },
    { titulo: 'Analisar reportes', rota: 'AnalisarReportes' },
  ];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: tema.cores.fundo }}
      contentContainerStyle={[styles.containerScroll, { backgroundColor: tema.cores.fundo }]}
    >
      <Text style={[styles.titulo, { color: tema.cores.textoPrincipal }]}>
        Área do Administrador
      </Text>
      <Text style={[styles.texto, { color: tema.cores.textoSecundario }]}>
        Olá, {nome}. Seu acesso de administrador está liberado.
      </Text>

      {acoes.map((acao) => (
        <TouchableOpacity
          key={acao.rota}
          style={[styles.botao, { backgroundColor: tema.cores.primaria }]}
          onPress={() => navigation.navigate(acao.rota)}
        >
          <Text style={[styles.botaoTexto, { color: tema.cores.primariaTextoNoBotao }]}>
            {acao.titulo}
          </Text>
        </TouchableOpacity>
      ))}

      <TouchableOpacity
        style={[
          styles.botaoSair,
          { backgroundColor: tema.cores.perigoFundo, borderColor: tema.cores.perigoBorda },
        ]}
        onPress={sair}
      >
        <Text style={[styles.botaoTexto, { color: tema.cores.perigoTexto }]}>Sair</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center' },
  containerScroll: { flexGrow: 1, padding: 20, justifyContent: 'center' },
  card: { padding: 24, borderRadius: 20, borderWidth: 1 },
  titulo: { fontSize: 22, fontWeight: '700', marginBottom: 12, textAlign: 'center' },
  texto: { fontSize: 15, marginBottom: 22, textAlign: 'center', lineHeight: 21 },
  botao: { padding: 16, borderRadius: 12, alignItems: 'center', marginBottom: 12 },
  botaoSair: { padding: 16, borderRadius: 12, borderWidth: 1, alignItems: 'center', marginTop: 4 },
  botaoTexto: { fontSize: 16, fontWeight: '700' },
});
