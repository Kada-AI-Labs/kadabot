import { createContext, lazy, Suspense, useContext, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ProductRail } from './ProductRail';
import './shell.css';

const CommandPalette = lazy(() => import('./CommandPalette'));
export type ThemeMode = 'auto' | 'light' | 'dark';
export const accents = { violet: '紫色', blue: '蓝色', cyan: '青色', green: '绿色', orange: '橙色', red: '红色', pink: '粉色', gray: '石墨色' };
type Accent = keyof typeof accents;
type Appearance = {
  mode: ThemeMode; theme: 'dark' | 'light'; accent: Accent; reduceMotion: boolean;
  setMode: (mode: ThemeMode) => void; setAccent: (accent: Accent) => void;
  setReduceMotion: (enabled: boolean) => void;
};
const ThemeContext = createContext<Appearance | null>(null);
export function useAppearance() {
  const value = useContext(ThemeContext);
  if (!value) throw new Error('Appearance needs ProductShell');
  return value;
}
export function ThemeToggle() {
  const { theme, setMode } = useAppearance();
  const toggleTheme = () => setMode(theme === 'dark' ? 'light' : 'dark');
  return <Button variant="ghost" size="icon" aria-label={theme === 'dark' ? '切换浅色主题' : '切换深色主题'} onClick={toggleTheme}>{theme === 'dark' ? <Sun /> : <Moon />}</Button>;
}
export function openCommandPalette() { window.dispatchEvent(new Event('kada:command')); }
export function isSettingsRoute({ pathname, search }: Pick<Location, 'pathname' | 'search'>) {
  if (pathname !== '/workbench') return pathname !== '/workboard';
  const query = new URLSearchParams(search);
  return query.get('view') === 'settings' && !query.get('thread') && !query.get('task');
}
export function ProductShell() {
  const location = useLocation();
  const [mode, setMode] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('kada-theme');
    return saved === 'light' || saved === 'dark' ? saved : 'auto';
  });
  const [accent, setAccent] = useState<Accent>(() => {
    const key = localStorage.getItem('kada-accent');
    return key && Object.hasOwn(accents, key) ? key as Accent : 'violet';
  });
  const [reduceMotion, setReduceMotion] = useState(() => localStorage.getItem('kada-reduce-motion') === '1');
  const [systemDark, setSystemDark] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches);
  const theme = mode === 'auto' ? systemDark ? 'dark' : 'light' : mode;
  const [commandOpen, setCommandOpen] = useState(false), [commandLoaded, setCommandLoaded] = useState(false);
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.classList.toggle('dark', theme === 'dark');
    root.dataset.accent = accent;
    root.toggleAttribute('data-reduce-motion', reduceMotion);
    if (mode === 'auto') localStorage.removeItem('kada-theme');
    else localStorage.setItem('kada-theme', mode);
    localStorage.setItem('kada-accent', accent);
    localStorage.setItem('kada-reduce-motion', reduceMotion ? '1' : '0');
  }, [theme, mode, accent, reduceMotion]);
  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)');
    const change = () => setSystemDark(media.matches);
    const open = () => { setCommandLoaded(true); setCommandOpen(true); };
    const key = (event: KeyboardEvent) => { if (!event.isComposing && (event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === 'k') { event.preventDefault(); open(); } };
    media.addEventListener('change', change); window.addEventListener('kada:command', open); window.addEventListener('keydown', key, true);
    return () => { media.removeEventListener('change', change); window.removeEventListener('kada:command', open); window.removeEventListener('keydown', key, true); };
  }, []);
  const value = useMemo(() => ({ theme, mode, accent, reduceMotion, setMode, setAccent, setReduceMotion }), [theme, mode, accent, reduceMotion]);
  return <ThemeContext.Provider value={value}>
    <div className="product-app" data-workbench={location.pathname === '/workbench'} data-settings={isSettingsRoute(location)}>
      <ProductRail />
      <div className="product-outlet"><Outlet /></div>
    </div>
    {commandLoaded && <Suspense fallback={null}><CommandPalette open={commandOpen} onOpenChange={setCommandOpen} /></Suspense>}
  </ThemeContext.Provider>;
}
