// Importa React e hooks para gerenciamento de estados e efeitos colaterais
import React, { useState, useEffect } from "react";
// Biblioteca para armazenamento local persistente (tipo LocalStorage no web)
import AsyncStorage from "@react-native-async-storage/async-storage";

// Importa componentes do React Native
import {
  StyleSheet,       // Permite criar estilos para os componentes
  Text,             // Componente para exibir textos
  View,             // Componente contêiner (como <div> no web)
  TextInput,        // Campo de entrada de texto
  TouchableOpacity, // Botão clicável com efeito de opacidade
  FlatList,         // Lista performática para exibir arrays
  Modal,            // Componente para janelas modais
  Alert             // Componente para mostrar alertas nativos
} from "react-native";

// Componente principal do app
export default function App() {
  // Estados do aplicativo
  const [tarefa, setTarefa] = useState("");         // Texto digitado no input
  const [lista, setLista] = useState([]);           // Lista de tarefas
  const [editando, setEditando] = useState(null);   // Id da tarefa em edição
  const [novoTexto, setNovoTexto] = useState("");   // Texto temporário de edição
  const [modalVisivel, setModalVisivel] = useState(false); // Controla visibilidade do modal

  // useEffect: carrega a lista do AsyncStorage ao iniciar o app
  useEffect(() => {
    const carregarLista = async () => {
      try {
        const listaSalva = await AsyncStorage.getItem("@tarefas"); // Lê lista salva
        if (listaSalva !== null) {
          setLista(JSON.parse(listaSalva)); // Atualiza o estado com a lista salva
        }
      } catch (e) {
        console.log("Erro ao carregar a lista", e);
      }
    };
    carregarLista();
  }, []); // [] garante que rode apenas uma vez ao iniciar

  // Função para salvar a lista no AsyncStorage
  const salvarListaNoStorage = async (listaParaSalvar) => {
    try {
      await AsyncStorage.setItem("@tarefas", JSON.stringify(listaParaSalvar));
    } catch (e) {
      console.log("Erro ao salvar a lista", e);
    }
  };

  // Adiciona uma nova tarefa
  const adicionarTarefa = () => {
    if (tarefa.trim() === "") {                   // Verifica se input está vazio
      Alert.alert("Atenção", "Digite uma tarefa!"); // Mostra alerta nativo
      return;                                     // Sai da função sem adicionar
    }
    const novaLista = [
      ...lista,                                    // Copia lista existente
      { id: Date.now().toString(), texto: tarefa, concluida: false } // Adiciona nova tarefa
    ];
    setLista(novaLista);                           // Atualiza estado
    setTarefa("");                                 // Limpa input
    salvarListaNoStorage(novaLista);               // Salva lista atualizada
  };

  // Alterna o estado de concluída de uma tarefa
  const toggleConcluida = (id) => {
    const novaLista = lista.map((item) =>
      item.id === id ? { ...item, concluida: !item.concluida } : item // Inverte concluída
    );
    setLista(novaLista);                           // Atualiza lista
    salvarListaNoStorage(novaLista);               // Salva no storage
  };

  // Remove uma tarefa pelo id
  const removerTarefa = (id) => {
    const novaLista = lista.filter((item) => item.id !== id); // Filtra tarefa
    setLista(novaLista);                           // Atualiza lista
    salvarListaNoStorage(novaLista);               // Salva lista atualizada
  };

  // Limpa toda a lista de tarefas
  const limparLista = () => {
    setLista([]);                                  // Lista vazia
    salvarListaNoStorage([]);                      // Salva lista vazia
  };

  // Abre o modal de edição
  const abrirEdicao = (item) => {
    setEditando(item.id);                          // Define tarefa a ser editada
    setNovoTexto(item.texto);                      // Coloca texto atual no input
    setModalVisivel(true);                         // Exibe modal
  };

  // Salva a edição de uma tarefa
  const salvarEdicao = () => {
    const novaLista = lista.map((item) =>
      item.id === editando ? { ...item, texto: novoTexto } : item // Atualiza texto
    );
    setLista(novaLista);                           // Atualiza lista
    setEditando(null);                             // Limpa estado de edição
    setNovoTexto("");                              // Limpa input de edição
    setModalVisivel(false);                        // Fecha modal
    salvarListaNoStorage(novaLista);               // Salva lista editada
  };

  // Renderiza interface
  return (
    <View style={styles.container}>
      {/* Título */}
      <Text style={styles.titulo}>Lista de Tarefas</Text>

      {/* Campo de input */}
      <TextInput
        style={styles.input}
        placeholder="Digite a tarefa"
        value={tarefa}                     // Valor controlado pelo estado
        onChangeText={setTarefa}           // Atualiza estado ao digitar
        onSubmitEditing={adicionarTarefa}  // Enter adiciona tarefa
      />

      {/* Botões Adicionar e Limpar */}
      <View style={styles.botoes}>
        <TouchableOpacity style={styles.botao} onPress={adicionarTarefa}>
          <Text style={styles.textoBotao}>Adicionar</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.botao, { backgroundColor: "#e74c3c" }]}
          onPress={limparLista}
        >
          <Text style={styles.textoBotao}>Limpar</Text>
        </TouchableOpacity>
      </View>

      {/* Lista de tarefas */}
      <FlatList
        data={lista}                       // Fonte de dados
        keyExtractor={(item) => item.id}   // Chave única
        renderItem={({ item }) => (
          <View style={styles.item}>
            <TouchableOpacity
              style={{ flex: 1 }}
              onPress={() => toggleConcluida(item.id)} // Alterna concluída
              onLongPress={() => abrirEdicao(item)}   // Long press abre edição
            >
              <Text
                style={[
                  styles.textoItem,
                  item.concluida && styles.concluida // Estilo se concluída
                ]}
              >
                {item.texto} {/* Exibe texto da tarefa */}
              </Text>
            </TouchableOpacity>

            {/* Botão remover */}
            <TouchableOpacity onPress={() => removerTarefa(item.id)}>
              <Text style={styles.remover}>❌</Text>
            </TouchableOpacity>
          </View>
        )}
      />

      {/* Modal de edição */}
      <Modal visible={modalVisivel} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modal}>
            <Text style={{ fontSize: 18, marginBottom: 10 }}>Editar Tarefa</Text>
            <TextInput
              style={styles.input}
              value={novoTexto}             // Texto editado
              onChangeText={setNovoTexto}   // Atualiza estado
            />
            <TouchableOpacity style={styles.botao} onPress={salvarEdicao}>
              <Text style={styles.textoBotao}>Salvar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// Estilos do aplicativo
const styles = StyleSheet.create({
  container: {
    flex: 1,                   // Ocupa toda a tela
    backgroundColor: "#0f2027",
    paddingTop: 50,
    paddingHorizontal: 20,
  },
  titulo: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    color: "#ffffff",
    textShadowColor: "#00ffea",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
    marginBottom: 20,
  },
  input: {
    backgroundColor: "rgba(239, 231, 231, 0.05)",
    color: "#00ffea",
    borderWidth: 1,
    borderColor: "rgba(0, 255, 234, 0.6)",
    padding: 10,
    borderRadius: 6,
    fontFamily: "Courier New",
    marginBottom: 20,
  },
  botoes: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  botao: {
    borderWidth: 2,
    borderColor: "#00ffea",
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: "transparent",
    alignItems: "center",
    flex: 1,
    marginHorizontal: 5,
  },
  textoBotao: {
    color: "#00ffea",
    fontWeight: "bold",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
    marginBottom: 5,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 255, 234, 0.4)",
    backgroundColor: "rgba(0,0,0,0.7)",
    borderRadius: 8,
  },
  textoItem: {
    color: "#ffffff",
    fontSize: 16,
    textShadowColor: "#00ffea",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 5,
    flex: 1,
    flexWrap: "wrap",
    flexShrink: 1,
  },
  concluida: {
    textDecorationLine: "line-through",
    color: "#00ff00",
    textShadowColor: "#00ff00",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  remover: {
    fontSize: 18,
    marginLeft: 10,
    color: "#00ffea",
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
    padding: 20,
  },
  modal: {
    backgroundColor: "#0f2027",
    padding: 20,
    borderRadius: 8,
  },
});
