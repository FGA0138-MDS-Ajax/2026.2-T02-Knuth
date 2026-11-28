import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { obterCorLinha } from '../utils/formatarMetadadosLinha';
import { useTema } from '../theme';

function rotuloCompactoSegmento(etapa, isOnibus) {
  if (isOnibus && etapa?.linhaCodigo) {
    return etapa.linhaCodigo;
  }
  const mins = Number(etapa?.duracaoMinutos);
  if (Number.isFinite(mins) && mins > 0) {
    return `${Math.round(mins)}m`;
  }
  return 'A pé';
}

/**
 * Barra Proporcional de Viagem: representa visualmente o peso de cada trecho (a pé vs ônibus)
 * em um único olhar rápido sob sol ou baixa luz.
 */
export default function BarraProporcionalViagem({ etapas = [], duracaoTotal = 0 }) {
  const { tema } = useTema();

  if (!Array.isArray(etapas) || etapas.length === 0) {
    return null;
  }

  const segmentos = etapas.slice(0, 5);
  const somaEtapas = segmentos.reduce(
    (acc, etapa) => acc + Math.max(2, Number(etapa?.duracaoMinutos) || 3),
    0
  );
  const baseTotal = Math.max(somaEtapas, Number(duracaoTotal) || 0, 1);

  return (
    <View testID="barra-proporcional-viagem" style={styles.container}>
      <View style={styles.barraRow}>
        {segmentos.map((etapa, idx) => {
          const isOnibus = etapa?.tipo === 'ONIBUS';
          const mins = Math.max(2, Number(etapa?.duracaoMinutos) || 3);
          const flexPeso = Math.max(1, Math.round((mins / baseTotal) * 100));
          const corOnibus = obterCorLinha(etapa?.cor, etapa?.operadora);

          return (
            <View
              key={`${etapa?.ordem || idx}-${idx}`}
              style={[styles.segmentoWrapper, { flex: flexPeso }]}
            >
              <View
                style={[
                  styles.segmentoBarra,
                  isOnibus
                    ? { backgroundColor: corOnibus, height: 8 }
                    : {
                        backgroundColor: tema.cores.pill,
                        borderColor: tema.cores.borda,
                        borderWidth: 1,
                        height: 6,
                      },
                ]}
              />
              <Text
                style={[
                  styles.segmentoLegenda,
                  { color: isOnibus ? tema.cores.textoSecundario : tema.cores.noCaminhada },
                ]}
                numberOfLines={1}
              >
                {rotuloCompactoSegmento(etapa, isOnibus)}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 10,
  },
  barraRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  segmentoWrapper: {
    minWidth: 26,
  },
  segmentoBarra: {
    borderRadius: 4,
    width: '100%',
  },
  segmentoLegenda: {
    fontSize: 10,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    marginTop: 4,
  },
});
