import Typography from '@mui/material/Typography';
import { LexicalComposer } from '@lexical/react/LexicalComposer';
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { LexicalErrorBoundary } from '@lexical/react/LexicalErrorBoundary';
import { isLexicalJson, lexicalTheme } from '../lexical/lexicalUtils.js';

// Affichage d'un texte riche : éditeur Lexical en lecture seule si le
// contenu est du JSON Lexical, sinon texte simple (projet.md §3).
export default function RichText({ content, variant = 'body1' }) {
  if (!content) return null;

  if (!isLexicalJson(content)) {
    return (
      <Typography variant={variant} sx={{ whiteSpace: 'pre-line' }}>
        {content}
      </Typography>
    );
  }

  const initialConfig = {
    namespace: 'viewer',
    editable: false,
    editorState: content,
    theme: lexicalTheme,
    onError: (e) => console.error(e),
  };

  return (
    // key force la réinitialisation quand le contenu change
    <LexicalComposer key={content} initialConfig={initialConfig}>
      <RichTextPlugin
        contentEditable={<ContentEditable className="lexical-readonly" />}
        ErrorBoundary={LexicalErrorBoundary}
      />
    </LexicalComposer>
  );
}
