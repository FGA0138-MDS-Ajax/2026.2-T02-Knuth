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
import { analisarReporteAdmin } from '../services/api';
import { mostrarAviso } from '../utils/dialogos';
import { useTema } from '../theme';

const OPCOES_STATUS = [
  { rotulo: 'Pendente', valor: 'PENDENTE' },
  { rotulo: 'Procedente', valor: 'PROCEDENTE' },
  { rotulo: 'Improcedente', valor: 'IMPROCEDENTE' },
];

const ROTULO_TIPO = {
  HORARIO: 'Horário',
  PARADA: 'Parada',
  ITINERARIO: 'Itinerário',
};

// RF24 - Tela para o administrador classificar um reporte e registrar a correção realizada
export default function DetalheReporteScreen({ route, navigation }) {
  const { tema } = useTema();
  const { reporte } = route.params;

  const [status, setStatus] = useState(reporte.status || 'PENDENTE');
  const [observacaoAdmin, setObservacaoAdmin] = useState(reporte.observacaoAdmin || '');
  const [salvando, setSalvando] = useState(false);

  const salvarAnalise = async () => {
    const observacaoLimpa = observacaoAdmin.trim();

    if (status === 'PROCEDENTE' && !observacaoLimpa) {
      mostrarAviso(
        'Atenção',
        'Informe a correção realizada ao classificar o reporte como procedente.'
      );
      return;
    }

    setSalvando(true);
    try {
      const token = await AsyncStorage.getItem('@rotasdf_token');
      await analisarReporteAdmin(token, reporte.id, {
        status,
        observacaoAdmin: observacaoLimpa,
      });
      mostrarAviso('Análise salva', 'Classificação do reporte atualizada com sucesso.');
      navigation.goBack();
    } catch (error) {
      const msg = error?.response?.data?.detalhes || 'Não foi possível salvar a análise.';
      mostrarAviso('Erro', msg);
    } finally {
      setSalvando(false);
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: tema.cores.fundo }]}
      contentContainerStyle={styles.conteudo}
    >
      <View
        style={[
          styles.blocoInfo,
          { backgroundColor: tema.cores.superficie, borderColor: tema.cores.borda },
        ]}
      >
        <Text style={[styles.tipo, { color: tema.cores.primariaSuaveTexto }]}>
          Tipo: {ROTULO_TIPO[reporte.tipo] || reporte.tipo}
        </Text>
        <Text style={[styles.descricao, { color: tema.cores.textoPrincipal }]}>
          {reporte.descricao}
        </Text>

        {reporte.linhaId ? (
          <Text style={[styles.meta, { color: tema.cores.textoSecundario }]}>
            Linha relacionada: {reporte.linhaId}
          </Text>
        ) : null}
        {reporte.paradaId ? (
          <Text style={[styles.meta, { color: tema.cores.textoSecundario }]}>
            Parada relacionada: {reporte.paradaId}
          </Text>
        ) : null}
        <Text style={[styles.meta, { color: tema.cores.textoSecundario }]}>
          Passageiro: {reporte.usuarioNome || 'Anônimo'}
          {reporte.usuarioEmail ? ` (${reporte.usuarioEmail})` : ''}
        </Text>
      </View>

      <Text style={[styles.label, { color: tema.cores.textoSecundario }]}>Classificação</Text>
      <View style={styles.opcoesStatus}>
        {OPCOES_STATUS.map((opcao) => {
          const selecionado = status === opcao.valor;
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
              onPress={() => setStatus(opcao.valor)}
              disabled={salvando}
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

      <Text style={[styles.label, { color: tema.cores.textoSecundario }]}>
        {status === 'PROCEDENTE'
          ? 'Correção realizada (obrigatório)'
          : 'Observação do administrador (opcional)'}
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
        placeholder={
          status === 'PROCEDENTE'
            ? 'Descreva a correção aplicada nos dados...'
            : 'Adicione uma observação ou justificativa...'
        }
        placeholderTextColor={tema.cores.textoSecundario}
        value={observacaoAdmin}
        onChangeText={setObservacaoAdmin}
        multiline
        numberOfLines={4}
        textAlignVertical="top"
      />

      <TouchableOpacity
        style={[styles.botaoSalvar, { backgroundColor: tema.cores.primaria }]}
        onPress={salvarAnalise}
        disabled={salvando}
      >
        {salvando ? (
          <ActivityIndicator color={tema.cores.primariaTextoNoBotao} />
        ) : (
          <Text style={[styles.botaoSalvarTexto, { color: tema.cores.primariaTextoNoBotao }]}>
            Salvar análise
          </Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  conteudo: { padding: 20 },
  blocoInfo: { borderRadius: 16, padding: 16, marginBottom: 20, borderWidth: 1 },
  tipo: { fontSize: 15, fontWeight: '700', marginBottom: 8 },
  descricao: { fontSize: 15, marginBottom: 12 },
  meta: { fontSize: 13, marginBottom: 4 },
  label: { fontSize: 13, fontWeight: '700', marginBottom: 8 },
  opcoesStatus: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  opcaoBotao: { flex: 1, paddingVertical: 11, borderRadius: 999, borderWidth: 1, alignItems: 'center' },
  opcaoTexto: { fontSize: 12, fontWeight: '700' },
  inputMultilinha: { borderRadius: 12, borderWidth: 1, padding: 14, fontSize: 15, minHeight: 110, marginBottom: 20 },
  botaoSalvar: { padding: 16, borderRadius: 12, alignItems: 'center' },
  botaoSalvarTexto: { fontSize: 16, fontWeight: '700' },
});
