import { useSettingsStore } from '../../store/settingsStore';
import { IconSun, IconMoon, IconAuto } from '../icons';

const themes = ['light', 'dark', 'system'] as const;

const icons: Record<(typeof themes)[number], typeof IconSun> = {
  light: IconSun,
  dark: IconMoon,
  system: IconAuto,
};

const labels: Record<(typeof themes)[number], string> = {
  light: 'Light',
  dark: 'Dark',
  system: 'Auto',
};

export function ThemeToggle() {
  const theme = useSettingsStore((s) => s.theme);
  const setTheme = useSettingsStore((s) => s.setTheme);

  const next = () => {
    const idx = themes.indexOf(theme);
    setTheme(themes[(idx + 1) % themes.length]);
  };

  const Icon = icons[theme];

  return (
    <button
      onClick={next}
      className="p-2.5 rounded-lg bg-surface-alt text-text-secondary border border-border-thin hover:bg-cell-highlighted transition-colors cursor-pointer"
      title={`Theme: ${labels[theme]}`}
    >
      <Icon />
    </button>
  );
}
