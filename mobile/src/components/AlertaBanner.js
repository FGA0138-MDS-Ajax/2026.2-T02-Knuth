import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { TEMA_CLARO, useTema } from '../theme';

export const TIPO_ALERTA_CONFIG = {
  DESVIO: TEMA_CLARO.alertas.DESVIO,
  SUSPENSAO: TEMA_CLARO.alertas.SUSPENSAO,
  PARALISACAO: TEMA_CLARO.alertas.PARALISACAO,
  ALTERACAO_HORARIO: TEMA_CLARO.alertas.ALTERACAO_HORARIO,
};

export function obterConfigAlerta(tipo, alertasTema = null) {
  const mapa = alertasTema || TIPO_ALERTA_CONFIG;
  return mapa[tipo] || mapa.PADRAO || TEMA_CLARO.alertas.PADRAO;
}

export function AlertaBadge({ alertas = [], afetadaPorAlerta = false, textoPadrao = 'Alerta ativo' }) {
  const { tema } = useTema();
  const lista = Array.isArray(alertas) ? alertas : [];
  if (!afetadaPorAlerta && lista.length === 0) {
    return null;
  }

  const principal = lista[0];
  const config = obterConfigAlerta(principal?.tipo, tema.alertas);

  let texto = textoPadrao;
  if (lista.length === 1) {
    texto = `Alerta: ${config.rotulo}`;
  } else if (lista.length > 1) {
    texto = `${lista.length} alertas ativos`;
  }

  return (
    <View
      style={[styles.badge, { backgroundColor: config.badgeFundo, borderColor: config.borda }]}
      accessibilityRole="alert"
    >
      <Text style={[styles.badgeTexto, { color: config.cor }]}>⚠ {texto}</Text>
    </View>
  );
}

export default function AlertaBanner({
  alertas = [],
  afetadaPorAlerta = false,
  titulo,
  compacto = false,
  onPress,
}) {
  const { tema } = useTema();
  const lista = Array.isArray(alertas) ? alertas : [];
  if (!afetadaPorAlerta && lista.length === 0) {
    return null;
  }

  const principal = lista[0];
  const config = obterConfigAlerta(principal?.tipo, tema.alertas);
  const cabecalhoTexto =
    titulo ||
    (lista.length > 1 ? `${lista.length} alertas vigentes` : 'Alerta vigente');

  const conteudo = (
    <View
      style={[
        styles.banner,
        compacto && styles.bannerCompacto,
        { backgroundColor: config.fundo, borderColor: config.borda },
      ]}
      accessibilityRole="alert"
    >
      <View style={styles.bannerHeader}>
        <Text style={[styles.bannerTitulo, { color: config.cor }]}>⚠ {cabecalhoTexto}</Text>
        {onPress ? (
          <Text style={[styles.verDetalhes, { color: config.cor }]}>Ver detalhes ›</Text>
        ) : null}
      </View>

      {lista.length > 0 ? (
        lista.map((alerta, idx) => {
          const itemConfig = obterConfigAlerta(alerta.tipo, tema.alertas);
          return (
            <View key={alerta.id !== undefined ? String(alerta.id) : String(idx)} style={styles.alertaItem}>
              <Text style={[styles.itemTipo, { color: itemConfig.cor }]}>
                {itemConfig.rotulo}
                {alerta.titulo ? ` — ${alerta.titulo}` : ''}
              </Text>
              {alerta.descricao ? (
                <Text
                  style={[styles.itemDescricao, { color: tema.cores.textoSecundario }]}
                  numberOfLines={compacto ? 2 : 4}
                >
                  {alerta.descricao}
                </Text>
              ) : null}
            </View>
          );
        })
      ) : (
        <Text style={[styles.itemDescricao, { color: tema.cores.textoSecundario }]}>
          Este item possui alertas vigentes no serviço. Consulte a área de alertas para mais detalhes.
        </Text>
      )}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
        {conteudo}
      </TouchableOpacity>
    );
  }

  return conteudo;
}

const styles = StyleSheet.create({
  banner: {
    borderRadius: 12,
    borderWidth: 1,
    borderLeftWidth: 4,
    padding: 12,
    marginBottom: 14,
  },
  bannerCompacto: {
    padding: 10,
    marginTop: 8,
    marginBottom: 8,
  },
  bannerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  bannerTitulo: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  verDetalhes: {
    fontSize: 12,
    fontWeight: '600',
  },
  alertaItem: {
    marginTop: 4,
  },
  itemTipo: {
    fontSize: 13,
    fontWeight: '700',
  },
  itemDescricao: {
    fontSize: 13,
    marginTop: 2,
    lineHeight: 18,
  },
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    borderWidth: 1,
    paddingVertical: 2,
    paddingHorizontal: 8,
    marginTop: 4,
  },
  badgeTexto: {
    fontSize: 11,
    fontWeight: 'bold',
  },
});
