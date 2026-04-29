import { useState } from 'react';
import { getTechniquesByTier, TECHNIQUE_EXAMPLES } from '../../engine/techniques/catalog';
import { useTrainingStore } from '../../store/trainingStore';
import type { Tier } from '../../engine/techniques/types';
import { IconCheck } from '../icons';

const TIER_CONFIG: Record<Tier, { label: string; color: string; bgColor: string }> = {
  beginner: { label: 'Beginner', color: 'text-green-700 dark:text-green-400', bgColor: 'bg-green-100 dark:bg-green-900/30' },
  intermediate: { label: 'Intermediate', color: 'text-blue-700 dark:text-blue-400', bgColor: 'bg-blue-100 dark:bg-blue-900/30' },
  advanced: { label: 'Advanced', color: 'text-purple-700 dark:text-purple-400', bgColor: 'bg-purple-100 dark:bg-purple-900/30' },
  expert: { label: 'Expert', color: 'text-red-700 dark:text-red-400', bgColor: 'bg-red-100 dark:bg-red-900/30' },
};

export function TechniqueList() {
  const startLesson = useTrainingStore((s) => s.startLesson);
  const progress = useTrainingStore((s) => s.progress);
  const resetProgress = useTrainingStore((s) => s.resetProgress);
  const [expandedTiers, setExpandedTiers] = useState<Set<Tier>>(new Set(['beginner', 'intermediate', 'advanced', 'expert']));

  const tiers = getTechniquesByTier();
  const totalTechniques = Object.values(tiers).flat().length;
  const completedCount = Object.values(progress).filter((p) => p.completed).length;

  const toggleTier = (tier: Tier) => {
    setExpandedTiers((prev) => {
      const next = new Set(prev);
      if (next.has(tier)) next.delete(tier);
      else next.add(tier);
      return next;
    });
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Progress bar */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-text-secondary">
            Progress: {completedCount} / {totalTechniques} techniques
          </span>
          {completedCount > 0 && (
            <button
              onClick={resetProgress}
              className="text-xs text-text-secondary hover:text-cell-conflict-text transition-colors cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
        <div className="h-2 bg-surface-alt rounded-full overflow-hidden">
          <div
            className="h-full bg-cell-input rounded-full transition-all duration-500"
            style={{ width: `${(completedCount / totalTechniques) * 100}%` }}
          />
        </div>
      </div>

      {/* Tier sections */}
      {(Object.entries(tiers) as [Tier, typeof tiers.beginner][]).map(([tier, techniques]) => {
        const config = TIER_CONFIG[tier];
        const tierCompleted = techniques.filter((t) => progress[t.id]?.completed).length;
        const isExpanded = expandedTiers.has(tier);

        return (
          <div key={tier} className="mb-4">
            <button
              onClick={() => toggleTier(tier)}
              className="w-full flex items-center justify-between py-2 px-3 rounded-lg hover:bg-surface-alt transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${config.bgColor} ${config.color}`}>
                  {config.label}
                </span>
                <span className="text-sm text-text-secondary">
                  {tierCompleted}/{techniques.length}
                </span>
              </div>
              <svg
                className={`w-4 h-4 text-text-secondary transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>

            {isExpanded && (
              <div className="grid gap-2 mt-2">
                {techniques.map((technique) => {
                  const isCompleted = progress[technique.id]?.completed;

                  return (
                    <button
                      key={technique.id}
                      onClick={() => startLesson(technique.id, [...TECHNIQUE_EXAMPLES[technique.id].grid])}
                      className="flex items-center gap-3 p-3 rounded-lg bg-surface-alt hover:bg-cell-highlighted transition-colors text-left card-shadow cursor-pointer"
                    >
                      <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center ${
                        isCompleted
                          ? 'bg-green-500 text-white'
                          : 'border-2 border-border-thin'
                      }`}>
                        {isCompleted && <IconCheck className="w-3.5 h-3.5" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm text-text-primary">
                          {technique.name}
                        </div>
                        <div className="text-xs text-text-secondary truncate">
                          {technique.shortDescription}
                        </div>
                      </div>
                      <svg
                        className="w-4 h-4 text-text-secondary flex-shrink-0"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
