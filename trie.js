function normalizar(texto) {
  return texto
    .trim()
    .toLocaleLowerCase("pt-BR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

class NoTrie {
  constructor() {
    this.filhos = new Map();
    this.fimDaPalavra = false;
    this.palavra = null;
  }
}

class Trie {
  constructor() {
    this.raiz = new NoTrie();
    this.palavras = new Map();
  }

  inserir(palavra) {
    const original = palavra.trim();
    const chave = normalizar(original);

    if (!chave) return false;
    if (this.palavras.has(chave)) return false;

    let atual = this.raiz;
    for (const caractere of chave) {
      if (!atual.filhos.has(caractere)) {
        atual.filhos.set(caractere, new NoTrie());
      }
      atual = atual.filhos.get(caractere);
    }

    atual.fimDaPalavra = true;
    atual.palavra = original;
    this.palavras.set(chave, original);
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
