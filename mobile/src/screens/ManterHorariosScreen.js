import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { listarPartidasAdmin, incluirPartida, alterarPartida, excluirPartida } from '../services/api';
import { mostrarAviso, confirmarAcao } from '../utils/dialogos';
import { useTema } from '../theme';

const TIPOS_DIA = [
  { rotulo: 'Dias úteis', valor: 'DIA_UTIL' },
  { rotulo: 'Sábados', valor: 'SABADO' },
  { rotulo: 'Dom/Fer.', valor: 'DOMINGO_FERIADO' },
];

export default function ManterHorariosScreen({ route, navigation }) {
  const { tema } = useTema();
  const { linha } = route.params;
  const [sentido, setSentido] = useState('IDA');
  const [tipoDia, setTipoDia] = useState('DIA_UTIL');
  const [partidas, setPartidas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [horario, setHorario] = useState('');
  const [editando, setEditando] = useState(null);
  const [salvando, setSalvando] = useState(false);

  const carregar = async () => {
    setCarregando(true);
    try {
      const token = await AsyncStorage.getItem('@rotasdf_token');
      setPartidas(await listarPartidasAdmin(token, linha.id, sentido, tipoDia));
    } catch (error) {
      setPartidas([]);
      mostrarAviso('Erro', error?.response?.data?.detalhes || 'Não foi possível carregar as partidas.');
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregar();
  }, [sentido, tipoDia]);

  const cancelarEdicao = () => {
    setEditando(null);
    setHorario('');
  };

  const comecarEdicao = (partida) => {
    setEditando(partida);
    setHorario(partida.horario);
  };

  const salvar = async () => {
    setSalvando(true);
    try {
      const token = await AsyncStorage.getItem('@rotasdf_token');
      if (editando) {
        await alterarPartida(token, linha.id, editando.viagemId, { horario });
      } else {
        await incluirPartida(token, linha.id, { sentido, tipoDia, horario });
      }
      mostrarAviso('Pronto', editando ? 'Partida alterada.' : 'Partida incluída.');
      cancelarEdicao();
      carregar();
    } catch (error) {
      mostrarAviso('Erro', error?.response?.data?.detalhes || 'Não foi possível salvar a partida.');
    } finally {
      setSalvando(false);
    }
  };

  const confirmarExclusao = (partida) => {
    confirmarAcao(
      'Excluir partida',
      `A partida das ${partida.horario} será excluída com todos os horários dessa viagem.`,
      'Excluir',
      async () => {
        try {
          const token = await AsyncStorage.getItem('@rotasdf_token');
          await excluirPartida(token, linha.id, partida.viagemId);
          cancelarEdicao();
          carregar();
        } catch (error) {
          mostrarAviso('Erro', error?.response?.data?.detalhes || 'Não foi possível excluir a partida.');
        }
      }
    );
  };

  const renderItem = ({ item }) => (
    <View
      style={[
        styles.item,
        { backgroundColor: tema.cores.superficie, borderColor: tema.cores.borda },
      ]}
    >
      <Text style={[styles.horarioTexto, { color: tema.cores.textoPrincipal }]}>{item.horario}</Text>
      <TouchableOpacity
        style={[
          styles.botaoAlterar,
          { backgroundColor: tema.cores.primariaSuave, borderColor: tema.cores.primaria },
        ]}
        onPress={() => comecarEdicao(item)}
      >
        <Text style={[styles.botaoAlterarTexto, { color: tema.cores.primariaSuaveTexto }]}>Alterar</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[
          styles.botaoExcluir,
          { backgroundColor: tema.cores.perigoFundo, borderColor: tema.cores.perigoBorda },
        ]}
        onPress={() => confirmarExclusao(item)}
      >
        <Text style={[styles.botaoExcluirTexto, { color: tema.cores.perigoTexto }]}>Excluir</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: tema.cores.fundo }]}>
      <View
        style={[
          styles.headerCard,
          { backgroundColor: tema.cores.superficie, borderColor: tema.cores.borda },
        ]}
      >
        <Text style={[styles.numeroLinha, { color: tema.cores.textoPrincipal }]}>{linha.codigo}</Text>
        <Text style={[styles.nomeLinha, { color: tema.cores.textoSecundario }]}>{linha.nome}</Text>
      </View>

      <TouchableOpacity
        style={[
          styles.botaoItinerario,
          { backgroundColor: tema.cores.primariaSuave, borderColor: tema.cores.primaria },
        ]}
        onPress={() => navigation.navigate('ManterItinerario', { linha })}
      >
        <Text style={[styles.botaoItinerarioTexto, { color: tema.cores.primariaSuaveTexto }]}>
          Editar itinerário
        </Text>
      </TouchableOpacity>

      <View
        style={[
          styles.sentidoContainer,
          { backgroundColor: tema.cores.superficieInput, borderColor: tema.cores.borda },
        ]}
      >
        {['IDA', 'VOLTA'].map((s) => {
          const ativo = sentido === s;
          return (
            <TouchableOpacity
              key={s}
              style={[styles.botaoSentido, ativo && { backgroundColor: tema.cores.superficieElevada }]}
              onPress={() => {
                setSentido(s);
                cancelarEdicao();
              }}
            >
              <Text
                style={[
                  styles.textoSentido,
                  { color: ativo ? tema.cores.primariaSuaveTexto : tema.cores.textoSecundario },
                ]}
              >
                {s === 'IDA' ? 'Ida' : 'Volta'}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.tabContainer}>
        {TIPOS_DIA.map((t) => {
          const ativa = tipoDia === t.valor;
          return (
            <TouchableOpacity
              key={t.valor}
              style={[
                styles.tab,
                {
                  backgroundColor: ativa ? tema.cores.primaria : tema.cores.pill,
                  borderColor: ativa ? tema.cores.primaria : tema.cores.borda,
                },
              ]}
              onPress={() => {
                setTipoDia(t.valor);
                cancelarEdicao();
              }}
            >
              <Text
                style={[
                  styles.tabTexto,
                  { color: ativa ? tema.cores.primariaTextoNoBotao : tema.cores.textoSecundario },
                ]}
              >
                {t.rotulo}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={[styles.label, { color: tema.cores.textoSecundario }]}>
        {editando ? `Novo horário para a partida das ${editando.horario}` : 'Nova partida (HH:MM)'}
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
        value={horario}
        onChangeText={setHorario}
        placeholder="Ex.: 05:30"
        placeholderTextColor={tema.cores.textoSecundario}
      />
      <TouchableOpacity
        style={[styles.botaoSalvar, { backgroundColor: tema.cores.primaria }]}
        onPress={salvar}
        disabled={salvando}
      >
        <Text style={[styles.botaoSalvarTexto, { color: tema.cores.primariaTextoNoBotao }]}>
          {salvando ? 'Salvando...' : editando ? 'Salvar alteração' : 'Incluir partida'}
        </Text>
      </TouchableOpacity>
      {editando && (
        <TouchableOpacity onPress={cancelarEdicao}>
          <Text style={[styles.cancelar, { color: tema.cores.textoSecundario }]}>
            Cancelar alteração
          </Text>
        </TouchableOpacity>
      )}

      {carregando ? (
        <ActivityIndicator size="large" color={tema.cores.primariaViva} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={partidas}
          keyExtractor={(item) => item.viagemId}
          renderItem={renderItem}
          ListEmptyComponent={
            <Text style={[styles.textoVazio, { color: tema.cores.textoSecundario }]}>
              Nenhuma partida neste sentido e tipo de dia.
            </Text>
          }
          contentContainerStyle={{ paddingTop: 12 }}
          keyboardShouldPersistTaps="handled"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  headerCard: { borderRadius: 16, borderWidth: 1, padding: 14, marginBottom: 14, alignItems: 'center' },
  numeroLinha: { fontSize: 24, fontWeight: '700', fontVariant: ['tabular-nums'] },
  nomeLinha: { fontSize: 15, textAlign: 'center', marginTop: 2 },
  botaoItinerario: {
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 999,
    borderWidth: 1,
    alignSelf: 'center',
    marginBottom: 14,
  },
  botaoItinerarioTexto: { fontWeight: '700', fontSize: 13 },

  sentidoContainer: { flexDirection: 'row', borderRadius: 12, borderWidth: 1, padding: 4, marginBottom: 14 },
  botaoSentido: { flex: 1, paddingVertical: 8, borderRadius: 9, alignItems: 'center' },
  textoSentido: { fontWeight: '700' },

  tabContainer: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, marginBottom: 14 },
  tab: { flex: 1, paddingVertical: 8, borderRadius: 999, borderWidth: 1, alignItems: 'center' },
  tabTexto: { fontWeight: '700', fontSize: 13 },

  label: { fontSize: 13, fontWeight: '700', marginBottom: 6 },
  input: { borderRadius: 12, borderWidth: 1, padding: 13, fontSize: 15 },
  botaoSalvar: { borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 12 },
  botaoSalvarTexto: { fontSize: 15, fontWeight: '700' },
  cancelar: { textAlign: 'center', marginTop: 12, fontSize: 14 },

  item: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 1 },
  horarioTexto: { flex: 1, fontSize: 16, fontWeight: '700', fontVariant: ['tabular-nums'] },
  botaoAlterar: { borderRadius: 10, borderWidth: 1, paddingVertical: 6, paddingHorizontal: 12, marginRight: 8 },
  botaoAlterarTexto: { fontWeight: '700', fontSize: 13 },
  botaoExcluir: { borderRadius: 10, borderWidth: 1, paddingVertical: 6, paddingHorizontal: 12 },
  botaoExcluirTexto: { fontWeight: '700', fontSize: 13 },
  textoVazio: { textAlign: 'center', marginTop: 20, fontSize: 15 },
});
