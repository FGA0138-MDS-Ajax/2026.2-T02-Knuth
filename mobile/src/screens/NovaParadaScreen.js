import React, { useState, useEffect } from 'react';
import { Text, TextInput, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { criarParada, editarParada } from '../services/api';
import { mostrarAviso } from '../utils/dialogos';
import { useTema } from '../theme';

const paraTexto = (valor) => (valor === null || valor === undefined ? '' : String(valor));

export default function NovaParadaScreen({ navigation, route }) {
  const { tema } = useTema();
  const paradaEdicao = route?.params?.parada;

  const [codigo, setCodigo] = useState(paraTexto(paradaEdicao?.codigo || paradaEdicao?.id));
  const [nome, setNome] = useState(paraTexto(paradaEdicao?.nome));
  const [latitude, setLatitude] = useState(paraTexto(paradaEdicao?.latitude));
  const [longitude, setLongitude] = useState(paraTexto(paradaEdicao?.longitude));
  const [tipo, setTipo] = useState(paraTexto(paradaEdicao?.tipo));
  const [estrutura, setEstrutura] = useState(paraTexto(paradaEdicao?.estrutura));
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    navigation.setOptions({ title: paradaEdicao ? 'Editar parada' : 'Nova parada' });
  }, [navigation, paradaEdicao]);

  const salvar = async () => {
    setSalvando(true);
    try {
      const token = await AsyncStorage.getItem('@rotasdf_token');
      const dados = { nome, latitude, longitude, tipo, estrutura };
      if (paradaEdicao) {
        await editarParada(token, paradaEdicao.id, dados);
      } else {
        await criarParada(token, { codigo, ...dados });
      }
      mostrarAviso('Pronto', paradaEdicao ? 'Parada atualizada.' : 'Parada criada.');
      navigation.goBack();
    } catch (error) {
      mostrarAviso('Erro', error?.response?.data?.detalhes || 'Não foi possível salvar a parada.');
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

  const campos = [
    { rotulo: 'Nome', valor: nome, set: setNome, placeholder: 'Ex.: Rodoviária do Plano Piloto' },
    { rotulo: 'Latitude', valor: latitude, set: setLatitude, placeholder: 'Ex.: -15.7942' },
    { rotulo: 'Longitude', valor: longitude, set: setLongitude, placeholder: 'Ex.: -47.8822' },
    { rotulo: 'Tipo', valor: tipo, set: setTipo, placeholder: 'Ex.: Placa' },
    { rotulo: 'Estrutura', valor: estrutura, set: setEstrutura, placeholder: 'Ex.: ACOSTAMENTO OU BAIA' },
  ];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: tema.cores.fundo }]}
      contentContainerStyle={{ padding: 20 }}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={[styles.label, { color: tema.cores.textoSecundario }]}>Código</Text>
      <TextInput
        style={[
          ...estiloInput,
          paradaEdicao && {
            backgroundColor: tema.cores.pill,
            color: tema.cores.textoSecundario,
          },
        ]}
        value={codigo}
        onChangeText={setCodigo}
        editable={!paradaEdicao}
        placeholder="Ex.: 3369"
        placeholderTextColor={tema.cores.textoSecundario}
      />
      {paradaEdicao && (
        <Text style={[styles.aviso, { color: tema.cores.textoSecundario }]}>
          O código identifica a parada e não pode ser alterado.
        </Text>
      )}

      {campos.map((campo) => (
        <React.Fragment key={campo.rotulo}>
          <Text style={[styles.label, { color: tema.cores.textoSecundario }]}>{campo.rotulo}</Text>
          <TextInput
            style={estiloInput}
            value={campo.valor}
            onChangeText={campo.set}
            placeholder={campo.placeholder}
            placeholderTextColor={tema.cores.textoSecundario}
          />
        </React.Fragment>
      ))}

      <TouchableOpacity
        style={[styles.botaoSalvar, { backgroundColor: tema.cores.primaria }]}
        onPress={salvar}
        disabled={salvando}
      >
        <Text style={[styles.botaoSalvarTexto, { color: tema.cores.primariaTextoNoBotao }]}>
          {salvando ? 'Salvando...' : paradaEdicao ? 'Salvar alterações' : 'Criar parada'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  label: { fontSize: 13, fontWeight: '700', marginBottom: 6, marginTop: 14 },
  input: { borderRadius: 12, borderWidth: 1, padding: 13, fontSize: 15 },
  aviso: { fontSize: 12, marginTop: 6 },
  botaoSalvar: { borderRadius: 12, padding: 15, alignItems: 'center', marginTop: 26 },
  botaoSalvarTexto: { fontSize: 16, fontWeight: '700' },
});
