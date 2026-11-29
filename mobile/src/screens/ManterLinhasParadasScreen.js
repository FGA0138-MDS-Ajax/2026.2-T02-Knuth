import React, { useState, useCallback } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { getLinhas, excluirLinha, buscarParadasAdmin, obterParadaAdmin, excluirParada } from '../services/api';
import { mostrarAviso, confirmarAcao } from '../utils/dialogos';
import { useTema } from '../theme';

const ABAS = [
  { rotulo: 'Linhas', valor: 'LINHAS' },
  { rotulo: 'Paradas', valor: 'PARADAS' },
];

export default function ManterLinhasParadasScreen({ navigation }) {
  const { tema } = useTema();
  const [aba, setAba] = useState('LINHAS');
  const [busca, setBusca] = useState('');
  const [linhas, setLinhas] = useState([]);
  const [paradas, setParadas] = useState([]);
  const [carregando, setCarregando] = useState(true);

  const carregarLinhas = async () => {
    setCarregando(true);
    try {
      setLinhas(await getLinhas());
    } catch (error) {
      mostrarAviso('Erro', 'Não foi possível carregar as linhas.');
    } finally {
      setCarregando(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      carregarLinhas();
    }, [])
  );

  useFocusEffect(
    useCallback(() => {
      const texto = busca.trim();
      if (aba !== 'PARADAS' || texto.length < 2) {
        setParadas([]);
        return undefined;
      }
      let cancelado = false;
      const timer = setTimeout(async () => {
        try {
          const token = await AsyncStorage.getItem('@rotasdf_token');
          const resultado = await buscarParadasAdmin(token, texto);
          if (!cancelado) setParadas(resultado);
        } catch (error) {
          if (!cancelado) mostrarAviso('Erro', 'Não foi possível buscar as paradas.');
        }
      }, 400);
      return () => {
        cancelado = true;
        clearTimeout(timer);
      };
    }, [aba, busca])
  );

  const trocarAba = (valor) => {
    setAba(valor);
    setBusca('');
  };

  const texto = busca.trim().toLowerCase();
  const linhasEncontradas = texto
    ? linhas.filter(
        (l) => l.codigo.toLowerCase().includes(texto) || l.nome.toLowerCase().includes(texto)
      )
    : linhas;

  const confirmarExclusaoLinha = (linha) => {
    confirmarAcao(
      'Excluir linha',
      `A linha ${linha.codigo} será excluída junto com todas as viagens, horários e favoritos dela. Esta ação não pode ser desfeita.`,
      'Excluir',
      async () => {
        try {
          const token = await AsyncStorage.getItem('@rotasdf_token');
          await excluirLinha(token, linha.id);
          carregarLinhas();
        } catch (error) {
          mostrarAviso('Erro', error?.response?.data?.detalhes || 'Não foi possível excluir a linha.');
        }
      }
    );
  };

  const abrirParada = async (parada) => {
    try {
      const token = await AsyncStorage.getItem('@rotasdf_token');
      const completa = await obterParadaAdmin(token, parada.id);
      navigation.navigate('NovaParada', { parada: completa });
    } catch (error) {
      mostrarAviso('Erro', error?.response?.data?.detalhes || 'Não foi possível abrir a parada.');
    }
  };

  const confirmarExclusaoParada = (parada) => {
    confirmarAcao(
      'Excluir parada',
      `A parada ${parada.nome} será excluída e sairá dos favoritos dos passageiros. Esta ação não pode ser desfeita.`,
      'Excluir',
      async () => {
        try {
          const token = await AsyncStorage.getItem('@rotasdf_token');
          await excluirParada(token, parada.id);
          setParadas((atuais) => atuais.filter((p) => p.id !== parada.id));
        } catch (error) {
          mostrarAviso('Erro', error?.response?.data?.detalhes || 'Não foi possível excluir a parada.');
        }
      }
    );
  };

  const renderLinha = ({ item }) => (
    <View
      style={[
        styles.item,
        { backgroundColor: tema.cores.superficie, borderColor: tema.cores.borda },
      ]}
    >
      <Text style={[styles.titulo, { color: tema.cores.textoPrincipal }]}>
        {item.codigo} - {item.nome}
      </Text>
      {item.operadora ? (
        <Text style={[styles.detalhe, { color: tema.cores.textoSecundario }]}>{item.operadora}</Text>
      ) : null}
      <View style={styles.acoes}>
        <TouchableOpacity
          style={[
            styles.botaoEditar,
            { backgroundColor: tema.cores.primariaSuave, borderColor: tema.cores.primaria },
          ]}
          onPress={() => navigation.navigate('NovaLinha', { linha: item })}
        >
          <Text style={[styles.botaoEditarTexto, { color: tema.cores.primariaSuaveTexto }]}>Editar</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.botaoEditar,
            { backgroundColor: tema.cores.primariaSuave, borderColor: tema.cores.primaria },
          ]}
          onPress={() => navigation.navigate('ManterHorarios', { linha: item })}
        >
          <Text style={[styles.botaoEditarTexto, { color: tema.cores.primariaSuaveTexto }]}>Horários</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.botaoExcluir,
            { backgroundColor: tema.cores.perigoFundo, borderColor: tema.cores.perigoBorda },
          ]}
          onPress={() => confirmarExclusaoLinha(item)}
        >
          <Text style={[styles.botaoExcluirTexto, { color: tema.cores.perigoTexto }]}>Excluir</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderParada = ({ item }) => (
    <View
      style={[
        styles.item,
        { backgroundColor: tema.cores.superficie, borderColor: tema.cores.borda },
      ]}
    >
      <Text style={[styles.titulo, { color: tema.cores.textoPrincipal }]}>{item.nome}</Text>
      <Text style={[styles.detalhe, { color: tema.cores.textoSecundario }]}>
        Código {item.codigo || item.id}
      </Text>
      <View style={styles.acoes}>
        <TouchableOpacity
          style={[
            styles.botaoEditar,
            { backgroundColor: tema.cores.primariaSuave, borderColor: tema.cores.primaria },
          ]}
          onPress={() => abrirParada(item)}
        >
          <Text style={[styles.botaoEditarTexto, { color: tema.cores.primariaSuaveTexto }]}>Editar</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.botaoExcluir,
            { backgroundColor: tema.cores.perigoFundo, borderColor: tema.cores.perigoBorda },
          ]}
          onPress={() => confirmarExclusaoParada(item)}
        >
          <Text style={[styles.botaoExcluirTexto, { color: tema.cores.perigoTexto }]}>Excluir</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const emLinhas = aba === 'LINHAS';
  let mensagemVazia = 'Nenhuma linha encontrada.';
  if (!emLinhas) {
    mensagemVazia =
      busca.trim().length < 2
        ? 'Digite ao menos 2 letras para buscar paradas.'
        : 'Nenhuma parada encontrada.';
  }

  return (
    <View style={[styles.container, { backgroundColor: tema.cores.fundo }]}>
      <View style={styles.abas}>
        {ABAS.map((a) => {
          const ativa = aba === a.valor;
          return (
            <TouchableOpacity
              key={a.valor}
              style={[
                styles.aba,
                {
                  backgroundColor: ativa ? tema.cores.primaria : tema.cores.pill,
                  borderColor: ativa ? tema.cores.primaria : tema.cores.borda,
                },
              ]}
              onPress={() => trocarAba(a.valor)}
            >
              <Text
                style={[
                  styles.abaTexto,
                  { color: ativa ? tema.cores.primariaTextoNoBotao : tema.cores.textoSecundario },
                  ativa && { fontWeight: '700' },
                ]}
              >
                {a.rotulo}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <TouchableOpacity
        style={[styles.botaoNovo, { backgroundColor: tema.cores.primaria }]}
        onPress={() => navigation.navigate(emLinhas ? 'NovaLinha' : 'NovaParada')}
      >
        <Text style={[styles.botaoNovoTexto, { color: tema.cores.primariaTextoNoBotao }]}>
          {emLinhas ? 'Nova linha' : 'Nova parada'}
        </Text>
      </TouchableOpacity>

      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: tema.cores.superficieInput,
            borderColor: tema.cores.borda,
            color: tema.cores.textoPrincipal,
          },
        ]}
        value={busca}
        onChangeText={setBusca}
        placeholder={
          emLinhas
            ? 'Buscar linha por número ou nome'
            : 'Buscar parada por nome ou código (mín. 2 letras)'
        }
        placeholderTextColor={tema.cores.textoSecundario}
      />

      {emLinhas && carregando ? (
        <ActivityIndicator size="large" color={tema.cores.primariaViva} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          key={aba}
          data={emLinhas ? linhasEncontradas : paradas}
          keyExtractor={(item) => String(item.id)}
          renderItem={emLinhas ? renderLinha : renderParada}
          ListEmptyComponent={
            <Text style={[styles.vazio, { color: tema.cores.textoSecundario }]}>{mensagemVazia}</Text>
          }
          contentContainerStyle={{ padding: 16 }}
          keyboardShouldPersistTaps="handled"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  abas: { flexDirection: 'row', paddingHorizontal: 16, paddingTop: 16, gap: 8 },
  aba: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 999, borderWidth: 1 },
  abaTexto: { fontSize: 13, fontWeight: '600' },
  botaoNovo: { borderRadius: 12, padding: 14, alignItems: 'center', margin: 16, marginBottom: 12 },
  botaoNovoTexto: { fontSize: 15, fontWeight: '700' },
  input: { borderRadius: 12, borderWidth: 1, padding: 13, fontSize: 15, marginHorizontal: 16 },
  item: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 12 },
  titulo: { fontSize: 15, fontWeight: '700' },
  detalhe: { fontSize: 13, marginTop: 4 },
  acoes: { flexDirection: 'row', marginTop: 12, gap: 8 },
  botaoEditar: { flex: 1, borderRadius: 10, borderWidth: 1, padding: 10, alignItems: 'center' },
  botaoEditarTexto: { fontWeight: '700', fontSize: 13 },
  botaoExcluir: { flex: 1, borderRadius: 10, borderWidth: 1, padding: 10, alignItems: 'center' },
  botaoExcluirTexto: { fontWeight: '700', fontSize: 13 },
  vazio: { textAlign: 'center', marginTop: 40, fontSize: 15 },
});
