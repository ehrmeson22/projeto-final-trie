# projeto-final-trie

# Autocomplete com Trie

Este projeto demonstra a estrutura de dados **Trie** por meio de um autocomplete simples. A aplicação permite buscar palavras pelo início, verificar se uma palavra completa está armazenada e inserir novas palavras.

## 1. Conceitos sobre a estrutura

Uma **Trie**, também chamada de **árvore de prefixos**, é uma estrutura de dados usada para armazenar e consultar palavras caractere por caractere. Cada conexão entre nós representa um caractere. Um caminho a partir da raiz representa um prefixo; quando o último nó está marcado como fim de palavra, esse caminho também representa uma palavra completa.

A raiz começa vazia. Palavras com prefixos em comum compartilham os nós desse prefixo. Por exemplo, ao armazenar `casa`, `caso` e `carro`, os caminhos de `casa` e `caso` compartilham `c → a → s`:

```text
raiz
 └─ c
    └─ a
       ├─ s
       │  ├─ a*  (casa)
       │  └─ o*  (caso)
       └─ r
          └─ r
             └─ o*  (carro)
```


O símbolo `*` indica o fim de uma palavra. Isso é importante porque um caminho pode existir sem formar uma palavra completa: `cas` é prefixo de `casa` e `caso`, mas só será uma palavra se o nó de `s` também estiver marcado como fim.

Cada nó deste projeto contém:

- `filhos`: um `Map` com os próximos caracteres e seus nós;
- `fimDaPalavra`: um valor que informa se uma palavra termina naquele nó;
- `palavra`: o texto original, usado para exibir a sugestão com acentos e capitalização preservados.


<img width="542" height="492" alt="image" src="https://github.com/user-attachments/assets/1b3bfeff-5456-420b-a1d5-78adeceb5ddb" />

## 2. Principais operações

### Inserção

A inserção percorre as letras da palavra. Se um caractere ainda não existir entre os filhos do nó atual, um novo nó é criado. Ao chegar ao fim da palavra, o nó é marcado como fim de palavra.

Inserir `caso` depois de `casa` reaproveita os nós `c`, `a` e `s`; cria apenas um novo nó para `o` e marca esse nó como fim.

### Busca exata

A busca exata percorre todos os caracteres. Retorna `true` somente se o caminho completo existir **e** o nó final estiver marcado como fim de palavra. Assim, se a Trie contém `casa`, buscar `cas` retorna `false`.

### Busca por prefixo e sugestões

A busca por prefixo percorre as letras do prefixo sem exigir que ele termine uma palavra. Depois, o autocomplete percorre os nós abaixo daquele ponto e coleta palavras completas para sugerir.

Por exemplo, com as palavras `casa`, `caso` e `carro`, o prefixo `ca` pode produzir as três sugestões.

### Complexidade

Se `L` é o número de caracteres da palavra e `P` é o número de caracteres do prefixo:

| Operação | Complexidade de tempo |
|---|---:|
| Inserção | O(L) |
| Busca exata | O(L) |
| Encontrar o nó de um prefixo | O(P) |
| Listar sugestões | Depende dos nós percorridos abaixo do prefixo e da quantidade de sugestões |

As operações de inserção e busca percorrem os caracteres informados. O uso de memória pode crescer com o número de nós; prefixos compartilhados evitam recriar os mesmos caminhos. O `Map` guarda apenas os filhos que realmente existem.

## 3. Uso da estrutura em aplicações

Tries são úteis quando uma aplicação precisa encontrar palavras ou itens a partir de um prefixo. Alguns exemplos:

- **Autocomplete:** sugere palavras conforme a pessoa digita;
- **Dicionários e verificadores ortográficos:** consultam se uma palavra existe;
- **Busca de contatos:** localiza nomes pelo começo;
- **Sugestões de termos:** encontra consultas ou comandos que começam com o texto digitado;
- **Roteamento de IP:** representa prefixos de endereços para localizar rotas correspondentes.

Neste projeto, a Trie é aplicada a um autocomplete de palavras. A pessoa digita um prefixo e a página lista palavras cadastradas que começam com ele. Também pode conferir se o texto é uma palavra completa e inserir novas palavras durante a demonstração.

## 4. Implementação em JavaScript

A implementação principal está em [`trie.js`](./trie.js). A classe `NoTrie` representa cada nó; a classe `Trie` cria a raiz e oferece inserção, busca exata e sugestões:

```javascript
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
    if (!chave || this.palavras.has(chave)) return false;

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
```

A função `normalizar`, também definida em `trie.js`, prepara o texto para a busca: remove espaços nas pontas, ignora diferenças entre maiúsculas e minúsculas e normaliza acentos. Por exemplo, uma busca por `agua` encontra a palavra cadastrada como `água`, enquanto a aplicação conserva a grafia original na sugestão.

### Experimente no navegador

1. Abra [`index.html`](./index.html) no navegador. Não é necessário instalar dependências.
2. Digite `ca` no campo de busca para ver sugestões.
3. Pesquise exatamente `ca`: o sistema informará que não é uma palavra completa, mesmo que seja prefixo de outras.
4. Insira uma palavra nova, como `casinha`, e pesquise por `casi` para encontrá-la.

Os arquivos da aplicação são:

- [`index.html`](./index.html): estrutura e conteúdo da página;
- [`style.css`](./style.css): estilos visuais;
- [`trie.js`](./trie.js): nós e operações da Trie;
- [`app.js`](./app.js): interação da página com a Trie.

## Conclusão

A Trie organiza palavras pelos seus caracteres e compartilha prefixos em comum. Isso torna a estrutura adequada para buscas por prefixo e sugestões. Nesta demonstração, inserção, busca exata e autocomplete mostram como os mesmos caminhos podem ser reutilizados.
