import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import {
  getTrajetos,
  getParadaProxima,
  buscarParadas,
  getBuscasRecentes,
  salvarBuscaRecente,
} from '../services/api';
import {
  listarTrajetosRecentes,
  salvarTrajetoRecenteLocal,
  mesclarTrajetosRecentes,
  obterUsuarioLogadoId,
} from '../utils/buscasRecentesStorage';
import AlertaBanner from '../components/AlertaBanner';
import FavoritoEstrela from '../components/FavoritoEstrela';
import FavoritosCarregador from '../components/FavoritosCarregador';
import RodapeNavegacao from '../components/RodapeNavegacao';
import {
  MODOS_HORARIO,
  OPCOES_MODO_HORARIO,
  ATALHOS_HORARIO,
  aplicarMascaraHorario,
  validarHorarioTexto,
  formatarResumoPlanejamento,
} from '../utils/planejamentoHorario';
import { useTema } from '../theme';

export default function BuscarTrajetoScreen({ route, navigation }) {
  const { tema } = useTema();
  const origemInicial = route?.params?.origem || '';
  const destinoInicial = route?.params?.destino || '';

  const [origem, setOrigem] = useState(origemInicial);
  const [editandoOrigem, setEditandoOrigem] = useState(false);
  const [paradaOrigemId, setParadaOrigemId] = useState(null);
  const [alertasOrigem, setAlertasOrigem] = useState([]);
  const [origemAfetadaPorAlerta, setOrigemAfetadaPorAlerta] = useState(false);
  const [destino, setDestino] = useState(destinoInicial);
  const [modoHorario, setModoHorario] = useState(MODOS_HORARIO.AGORA);
  const [horarioDesejado, setHorarioDesejado] = useState('');
  const [sugestoesOrigem, setSugestoesOrigem] = useState([]);
  const [sugestoesDestino, setSugestoesDestino] = useState([]);
  const [buscasRecentes, setBuscasRecentes] = useState([]);
  const [carregando, setCarregando] = useState(false);
  const [buscandoGps, setBuscandoGps] = useState(!origemInicial);
  const [erro, setErro] = useState('');

  const timerOrigemRef = useRef(null);
  const timerDestinoRef = useRef(null);

  const carregarBuscasRecentes = async () => {
    const locais = await listarTrajetosRecentes();
    setBuscasRecentes(locais);

    if (typeof getBuscasRecentes !== 'function') {
      return;
    }

    try {
      const usuarioId = await obterUsuarioLogadoId();
      if (usuarioId !== null) {
        const remotas = await getBuscasRecentes(usuarioId, 5);
        if (Array.isArray(remotas) && remotas.length > 0) {
          setBuscasRecentes(mesclarTrajetosRecentes(locais, remotas, 5));
        }
      }
    } catch (_err) {
      // Mantém histórico local em caso de erro de rede
    }
  };

  useEffect(() => {
    carregarBuscasRecentes();
    const removerListener = navigation?.addListener?.('focus', carregarBuscasRecentes);
    return () => {
      if (typeof removerListener === 'function') removerListener();
      if (timerOrigemRef.current) clearTimeout(timerOrigemRef.current);
      if (timerDestinoRef.current) clearTimeout(timerDestinoRef.current);
    };
  }, [navigation]);

  useEffect(() => {
    if (origemInicial) {
      setOrigem(origemInicial);
      setParadaOrigemId(null);
      setBuscandoGps(false);
      setEditandoOrigem(false);
      if (destinoInicial) {
        setDestino(destinoInicial);
      }
      return;
    }
    buscarLocalizacao();
  }, [origemInicial, destinoInicial]);

  const consultarSugestoes = (texto, setSugestoes, timerRef) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    const termo = texto.trim();
    if (termo.length < 2 || typeof buscarParadas !== 'function') {
      setSugestoes([]);
      return;
    }

    timerRef.current = setTimeout(async () => {
      try {
        const resultados = await buscarParadas(termo, 6);
        setSugestoes(Array.isArray(resultados) ? resultados : []);
      } catch (_err) {
        setSugestoes([]);
      }
    }, 250);
  };

  const aoAlterarOrigem = (texto) => {
    setOrigem(texto);
    setParadaOrigemId(null);
    setAlertasOrigem([]);
    setOrigemAfetadaPorAlerta(false);
    consultarSugestoes(texto, setSugestoesOrigem, timerOrigemRef);
  };

  const aoAlterarDestino = (texto) => {
    setDestino(texto);
    consultarSugestoes(texto, setSugestoesDestino, timerDestinoRef);
  };

  const selecionarSugestaoOrigem = (parada) => {
    if (timerOrigemRef.current) clearTimeout(timerOrigemRef.current);
    setOrigem(parada.nome);
    setParadaOrigemId(parada.id !== undefined && parada.id !== null ? String(parada.id) : null);
    setSugestoesOrigem([]);
    setEditandoOrigem(false);
    setErro('');
  };

  const selecionarSugestaoDestino = (parada) => {
    if (timerDestinoRef.current) clearTimeout(timerDestinoRef.current);
    setDestino(parada.nome);
    setSugestoesDestino([]);
    setErro('');
  };

  const inverterOrigemDestino = () => {
    if (!origem.trim() && !destino.trim()) return;
    const antigaOrigem = origem;
    setOrigem(destino);
    setDestino(antigaOrigem);
    setParadaOrigemId(null);
    setAlertasOrigem([]);
    setOrigemAfetadaPorAlerta(false);
    setSugestoesOrigem([]);
    setSugestoesDestino([]);
    setErro('');
  };

  const buscarLocalizacao = async () => {
    setBuscandoGps(true);
    setEditandoOrigem(false);
    setSugestoesOrigem([]);
    setErro('');
    setOrigem('');
    setParadaOrigemId(null);
    setAlertasOrigem([]);
    setOrigemAfetadaPorAlerta(false);

    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErro('Permissão negada. Ative o GPS para usar o planejador.');
        return;
      }

      let location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const { latitude, longitude } = location.coords;

      const parada = await getParadaProxima(latitude, longitude);

      if (parada && parada.nome) {
        setOrigem(parada.nome);
        setParadaOrigemId(parada.id !== undefined && parada.id !== null ? String(parada.id) : null);
        setAlertasOrigem(Array.isArray(parada.alertas) ? parada.alertas : []);
        setOrigemAfetadaPorAlerta(Boolean(parada.afetadaPorAlerta));
      } else {
        setErro('Nenhuma parada encontrada próxima à sua localização.');
      }
    } catch (error) {
      console.error(error);
      setErro('Erro ao obter o GPS. Verifique se a localização está ligada.');
    } finally {
      setBuscandoGps(false);
    }
  };

  const executarBusca = async (origemBusca, destinoBusca, destinoOriginal = destinoBusca) => {
    if (timerOrigemRef.current) clearTimeout(timerOrigemRef.current);
    if (timerDestinoRef.current) clearTimeout(timerDestinoRef.current);
    setSugestoesOrigem([]);
    setSugestoesDestino([]);
    setErro('');

    const origemLimpa = String(origemBusca || '').trim();
    const destinoLimpo = String(destinoBusca || '').trim();

    if (!origemLimpa || !destinoLimpo) {
      setErro('Por favor, preencha o destino.');
      return;
    }

    let planejamentoHorario = null;
    if (modoHorario !== MODOS_HORARIO.AGORA) {
      const horarioValido = validarHorarioTexto(horarioDesejado);
      if (!horarioValido) {
        setErro('Informe um horário válido no formato HH:MM (ex.: 08:30).');
        return;
      }
      planejamentoHorario = {
        referenciaHorario: modoHorario,
        horario: horarioValido,
      };
    }

    setCarregando(true);
    try {
      const opcoes = planejamentoHorario
        ? await getTrajetos(origemLimpa, destinoOriginal, planejamentoHorario)
        : await getTrajetos(origemLimpa, destinoOriginal);
      if (!opcoes || opcoes.length === 0) {
        if (planejamentoHorario) {
          const resumo = formatarResumoPlanejamento(planejamentoHorario);
          setErro(`Nenhuma rota encontrada para o horário informado (${resumo}).`);
        } else {
          setErro('Nenhuma rota encontrada para esses locais.');
        }
      } else {
        salvarTrajetoRecenteLocal(origemLimpa, destinoLimpo)
          .then(setBuscasRecentes)
          .catch(() => {});
        if (typeof salvarBuscaRecente === 'function') {
          obterUsuarioLogadoId()
            .then((usuarioId) => salvarBuscaRecente(origemLimpa, destinoLimpo, usuarioId))
            .catch(() => {});
        }
        const paramsNavegacao = {
          opcoes,
          origem: origemLimpa,
          destino: destinoLimpo,
        };
        if (planejamentoHorario) {
          paramsNavegacao.planejamentoHorario = planejamentoHorario;
        }
        navigation.navigate('ResultadoTrajeto', paramsNavegacao);
      }
    } catch (error) {
      console.error(error);
      setErro('Erro ao conectar com o servidor.');
    } finally {
      setCarregando(false);
    }
  };

  const buscar = async () => {
    await executarBusca(origem, destino, destino);
  };

  const repetirBuscaRecente = async (item) => {
    setOrigem(item.origem);
    setDestino(item.destino);
    setEditandoOrigem(false);
    setParadaOrigemId(null);
    await executarBusca(item.origem, item.destino, item.destino);
  };

  const podeFavoritarTrajeto = Boolean(origem.trim() && destino.trim());

  return (
    <View style={[styles.tela, { backgroundColor: tema.cores.fundo }]}>
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <FavoritosCarregador navigation={navigation} />
        <Text style={[styles.titulo, { color: tema.cores.textoPrincipal }]}>
          Planejar Viagem
        </Text>

        <View
          style={[
            styles.cardConectado,
            { backgroundColor: tema.cores.superficie, borderColor: tema.cores.borda },
          ]}
        >
          <View style={styles.blocoOrigem}>
            <View style={styles.colunaConector}>
              <View style={[styles.pontoVerde, { backgroundColor: tema.cores.primariaViva }]} />
              <View style={[styles.tracoConector, { borderColor: tema.cores.borda }]} />
              <Ionicons name="location-outline" size={16} color={tema.cores.primariaSuaveTexto} />
            </View>

            <View style={styles.colunaCampos}>
              <View style={styles.origemCabecalho}>
                <Text style={[styles.labelOrigem, { color: tema.cores.textoSecundario }]}>
                  Sua localização (Origem):
                </Text>
                {paradaOrigemId && !buscandoGps ? (
                  <FavoritoEstrela item={{ tipo: 'PARADA', paradaId: paradaOrigemId }} tamanho={20} />
                ) : null}
              </View>

              {buscandoGps ? (
                <View style={styles.loadingGps}>
                  <ActivityIndicator size="small" color={tema.cores.primariaViva} />
                  <Text style={[styles.textoLoading, { color: tema.cores.textoSecundario }]}>
                    Buscando sua localização exata...
                  </Text>
                </View>
              ) : editandoOrigem ? (
                <View style={styles.origemEditContainer}>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        backgroundColor: tema.cores.superficieInput,
                        borderColor: tema.cores.borda,
                        color: tema.cores.textoPrincipal,
                      },
                    ]}
                    placeholder="Ex: UnB, Taguatinga, W3 Norte..."
                    placeholderTextColor={tema.cores.textoSecundario}
                    value={origem}
                    onChangeText={aoAlterarOrigem}
                    autoFocus
                  />
                  {sugestoesOrigem.length > 0 ? (
                    <View
                      style={[
                        styles.listaSugestoes,
                        { backgroundColor: tema.cores.superficieElevada, borderColor: tema.cores.borda },
                      ]}
                    >
                      {sugestoesOrigem.map((parada) => (
                        <TouchableOpacity
                          key={String(parada.id)}
                          style={[styles.itemSugestao, { borderTopColor: tema.cores.divisor }]}
                          onPress={() => selecionarSugestaoOrigem(parada)}
                        >
                          <Text style={[styles.textoSugestao, { color: tema.cores.textoPrincipal }]} numberOfLines={2}>
                            {parada.nome}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  ) : null}
                </View>
              ) : (
                <Text style={[styles.textoOrigem, { color: tema.cores.textoPrincipal }]}>
                  {origem || 'Localização não encontrada'}
                </Text>
              )}

              <View style={styles.acoesOrigem}>
                <TouchableOpacity
                  onPress={buscarLocalizacao}
                  disabled={buscandoGps}
                  style={styles.botaoAtualizar}
                >
                  <Text style={[styles.botaoAtualizarTexto, { color: tema.cores.primariaSuaveTexto }]}>
                    Atualizar Localização
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    setSugestoesOrigem([]);
                    setEditandoOrigem((atual) => !atual);
                  }}
                  disabled={buscandoGps}
                  style={styles.botaoAtualizar}
                >
                  <Text style={[styles.botaoAtualizarTexto, { color: tema.cores.primariaSuaveTexto }]}>
                    {editandoOrigem ? 'Confirmar origem' : 'Digitar outra origem'}
                  </Text>
                </TouchableOpacity>
              </View>

              <AlertaBanner
                alertas={alertasOrigem}
                afetadaPorAlerta={origemAfetadaPorAlerta}
                compacto
                titulo="Alerta na parada de origem"
                onPress={() => navigation.navigate('Alertas')}
              />

              <View style={styles.divisorComInverter}>
                <View style={[styles.linhaDivisor, { backgroundColor: tema.cores.divisor }]} />
                <TouchableOpacity
                  accessibilityLabel="Inverter origem e destino"
                  style={[
                    styles.botaoInverter,
                    { backgroundColor: tema.cores.pill, borderColor: tema.cores.borda },
                  ]}
                  onPress={inverterOrigemDestino}
                >
                  <Ionicons name="swap-vertical" size={16} color={tema.cores.textoPrincipal} />
                </TouchableOpacity>
              </View>

              <View style={styles.inputContainer}>
                <Text style={[styles.label, { color: tema.cores.textoSecundario }]}>Destino:</Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: tema.cores.superficieInput,
                      borderColor: tema.cores.borda,
                      color: tema.cores.textoPrincipal,
                    },
                  ]}
                  placeholder="Ex: Rodoviária do Plano Piloto"
                  placeholderTextColor={tema.cores.textoSecundario}
                  value={destino}
                  onChangeText={aoAlterarDestino}
                />
                {sugestoesDestino.length > 0 ? (
                  <View
                    style={[
                      styles.listaSugestoes,
                      { backgroundColor: tema.cores.superficieElevada, borderColor: tema.cores.borda },
                    ]}
                  >
                    {sugestoesDestino.map((parada) => (
                      <TouchableOpacity
                        key={String(parada.id)}
                        style={[styles.itemSugestao, { borderTopColor: tema.cores.divisor }]}
                        onPress={() => selecionarSugestaoDestino(parada)}
                      >
                        <Text style={[styles.textoSugestao, { color: tema.cores.textoPrincipal }]} numberOfLines={2}>
                          {parada.nome}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                ) : null}
              </View>
            </View>
          </View>
        </View>

        <View
          style={[
            styles.horarioCard,
            { backgroundColor: tema.cores.superficie, borderColor: tema.cores.borda },
          ]}
        >
          <Text style={[styles.label, { color: tema.cores.textoPrincipal }]}>Quando deseja viajar?</Text>
          <View style={styles.modosRow}>
            {OPCOES_MODO_HORARIO.map((opcao) => {
              const ativo = modoHorario === opcao.id;
              return (
                <TouchableOpacity
                  key={opcao.id}
                  style={[
                    styles.modoBotao,
                    {
                      backgroundColor: ativo ? tema.cores.primaria : tema.cores.pill,
                      borderColor: ativo ? tema.cores.primaria : tema.cores.borda,
                    },
                  ]}
                  onPress={() => {
                    setModoHorario(opcao.id);
                    setErro('');
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected: ativo }}
                >
                  <Text
                    style={[
                      styles.modoBotaoTexto,
                      { color: ativo ? tema.cores.primariaTextoNoBotao : tema.cores.textoSecundario },
                    ]}
                  >
                    {opcao.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {modoHorario !== MODOS_HORARIO.AGORA ? (
            <View style={styles.horarioInputBox}>
              <Text style={[styles.horarioSubLabel, { color: tema.cores.textoSecundario }]}>
                {modoHorario === MODOS_HORARIO.PARTIDA
                  ? 'Horário desejado de partida (HH:MM):'
                  : 'Horário limite de chegada (HH:MM):'}
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: tema.cores.superficieInput,
                    borderColor: tema.cores.borda,
                    color: tema.cores.textoPrincipal,
                  },
                ]}
                placeholder="Ex: 08:30"
                placeholderTextColor={tema.cores.textoSecundario}
                value={horarioDesejado}
                onChangeText={(texto) => {
                  setHorarioDesejado(aplicarMascaraHorario(texto));
                  setErro('');
                }}
                keyboardType="numeric"
                maxLength={5}
              />
              <View style={styles.atalhosHorarioRow}>
                {ATALHOS_HORARIO.map((hora) => {
                  const ativo = horarioDesejado === hora;
                  return (
                    <TouchableOpacity
                      key={hora}
                      style={[
                        styles.atalhoChip,
                        {
                          backgroundColor: ativo ? tema.cores.primariaSuave : tema.cores.pill,
                          borderColor: ativo ? tema.cores.primaria : tema.cores.borda,
                        },
                      ]}
                      onPress={() => {
                        setHorarioDesejado(hora);
                        setErro('');
                      }}
                    >
                      <Text
                        style={[
                          styles.atalhoChipTexto,
                          {
                            color: ativo
                              ? tema.cores.primariaSuaveTexto
                              : tema.cores.textoSecundario,
                          },
                        ]}
                      >
                        {hora}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          ) : null}
        </View>

        {podeFavoritarTrajeto ? (
          <View
            style={[
              styles.favoritarTrajetoRow,
              { backgroundColor: tema.cores.superficie, borderColor: tema.cores.borda },
            ]}
          >
            <Text style={[styles.favoritarTrajetoTexto, { color: tema.cores.textoPrincipal }]}>
              Salvar este trajeto nos favoritos
            </Text>
            <FavoritoEstrela
              item={{ tipo: 'TRAJETO', origem: origem.trim(), destino: destino.trim() }}
              tamanho={22}
            />
          </View>
        ) : null}

        {erro ? (
          <Text style={[styles.textoErro, { color: tema.cores.perigoTexto }]}>{erro}</Text>
        ) : null}

        <TouchableOpacity
          style={[
            styles.botao,
            { backgroundColor: tema.cores.primaria },
            (!origem.trim() || buscandoGps) && { backgroundColor: tema.cores.textoDesabilitado },
          ]}
          onPress={buscar}
          disabled={carregando || !origem.trim() || buscandoGps}
        >
          {carregando ? (
            <ActivityIndicator color={tema.cores.primariaTextoNoBotao} />
          ) : (
            <Text style={[styles.botaoTexto, { color: tema.cores.primariaTextoNoBotao }]}>
              Buscar Trajetos
            </Text>
          )}
        </TouchableOpacity>

        {buscasRecentes.length > 0 ? (
          <View style={styles.recentesContainer}>
            <Text style={[styles.recentesTitulo, { color: tema.cores.textoSecundario }]}>
              Buscas recentes
            </Text>
            <View
              style={[
                styles.recentesGrupo,
                { backgroundColor: tema.cores.superficie, borderColor: tema.cores.borda },
              ]}
            >
              {buscasRecentes.map((item, idx) => {
                const ultimo = idx === buscasRecentes.length - 1;
                return (
                  <TouchableOpacity
                    key={`${item.origem}-${item.destino}-${idx}`}
                    style={[
                      styles.recenteItem,
                      !ultimo && { borderBottomWidth: 1, borderBottomColor: tema.cores.divisor },
                    ]}
                    onPress={() => repetirBuscaRecente(item)}
                    disabled={carregando}
                  >
                    <Ionicons
                      name="time-outline"
                      size={16}
                      color={tema.cores.textoSecundario}
                      style={{ marginRight: 10 }}
                    />
                    <Text style={[styles.recenteTexto, { color: tema.cores.textoPrincipal }]} numberOfLines={2}>
                      {item.origem} → {item.destino}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        ) : null}
      </ScrollView>

      <RodapeNavegacao navigation={navigation} ativa="BuscarTrajeto" />
    </View>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1 },
  container: { flexGrow: 1, padding: 18, paddingBottom: 16 },
  titulo: { fontSize: 26, fontWeight: '700', marginBottom: 16 },
  cardConectado: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 14,
  },
  blocoOrigem: {
    flexDirection: 'row',
  },
  colunaConector: {
    width: 22,
    alignItems: 'center',
    paddingTop: 6,
    paddingBottom: 12,
    marginRight: 10,
  },
  pontoVerde: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  tracoConector: {
    flex: 1,
    width: 0,
    borderLeftWidth: 1.5,
    borderStyle: 'dashed',
    marginVertical: 6,
  },
  colunaCampos: {
    flex: 1,
  },
  origemCabecalho: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  origemEditContainer: { marginBottom: 10 },
  acoesOrigem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 },
  labelOrigem: { fontSize: 12, fontWeight: '600' },
  favoritarTrajetoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 13,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 14,
  },
  favoritarTrajetoTexto: { fontSize: 14, fontWeight: '600' },
  textoOrigem: { fontSize: 16, fontWeight: '600', marginBottom: 10 },
  loadingGps: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  textoLoading: { marginLeft: 8, fontSize: 13 },
  botaoAtualizar: { alignSelf: 'flex-start' },
  botaoAtualizarTexto: { fontSize: 12, fontWeight: '700' },
  divisorComInverter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 12,
  },
  linhaDivisor: { flex: 1, height: 1 },
  botaoInverter: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  inputContainer: { marginBottom: 4 },
  horarioCard: {
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 14,
  },
  modosRow: { flexDirection: 'row', gap: 8 },
  modoBotao: {
    flex: 1,
    paddingVertical: 9,
    paddingHorizontal: 8,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
  },
  modoBotaoTexto: { fontSize: 12, fontWeight: '700' },
  horarioInputBox: { marginTop: 12 },
  horarioSubLabel: { fontSize: 12, marginBottom: 6, fontWeight: '500' },
  atalhosHorarioRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  atalhoChip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
  },
  atalhoChipTexto: { fontSize: 12, fontWeight: '700' },
  label: { fontSize: 13, marginBottom: 6, fontWeight: '600' },
  input: {
    padding: 13,
    borderRadius: 12,
    borderWidth: 1,
    fontSize: 15,
  },
  listaSugestoes: {
    borderWidth: 1,
    borderTopWidth: 0,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    overflow: 'hidden',
  },
  itemSugestao: {
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderTopWidth: 1,
  },
  textoSugestao: { fontSize: 14 },
  textoErro: { textAlign: 'center', marginBottom: 12, fontSize: 14, fontWeight: '600' },
  botao: { padding: 16, borderRadius: 14, alignItems: 'center', marginTop: 4 },
  botaoTexto: { fontSize: 16, fontWeight: '700' },
  recentesContainer: { marginTop: 20 },
  recentesTitulo: { fontSize: 13, fontWeight: '600', marginBottom: 8 },
  recentesGrupo: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  recenteItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    paddingHorizontal: 14,
  },
  recenteTexto: { flex: 1, fontSize: 14, fontWeight: '500' },
});
