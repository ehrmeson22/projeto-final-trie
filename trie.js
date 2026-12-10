/**
 * Prepara palavras para comparação, sem alterar a grafia que será exibida.
 * Por exemplo, "Água" e "agua" recebem a mesma chave de busca.
 */
function normalizar(texto) {
  return texto
    .trim()
    .toLocaleLowerCase("pt-BR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

/** Representa um nó da Trie: uma letra e os caminhos possíveis a partir dela. */
class NoTrie {
  constructor(caractere = "") {
    this.caractere = caractere;
    this.filhos = new Map(); // Liga cada próxima letra ao nó filho correspondente.
    this.fimDaPalavra = false; // Distingue uma palavra completa de um prefixo.
    this.palavra = null; // Guarda a grafia original para mostrar nas sugestões.
    this.passagens = 0; // Conta quantas palavras passam por este nó.
  }
}

/** Gerencia a raiz e as operações de inserção, busca e sugestão de palavras. */
class Trie {
  constructor() {
    this.raiz = new NoTrie();
    this.palavras = new Map(); // Chave normalizada -> grafia original; também evita duplicatas.
    this.ultimaInsercao = null; // Dados usados para destacar o caminho recém-inserido.
  }

  /** Remove todas as palavras e volta a Trie ao estado vazio. */
  limpar() {
    this.raiz = new NoTrie();
    this.palavras.clear();
    this.ultimaInsercao = null;
  }

  /**
   * Insere uma palavra caractere por caractere.
   * Retorna false se estiver vazia ou se uma palavra equivalente já existir.
   */
  inserir(palavra) {
    const original = palavra.trim();
    const chave = normalizar(original);

    if (!chave) return false;
    if (this.palavras.has(chave)) {
      this.ultimaInsercao = { palavra: original, caminho: [], duplicada: true };
      return false;
    }

    let atual = this.raiz;
    const caminho = [];
    for (const caractere of chave) {
      let novo = false;
      // Reutiliza o nó se esse prefixo já existir; cria um novo caso contrário.
      if (!atual.filhos.has(caractere)) {
        atual.filhos.set(caractere, new NoTrie(caractere));
        novo = true;
      }
      atual = atual.filhos.get(caractere);
      atual.passagens += 1;
      // Registra se o nó foi criado agora para colorir a visualização depois.
      caminho.push({ no: atual, novo });
    }

    // Só o último nó recebe a marca: assim, "cas" pode ser prefixo sem ser palavra.
    atual.fimDaPalavra = true;
    atual.palavra = original;
    this.palavras.set(chave, original);
    this.ultimaInsercao = { palavra: original, caminho, duplicada: false };
    return true;
  }

  /** Busca uma palavra completa; encontrar o caminho sozinho não é suficiente. */
  buscar(palavra) {
    const chave = normalizar(palavra);
    if (!chave) return false;

    let atual = this.raiz;
    for (const caractere of chave) {
      if (!atual.filhos.has(caractere)) return false;
      atual = atual.filhos.get(caractere);
    }

    return atual.fimDaPalavra;
  }

  /** Localiza o prefixo e percorre seus descendentes para montar sugestões. */
  sugerir(prefixo, limite = 8) {
    const chave = normalizar(prefixo);
    if (!chave) return [];

    let atual = this.raiz;
    for (const caractere of chave) {
      if (!atual.filhos.has(caractere)) return [];
      atual = atual.filhos.get(caractere);
    }

    const resultados = [];
    // Percurso em profundidade: coleta palavras completas até atingir o limite.
    const percorrer = (no) => {
      if (resultados.length >= limite) return;
      if (no.fimDaPalavra) resultados.push(no.palavra);

      for (const filho of no.filhos.values()) {
        percorrer(filho);
        if (resultados.length >= limite) return;
      }
    };

    percorrer(atual);
    return resultados.sort((a, b) => a.localeCompare(b, "pt-BR"));
  }
}

// Torna a classe acessível ao app.js, carregado como um script separado no HTML.
window.Trie = Trie;
