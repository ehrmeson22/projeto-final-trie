// Palavra inicial para que a árvore já apareça preenchida ao abrir a página.
const palavrasIniciais = ["casa"];

// Cria a Trie e carrega as palavras iniciais nela.
const trie = new Trie();
palavrasIniciais.forEach((palavra) => trie.inserir(palavra));

// Guarda referências aos elementos HTML que a aplicação precisa atualizar.
const searchInput = document.querySelector("#search-input");
const suggestionsList = document.querySelector("#suggestions");
const searchStatus = document.querySelector("#search-status");
const wordCount = document.querySelector("#word-count");
const exactSearchResult = document.querySelector("#exact-search-result");
const addForm = document.querySelector("#add-form");
const newWordInput = document.querySelector("#new-word");
const addStatus = document.querySelector("#add-status");
const treeSvg = document.querySelector("#trie-svg");
const treeViewport = document.querySelector("#trie-viewport");
const treeSummary = document.querySelector("#tree-summary");
const treeWordCount = document.querySelector("#tree-word-count");

// SVG exige que os elementos sejam criados no namespace próprio.
const svgNamespace = "http://www.w3.org/2000/svg";

/** Cria um elemento SVG e aplica seus atributos, como posição, tamanho e classe. */
function criarElementoSvg(nome, atributos = {}) {
  const elemento = document.createElementNS(svgNamespace, nome);
  for (const [chave, valor] of Object.entries(atributos)) {
    elemento.setAttribute(chave, valor);
  }
  return elemento;
}

/**
 * Desenha a Trie atual dentro do SVG: calcula as posições dos nós,
 * liga pais e filhos e destaca o caminho da inserção mais recente.
 */
function desenharTrie() {
  treeSvg.replaceChildren();

  const nos = [];
  let folhas = 0;
  let profundidadeMaxima = 0;

  // Calcula as coordenadas recursivamente. Folhas recebem posições horizontais;
  // cada nó pai fica centralizado em relação aos seus filhos.
  function posicionar(no, profundidade = 0, pai = null) {
    profundidadeMaxima = Math.max(profundidadeMaxima, profundidade);
    const filhos = Array.from(no.filhos.values());
    const filhosPosicionados = filhos.map((filho) => posicionar(filho, profundidade + 1));
    const x = filhosPosicionados.length
      ? (filhosPosicionados[0].x + filhosPosicionados[filhosPosicionados.length - 1].x) / 2
      : folhas++ * 116;
    const item = { no, profundidade, x, pai };
    filhosPosicionados.forEach((filho) => { filho.pai = no; });
    nos.push(item);
    return item;
  }

  posicionar(trie.raiz);
  const largura = Math.max(440, folhas * 116 + 120);
  const altura = Math.max(190, (profundidadeMaxima + 1) * 88 + 44);
  const deslocamentoX = (largura - Math.max(0, folhas - 1) * 116) / 2;
  const posicoes = new Map();

  for (const item of nos) {
    item.x += deslocamentoX;
    item.y = 42 + item.profundidade * 88;
    posicoes.set(item.no, item);
  }

  treeSvg.setAttribute("viewBox", `0 0 ${largura} ${altura}`);
  treeSvg.setAttribute("width", largura);
  treeSvg.setAttribute("height", altura);
  treeSvg.style.width = `${largura}px`;

  const ultimaInsercao = trie.ultimaInsercao;
  // Permite descobrir, ao desenhar cada nó, se ele é novo ou reaproveitado.
  const caminhoAtual = new Map((ultimaInsercao?.caminho || []).map((item) => [item.no, item]));

  // Desenha primeiro as linhas para que os círculos apareçam sobre elas.
  for (const item of nos) {
    if (!item.pai) continue;
    const pai = posicoes.get(item.pai);
    const destaque = caminhoAtual.get(item.no);
    const classe = destaque?.novo ? "tree-edge is-new" : item.no.passagens > 1 ? "tree-edge is-shared" : "tree-edge";
    const yInicio = pai.profundidade === 0 ? pai.y + 18 : pai.y + 19;
    const yFim = item.y - 19;
    treeSvg.append(criarElementoSvg("line", {
      x1: pai.x, y1: yInicio, x2: item.x, y2: yFim, class: classe
    }));
  }

  // Desenha a raiz, os círculos com as letras e os marcadores de fim de palavra.
  for (const item of nos) {
    const no = item.no;
    const destaque = caminhoAtual.get(no);
    if (item.profundidade === 0) {
      treeSvg.append(criarElementoSvg("rect", {
        x: item.x - 43, y: item.y - 17, width: 86, height: 34, rx: 17, class: "root-node"
      }));
      const textoRaiz = criarElementoSvg("text", { x: item.x, y: item.y + 4, class: "root-label" });
      textoRaiz.textContent = "RAIZ";
      treeSvg.append(textoRaiz);
      continue;
    }

    if (no.fimDaPalavra) {
      treeSvg.append(criarElementoSvg("circle", {
        cx: item.x, cy: item.y, r: 24, class: "terminal-ring"
      }));
    }

    let classeNo = "tree-node";
    if (destaque?.novo) classeNo += " is-new";
    else if (no.passagens > 1) classeNo += " is-shared";

    treeSvg.append(criarElementoSvg("circle", {
      cx: item.x, cy: item.y, r: 19, class: classeNo
    }));

    const rotulo = criarElementoSvg("text", { x: item.x, y: item.y + 5, class: "node-label" });
    rotulo.textContent = no.caractere;
    treeSvg.append(rotulo);

    if (no.fimDaPalavra) {
      const palavra = criarElementoSvg("text", { x: item.x, y: item.y + 39, class: "terminal-label" });
      palavra.textContent = no.palavra;
      treeSvg.append(palavra);
    }
  }

  treeWordCount.textContent = `${trie.palavras.size} ${trie.palavras.size === 1 ? "palavra" : "palavras"}`;
  treeViewport.setAttribute("aria-label", `Árvore Trie com ${trie.palavras.size} palavras armazenadas`);

  if (!ultimaInsercao) {
    treeSummary.textContent = "Cada círculo representa uma letra. Palavras com o mesmo começo compartilham nós.";
    return;
  }

  if (ultimaInsercao.duplicada) {
    treeSummary.textContent = `“${ultimaInsercao.palavra}” já estava na Trie; nenhum nó novo foi criado.`;
    return;
  }

  const novos = ultimaInsercao.caminho.filter((item) => item.novo).map((item) => item.no.caractere);
  const reutilizados = ultimaInsercao.caminho.filter((item) => !item.novo).map((item) => item.no.caractere);
  const partes = [];
  partes.push(novos.length ? `criou ${novos.join(" → ")}` : "não precisou criar nós");
  if (reutilizados.length) partes.push(`reutilizou ${reutilizados.join(" → ")}`);
  treeSummary.textContent = `“${ultimaInsercao.palavra}” ${partes.join(" e ")}.`;
}

/** Atualiza o número de palavras exibido na seção de busca. */
function atualizarContagem() {
  const total = trie.palavras.size;
  wordCount.textContent = `${total} ${total === 1 ? "palavra" : "palavras"}`;
}

/** Consulta a Trie com o prefixo digitado e monta a lista de sugestões no HTML. */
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

// Atualiza as sugestões a cada alteração no campo de busca.
searchInput.addEventListener("input", mostrarSugestoes);

document.querySelector("#clear-search").addEventListener("click", () => {
  searchInput.value = "";
  mostrarSugestoes();
  searchInput.focus();
});

// O botão verifica uma palavra completa, não apenas se ela existe como prefixo.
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

// Limpa os dados e redesenha a página com uma Trie vazia.
document.querySelector("#clear-trie").addEventListener("click", () => {
  trie.limpar();
  searchInput.value = "";
  newWordInput.value = "";
  addStatus.textContent = "Trie limpa. Adicione uma palavra para começar uma nova árvore.";
  addStatus.className = "helper-text";
  exactSearchResult.textContent = "";
  atualizarContagem();
  mostrarSugestoes();
  desenharTrie();
});

/** Insere uma palavra e sincroniza mensagens, contagem, sugestões e desenho. */
function inserirNaAplicacao(palavra) {
  if (!palavra) {
    addStatus.textContent = "Digite uma palavra antes de inserir.";
    addStatus.className = "helper-text error-message";
    return false;
  }

  const inserida = trie.inserir(palavra);
  if (!inserida) {
    addStatus.textContent = `“${palavra}” já está na Trie.`;
    addStatus.className = "helper-text info-message";
    desenharTrie();
    return false;
  }

  addStatus.textContent = `“${palavra}” foi inserida. Agora você pode buscá-la.`;
  addStatus.className = "helper-text success-message";
  atualizarContagem();
  desenharTrie();
  mostrarSugestoes();
  return true;
}

// Trata o envio do formulário de inserção sem recarregar a página.
addForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (inserirNaAplicacao(newWordInput.value.trim())) {
    newWordInput.value = "";
  } else if (!newWordInput.value.trim()) {
    newWordInput.focus();
  }
});

// Os botões de exemplo usam a mesma rotina do formulário de inserção.
document.querySelectorAll(".example-chip").forEach((botao) => {
  botao.addEventListener("click", () => inserirNaAplicacao(botao.dataset.word));
});

// Renderiza o estado inicial da aplicação.
atualizarContagem();
desenharTrie();
