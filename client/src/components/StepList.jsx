import { useState } from 'react';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import Checkbox from '@mui/material/Checkbox';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import StepTimer from './StepTimer.jsx';
import RichText from './RichText.jsx';

// Étapes avec cases à cocher et barre de progression (projet.md §3).
// La progression vit dans l'état React, elle n'est pas persistée.
export default function StepList({ steps }) {
  const [checked, setChecked] = useState(() => new Set());

  function toggle(id) {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const progress = steps.length ? (checked.size / steps.length) * 100 : 0;

  return (
    <>
      <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 1 }}>
        <Box sx={{ flexGrow: 1 }}>
          <LinearProgress variant="determinate" value={progress} sx={{ height: 8, borderRadius: 4 }} />
        </Box>
        <Typography variant="body2" color="text.secondary">
          {checked.size}/{steps.length}
        </Typography>
      </Stack>

      <List>
        {steps.map((step, index) => {
          const done = checked.has(step.id);
          return (
            <ListItem
              key={step.id}
              divider
              alignItems="flex-start"
              sx={{ opacity: done ? 0.55 : 1, gap: 1 }}
            >
              <Checkbox
                edge="start"
                checked={done}
                onChange={() => toggle(step.id)}
                inputProps={{ 'aria-label': `étape ${index + 1} terminée` }}
              />
              <Box sx={{ flexGrow: 1, pt: 1 }}>
                <Stack direction="row" spacing={1} alignItems="baseline" flexWrap="wrap" useFlexGap>
                  <Typography fontWeight="bold" color="primary">
                    {index + 1}.
                  </Typography>
                  <Box sx={{ flexGrow: 1, textDecoration: done ? 'line-through' : 'none' }}>
                    <RichText content={step.content} />
                  </Box>
                </Stack>
                {step.timer_seconds != null && (
                  <Box sx={{ mt: 0.5 }}>
                    <StepTimer seconds={step.timer_seconds} />
                  </Box>
                )}
              </Box>
            </ListItem>
          );
        })}
      </List>
    </>
  );
}
