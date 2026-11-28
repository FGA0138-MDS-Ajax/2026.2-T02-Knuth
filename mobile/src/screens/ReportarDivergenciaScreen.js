import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { reportarDivergencia } from '../services/api';
import { mostrarAviso } from '../utils/dialogos';
import { useTema } from '../theme';

const OPCOES_TIPO = [
  { rotulo: 'Horário', valor: 'HORARIO' },
  { rotulo: 'Parada', valor: 'PARADA' },
  { rotulo: 'Itinerário', valor: 'ITINERARIO' },
];

const TAMANHO_MINIMO_DESCRICAO = 10;

// RF19 - Tela para o passageiro reportar divergências de horário, parada ou itinerário
export default function ReportarDivergenciaScreen({ route, navigation }) {
  const { tema } = useTema();
  const params = route?.params || {};

  const [tipo, setTipo] = useState(params.tipo || 'HORARIO');
  const [linhaId, setLinhaId] = useState(params.linhaId ? String(params.linhaId) : '');
  const [paradaId, setParadaId] = useState(params.paradaId ? String(params.paradaId) : '');
  const [descricao, setDescricao] = useState('');
  const [enviando, setEnviando] = useState(false);

  const enviar = async () => {
    const linhaLimpa = linhaId.trim();
    const paradaLimpa = paradaId.trim();
    const descricaoLimpa = descricao.trim();

    if (!linhaLimpa && !paradaLimpa) {
      mostrarAviso('Atenção', 'Informe ao menos a linha ou a parada relacionada à divergência.');
      return;
    }

    if (descricaoLimpa.length < TAMANHO_MINIMO_DESCRICAO) {
      mostrarAviso(
        'Atenção',
        `A descrição da divergência deve ter pelo menos ${TAMANHO_MINIMO_DESCRICAO} caracteres.`
      );
      return;
    }

    setEnviando(true);
    try {
      let usuarioId = null;
      const usuarioSalvo = await AsyncStorage.getItem('@rotasdf_usuario');
      if (usuarioSalvo) {
        const parsed = JSON.parse(usuarioSalvo);
        if (parsed?.id !== undefined && parsed?.id !== null) {
          usuarioId = parsed.id;
        }
      }

      await reportarDivergencia({
        tipo,
        descricao: descricaoLimpa,
        linhaId: linhaLimpa || null,
        paradaId: paradaLimpa || null,
        usuarioId,
      });

      mostrarAviso(
        'Reporte enviado',
        'Obrigado! Sua informação será analisada pela nossa equipe.'
      );
      navigation.goBack();
    } catch (error) {
      const msg =
        error?.response?.data?.detalhes ||
        error?.response?.data?.erro ||
        'Não foi possível enviar o reporte. Tente novamente.';
      mostrarAviso('Erro', msg);
    } finally {
      setEnviando(false);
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
    <ScrollView
      style={[styles.container, { backgroundColor: tema.cores.fundo }]}
      contentContainerStyle={styles.conteudo}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={[styles.titulo, { color: tema.cores.textoPrincipal }]}>
        Reportar divergência
      </Text>
      <Text style={[styles.subtitulo, { color: tema.cores.textoSecundario }]}>
        Encontrou um horário, parada ou itinerário incorreto? Avise nossa equipe para atualizarmos
        os dados.
      </Text>

      <Text style={[styles.label, { color: tema.cores.textoSecundario }]}>
        Tipo de divergência
      </Text>
      <View style={styles.opcoesTipo}>
        {OPCOES_TIPO.map((opcao) => {
          const selecionado = tipo === opcao.valor;
          return (
            <TouchableOpacity
              key={opcao.valor}
              style={[
                styles.opcaoBotao,
                {
                  backgroundColor: selecionado ? tema.cores.primaria : tema.cores.pill,
                  borderColor: selecionado ? tema.cores.primaria : tema.cores.borda,
                },
              ]}
              onPress={() => setTipo(opcao.valor)}
              disabled={enviando}
            >
              <Text
                style={[
                  styles.opcaoTexto,
                  {
                    color: selecionado
                      ? tema.cores.primariaTextoNoBotao
                      : tema.cores.textoSecundario,
                  },
                ]}
              >
                {opcao.rotulo}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={[styles.label, { color: tema.cores.textoSecundario }]}>Linha relacionada</Text>
      <TextInput
        style={estiloInput}
        placeholder="Ex.: 0.110"
        placeholderTextColor={tema.cores.textoSecundario}
        value={linhaId}
        onChangeText={setLinhaId}
      />

      <Text style={[styles.label, { color: tema.cores.textoSecundario }]}>Parada relacionada</Text>
      <TextInput
        style={estiloInput}
        placeholder="Ex.: P-101 ou nome da parada"
        placeholderTextColor={tema.cores.textoSecundario}
        value={paradaId}
        onChangeText={setParadaId}
      />

      <Text style={[styles.label, { color: tema.cores.textoSecundario }]}>
        Descrição da divergência
      </Text>
      <TextInput
        style={[
          styles.inputMultilinha,
          {
            backgroundColor: tema.cores.superficieInput,
            borderColor: tema.cores.borda,
            color: tema.cores.textoPrincipal,
          },
        ]}
        placeholder="Descreva o problema encontrado (mínimo 10 caracteres)..."
        placeholderTextColor={tema.cores.textoSecundario}
        value={descricao}
        onChangeText={setDescricao}
        multiline
        numberOfLines={4}
        textAlignVertical="top"
      />

      <TouchableOpacity
        style={[styles.botaoEnviar, { backgroundColor: tema.cores.primaria }]}
        onPress={enviar}
        disabled={enviando}
      >
        {enviando ? (
          <ActivityIndicator color={tema.cores.primariaTextoNoBotao} />
        ) : (
          <Text style={[styles.botaoEnviarTexto, { color: tema.cores.primariaTextoNoBotao }]}>
            Enviar reporte
          </Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  conteudo: { padding: 20 },
  titulo: { fontSize: 22, fontWeight: '700', marginBottom: 8, textAlign: 'center' },
  subtitulo: { fontSize: 14, marginBottom: 20, textAlign: 'center', lineHeight: 20 },
  label: { fontSize: 13, fontWeight: '700', marginBottom: 8 },
  opcoesTipo: { flexDirection: 'row', gap: 8, marginBottom: 18 },
  opcaoBotao: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
  },
  opcaoTexto: { fontSize: 13, fontWeight: '700' },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    fontSize: 15,
    marginBottom: 16,
  },
  inputMultilinha: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    fontSize: 15,
    minHeight: 110,
    marginBottom: 20,
  },
  botaoEnviar: {
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  botaoEnviarTexto: { fontSize: 16, fontWeight: '700' },
});
