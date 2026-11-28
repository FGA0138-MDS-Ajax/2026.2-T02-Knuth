import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import { getHorarios } from '../services/api';
import AlertaBanner from '../components/AlertaBanner';
import {
  formatarExtensao,
  formatarOperadora,
  formatarTarifa,
  obterCorLinha,
} from '../utils/formatarMetadadosLinha';
import { useTema } from '../theme';

export default function HorariosScreen({ route, navigation }) {
  const { tema } = useTema();
  const { linhaId } = route?.params || { linhaId: 1 };
  const [dados, setDados] = useState(null);
  const [tipoDia, setTipoDia] = useState('DIA_UTIL');
  const [sentido, setSentido] = useState('IDA');
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function carregarHorarios() {
      try {
        const res = await getHorarios(linhaId);
        setDados(res);
      } catch (err) {
        console.error('Erro ao carregar horários:', err);
      } finally {
        setCarregando(false);
      }
    }
    carregarHorarios();
  }, [linhaId]);

  const horariosAtuais = dados?.quadroHorarios?.[sentido]?.[tipoDia] || [];
  const corLinha = obterCorLinha(dados?.cor, dados?.operadora);
  const tarifaTexto = formatarTarifa(dados?.tarifa);
  const extensaoTexto = formatarExtensao(dados?.extensaoKm);
  const operadoraTexto = formatarOperadora(dados?.operadora);
  const resumoMetadados = [tarifaTexto, dados?.faixaTarifaria, extensaoTexto]
    .filter(Boolean)
    .join(' • ');

  if (carregando) {
    return (
      <View style={[styles.containerCentered, { backgroundColor: tema.cores.fundo }]}>
        <ActivityIndicator size="large" color={tema.cores.primariaViva} />
        <Text style={{ color: tema.cores.textoSecundario, marginTop: 10 }}>
          Carregando horários...
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: tema.cores.fundo }]}>
      <View
        style={[
          styles.headerCard,
          { backgroundColor: tema.cores.superficie, borderColor: tema.cores.borda },
        ]}
      >
        <View style={[styles.filete, { backgroundColor: corLinha }]} />
        <View style={styles.headerConteudo}>
          <Text style={[styles.numeroLinha, { color: tema.cores.textoPrincipal }]}>
            {dados?.codigo || '---'}
          </Text>
          <Text style={[styles.nomeLinha, { color: tema.cores.textoSecundario }]}>
            {dados?.nome || 'Linha'}
          </Text>
          {resumoMetadados ? (
            <Text style={[styles.metadadosTexto, { color: tema.cores.primariaSuaveTexto }]}>
              {resumoMetadados}
            </Text>
          ) : null}
          {operadoraTexto ? (
            <Text style={[styles.operadoraTexto, { color: tema.cores.textoSecundario }]}>
              {operadoraTexto}
            </Text>
          ) : null}
        </View>
      </View>

      <AlertaBanner
        alertas={dados?.alertas}
        afetadaPorAlerta={Boolean(dados?.afetadaPorAlerta)}
        onPress={navigation ? () => navigation.navigate('Alertas') : undefined}
      />

      <View style={styles.acoesLinha}>
        <TouchableOpacity
          style={[
            styles.botaoItinerario,
            { backgroundColor: tema.cores.primariaSuave, borderColor: tema.cores.primaria },
          ]}
          onPress={() => navigation.navigate('Itinerario', { linhaId })}
        >
          <Text style={[styles.botaoItinerarioTexto, { color: tema.cores.primariaSuaveTexto }]}>
            Ver itinerário
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.botaoReportar,
            { backgroundColor: tema.cores.perigoFundo, borderColor: tema.cores.perigoBorda },
          ]}
          onPress={() =>
            navigation.navigate('ReportarDivergencia', {
              tipo: 'HORARIO',
              linhaId: dados?.codigo || String(linhaId),
            })
          }
        >
          <Text style={[styles.botaoReportarTexto, { color: tema.cores.perigoTexto }]}>
            Reportar divergência
          </Text>
        </TouchableOpacity>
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
              style={[
                styles.botaoSentido,
                ativo && { backgroundColor: tema.cores.superficieElevada },
              ]}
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

      <View style={styles.tabContainer}>
        {[
          { chave: 'DIA_UTIL', rotulo: 'Dias úteis' },
          { chave: 'SABADO', rotulo: 'Sábados' },
          { chave: 'DOMINGO_FERIADO', rotulo: 'Dom/Fer.' },
        ].map((aba) => {
          const ativa = tipoDia === aba.chave;
          return (
            <TouchableOpacity
              key={aba.chave}
              style={[
                styles.tab,
                {
                  backgroundColor: ativa ? tema.cores.primaria : tema.cores.pill,
                  borderColor: ativa ? tema.cores.primaria : tema.cores.borda,
                },
              ]}
              onPress={() => setTipoDia(aba.chave)}
            >
              <Text
                style={[
                  styles.tabTexto,
                  { color: ativa ? tema.cores.primariaTextoNoBotao : tema.cores.textoSecundario },
                ]}
              >
                {aba.rotulo}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {horariosAtuais.length === 0 ? (
        <Text style={[styles.textoVazio, { color: tema.cores.textoSecundario }]}>
          Nenhum horário encontrado para esta seleção.
        </Text>
      ) : (
        <FlatList
          data={horariosAtuais}
          keyExtractor={(item, index) => index.toString()}
          numColumns={3}
          renderItem={({ item }) => (
            <View
              style={[
                styles.horarioCard,
                { backgroundColor: tema.cores.superficie, borderColor: tema.cores.borda },
              ]}
            >
              <Text style={[styles.horarioTexto, { color: tema.cores.textoPrincipal }]}>
                {item}
              </Text>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  containerCentered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 14,
  },
  filete: { width: 5, alignSelf: 'stretch', borderRadius: 3, marginRight: 14 },
  headerConteudo: { flex: 1 },
  numeroLinha: { fontSize: 26, fontWeight: '700', fontVariant: ['tabular-nums'] },
  nomeLinha: { fontSize: 15, fontWeight: '600', marginTop: 2 },
  metadadosTexto: { fontSize: 12, fontWeight: '600', marginTop: 4 },
  operadoraTexto: { fontSize: 12, marginTop: 2 },
  acoesLinha: { flexDirection: 'row', justifyContent: 'center', gap: 10, marginBottom: 14, flexWrap: 'wrap' },
  botaoItinerario: { paddingVertical: 8, paddingHorizontal: 18, borderRadius: 999, borderWidth: 1 },
  botaoItinerarioTexto: { fontWeight: '700', fontSize: 13 },
  botaoReportar: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 999, borderWidth: 1 },
  botaoReportarTexto: { fontWeight: '700', fontSize: 13 },

  sentidoContainer: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    padding: 4,
    marginBottom: 14,
  },
  botaoSentido: { flex: 1, paddingVertical: 8, borderRadius: 9, alignItems: 'center' },
  textoSentido: { fontWeight: '700', fontSize: 14 },

  tabContainer: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, marginBottom: 14 },
  tab: { flex: 1, paddingVertical: 9, borderRadius: 999, borderWidth: 1, alignItems: 'center' },
  tabTexto: { fontWeight: '700', fontSize: 13 },

  textoVazio: { textAlign: 'center', marginTop: 20, fontSize: 15 },

  horarioCard: {
    flex: 1,
    margin: 4,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
  horarioTexto: { fontSize: 16, fontWeight: '700', fontVariant: ['tabular-nums'] },
});
