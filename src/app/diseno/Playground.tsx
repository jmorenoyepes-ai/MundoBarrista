'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { LineupPlayer, Match, MatchEvent } from '@/types/football';
import { Button, MatchdayChips, Tabs } from '@/components/ds/Controls';
import { GoalMoment, type Goal } from '@/components/ds/GoalMoment';

const TABLE_TABS = [
  { id: 'todos', label: 'Posiciones' },
  { id: 'reclasificacion', label: 'Reclasificación' },
  { id: 'descenso', label: 'Descenso' },
];

const MATCHDAYS = [
  ...Array.from({ length: 19 }, (_, i) => ({ id: `f${i + 1}`, label: `Fecha ${i + 1}` })),
  { id: 'cuad', label: 'Cuadrangulares' },
  { id: 'final', label: 'Final' },
];

export function ControlsDemo() {
  const [tab, setTab] = useState('todos');
  const [day, setDay] = useState('f10');
  return (
    <div className="grid gap-8">
      <div className="flex flex-wrap gap-3">
        <Button>Ver partido</Button>
        <Button variant="outline">Ver tabla completa</Button>
        <Button variant="ghost">Calendario</Button>
        <Button disabled>Sin partidos</Button>
      </div>
      <div className="max-w-[560px]">
        <Tabs tabs={TABLE_TABS} value={tab} onChange={setTab} label="Tablas" />
      </div>
      <MatchdayChips items={MATCHDAYS} value={day} onChange={setDay} />
    </div>
  );
}

export function GoalDemo({ match, events, players = [] }: { match: Match; events: MatchEvent[]; players?: LineupPlayer[] }) {
  const goals = events.filter((e) => e.type === 'GOAL');
  const [goal, setGoal] = useState<Goal | null>(null);
  const [n, setN] = useState(0);
  const done = useCallback(() => setGoal(null), []);

  const fire = () => {
    const e = goals[n % goals.length];
    const upTo = goals.slice(0, (n % goals.length) + 1);
    setN(n + 1);
    setGoal({
      key: `${e.id}-${n}`,
      team: e.teamId === match.homeTeam.id ? match.homeTeam : match.awayTeam,
      home: match.homeTeam,
      away: match.awayTeam,
      homeScore: upTo.filter((g) => g.teamId === match.homeTeam.id).length,
      awayScore: upTo.filter((g) => g.teamId === match.awayTeam.id).length,
      minute: e.minute,
      scorer: e.playerName,
      number: players.find((p) => p.name === e.playerName)?.number,
    });
  };

  const auto = useRef(false);
  useEffect(() => {
    if (auto.current || !location.search.includes('gol')) return;
    auto.current = true;
    fire();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <Button onClick={fire} disabled={goal !== null}>
        Simular gol
      </Button>
      <GoalMoment goal={goal} onDone={done} />
    </>
  );
}
