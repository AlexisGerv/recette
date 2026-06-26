import { useEffect, useRef, useState } from 'react';
import Stack from '@mui/material/Stack';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import ReplayIcon from '@mui/icons-material/Replay';
import TimerIcon from '@mui/icons-material/Timer';

function format(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(s).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

// Bip simple via Web Audio à la fin du compte à rebours.
function beep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    osc.start();
    osc.stop(ctx.currentTime + 0.6);
    osc.onended = () => ctx.close();
  } catch {
    // pas de son disponible : le passage au rouge suffit
  }
}

// Minuteur à rebours d'une étape, basé sur timer_seconds (projet.md §3).
// L'état vit côté React uniquement, rien n'est persisté.
export default function StepTimer({ seconds }) {
  const [remaining, setRemaining] = useState(seconds);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (!running) return undefined;
    intervalRef.current = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          clearInterval(intervalRef.current);
          setRunning(false);
          beep();
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [running]);

  const finished = remaining === 0;

  return (
    <Stack direction="row" spacing={0.5} alignItems="center">
      <Chip
        icon={<TimerIcon />}
        label={
          <Typography component="span" variant="body2" fontFamily="monospace">
            {format(remaining)}
          </Typography>
        }
        color={finished ? 'error' : running ? 'secondary' : 'default'}
        size="small"
      />
      {!finished && (
        <IconButton
          size="small"
          aria-label={running ? 'mettre en pause' : 'démarrer le minuteur'}
          onClick={() => setRunning(!running)}
        >
          {running ? <PauseIcon fontSize="small" /> : <PlayArrowIcon fontSize="small" />}
        </IconButton>
      )}
      {(finished || remaining !== seconds) && (
        <IconButton
          size="small"
          aria-label="réinitialiser le minuteur"
          onClick={() => {
            setRunning(false);
            setRemaining(seconds);
          }}
        >
          <ReplayIcon fontSize="small" />
        </IconButton>
      )}
    </Stack>
  );
}
