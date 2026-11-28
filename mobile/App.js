import React from 'react';
import { StatusBar } from 'react-native';
import { registerRootComponent } from 'expo';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { TemaProvider, useTema } from './src/theme';

import HomeEspacialScreen from './src/screens/HomeEspacialScreen';
import LoginScreen from './src/screens/LoginScreen';
import CadastroScreen from './src/screens/CadastroScreen';
import RecuperarSenhaScreen from './src/screens/RecuperarSenhaScreen';
import ExcluirContaScreen from './src/screens/ExcluirContaScreen';
import LinhasScreen from './src/screens/LinhasScreen';
import HorariosScreen from './src/screens/HorariosScreen';
import ItinerarioScreen from './src/screens/ItinerarioScreen';
import ProximasPartidasScreen from './src/screens/ProximasPartidasScreen';
import BuscarTrajetoScreen from './src/screens/BuscarTrajetoScreen';
import ResultadoTrajetoScreen from './src/screens/ResultadoTrajetoScreen';
import TrajetoDetalheScreen from './src/screens/TrajetoDetalheScreen';
import ConfiguracoesScreen from './src/screens/ConfiguracoesScreen';
import AlertasScreen from './src/screens/AlertasScreen';
import ReportarDivergenciaScreen from './src/screens/ReportarDivergenciaScreen';
import AdminScreen from './src/screens/AdminScreen';
import CriarAdminScreen from './src/screens/CriarAdminScreen';
import GerenciarUsuariosScreen from './src/screens/GerenciarUsuariosScreen';
import EditarUsuarioScreen from './src/screens/EditarUsuarioScreen';
import GerenciarAlertasScreen from './src/screens/GerenciarAlertasScreen';
import NovoAlertaScreen from './src/screens/NovoAlertaScreen';
import ManterLinhasParadasScreen from './src/screens/ManterLinhasParadasScreen';
import NovaLinhaScreen from './src/screens/NovaLinhaScreen';
import NovaParadaScreen from './src/screens/NovaParadaScreen';
import ManterHorariosScreen from './src/screens/ManterHorariosScreen';
import ManterItinerarioScreen from './src/screens/ManterItinerarioScreen';
import FavoritosScreen from './src/screens/FavoritosScreen';
import AnalisarReportesScreen from './src/screens/AnalisarReportesScreen';
import DetalheReporteScreen from './src/screens/DetalheReporteScreen';

const Stack = createNativeStackNavigator();

function NavegadorApp() {
  const { tema, modo } = useTema();

  return (
    <>
      <StatusBar
        barStyle={modo === 'CLARO' ? 'dark-content' : 'light-content'}
        backgroundColor={tema.cores.fundo}
      />
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="HomeEspacial"
          screenOptions={{
            headerStyle: { backgroundColor: tema.cores.fundo },
            headerTintColor: tema.cores.textoPrincipal,
            headerTitleStyle: { fontWeight: 'bold' },
            headerShadowVisible: false,
            contentStyle: { backgroundColor: tema.cores.fundo },
          }}
        >
        <Stack.Screen
          name="HomeEspacial"
          component={HomeEspacialScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Linhas"
          component={LinhasScreen}
          options={{ 
            title: 'RotasDF - Linhas',
            headerBackVisible: false,
            headerLeft: () => null
          }}
        />
        <Stack.Screen
          name="Horarios"
          component={HorariosScreen}
          options={{ title: 'Quadro de Horários' }}
        />
        <Stack.Screen
          name="Itinerario"
          component={ItinerarioScreen}
          options={{ title: 'Itinerário' }}
        />
        <Stack.Screen
          name="ProximasPartidas"
          component={ProximasPartidasScreen}
          options={{ title: 'Próximas Partidas' }}
        />
        <Stack.Screen
          name="BuscarTrajeto"
          component={BuscarTrajetoScreen}
          options={{ title: 'Planejar Viagem' }}
        />
        <Stack.Screen
          name="ResultadoTrajeto"
          component={ResultadoTrajetoScreen}
          options={{ title: 'Resultados' }}
        />
        <Stack.Screen
          name="TrajetoDetalhe"
          component={TrajetoDetalheScreen}
          options={{ title: 'Detalhes do Trajeto' }}
        />
        <Stack.Screen 
          name="Configuracoes" 
          component={ConfiguracoesScreen} 
          options={{ title: 'Configurações' }} 
        />
        <Stack.Screen 
          name="Alertas" 
          component={AlertasScreen} 
          options={{ title: 'Alertas de Serviço' }} 
        />
        <Stack.Screen
          name="ReportarDivergencia"
          component={ReportarDivergenciaScreen}
          options={{ title: 'Reportar Divergência' }}
        />
        <Stack.Screen 
          name="Login" 
          component={LoginScreen} 
          options={{ title: 'Entrar na Conta' }} 
        />
        <Stack.Screen 
          name="Cadastro" 
          component={CadastroScreen} 
          options={{ title: 'Criar Conta' }} 
        />
        <Stack.Screen
          name="RecuperarSenha"
          component={RecuperarSenhaScreen}
          options={{ title: 'Recuperar Senha' }}
        />
        <Stack.Screen
          name="ExcluirConta"
          component={ExcluirContaScreen}
          options={{ title: 'Excluir Conta' }}
        />
        <Stack.Screen
          name="Admin"
          component={AdminScreen}
          options={{ title: 'Área do Administrador' }}
        />
        <Stack.Screen
          name="CriarAdmin"
          component={CriarAdminScreen}
          options={{ title: 'Novo Administrador' }}
        />
        <Stack.Screen name="GerenciarUsuarios" component={GerenciarUsuariosScreen} options={{ title: 'Usuários' }} />
        <Stack.Screen name="EditarUsuario" component={EditarUsuarioScreen} options={{ title: 'Editar usuário' }} />
        <Stack.Screen name="GerenciarAlertas" component={GerenciarAlertasScreen} options={{ title: 'Alertas' }} />
        <Stack.Screen name="NovoAlerta" component={NovoAlertaScreen} options={{ title: 'Novo alerta' }} />
        <Stack.Screen name="ManterLinhasParadas" component={ManterLinhasParadasScreen} options={{ title: 'Linhas e paradas' }} />
        <Stack.Screen name="NovaLinha" component={NovaLinhaScreen} options={{ title: 'Nova linha' }} />
        <Stack.Screen name="NovaParada" component={NovaParadaScreen} options={{ title: 'Nova parada' }} />
        <Stack.Screen name="ManterHorarios" component={ManterHorariosScreen} options={{ title: 'Horários da linha' }} />
        <Stack.Screen name="ManterItinerario" component={ManterItinerarioScreen} options={{ title: 'Itinerário da linha' }} />
                <Stack.Screen name="Favoritos" component={FavoritosScreen} options={{ title: 'Favoritos', headerBackVisible: false, headerLeft: () => null }} />
        <Stack.Screen name="AnalisarReportes" component={AnalisarReportesScreen} options={{ title: 'Analisar Reportes' }} />
        <Stack.Screen name="DetalheReporte" component={DetalheReporteScreen} options={{ title: 'Análise do Reporte' }} />
      </Stack.Navigator>
    </NavigationContainer>
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <TemaProvider>
        <NavegadorApp />
      </TemaProvider>
    </SafeAreaProvider>
  );
}

registerRootComponent(App);