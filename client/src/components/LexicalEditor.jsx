import { $getRoot, $createParagraphNode, $createTextNode, FORMAT_TEXT_COMMAND } from 'lexical';
import { LexicalComposer } from '@lexical/react/LexicalComposer';
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { HistoryPlugin } from '@lexical/react/LexicalHistoryPlugin';
import { OnChangePlugin } from '@lexical/react/LexicalOnChangePlugin';
import { LexicalErrorBoundary } from '@lexical/react/LexicalErrorBoundary';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import FormatBoldIcon from '@mui/icons-material/FormatBold';
import FormatItalicIcon from '@mui/icons-material/FormatItalic';
import FormatUnderlinedIcon from '@mui/icons-material/FormatUnderlined';
import { isLexicalJson, lexicalTheme } from '../lexical/lexicalUtils.js';

function Toolbar() {
  const [editor] = useLexicalComposerContext();
  const format = (style) => editor.dispatchCommand(FORMAT_TEXT_COMMAND, style);

  return (
    <Stack direction="row" spacing={0.5} sx={{ p: 0.5 }}>
      <IconButton size="small" aria-label="gras" onClick={() => format('bold')}>
        <FormatBoldIcon fontSize="small" />
      </IconButton>
      <IconButton size="small" aria-label="italique" onClick={() => format('italic')}>
        <FormatItalicIcon fontSize="small" />
      </IconButton>
      <IconButton size="small" aria-label="souligné" onClick={() => format('underline')}>
        <FormatUnderlinedIcon fontSize="small" />
      </IconButton>
    </Stack>
  );
}

// Éditeur Lexical du formulaire (projet.md §3) : le contenu est remonté
// au parent sous forme de JSON Lexical sérialisé via onChange.
// `initialValue` accepte du JSON Lexical ou du texte simple (anciennes données).
export default function LexicalEditor({ initialValue, onChange, label, placeholder }) {
  const initialConfig = {
    namespace: 'editor',
    theme: lexicalTheme,
    onError: (e) => console.error(e),
    editorState: isLexicalJson(initialValue)
      ? initialValue
      : () => {
          const root = $getRoot();
          if (root.getFirstChild() != null) return;
          const lines = initialValue ? String(initialValue).split('\n') : [''];
          for (const line of lines) {
            const p = $createParagraphNode();
            if (line) p.append($createTextNode(line));
            root.append(p);
          }
        },
  };

  function handleChange(editorState) {
    const json = editorState.toJSON();
    // Champ laissé vide → on renvoie null plutôt qu'un état Lexical vide.
    const isEmpty =
      json.root.children.length === 1 &&
      json.root.children[0].children?.length === 0;
    onChange(isEmpty ? null : JSON.stringify(json));
  }

  return (
    <Box>
      {label && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
          {label}
        </Typography>
      )}
      <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 1, bgcolor: 'background.paper' }}>
        <LexicalComposer initialConfig={initialConfig}>
          <Toolbar />
          <Divider />
          <Box sx={{ position: 'relative' }}>
            <RichTextPlugin
              contentEditable={
                <ContentEditable
                  className="lexical-input"
                  style={{ minHeight: 90, padding: '8px 12px', outline: 'none' }}
                  aria-label={label || 'éditeur de texte riche'}
                />
              }
              placeholder={
                <Typography
                  color="text.disabled"
                  sx={{ position: 'absolute', top: 8, left: 12, pointerEvents: 'none' }}
                >
                  {placeholder || ''}
                </Typography>
              }
              ErrorBoundary={LexicalErrorBoundary}
            />
            <HistoryPlugin />
            <OnChangePlugin onChange={handleChange} ignoreSelectionChange />
          </Box>
        </LexicalComposer>
      </Box>
    </Box>
  );
}
