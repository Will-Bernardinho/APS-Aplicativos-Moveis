// App.js
import * as React from 'react';
import {
  SafeAreaView,
  View,
  Text,
  Image,
  Pressable,
  StyleSheet,
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as Animatable from 'react-native-animatable';

const Stack = createNativeStackNavigator();

// ---- 1. TELA INICIAL ----
function HomeScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Image
          source={{ uri: 'https://cdn-icons-png.flaticon.com/512/616/616408.png' }}
          style={styles.avatar}
        />
        <Text style={styles.title}>Olá! Eu sou o Foco 🦕✨</Text>
        <Text style={styles.subtitle}>
          Vou te ajudar a treinar sua atenção, memória e concentração!
        </Text>

        <Pressable
          onPress={() => navigation.navigate('TesteInicial')}
          style={styles.button}
        >
          <Text style={styles.buttonText}>🎮 Vamos começar!</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

// ---- 2. TESTE INICIAL ----
function TesteInicialScreen({ navigation }) {
  const [fase, setFase] = React.useState(0);
  const [pontuacao, setPontuacao] = React.useState(0);

  const perguntas = [
    { id: '1', texto: 'Qual cor apareceu primeiro?', opcoes: ['🔵', '🟢', '🔴'], correta: '🔴' },
    { id: '2', texto: 'Qual figura está repetida?', opcoes: ['🐶', '🐱', '🐱'], correta: '🐱' },
    { id: '3', texto: 'Qual número faltava? (1,2,__,4)', opcoes: ['3', '5', '0'], correta: '3' },
  ];

  const responder = (opcao) => {
    if (opcao === perguntas[fase].correta) {
      setPontuacao((p) => p + 1);
    }
    if (fase + 1 < perguntas.length) {
      setFase(fase + 1);
    } else {
      let perfil =
        pontuacao <= 1 ? 'Iniciante' : pontuacao === 2 ? 'Intermediário' : 'Avançado';
      navigation.replace('MenuJogos', { perfil });
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>Teste Inicial 🧩</Text>
        <Text style={styles.subtitle}>{perguntas[fase].texto}</Text>

        {perguntas[fase].opcoes.map((op) => (
          <Pressable key={op} onPress={() => responder(op)} style={styles.button}>
            <Text style={styles.buttonText}>{op}</Text>
          </Pressable>
        ))}
      </View>
    </SafeAreaView>
  );
}

// ---- 3. MENU DE JOGOS ----
function MenuJogosScreen({ navigation, route }) {
  const { perfil } = route.params || { perfil: 'Iniciante' };

  const categorias = [
    {
      id: '1',
      nome: '🧠 Atenção',
      rota: 'Jogo',
      tipo: 'atencao',
      imagem: 'https://cdn-icons-png.flaticon.com/512/1995/1995574.png',
    },
    {
      id: '2',
      nome: '🎯 Foco',
      rota: 'Jogo',
      tipo: 'foco',
      imagem: 'https://cdn-icons-png.flaticon.com/512/1995/1995539.png',
    },
    {
      id: '3',
      nome: '🎮 Coordenação',
      rota: 'Jogo',
      tipo: 'coordenacao',
      imagem: 'https://cdn-icons-png.flaticon.com/512/1995/1995528.png',
    },
    {
      id: '4',
      nome: '🔀 Tudo Junto',
      rota: 'Jogo',
      tipo: 'misto',
      imagem: 'https://cdn-icons-png.flaticon.com/512/1995/1995590.png',
    },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>Perfil: {perfil}</Text>
        <Text style={styles.subtitle}>Escolha uma categoria para treinar:</Text>

        {categorias.map((cat) => (
          <Pressable
            key={cat.id}
            onPress={() => navigation.navigate(cat.rota, { tipo: cat.tipo, imagem: cat.imagem })}
            style={styles.button}
          >
            <Text style={styles.buttonText}>{cat.nome}</Text>
          </Pressable>
        ))}
      </View>
    </SafeAreaView>
  );
}

// ---- 4. TELA DE JOGOS (com lógica por categoria) ----
function JogoScreen({ navigation, route }) {
  const { tipo, imagem } = route.params;
  const [fase, setFase] = React.useState(0);
  const [acertos, setAcertos] = React.useState(0);
  const [resposta, setResposta] = React.useState([]);
  const [startTime, setStartTime] = React.useState(null);

  // Perguntas de Atenção
  const perguntasAtencao = [
    { id: '1', texto: 'Qual figura está repetida?', opcoes: ['🐶', '🐱', '🐱'], correta: '🐱' },
    { id: '2', texto: 'Qual fruta apareceu 2 vezes?', opcoes: ['🍎', '🍌', '🍎'], correta: '🍎' },
  ];

  const responderAtencao = (opcao) => {
    if (opcao === perguntasAtencao[fase].correta) {
      setAcertos((a) => a + 1);
    }
    if (fase + 1 < perguntasAtencao.length) {
      setFase(fase + 1);
    } else {
      navigation.replace('Feedback', { pontos: acertos, tipo, imagem });
    }
  };

  // Sequência de Foco
  const sequencia = ['🔴', '🟢', '🔵'];
  const selecionarFoco = (opcao) => {
    const nova = [...resposta, opcao];
    setResposta(nova);

    if (nova.length === sequencia.length) {
      const acertou = JSON.stringify(nova) === JSON.stringify(sequencia);
      navigation.replace('Feedback', {
        pontos: acertou ? 3 : 0,
        tipo,
        imagem,
      });
    }
  };

  // Coordenação (tempo de reação)
  const iniciarReacao = () => {
    const delay = Math.floor(Math.random() * 3000) + 1000;
    setTimeout(() => setStartTime(Date.now()), delay);
  };
  const tocarReacao = () => {
    if (startTime) {
      const tempoReacao = (Date.now() - startTime) / 1000;
      navigation.replace('Feedback', {
        pontos: tempoReacao < 1 ? 5 : tempoReacao < 2 ? 3 : 1,
        tipo,
        imagem,
      });
    }
  };

  // Renderização por categoria
  if (tipo === 'atencao') {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.container}>
          <Text style={styles.title}>Jogo de Atenção 🧠</Text>
          <Text style={styles.subtitle}>{perguntasAtencao[fase].texto}</Text>
          {perguntasAtencao[fase].opcoes.map((op) => (
            <Pressable key={op} onPress={() => responderAtencao(op)} style={styles.button}>
              <Text style={styles.buttonText}>{op}</Text>
            </Pressable>
          ))}
        </View>
      </SafeAreaView>
    );
  }

  if (tipo === 'foco') {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.container}>
          <Text style={styles.title}>Jogo de Foco 🎯</Text>
          <Text style={styles.subtitle}>Repita a sequência: 🔴 🟢 🔵</Text>
          {['🔴', '🟢', '🔵'].map((op) => (
            <Pressable key={op} onPress={() => selecionarFoco(op)} style={styles.button}>
              <Text style={styles.buttonText}>{op}</Text>
            </Pressable>
          ))}
        </View>
      </SafeAreaView>
    );
  }

  if (tipo === 'coordenacao') {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.container}>
          <Text style={styles.title}>Jogo de Coordenação 🎮</Text>
          {!startTime ? (
            <>
              <Text style={styles.subtitle}>Clique em "Iniciar" e espere o botão!</Text>
              <Pressable onPress={iniciarReacao} style={styles.button}>
                <Text style={styles.buttonText}>Iniciar</Text>
              </Pressable>
            </>
          ) : (
            <Pressable onPress={tocarReacao} style={[styles.button, { backgroundColor: 'green' }]}>
              <Text style={styles.buttonText}>TOQUE RÁPIDO!</Text>
            </Pressable>
          )}
        </View>
      </SafeAreaView>
    );
  }

  if (tipo === 'misto') {
    const opcoes = ['atencao', 'foco', 'coordenacao'];
    const sorteado = opcoes[Math.floor(Math.random() * opcoes.length)];
    return <JogoScreen navigation={navigation} route={{ params: { tipo: sorteado, imagem } }} />;
  }

  return null;
}

// ---- 5. FEEDBACK ----
function FeedbackScreen({ navigation, route }) {
  const { pontos, tipo, imagem } = route.params;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>Resultado 🎉</Text>
        <Text style={styles.subtitle}>Categoria: {tipo}</Text>
        <Text style={styles.subtitle}>Pontuação: {pontos}</Text>

        {imagem && (
          <Animatable.Image
            animation="pulse"
            iterationCount="infinite"
            duration={2000}
            source={{ uri: imagem }}
            style={styles.avatar}
          />
        )}

        <Pressable
          onPress={() => navigation.navigate('MenuJogos', { perfil: 'Intermediário' })}
          style={styles.button}
        >
          <Text style={styles.buttonText}>Voltar ao Menu</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

// ---- APP ----
export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Home" screenOptions={{ headerTitleAlign: 'center' }}>
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Início' }} />
        <Stack.Screen name="TesteInicial" component={TesteInicialScreen} />
        <Stack.Screen name="MenuJogos" component={MenuJogosScreen} />
        <Stack.Screen name="Jogo" component={JogoScreen} />
        <Stack.Screen name="Feedback" component={FeedbackScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// ---- ESTILOS ----
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f9fafb' },
  container: { flex: 1, padding: 24, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 26, fontWeight: '700', textAlign: 'center', marginBottom: 8 },
  subtitle: { fontSize: 16, textAlign: 'center', color: '#555', marginBottom: 16 },
  image: { width: '100%', height: 220, borderRadius: 12, marginBottom: 16 },
  avatar: { width: 150, height: 150, borderRadius: 75, marginBottom: 16 },
  button: {
    marginTop: 12,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    backgroundColor: '#3b82f6',
    alignSelf: 'stretch',
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontSize: 17, fontWeight: '600', letterSpacing: 0.4 },
});
