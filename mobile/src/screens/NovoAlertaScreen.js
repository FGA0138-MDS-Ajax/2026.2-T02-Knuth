import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { criarAlerta, editarAlerta, getLinhas, buscarParadasAdmin } from '../services/api';
import { useTema } from '../theme';

const TIPOS = [
  { rotulo: 'Desvio', valor: 'DESVIO' },
  { rotulo: 'Suspensão', valor: 'SUSPENSAO' },
  { rotulo: 'Alteração de horário', valor: 'ALTERACAO_HORARIO' },
  { rotulo: 'Paralisação', valor: 'PARALISACAO' },
];

const doisDigitos = (n) => String(n).padStart(2, '0');

const dataParaTexto = (d) =>
  `${doisDigitos(d.getDate())}/${doisDigitos(d.getMonth() + 1)}/${d.getFullYear()} ${doisDigitos(d.getHours())}:${doisDigitos(d.getMinutes())}`;

const textoParaData = (texto) => {
  const m = /^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2})$/.exec(texto.trim());
  if (!m) return null;
  const [, dia, mes, ano, hora, minuto] = m.map(Number);
  const data = new Date(ano, mes - 1, dia, hora, minuto);
  if (data.getMonth() !== mes - 1 || data.getDate() !== dia) return null;
  return data;
};

export default function NovoAlertaScreen({ navigation, route }) {
  const { tema } = useTema();
  const alertaEdicao = route?.params?.alerta;
  const agora = new Date();
  const amanha = new Date(agora.getTime() + 24 * 60 * 60 * 1000);

  const [tipo, setTipo] = useState(alertaEdicao?.tipo || 'DESVIO');
  const [descricao, setDescricao] = useState(alertaEdicao?.descricao || '');
  const [inicio, setInicio] = useState(dataParaTexto(alertaEdicao ? new Date(alertaEdicao.data_inicio) : agora));
  const [fim, setFim] = useState(dataParaTexto(alertaEdicao ? new Date(alertaEdicao.data_fim) : amanha));
  const [todasLinhas, setTodasLinhas] = useState([]);
  const [busca, setBusca] = useState('');
  const [selecionadas, setSelecionadas] = useState(alertaEdicao?.linhas_ids || []);
  const [buscaParada, setBuscaParada] = useState('');
  const [paradasEncontradas, setParadasEncontradas] = useState([]);
  const [paradasSelecionadas, setParadasSelecionadas] = useState(alertaEdicao?.paradas || []);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    navigation.setOptions({ title: alertaEdicao ? 'Editar alerta' : 'Novo alerta' });
  }, [navigation, alertaEdicao]);

  useEffect(() => {
    getLinhas()
      .then(setTodasLinhas)
      .catch(() => {});
  }, []);

  useEffect(() => {
    const texto = buscaParada.trim();
    if (texto.length < 2) {
      setParadasEncontradas([]);
      return undefined;
    }
    let cancelado = false;
    const timer = setTimeout(async () => {
      try {
        const token = await AsyncStorage.getItem('@rotasdf_token');
        const resultado = await buscarParadasAdmin(token, texto);
        if (!cancelado) {
          setParadasEncontradas(resultado.filter((p) => !paradasSelecionadas.some((s) => s.id === p.id)));
        }
      } catch (error) {
        // sem resultado
      }
    }, 400);
    return () => {
      cancelado = true;
      clearTimeout(timer);
    };
  }, [buscaParada]);

  const resultados = busca.trim()
    ? todasLinhas
        .filter(
          (l) =>
            !selecionadas.includes(l.id) &&
            (l.codigo.toLowerCase().includes(busca.toLowerCase()) ||
              l.nome.toLowerCase().includes(busca.toLowerCase()))
        )
        .slice(0, 5)
    : [];

  const adicionarLinha = (linha) => {
    setSelecionadas([...selecionadas, linha.id]);
    setBusca('');
  };

  const removerLinha = (id) => setSelecionadas(selecionadas.filter((s) => s !== id));

  const adicionarParada = (parada) => {
    setParadasSelecionadas([...paradasSelecionadas, { id: parada.id, nome: parada.nome }]);
    setBuscaParada('');
    setParadasEncontradas([]);
  };

  const removerParada = (id) => setParadasSelecionadas(paradasSelecionadas.filter((p) => p.id !== id));

  const salvar = async () => {
    const dataInicio = textoParaData(inicio);
    const dataFim = textoParaData(fim);
    if (!dataInicio || !dataFim) {
      Alert.alert('Atenção', 'Use as datas no formato DD/MM/AAAA HH:MM.');
      return;
    }

    setSalvando(true);
    try {
      const token = await AsyncStorage.getItem('@rotasdf_token');
      const dados = {
        tipo,
        titulo: descricao.trim().slice(0, 60),
        descricao,
        data_inicio: dataInicio.toISOString(),
        data_fim: dataFim.toISOString(),
        linhas: selecionadas,
        paradas: paradasSelecionadas.map((p) => p.id),
      };
      if (alertaEdicao) {
        await editarAlerta(token, alertaEdicao.id, dados);
      } else {
        await criarAlerta(token, dados);
      }
      Alert.alert('Pronto', alertaEdicao ? 'Alerta atualizado.' : 'Alerta criado.');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Erro', error?.response?.data?.detalhes || 'Não foi possível salvar o alerta.');
    } finally {
      setSalvando(false);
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
      contentContainerStyle={{ padding: 20 }}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={[styles.label, { color: tema.cores.textoSecundario }]}>Tipo</Text>
      <View style={styles.chips}>
        {TIPOS.map((t) => {
          const ativo = tipo === t.valor;
          return (
            <TouchableOpacity
              key={t.valor}
              style={[
                styles.chip,
                {
                  backgroundColor: ativo ? tema.cores.primaria : tema.cores.pill,
                  borderColor: ativo ? tema.cores.primaria : tema.cores.borda,
                },
              ]}
              onPress={() => setTipo(t.valor)}
            >
              <Text
                style={[
                  styles.chipTexto,
                  { color: ativo ? tema.cores.primariaTextoNoBotao : tema.cores.textoSecundario },
                  ativo && { fontWeight: '700' },
                ]}
              >
                {t.rotulo}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={[styles.label, { color: tema.cores.textoSecundario }]}>Descrição</Text>
      <TextInput
        style={[...estiloInput, { height: 90, textAlignVertical: 'top' }]}
        value={descricao}
        onChangeText={setDescricao}
        multiline
        placeholder="O que os passageiros precisam saber?"
        placeholderTextColor={tema.cores.textoSecundario}
      />

      <Text style={[styles.label, { color: tema.cores.textoSecundario }]}>Início (DD/MM/AAAA HH:MM)</Text>
      <TextInput style={estiloInput} value={inicio} onChangeText={setInicio} />

      <Text style={[styles.label, { color: tema.cores.textoSecundario }]}>Fim (DD/MM/AAAA HH:MM)</Text>
      <TextInput style={estiloInput} value={fim} onChangeText={setFim} />

      <Text style={[styles.label, { color: tema.cores.textoSecundario }]}>Linhas afetadas</Text>
      <View style={styles.chips}>
        {selecionadas.map((id) => (
          <TouchableOpacity
            key={id}
            style={[styles.chip, { backgroundColor: tema.cores.primaria, borderColor: tema.cores.primaria }]}
            onPress={() => removerLinha(id)}
          >
            <Text style={{ color: tema.cores.primariaTextoNoBotao, fontWeight: '700' }}>{id}  ✕</Text>
          </TouchableOpacity>
        ))}
      </View>
      <TextInput
        style={estiloInput}
        value={busca}
        onChangeText={setBusca}
        placeholder="Buscar linha por número ou nome"
        placeholderTextColor={tema.cores.textoSecundario}
      />
      {resultados.map((linha) => (
        <TouchableOpacity
          key={linha.id}
          style={[
            styles.resultado,
            { backgroundColor: tema.cores.superficie, borderBottomColor: tema.cores.divisor },
          ]}
          onPress={() => adicionarLinha(linha)}
        >
          <Text style={[styles.resultadoTexto, { color: tema.cores.textoPrincipal }]}>
            {linha.codigo} - {linha.nome}
          </Text>
        </TouchableOpacity>
      ))}

      <Text style={[styles.label, { color: tema.cores.textoSecundario }]}>Paradas afetadas</Text>
      <View style={styles.chips}>
        {paradasSelecionadas.map((p) => (
          <TouchableOpacity
            key={p.id}
            style={[styles.chip, { backgroundColor: tema.cores.primaria, borderColor: tema.cores.primaria }]}
            onPress={() => removerParada(p.id)}
          >
            <Text style={{ color: tema.cores.primariaTextoNoBotao, fontWeight: '700' }} numberOfLines={1}>
              {p.nome}  ✕
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <TextInput
        style={estiloInput}
        value={buscaParada}
        onChangeText={setBuscaParada}
        placeholder="Buscar parada pelo nome (mín. 2 letras)"
        placeholderTextColor={tema.cores.textoSecundario}
      />
      {paradasEncontradas.map((parada) => (
        <TouchableOpacity
          key={parada.id}
          style={[
            styles.resultado,
            { backgroundColor: tema.cores.superficie, borderBottomColor: tema.cores.divisor },
          ]}
          onPress={() => adicionarParada(parada)}
        >
          <Text style={[styles.resultadoTexto, { color: tema.cores.textoPrincipal }]}>
            {parada.nome}
          </Text>
        </TouchableOpacity>
      ))}

      <TouchableOpacity
        style={[styles.botaoSalvar, { backgroundColor: tema.cores.primaria }]}
        onPress={salvar}
        disabled={salvando}
      >
        <Text style={[styles.botaoSalvarTexto, { color: tema.cores.primariaTextoNoBotao }]}>
          {salvando ? 'Salvando...' : alertaEdicao ? 'Salvar alterações' : 'Criar alerta'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  label: { fontSize: 13, fontWeight: '700', marginBottom: 6, marginTop: 16 },
  input: { borderRadius: 12, borderWidth: 1, padding: 13, fontSize: 15 },
  chips: { flexDirection: 'row', flexWrap: 'wrap' },
  chip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1, marginRight: 8, marginBottom: 8, maxWidth: '100%' },
  chipTexto: { fontSize: 13, fontWeight: '600' },
  resultado: { padding: 12, borderBottomWidth: 1 },
  resultadoTexto: { fontSize: 14 },
  botaoSalvar: { borderRadius: 12, padding: 15, alignItems: 'center', marginTop: 28 },
  botaoSalvarTexto: { fontSize: 16, fontWeight: '700' },
});
