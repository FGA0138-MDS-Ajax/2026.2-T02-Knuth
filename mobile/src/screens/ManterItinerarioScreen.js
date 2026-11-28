import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getItinerario,
  buscarParadasAdmin,
  incluirParadaNoItinerario,
  removerParadaDoItinerario,
} from '../services/api';
import { mostrarAviso, confirmarAcao } from '../utils/dialogos';
import { useTema } from '../theme';

const NOME_SENTIDO = { IDA: 'ida', VOLTA: 'volta' };

export default function ManterItinerarioScreen({ route }) {
  const { tema } = useTema();
  const { linha } = route.params;
  const [sentido, setSentido] = useState('IDA');
  const [itinerario, setItinerario] = useState({ IDA: [], VOLTA: [] });
  const [carregando, setCarregando] = useState(true);
  const [busca, setBusca] = useState('');
  const [encontradas, setEncontradas] = useState([]);
  const [escolhida, setEscolhida] = useState(null);

  const carregar = async () => {
    setCarregando(true);
    try {
      const dados = await getItinerario(linha.id);
      setItinerario(dados.itinerario);
    } catch (error) {
      setItinerario({ IDA: [], VOLTA: [] });
      if (error?.response?.status !== 404) {
        mostrarAviso('Erro', 'Não foi possível carregar o itinerário.');
      }
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregar();
  }, []);

  useEffect(() => {
    const texto = busca.trim();
    if (texto.length < 2) {
      setEncontradas([]);
      return undefined;
    }
    let cancelado = false;
    const timer = setTimeout(async () => {
      try {
        const token = await AsyncStorage.getItem('@rotasdf_token');
        const resultado = await buscarParadasAdmin(token, texto);
        if (!cancelado) setEncontradas(resultado);
      } catch (error) {
        // sem resultado
      }
    }, 400);
    return () => {
      cancelado = true;
      clearTimeout(timer);
    };
  }, [busca]);

  const escolher = (parada) => {
    setEscolhida(parada);
    setBusca('');
    setEncontradas([]);
  };

  const incluir = async (depoisDaSequencia) => {
    if (!escolhida) {
      mostrarAviso('Atenção', 'Busque e escolha a parada que vai entrar no itinerário.');
      return;
    }
    try {
      const token = await AsyncStorage.getItem('@rotasdf_token');
      await incluirParadaNoItinerario(token, linha.id, { sentido, paradaId: escolhida.id, depoisDaSequencia });
      mostrarAviso('Pronto', 'Parada incluída no itinerário.');
      setEscolhida(null);
      carregar();
    } catch (error) {
      mostrarAviso('Erro', error?.response?.data?.detalhes || 'Não foi possível incluir a parada.');
    }
  };

  const confirmarRemocao = (parada) => {
    confirmarAcao(
      'Remover parada',
      `A parada ${parada.nome} sairá do itinerário de ${NOME_SENTIDO[sentido]} em todas as viagens. Os horários das outras paradas não mudam.`,
      'Remover',
      async () => {
        try {
          const token = await AsyncStorage.getItem('@rotasdf_token');
          await removerParadaDoItinerario(token, linha.id, sentido, parada.sequencia);
          carregar();
        } catch (error) {
          mostrarAviso('Erro', error?.response?.data?.detalhes || 'Não foi possível remover a parada.');
        }
      }
    );
  };

  const paradas = itinerario?.[sentido] || [];

  const renderItem = ({ item }) => (
    <View
      style={[
        styles.item,
        { backgroundColor: tema.cores.superficie, borderColor: tema.cores.borda },
      ]}
    >
      <Text style={[styles.paradaTexto, { color: tema.cores.textoPrincipal }]}>
        {item.sequencia}. {item.nome}
      </Text>
      <View style={styles.acoes}>
        <TouchableOpacity
          style={[
            styles.botaoIncluir,
            { backgroundColor: tema.cores.primariaSuave, borderColor: tema.cores.primaria },
          ]}
          onPress={() => incluir(item.sequencia)}
        >
          <Text style={[styles.botaoIncluirTexto, { color: tema.cores.primariaSuaveTexto }]}>
            Incluir depois
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.botaoRemover,
            { backgroundColor: tema.cores.perigoFundo, borderColor: tema.cores.perigoBorda },
          ]}
          onPress={() => confirmarRemocao(item)}
        >
          <Text style={[styles.botaoRemoverTexto, { color: tema.cores.perigoTexto }]}>Remover</Text>
        </TouchableOpacity>
      </View>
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
              onPress={() => setSentido(s)}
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

      <Text style={[styles.label, { color: tema.cores.textoSecundario }]}>Parada a incluir</Text>
      {escolhida ? (
        <View
          style={[
            styles.escolhida,
            { backgroundColor: tema.cores.superficie, borderColor: tema.cores.primaria },
          ]}
        >
          <Text style={[styles.escolhidaTexto, { color: tema.cores.textoPrincipal }]}>
            {escolhida.nome} (código {escolhida.codigo || escolhida.id})
          </Text>
          <TouchableOpacity onPress={() => setEscolhida(null)}>
            <Text style={[styles.trocar, { color: tema.cores.primariaSuaveTexto }]}>Trocar</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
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
            placeholder="Buscar parada por nome ou código (mín. 2 letras)"
            placeholderTextColor={tema.cores.textoSecundario}
          />
          {encontradas.map((parada) => (
            <TouchableOpacity
              key={parada.id}
              style={[
                styles.resultado,
                { backgroundColor: tema.cores.superficie, borderBottomColor: tema.cores.divisor },
              ]}
              onPress={() => escolher(parada)}
            >
              <Text style={[styles.resultadoTexto, { color: tema.cores.textoPrincipal }]}>
                {parada.nome} (código {parada.codigo || parada.id})
              </Text>
            </TouchableOpacity>
          ))}
        </>
      )}
      <Text style={[styles.dica, { color: tema.cores.textoSecundario }]}>
        Escolha a parada e toque em "Incluir depois" na posição em que ela deve entrar.
      </Text>
      <TouchableOpacity
        style={[
          styles.botaoInicio,
          { backgroundColor: tema.cores.primariaSuave, borderColor: tema.cores.primaria },
        ]}
        onPress={() => incluir(0)}
      >
        <Text style={[styles.botaoInicioTexto, { color: tema.cores.primariaSuaveTexto }]}>
          Incluir no início
        </Text>
      </TouchableOpacity>

      {carregando ? (
        <ActivityIndicator size="large" color={tema.cores.primariaViva} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={paradas}
          keyExtractor={(item) => String(item.sequencia)}
          renderItem={renderItem}
          ListEmptyComponent={
            <Text style={[styles.textoVazio, { color: tema.cores.textoSecundario }]}>
              Nenhuma parada neste sentido.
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

  sentidoContainer: { flexDirection: 'row', borderRadius: 12, borderWidth: 1, padding: 4, marginBottom: 14 },
  botaoSentido: { flex: 1, paddingVertical: 8, borderRadius: 9, alignItems: 'center' },
  textoSentido: { fontWeight: '700' },

  label: { fontSize: 13, fontWeight: '700', marginBottom: 6 },
  input: { borderRadius: 12, borderWidth: 1, padding: 13, fontSize: 15 },
  resultado: { padding: 12, borderBottomWidth: 1 },
  resultadoTexto: { fontSize: 14 },
  escolhida: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, borderWidth: 1, padding: 12 },
  escolhidaTexto: { flex: 1, fontSize: 15, fontWeight: '700' },
  trocar: { fontWeight: '700', marginLeft: 12 },
  dica: { fontSize: 13, marginTop: 8 },
  botaoInicio: { borderRadius: 12, borderWidth: 1, padding: 11, alignItems: 'center', marginTop: 12 },
  botaoInicioTexto: { fontWeight: '700' },

  item: { borderRadius: 14, padding: 13, marginBottom: 8, borderWidth: 1 },
  paradaTexto: { fontSize: 15, fontWeight: '500' },
  acoes: { flexDirection: 'row', marginTop: 10 },
  botaoIncluir: { borderRadius: 10, borderWidth: 1, paddingVertical: 6, paddingHorizontal: 12, marginRight: 8 },
  botaoIncluirTexto: { fontWeight: '700', fontSize: 13 },
  botaoRemover: { borderRadius: 10, borderWidth: 1, paddingVertical: 6, paddingHorizontal: 12 },
  botaoRemoverTexto: { fontWeight: '700', fontSize: 13 },
  textoVazio: { textAlign: 'center', marginTop: 20, fontSize: 15 },
});
