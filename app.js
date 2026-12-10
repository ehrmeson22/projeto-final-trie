const palavrasIniciais = [
  "abacate", "abacaxi", "abelha", "água", "alegria", "amor", "amora",
  "andorinha", "anel", "animais", "árvore", "avião", "banana", "biblioteca",
  "bola", "borboleta", "cachorro", "caderno", "café", "caneta", "carro",
  "casa", "casaco", "casamento", "casinha", "caso", "celular", "cidade",
  "computador", "coração", "desenvolvimento", "flor", "futebol", "gato",
  "janela", "javascript", "livro", "maçã", "mar", "música", "natureza",
  "programação", "teclado", "telefone"
];

const trie = new Trie();
palavrasIniciais.forEach((palavra) => trie.inserir(palavra));

const searchInput = document.querySelector("#search-input");
const suggestionsList = document.querySelector("#suggestions");
const searchStatus = document.querySelector("#search-status");
const wordCount = document.querySelector("#word-count");
const exactSearchResult = document.querySelector("#exact-search-result");
const addForm = document.querySelector("#add-form");
const newWordInput = document.querySelector("#new-word");
const addStatus = document.querySelector("#add-status");

function atualizarContagem() {
  const total = trie.palavras.size;
  wordCount.textContent = `${total} ${total === 1 ? "palavra" : "palavras"}`;
}

function mostrarSugestoes() {
  const prefixo = searchInput.value.trim();
  suggestionsList.replaceChildren();
  exactSearchResult.textContent = "";

  if (!prefixo) {
    searchStatus.textContent = "Digite um prefixo para ver sugestões.";
    return;
  }

  const sugestoes = trie.sugerir(prefixo);
  if (sugestoes.length === 0) {
    searchStatus.textContent = `Nenhuma palavra encontrada começando com “${prefixo}”.`;
    return;
  }

  searchStatus.textContent = `${sugestoes.length} ${sugestoes.length === 1 ? "sugestão" : "sugestões"} para “${prefixo}”:`;

  for (const palavra of sugestoes) {
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "suggestion-button";
    button.textContent = palavra;
    button.addEventListener("click", () => {
      searchInput.value = palavra;
      mostrarSugestoes();
      exactSearchResult.textContent = `“${palavra}” está na Trie.`;
      exactSearchResult.className = "success-message";
      searchInput.focus();
    });
    item.append(button);
    suggestionsList.append(item);
  }
}

searchInput.addEventListener("input", mostrarSugestoes);

document.querySelector("#clear-search").addEventListener("click", () => {
  searchInput.value = "";
  mostrarSugestoes();
  searchInput.focus();
});

document.querySelector("#exact-search-button").addEventListener("click", () => {
  const palavra = searchInput.value.trim();
  if (!palavra) {
    exactSearchResult.textContent = "Digite uma palavra primeiro.";
    exactSearchResult.className = "info-message";
    return;
  }

  const existe = trie.buscar(palavra);
  exactSearchResult.textContent = existe
    ? `“${palavra}” está na Trie.`
    : `“${palavra}” não está na Trie como palavra completa.`;
  exactSearchResult.className = existe ? "success-message" : "error-message";
});

addForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const palavra = newWordInput.value.trim();

  if (!palavra) {
    addStatus.textContent = "Digite uma palavra antes de inserir.";
    addStatus.className = "helper-text error-message";
    newWordInput.focus();
    return;
  }

  const inserida = trie.inserir(palavra);
  if (!inserida) {
    addStatus.textContent = `“${palavra}” já está na Trie.`;
    addStatus.className = "helper-text info-message";
    return;
  }

  addStatus.textContent = `“${palavra}” foi inserida. Agora você pode buscá-la.`;
  addStatus.className = "helper-text success-message";
  newWordInput.value = "";
  atualizarContagem();
  mostrarSugestoes();
});

atualizarContagem();
