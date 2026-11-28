import React, { useState, useEffect } from 'react';
import { Text, TextInput, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { criarLinha, editarLinha } from '../services/api';
import { mostrarAviso } from '../utils/dialogos';
import { useTema } from '../theme';

const paraTexto = (valor) => (valor === null || valor === undefined ? '' : String(valor));

export default function NovaLinhaScreen({ navigation, route }) {
  const { tema } = useTema();
  const linhaEdicao = route?.params?.linha;

  const [codigo, setCodigo] = useState(paraTexto(linhaEdicao?.codigo));
  const [nome, setNome] = useState(paraTexto(linhaEdicao?.nome));
  const [cor, setCor] = useState(paraTexto(linhaEdicao?.cor));
  const [tarifa, setTarifa] = useState(paraTexto(linhaEdicao?.tarifa));
  const [faixaTarifaria, setFaixaTarifaria] = useState(paraTexto(linhaEdicao?.faixa_tarifaria));
  const [operadora, setOperadora] = useState(paraTexto(linhaEdicao?.operadora));
  const [extensao, setExtensao] = useState(paraTexto(linhaEdicao?.extensao_km));
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    navigation.setOptions({ title: linhaEdicao ? 'Editar linha' : 'Nova linha' });
  }, [navigation, linhaEdicao]);

  const salvar = async () => {
    setSalvando(true);
    try {
      const token = await AsyncStorage.getItem('@rotasdf_token');
      const dados = {
        nome,
        cor,
        tarifa,
        faixa_tarifaria: faixaTarifaria,
        operadora,
        extensao_km: extensao,
      };
      if (linhaEdicao) {
        await editarLinha(token, linhaEdicao.id, dados);
      } else {
        await criarLinha(token, { codigo, ...dados });
      }
      mostrarAviso('Pronto', linhaEdicao ? 'Linha atualizada.' : 'Linha criada.');
      navigation.goBack();
    } catch (error) {
      mostrarAviso('Erro', error?.response?.data?.detalhes || 'Não foi possível salvar a linha.');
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
    { rotulo: 'Nome', valor: nome, set: setNome, placeholder: 'Ex.: Rodoviária do Plano Piloto/W3 Sul' },
    { rotulo: 'Cor (#RRGGBB)', valor: cor, set: setCor, placeholder: 'Ex.: #006666' },
    { rotulo: 'Tarifa (R$)', valor: tarifa, set: setTarifa, placeholder: 'Ex.: 5,50', tipo: 'decimal-pad' },
    { rotulo: 'Faixa tarifária', valor: faixaTarifaria, set: setFaixaTarifaria, placeholder: 'Ex.: METROPOLITANA 1' },
    { rotulo: 'Operadora', valor: operadora, set: setOperadora, placeholder: 'Ex.: Urbi · Bacia 03' },
    { rotulo: 'Extensão (km)', valor: extensao, set: setExtensao, placeholder: 'Ex.: 28,5', tipo: 'decimal-pad' },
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
          linhaEdicao && {
            backgroundColor: tema.cores.pill,
            color: tema.cores.textoSecundario,
          },
        ]}
        value={codigo}
        onChangeText={setCodigo}
        editable={!linhaEdicao}
        placeholder="Ex.: 0.110"
        placeholderTextColor={tema.cores.textoSecundario}
      />
      {linhaEdicao && (
        <Text style={[styles.aviso, { color: tema.cores.textoSecundario }]}>
          O código identifica a linha e não pode ser alterado.
        </Text>
      )}

      {campos.map((campo) => (
        <React.Fragment key={campo.rotulo}>
          <Text style={[styles.label, { color: tema.cores.textoSecundario }]}>{campo.rotulo}</Text>
          <TextInput
            style={estiloInput}
            value={campo.valor}
            onChangeText={campo.set}
            keyboardType={campo.tipo}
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
          {salvando ? 'Salvando...' : linhaEdicao ? 'Salvar alterações' : 'Criar linha'}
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
