'use client';

import { useState, useMemo } from 'react';

function getNextRuns(cron: string, count: number = 5): string[] {
  try {
    const parts = cron.split(' ');
    if (parts.length !== 5) return [];
    const [min, hour, day, month, dow] = parts;
    const runs: string[] = [];
    const now = new Date();
    let checkDate = new Date(now);
    checkDate.setSeconds(0);
    checkDate.setMilliseconds(0);

    while (runs.length < count && checkDate.getTime() - now.getTime() < 365 * 24 * 60 * 60 * 1000) {
      checkDate.setMinutes(checkDate.getMinutes() + 1);
      const m = checkDate.getMinutes();
      const h = checkDate.getHours();
      const d = checkDate.getDate();
      const mon = checkDate.getMonth() + 1;
      const dowNum = checkDate.getDay();

      if (matchField(min, m) && matchField(hour, h) && matchField(day, d) && matchField(month, mon) && matchField(dow, dowNum)) {
        const dateStr = `${checkDate.getFullYear()}-${String(checkDate.getMonth() + 1).padStart(2, '0')}-${String(checkDate.getDate()).padStart(2, '0')}`;
        const timeStr = `${String(checkDate.getHours()).padStart(2, '0')}:${String(checkDate.getMinutes()).padStart(2, '0')}`;
        runs.push(`${dateStr} ${timeStr}`);
      }
    }
    return runs;
  } catch { return []; }
}

function matchField(field: string, value: number): boolean {
  if (field === '*') return true;
  if (field.includes('/')) {
    const [_, step] = field.split('/');
    return value % parseInt(step) === 0;
  }
  if (field.includes('-')) {
    const [start, end] = field.split('-').map(Number);
    return value >= start && value <= end;
  }
  if (field.includes(',')) {
    return field.split(',').map(Number).includes(value);
  }
  return parseInt(field) === value;
}

const presets = [
  { name: 'Every minute', cron: '* * * * *' },
  { name: 'Every hour', cron: '0 * * * *' },
  { name: 'Every day at midnight', cron: '0 0 * * *' },
  { name: 'Every Monday at 9am', cron: '0 9 * * 1' },
  { name: 'Every 5 minutes', cron: '*/5 * * * *' },
  { name: 'First of every month', cron: '0 0 1 * *' },
];

export default function Home() {
  const [cron, setCron] = useState('0 9 * * 1-5');
  const [parts, setParts] = useState({ min: '0', hour: '9', day: '*', month: '*', dow: '1-5' });

  const updateCron = (key: string, value: string) => {
    const newParts = { ...parts, [key]: value };
    setParts(newParts);
    setCron(`${newParts.min} ${newParts.hour} ${newParts.day} ${newParts.month} ${newParts.dow}`);
  };

  const nextRuns = useMemo(() => getNextRuns(cron), [cron]);

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      <div className="max-w-4xl mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">Cron Expression Builder</h1>
          <p className="text-xl text-gray-600">Build and test cron expressions visually</p>
        </div>

        <div className="bg-white rounded-lg border p-6 mb-8">
          <h2 className="font-semibold mb-4">Expression Builder</h2>
          <div className="grid grid-cols-5 gap-4 mb-4">
            {[
              { key: 'min', label: 'Minute (0-59)', range: [0, 59] },
              { key: 'hour', label: 'Hour (0-23)', range: [0, 23] },
              { key: 'day', label: 'Day (1-31)', range: [1, 31] },
              { key: 'month', label: 'Month (1-12)', range: [1, 12] },
              { key: 'dow', label: 'Weekday (0-6)', range: [0, 6] },
            ].map(({ key, label }) => (
              <div key={key}>
                <label className="block text-xs text-gray-500 mb-1">{label}</label>
                <input type="text" className="w-full p-2 border rounded font-mono text-sm" value={(parts as any)[key]} onChange={(e) => updateCron(key, e.target.value)} />
              </div>
            ))}
          </div>
          <div className="p-3 bg-slate-900 text-slate-100 rounded-lg font-mono text-center text-lg">{cron}</div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg border p-6">
            <h2 className="font-semibold mb-3">Presets</h2>
            <div className="space-y-2">
              {presets.map((p) => (
                <button key={p.name} onClick={() => { const parts = p.cron.split(' '); setParts({ min: parts[0], hour: parts[1], day: parts[2], month: parts[3], dow: parts[4] }); setCron(p.cron); }} className="w-full text-left p-2 hover:bg-slate-50 rounded-lg text-sm">
                  <span className="font-mono text-blue-600">{p.cron}</span>
                  <span className="ml-2 text-gray-600">{p.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-lg border p-6">
            <h2 className="font-semibold mb-3">Next 5 Runs</h2>
            {nextRuns.length === 0 ? (
              <p className="text-gray-500">Invalid cron expression</p>
            ) : (
              <div className="space-y-2">
                {nextRuns.map((run, i) => (
                  <div key={i} className="p-2 bg-slate-50 rounded-lg text-sm font-mono">{run}</div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
