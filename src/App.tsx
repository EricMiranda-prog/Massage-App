import { useCallback, useEffect, useState } from 'react';
import { MUSCLE_BY_ID, musclesOf, type View } from './data/anatomy';
import { useStored, useStoredSet } from './lib/store';
import { Tray } from './components/Tray';
import { AtlasScreen } from './screens/AtlasScreen';
import { RoutineScreen } from './screens/RoutineScreen';
import { PlayerScreen } from './screens/PlayerScreen';
import { SafetyScreen, Welcome } from './screens/SafetyScreen';

type Screen =
  | { name: 'atlas'; region: string | null }
  | { name: 'routine' }
  | { name: 'player'; ids: string[] }
  | { name: 'safety' };

const HOME: Screen = { name: 'atlas', region: null };

function readScreen(state: unknown): Screen {
  return state && typeof state === 'object' && 'name' in state ? (state as Screen) : HOME;
}

export default function App() {
  const [accepted, setAccepted] = useStored('aceite', false);
  const [view, setView] = useStored<View>('vista', 'frente');
  const [selection, setSelection] = useStored<string[]>('selecao', []);
  const [lastSelection, setLastSelection] = useStored<string[]>('ultima-selecao', []);
  const favorites = useStoredSet('favoritas');
  const [screen, setScreen] = useState<Screen>(() => readScreen(history.state));

  // Navegação integrada ao botão "voltar" do aparelho.
  useEffect(() => {
    if (!history.state) history.replaceState(HOME, '');
    const onPop = (e: PopStateEvent) => {
      setScreen(readScreen(e.state));
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const go = useCallback((s: Screen) => {
    history.pushState(s, '');
    setScreen(s);
    window.scrollTo({ top: 0 });
  }, []);

  const back = useCallback(() => {
    if (history.state && readScreen(history.state).name !== 'atlas') history.back();
    else if (screen.name === 'atlas' && screen.region) history.back();
    else go(HOME);
  }, [screen, go]);

  // A seleção atual vira "última seleção" para ser retomada depois.
  useEffect(() => {
    if (selection.length > 0) setLastSelection(selection);
  }, [selection, setLastSelection]);

  const toggle = useCallback(
    (id: string) => setSelection((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id])),
    [setSelection],
  );

  const setRegion = useCallback(
    (regionId: string, on: boolean) => {
      const ids = musclesOf(regionId).map((m) => m.id);
      setSelection((s) => (on ? [...s, ...ids.filter((id) => !s.includes(id))] : s.filter((id) => !ids.includes(id))));
    },
    [setSelection],
  );

  if (!accepted) return <Welcome onAccept={() => setAccepted(true)} />;

  const cleanSelection = selection.filter((id) => MUSCLE_BY_ID[id]);

  switch (screen.name) {
    case 'routine':
      return (
        <RoutineScreen
          selection={cleanSelection}
          onRemove={toggle}
          favorites={favorites.list}
          onFavorite={favorites.toggle}
          onBack={back}
          onSafety={() => go({ name: 'safety' })}
          onPlay={(ids) => go({ name: 'player', ids })}
        />
      );
    case 'player':
      return <PlayerScreen ids={screen.ids} onExit={back} />;
    case 'safety':
      return <SafetyScreen onBack={back} />;
    default:
      return (
        <>
          <AtlasScreen
            view={view}
            onView={(v) => {
              setView(v);
              window.scrollTo({ top: 0 });
            }}
            regionId={screen.region}
            onRegion={(id) => go({ name: 'atlas', region: id })}
            onBack={back}
            onSafety={() => go({ name: 'safety' })}
            selection={cleanSelection}
            onToggle={toggle}
            onSetRegion={setRegion}
            lastSelection={lastSelection.filter((id) => MUSCLE_BY_ID[id])}
            onResume={() => setSelection(lastSelection)}
          />
          <Tray selection={cleanSelection} onOpen={() => go({ name: 'routine' })} onClear={() => setSelection([])} />
        </>
      );
  }
}
