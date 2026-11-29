import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { listarUsuarios } from '../services/api';
import { useTema } from '../theme';

const FILTROS = [
  { rotulo: 'Todos', valor: undefined },
  { rotulo: 'Administradores', valor: 'ADMIN' },
  { rotulo: 'Passageiros', valor: 'PASSAGEIRO' },
];

export default function GerenciarUsuariosScreen({ navigation }) {
  const { tema } = useTema();
  const [usuarios, setUsuarios] = useState([]);
  const [filtro, setFiltro] = useState(undefined);
  const [meuId, setMeuId] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useFocusEffect(
    useCallback(() => {
      const carregar = async () => {
        setCarregando(true);
        try {
          const token = await AsyncStorage.getItem('@rotasdf_token');
          const salvo = await AsyncStorage.getItem('@rotasdf_usuario');
          setMeuId(salvo ? JSON.parse(salvo).id : null);
          const dados = await listarUsuarios(token, filtro);
          setUsuarios(dados);
        } catch (error) {
          Alert.alert('Erro', 'Não foi possível carregar os usuários.');
        } finally {
          setCarregando(false);
        }
      };

      carregar();
    }, [filtro])
  );

  const renderItem = ({ item }) => {
    const isAdmin = item.tipo === 'ADMIN';
    return (
      <TouchableOpacity
        style={[
          styles.item,
          { backgroundColor: tema.cores.superficie, borderColor: tema.cores.borda },
        ]}
        onPress={() => navigation.navigate('EditarUsuario', { usuario: item, ehVoce: item.id === meuId })}
      >
        <View style={styles.itemTexto}>
          <Text style={[styles.nome, { color: tema.cores.textoPrincipal }]}>
            {item.nome}
            {item.id === meuId ? ' (você)' : ''}
          </Text>
          <Text style={[styles.email, { color: tema.cores.textoSecundario }]}>{item.email}</Text>
        </View>
        <View
          style={[
            styles.tipoBadge,
            { backgroundColor: isAdmin ? tema.cores.primariaSuave : tema.cores.pill },
          ]}
        >
          <Text
            style={[
              styles.tipo,
              { color: isAdmin ? tema.cores.primariaSuaveTexto : tema.cores.textoSecundario },
            ]}
          >
            {isAdmin ? 'Admin' : 'Passageiro'}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: tema.cores.fundo }]}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtrosScroll} contentContainerStyle={styles.filtros}>
        {FILTROS.map((f) => {
          const ativo = filtro === f.valor;
          return (
            <TouchableOpacity
              key={f.rotulo}
              style={[
                styles.filtro,
                {
                  backgroundColor: ativo ? tema.cores.primaria : tema.cores.pill,
                  borderColor: ativo ? tema.cores.primaria : tema.cores.borda,
                },
              ]}
              onPress={() => setFiltro(f.valor)}
            >
              <Text
                style={[
                  styles.filtroTexto,
                  { color: ativo ? tema.cores.primariaTextoNoBotao : tema.cores.textoSecundario },
                  ativo && { fontWeight: '700' },
                ]}
              >
                {f.rotulo}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {carregando ? (
        <ActivityIndicator size="large" color={tema.cores.primariaViva} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={usuarios}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          ListEmptyComponent={
            <Text style={[styles.vazio, { color: tema.cores.textoSecundario }]}>
              Nenhum usuário encontrado.
            </Text>
          }
          contentContainerStyle={{ padding: 16 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  filtrosScroll: { flexGrow: 0 },
  filtros: { flexDirection: 'row', padding: 16, paddingBottom: 4, gap: 8 },
  filtro: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1 },
  filtroTexto: { fontSize: 13, fontWeight: '600' },
  item: { flexDirection: 'row', alignItems: 'center', borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 10 },
  itemTexto: { flex: 1, marginRight: 8 },
  nome: { fontSize: 15, fontWeight: '700' },
  email: { fontSize: 13, marginTop: 3 },
  tipoBadge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  tipo: { fontSize: 12, fontWeight: '700' },
  vazio: { textAlign: 'center', marginTop: 40, fontSize: 15 },
});
