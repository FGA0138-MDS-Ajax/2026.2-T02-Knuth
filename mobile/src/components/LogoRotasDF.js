import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTema } from '../theme';

const TAMANHOS = {
  mini: { escala: 0.72, texto: 14, tagTexto: 10, tagPadH: 5, tagPadV: 2, gap: 6 },
  pequeno: { escala: 0.92, texto: 18, tagTexto: 11, tagPadH: 6, tagPadV: 2, gap: 7 },
  medio: { escala: 1.2, texto: 24, tagTexto: 14, tagPadH: 8, tagPadV: 3, gap: 8 },
  grande: { escala: 1.5, texto: 30, tagTexto: 17, tagPadH: 10, tagPadV: 4, gap: 10 },
};

/**
 * Marca oficial RotasDF inspirada no símbolo Nómada (Trajeto Duplo em S).
 */
export default function LogoRotasDF({
  tamanho = 'medio',
  variante = 'padrao',
  somenteSimbolo = false,
  mostrarSubtitulo = false,
  centralizado = false,
}) {
  const { tema } = useTema();
  const cfg = TAMANHOS[tamanho] || TAMANHOS.medio;
  const emShell = variante === 'shell';

  const corPrimaria = emShell ? '#FFFFFF' : tema.cores.primaria;
  const corAcento = emShell ? '#6EE7B7' : tema.cores.secundaria;
  const corTexto = emShell ? tema.cores.shellTexto : tema.cores.textoPrincipal;
  const corTagBg = emShell ? '#FFFFFF' : tema.cores.primaria;
  const corTagTexto = emShell ? tema.cores.shell : '#FFFFFF';
  const corSubtitulo = emShell ? tema.cores.shellSubtitulo : tema.cores.textoSecundario;

  const k = cfg.escala;
  const traco = Math.max(2.6, Math.round(3.8 * k * 10) / 10);
  const vao = Math.max(2.6, Math.round(3.4 * k * 10) / 10);
  const arcoW = 2 * traco + vao;
  const arcoH = Math.round(16.5 * k);
  const caixaW = arcoW + traco + vao;
  const caixaH = Math.round(21.5 * k);

  return (
    <View testID="logo-rotasdf" style={[styles.wrapper, centralizado && styles.centralizado]}>
      <View style={[styles.linhaLogo, { gap: cfg.gap }]}>
        <View
          accessibilityLabel="Símbolo RotasDF"
          style={[styles.simboloCaixa, { width: caixaW, height: caixaH }]}
        >
          {/* Arco de saída (Origem -> Curva Superior) */}
          <View
            style={[
              styles.arcoSuperior,
              {
                width: arcoW,
                height: arcoH,
                borderColor: corPrimaria,
                borderTopWidth: traco,
                borderLeftWidth: traco,
                borderRightWidth: traco,
                borderTopLeftRadius: arcoW / 2,
                borderTopRightRadius: arcoW / 2,
              },
            ]}
          />
          <View
            style={[
              styles.pontaRedonda,
              {
                width: traco,
                height: traco,
                borderRadius: traco / 2,
                backgroundColor: corPrimaria,
                left: 0,
                top: arcoH - traco / 2,
              },
            ]}
          />

          {/* Arco de chegada (Curva Inferior -> Destino) */}
          <View
            style={[
              styles.arcoInferior,
              {
                left: traco + vao,
                width: arcoW,
                height: arcoH,
                borderColor: corAcento,
                borderBottomWidth: traco,
                borderLeftWidth: traco,
                borderRightWidth: traco,
                borderBottomLeftRadius: arcoW / 2,
                borderBottomRightRadius: arcoW / 2,
              },
            ]}
          />
          <View
            style={[
              styles.pontaRedonda,
              {
                width: traco,
                height: traco,
                borderRadius: traco / 2,
                backgroundColor: corAcento,
                right: 0,
                bottom: arcoH - traco / 2,
              },
            ]}
          />
        </View>

        {!somenteSimbolo ? (
          <View style={styles.wordmark}>
            <Text style={[styles.rotasTexto, { fontSize: cfg.texto, color: corTexto }]}>
              Rotas
            </Text>
            <View
              style={[
                styles.dfBadge,
                {
                  backgroundColor: corTagBg,
                  paddingHorizontal: cfg.tagPadH,
                  paddingVertical: cfg.tagPadV,
                  borderRadius: Math.max(4, Math.round(cfg.tagTexto * 0.42)),
                },
              ]}
            >
              <Text style={[styles.dfTexto, { fontSize: cfg.tagTexto, color: corTagTexto }]}>
                DF
              </Text>
            </View>
          </View>
        ) : null}
      </View>

      {mostrarSubtitulo && !somenteSimbolo ? (
        <Text style={[styles.subtitulo, { color: corSubtitulo }]}>
          Mobilidade no Distrito Federal
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'flex-start',
  },
  centralizado: {
    alignItems: 'center',
  },
  linhaLogo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  simboloCaixa: {
    position: 'relative',
  },
  arcoSuperior: {
    position: 'absolute',
    top: 0,
    left: 0,
    borderBottomWidth: 0,
  },
  arcoInferior: {
    position: 'absolute',
    bottom: 0,
    borderTopWidth: 0,
  },
  pontaRedonda: {
    position: 'absolute',
  },
  wordmark: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  rotasTexto: {
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  dfBadge: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  dfTexto: {
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    letterSpacing: 0.4,
  },
  subtitulo: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 6,
  },
});
