function normalizar(texto) {
  return texto
    .trim()
    .toLocaleLowerCase("pt-BR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

class NoTrie {
  constructor(caractere = "") {
    this.caractere = caractere;
    this.filhos = new Map();
    this.fimDaPalavra = false;
    this.palavra = null;
    this.passagens = 0;
  }
}

class Trie {
  constructor() {
    this.raiz = new NoTrie();
    this.palavras = new Map();
    this.ultimaInsercao = null;
  }

  limpar() {
    this.raiz = new NoTrie();
    this.palavras.clear();
    this.ultimaInsercao = null;
  }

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
      if (!atual.filhos.has(caractere)) {
        atual.filhos.set(caractere, new NoTrie(caractere));
        novo = true;
      }
      atual = atual.filhos.get(caractere);
      atual.passagens += 1;
      caminho.push({ no: atual, novo });
    }

    atual.fimDaPalavra = true;
    atual.palavra = original;
    this.palavras.set(chave, original);
    this.ultimaInsercao = { palavra: original, caminho, duplicada: false };
    return true;
  }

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

  sugerir(prefixo, limite = 8) {
    const chave = normalizar(prefixo);
    if (!chave) return [];

    let atual = this.raiz;
    for (const caractere of chave) {
      if (!atual.filhos.has(caractere)) return [];
      atual = atual.filhos.get(caractere);
    }

    const resultados = [];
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

window.Trie = Trie;
