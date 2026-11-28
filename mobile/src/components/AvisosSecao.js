import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { getNotificacoes, marcarNotificacaoLida } from '../services/api';
import { useTema } from '../theme';

export default function AvisosSecao() {
  const { tema } = useTema();
  const [token, setToken] = useState(null);
  const [avisos, setAvisos] = useState([]);

  useEffect(() => {
    let ativo = true;

    const carregar = async () => {
      try {
        const modulo = require('@react-native-async-storage/async-storage');
        const AsyncStorage = modulo.default || modulo;
        const tokenSalvo = await AsyncStorage.getItem('@rotasdf_token');
        if (!tokenSalvo) {
          return;
        }
        const lista = await getNotificacoes(tokenSalvo);
        if (ativo) {
          setToken(tokenSalvo);
          setAvisos(lista);
        }
      } catch (erro) {
        if (ativo) {
          setAvisos([]);
        }
      }
    };

    carregar();
    return () => {
      ativo = false;
    };
  }, []);

  const marcarComoLida = async (aviso) => {
    if (aviso.lida) {
      return;
    }
    try {
      await marcarNotificacaoLida(token, aviso.id);
      setAvisos((atuais) =>
        atuais.map((item) => (item.id === aviso.id ? { ...item, lida: true } : item))
      );
    } catch (erro) {
      return;
    }
  };

  if (avisos.length === 0) {
    return null;
  }

  const naoLidas = avisos.filter((aviso) => !aviso.lida).length;

  return (
    <View style={styles.secao}>
      <View style={styles.titulo}>
        <Text style={[styles.tituloTexto, { color: tema.cores.textoPrincipal }]}>Avisos</Text>
        {naoLidas > 0 && (
          <Text
            style={[
              styles.contador,
              { backgroundColor: tema.cores.ambarDestaque, color: '#FFFFFF' },
            ]}
          >
            {naoLidas === 1 ? '1 novo' : `${naoLidas} novos`}
          </Text>
        )}
      </View>

      {avisos.map((aviso) => (
        <TouchableOpacity
          key={aviso.id}
          style={[
            styles.cartao,
            { backgroundColor: tema.cores.superficie, borderColor: tema.cores.borda },
            !aviso.lida && { borderLeftWidth: 4, borderLeftColor: tema.cores.ambarDestaque },
          ]}
          onPress={() => marcarComoLida(aviso)}
        >
          <Text
            style={[
              styles.cartaoTitulo,
              { color: tema.cores.textoPrincipal },
              !aviso.lida && styles.cartaoTituloNovo,
            ]}
          >
            {aviso.titulo}
          </Text>
          <Text style={[styles.cartaoResumo, { color: tema.cores.textoSecundario }]}>
            {aviso.resumo}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  secao: { marginBottom: 20 },
  titulo: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  tituloTexto: { fontSize: 18, fontWeight: 'bold', marginRight: 8 },
  contador: { fontSize: 12, fontWeight: '600', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  cartao: { padding: 12, borderRadius: 12, borderWidth: 1, marginBottom: 8 },
  cartaoTitulo: { fontSize: 14 },
  cartaoTituloNovo: { fontWeight: '700' },
  cartaoResumo: { fontSize: 12, marginTop: 2 }
});
