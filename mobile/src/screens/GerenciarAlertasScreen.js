import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { listarAlertasAdmin, encerrarAlerta, excluirAlerta } from '../services/api';
import { useTema } from '../theme';

const ROTULOS = {
  DESVIO: 'Desvio',
  SUSPENSAO: 'Suspensão',
  ALTERACAO_HORARIO: 'Alteração de horário',
  PARALISACAO: 'Paralisação',
};

const formatarData = (iso) => new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

const situacao = (alerta) => {
  const agora = new Date();
  if (alerta.encerrado_em) return 'Encerrado';
  if (new Date(alerta.data_fim) < agora) return 'Expirado';
  if (new Date(alerta.data_inicio) > agora) return 'Agendado';
  return 'Vigente';
};

export default function GerenciarAlertasScreen({ navigation }) {
  const { tema } = useTema();
  const [alertas, setAlertas] = useState([]);
  const [carregando, setCarregando] = useState(true);

  const carregar = async () => {
    setCarregando(true);
    try {
      const token = await AsyncStorage.getItem('@rotasdf_token');
      setAlertas(await listarAlertasAdmin(token));
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível carregar os alertas.');
    } finally {
      setCarregando(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [])
  );

  const confirmarEncerramento = (alerta) => {
    Alert.alert('Encerrar alerta', 'O alerta deixará de aparecer para os passageiros.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Encerrar',
        style: 'destructive',
        onPress: async () => {
          try {
            const token = await AsyncStorage.getItem('@rotasdf_token');
            await encerrarAlerta(token, alerta.id);
            carregar();
          } catch (error) {
            Alert.alert('Erro', error?.response?.data?.detalhes || 'Não foi possível encerrar.');
          }
        },
      },
    ]);
  };

  const confirmarExclusao = (alerta) => {
    Alert.alert('Excluir alerta', 'Esta ação não pode ser desfeita.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            const token = await AsyncStorage.getItem('@rotasdf_token');
            await excluirAlerta(token, alerta.id);
            carregar();
          } catch (error) {
            Alert.alert('Erro', error?.response?.data?.detalhes || 'Não foi possível excluir.');
          }
        },
      },
    ]);
  };

  const renderItem = ({ item }) => {
    const estado = situacao(item);
    return (
      <View
        style={[
          styles.item,
          { backgroundColor: tema.cores.superficie, borderColor: tema.cores.borda },
        ]}
      >
        <View style={styles.topo}>
          <Text style={[styles.tipo, { color: tema.cores.ambarDestaque }]}>
            {ROTULOS[item.tipo] || item.tipo}
          </Text>
          <Text
            style={[
              styles.estado,
              {
                color: estado === 'Vigente' ? tema.cores.primariaSuaveTexto : tema.cores.textoSecundario,
              },
            ]}
          >
            {estado}
          </Text>
        </View>
        <Text style={[styles.descricao, { color: tema.cores.textoPrincipal }]}>{item.descricao}</Text>
        <Text style={[styles.detalhe, { color: tema.cores.textoSecundario }]}>
          {formatarData(item.data_inicio)} até {formatarData(item.data_fim)}
        </Text>
        {item.linhas && item.linhas.length > 0 && (
          <Text style={[styles.detalhe, { color: tema.cores.textoSecundario }]}>
            Linhas: {item.linhas.join(', ')}
          </Text>
        )}
        {item.paradas && item.paradas.length > 0 && (
          <Text style={[styles.detalhe, { color: tema.cores.textoSecundario }]}>
            Paradas: {item.paradas.map((p) => p.nome).join(', ')}
          </Text>
        )}
        {estado === 'Vigente' || estado === 'Agendado' ? (
          <>
            <TouchableOpacity
              style={[
                styles.botaoEditar,
                { backgroundColor: tema.cores.primariaSuave, borderColor: tema.cores.primaria },
              ]}
              onPress={() => navigation.navigate('NovoAlerta', { alerta: item })}
            >
              <Text style={[styles.botaoEditarTexto, { color: tema.cores.primariaSuaveTexto }]}>
                Editar alerta
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.botaoEncerrar,
                { backgroundColor: tema.cores.perigoFundo, borderColor: tema.cores.perigoBorda },
              ]}
              onPress={() => confirmarEncerramento(item)}
            >
              <Text style={[styles.botaoEncerrarTexto, { color: tema.cores.perigoTexto }]}>
                Encerrar alerta
              </Text>
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity
            style={[
              styles.botaoEncerrar,
              { backgroundColor: tema.cores.perigoFundo, borderColor: tema.cores.perigoBorda },
            ]}
            onPress={() => confirmarExclusao(item)}
          >
            <Text style={[styles.botaoEncerrarTexto, { color: tema.cores.perigoTexto }]}>
              Excluir alerta
            </Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: tema.cores.fundo }]}>
      <TouchableOpacity
        style={[styles.botaoNovo, { backgroundColor: tema.cores.primaria }]}
        onPress={() => navigation.navigate('NovoAlerta')}
      >
        <Text style={[styles.botaoNovoTexto, { color: tema.cores.primariaTextoNoBotao }]}>
          Novo alerta
        </Text>
      </TouchableOpacity>

      {carregando ? (
        <ActivityIndicator size="large" color={tema.cores.primariaViva} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={alertas}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          ListEmptyComponent={
            <Text style={[styles.vazio, { color: tema.cores.textoSecundario }]}>
              Nenhum alerta cadastrado.
            </Text>
          }
          contentContainerStyle={{ padding: 16, paddingTop: 0 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  botaoNovo: { borderRadius: 12, padding: 14, alignItems: 'center', margin: 16 },
  botaoNovoTexto: { fontSize: 15, fontWeight: '700' },
  item: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 12 },
  topo: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  tipo: { fontSize: 13, fontWeight: '700' },
  estado: { fontSize: 13, fontWeight: '700' },
  descricao: { fontSize: 15, marginBottom: 6 },
  detalhe: { fontSize: 12, marginTop: 2 },
  botaoEncerrar: { borderRadius: 10, borderWidth: 1, padding: 10, alignItems: 'center', marginTop: 10 },
  botaoEncerrarTexto: { fontWeight: '700' },
  vazio: { textAlign: 'center', marginTop: 40, fontSize: 15 },
  botaoEditar: { borderRadius: 10, borderWidth: 1, padding: 10, alignItems: 'center', marginTop: 10 },
  botaoEditarTexto: { fontWeight: '700' },
});
