import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { confirmarAcao, mostrarAviso } from '../utils/dialogos';
import LogoRotasDF from './LogoRotasDF';
import MotivoAzulejo from './MotivoAzulejo';
import { useTema } from '../theme';

function obterAsyncStorage() {
  try {
    const modulo = require('@react-native-async-storage/async-storage');
    return modulo?.default || modulo || null;
  } catch {
    return null;
  }
}

export default function MenuLateralConfiguracoes({ visivel, aoFechar, navigation }) {
  const { tema, modo, alternarTema } = useTema();
  const [usuario, setUsuario] = useState(null);

  useEffect(() => {
    if (!visivel) return;
    let ativo = true;

    async function carregarUsuario() {
      try {
        const storage = obterAsyncStorage();
        const salvo = await storage?.getItem?.('@rotasdf_usuario');
        if (ativo) {
          setUsuario(salvo ? JSON.parse(salvo) : null);
        }
      } catch {
        if (ativo) setUsuario(null);
      }
    }

    carregarUsuario();
    return () => {
      ativo = false;
    };
  }, [visivel]);

  const navegarPara = (rota) => {
    aoFechar();
    navigation.navigate(rota);
  };

  const limparHistorico = async () => {
    try {
      const storage = obterAsyncStorage();
      await storage?.removeItem?.('@rotasdf_buscas_recentes');
      mostrarAviso('Sucesso', 'Histórico de buscas limpo!');
    } catch (error) {
      console.error(error);
    }
  };

  const executarLogout = async () => {
    try {
      const storage = obterAsyncStorage();
      await storage?.removeItem?.('@rotasdf_token');
      await storage?.removeItem?.('@rotasdf_usuario');
      setUsuario(null);
      aoFechar();
    } catch (error) {
      console.error(error);
    }
  };

  const sair = () => {
    confirmarAcao(
      'Sair',
      'Deseja realmente sair da conta?',
      'Sair',
      executarLogout
    );
  };

  const divisor = { borderBottomWidth: 1, borderBottomColor: tema.cores.divisor };

  return (
    <Modal visible={visivel} transparent animationType="fade" onRequestClose={aoFechar}>
      <View style={styles.overlayContainer}>
        <View
          style={[
            styles.painel,
            {
              backgroundColor: tema.cores.gaveta,
              borderRightColor: tema.cores.borda,
            },
          ]}
        >
          <View style={[styles.topo, { backgroundColor: tema.cores.shell }]}>
            <MotivoAzulejo tamanho={44} style={styles.azulejoDecorativo} />

            <View style={styles.marcaLinha}>
              <LogoRotasDF tamanho="pequeno" variante="shell" />
              <TouchableOpacity
                accessibilityLabel="Fechar menu"
                style={styles.botaoFechar}
                onPress={aoFechar}
              >
                <Ionicons name="close" size={22} color={tema.cores.shellTexto} />
              </TouchableOpacity>
            </View>

            <View style={styles.perfilLinha}>
              <Ionicons
                name={usuario ? 'person-circle' : 'person-circle-outline'}
                size={42}
                color={tema.cores.shellTexto}
              />
              <View style={styles.perfilTextos}>
                <Text style={[styles.nome, { color: tema.cores.shellTexto }]} numberOfLines={1}>
                  {usuario ? usuario.nome : 'Passageiro Anônimo'}
                </Text>
                <Text style={[styles.email, { color: tema.cores.shellSubtitulo }]} numberOfLines={1}>
                  {usuario ? usuario.email : 'Você não está logado'}
                </Text>
              </View>
            </View>

            {!usuario && (
              <TouchableOpacity
                style={[styles.botaoLogin, { backgroundColor: '#FFFFFF' }]}
                onPress={() => navegarPara('Login')}
              >
                <Text style={[styles.botaoLoginTexto, { color: tema.cores.shell }]}>
                  Fazer Login
                </Text>
              </TouchableOpacity>
            )}
          </View>

          <ScrollView style={styles.lista} contentContainerStyle={styles.listaConteudo}>
            <TouchableOpacity style={[styles.opcaoItem, divisor]} onPress={alternarTema}>
              <Ionicons
                name={modo === 'CLARO' ? 'sunny-outline' : 'moon-outline'}
                size={20}
                color={tema.cores.primariaViva}
              />
              <Text style={[styles.opcaoTexto, { color: tema.cores.textoPrincipal }]}>
                Tema do aplicativo
              </Text>
              <View
                style={[
                  styles.temaBadge,
                  { backgroundColor: tema.cores.pill, borderColor: tema.cores.borda },
                ]}
              >
                <Text style={[styles.temaBadgeTexto, { color: tema.cores.primariaSuaveTexto }]}>
                  {modo === 'CLARO' ? 'Claro' : 'Escuro'}
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.opcaoItem, divisor]}
              onPress={() => navegarPara('Favoritos')}
            >
              <Ionicons name="star-outline" size={20} color={tema.cores.favoritoOuro} />
              <Text style={[styles.opcaoTexto, { color: tema.cores.textoPrincipal }]}>
                Meus favoritos
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.opcaoItem, divisor]}
              onPress={() => navegarPara('Alertas')}
            >
              <Ionicons name="warning-outline" size={20} color={tema.cores.textoSecundario} />
              <Text style={[styles.opcaoTexto, { color: tema.cores.textoPrincipal }]}>
                Alertas de serviço
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.opcaoItem, divisor]}
              onPress={() => navegarPara('ReportarDivergencia')}
            >
              <Ionicons name="flag-outline" size={20} color={tema.cores.textoSecundario} />
              <Text style={[styles.opcaoTexto, { color: tema.cores.textoPrincipal }]}>
                Reportar divergência
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.opcaoItem, divisor]} onPress={limparHistorico}>
              <Ionicons name="trash-outline" size={20} color={tema.cores.textoSecundario} />
              <Text style={[styles.opcaoTexto, { color: tema.cores.textoPrincipal }]}>
                Limpar histórico de buscas
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.opcaoItem, usuario && divisor]}
              onPress={() => navegarPara('Admin')}
            >
              <Ionicons
                name="shield-checkmark-outline"
                size={20}
                color={tema.cores.textoSecundario}
              />
              <Text style={[styles.opcaoTexto, { color: tema.cores.textoPrincipal }]}>
                Área do administrador
              </Text>
            </TouchableOpacity>

            {usuario && usuario.tipo !== 'ADMIN' && (
              <TouchableOpacity
                style={[styles.opcaoItem, divisor]}
                onPress={() => navegarPara('ExcluirConta')}
              >
                <Ionicons
                  name="person-remove-outline"
                  size={20}
                  color={tema.cores.textoSecundario}
                />
                <Text style={[styles.opcaoTexto, { color: tema.cores.textoPrincipal }]}>
                  Excluir minha conta
                </Text>
              </TouchableOpacity>
            )}

            {usuario && (
              <TouchableOpacity style={styles.opcaoItem} onPress={sair}>
                <Ionicons name="log-out-outline" size={20} color={tema.cores.perigoTexto} />
                <Text style={[styles.opcaoTexto, { color: tema.cores.perigoTexto }]}>
                  Sair da conta
                </Text>
              </TouchableOpacity>
            )}
          </ScrollView>
        </View>

        <Pressable
          accessibilityLabel="Fechar menu lateral"
          style={styles.backdrop}
          onPress={aoFechar}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlayContainer: {
    flex: 1,
    flexDirection: 'row',
  },
  painel: {
    width: '68%',
    minWidth: 260,
    maxWidth: 340,
    height: '100%',
    borderRightWidth: 1,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },
  topo: {
    position: 'relative',
    paddingTop: 42,
    paddingHorizontal: 18,
    paddingBottom: 16,
    overflow: 'hidden',
  },
  azulejoDecorativo: {
    position: 'absolute',
    top: 0,
    right: 0,
  },
  marcaLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  botaoFechar: {
    padding: 4,
  },
  perfilLinha: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  perfilTextos: {
    flex: 1,
    marginLeft: 10,
  },
  nome: {
    fontSize: 16,
    fontWeight: '700',
  },
  email: {
    fontSize: 12,
    marginTop: 2,
  },
  botaoLogin: {
    marginTop: 12,
    paddingVertical: 9,
    borderRadius: 999,
    alignItems: 'center',
  },
  botaoLoginTexto: {
    fontSize: 14,
    fontWeight: '700',
  },
  lista: {
    flex: 1,
  },
  listaConteudo: {
    paddingHorizontal: 18,
    paddingVertical: 8,
  },
  opcaoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
  },
  opcaoTexto: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 12,
  },
  temaBadge: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  temaBadgeTexto: {
    fontSize: 11,
    fontWeight: '700',
  },
});
