// Le contenu stocké en base est soit du JSON Lexical sérialisé,
// soit du texte simple (projet.md §6-7). Ces helpers font la distinction.

export function isLexicalJson(value) {
  if (typeof value !== 'string' || !value.trim().startsWith('{')) return false;
  try {
    const parsed = JSON.parse(value);
    return !!parsed && typeof parsed === 'object' && !!parsed.root;
  } catch {
    return false;
  }
}

export const lexicalTheme = {
  paragraph: 'lexical-paragraph',
  text: {
    bold: 'lexical-bold',
    italic: 'lexical-italic',
    underline: 'lexical-underline',
  },
};
