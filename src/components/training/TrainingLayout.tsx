import { useTrainingStore } from '../../store/trainingStore';
import { TechniqueList } from './TechniqueList';
import { LessonView } from './LessonView';

export function TrainingLayout() {
  const activeTechnique = useTrainingStore((s) => s.activeTechnique);

  return (
    <div className="min-h-screen bg-surface p-4 sm:p-6 lg:p-8">
      <header className="text-center mb-4 sm:mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-text-primary">
          Sudokool
        </h1>
        <p className="text-sm text-text-secondary">Techniques Training</p>
      </header>

      {activeTechnique ? <LessonView /> : <TechniqueList />}
    </div>
  );
}
