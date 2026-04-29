import { useTutorStore } from '../../store/tutorStore';

export function TutorToggle() {
  const enabled = useTutorStore((s) => s.enabled);
  const toggle = useTutorStore((s) => s.toggle);

  return (
    <button
      onClick={toggle}
      className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
        enabled
          ? 'bg-green-600 text-white hover:bg-green-700'
          : 'bg-surface text-text-primary hover:bg-cell-highlighted'
      }`}
      title={enabled ? 'Disable tutor mode' : 'Enable tutor mode'}
    >
      Tutor {enabled ? 'ON' : 'OFF'}
    </button>
  );
}
