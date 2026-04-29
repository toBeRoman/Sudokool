import { useEffect } from 'react';
import { useGameStore } from '../../store/gameStore';
import { IconClock } from '../icons';

interface TimerProps {
  mistakes: number;
  isGameOver: boolean;
}

export function Timer({ mistakes, isGameOver }: TimerProps) {
  const timer = useGameStore((s) => s.timer);
  const isRunning = useGameStore((s) => s.isRunning);
  const tick = useGameStore((s) => s.tick);

  useEffect(() => {
    if (!isRunning) return;
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [isRunning, tick]);

  const minutes = Math.floor(timer / 60);
  const seconds = timer % 60;
  const display = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  return (
    <div className="flex items-center gap-2.5 bg-surface-alt rounded-full px-3 py-1.5 border border-border-thin">
      <div className="flex items-center gap-1.5 text-text-secondary" aria-label={`Time: ${display}`}>
        <IconClock />
        <span className="font-mono text-sm tabular-nums">{display}</span>
      </div>
      <span className="w-px h-4 bg-border-thin" />
      <div className="flex items-center gap-0.5" title={`Mistakes: ${mistakes}/3`}>
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className={`text-xs ${i < mistakes ? (isGameOver ? 'text-cell-conflict-text animate-pulse' : 'text-cell-conflict-text') : 'text-border-thin'}`}
          >
            ●
          </span>
        ))}
      </div>
    </div>
  );
}
