import { useEffect, useState } from 'react';
import { api, DEFAULT_SERVER, normalizeServerAddress, SERVER_KEY, type Summary } from './api';

export default function App() {
  const [serverInput, setServerInput] = useState(() => localStorage.getItem(SERVER_KEY) || DEFAULT_SERVER);
  const [server, setServer] = useState(() => localStorage.getItem(SERVER_KEY) || DEFAULT_SERVER);
  const [status, setStatus] = useState('Адрес не проверен');
  const [goal, setGoal] = useState('1000');
  const [participant, setParticipant] = useState('');
  const [amount, setAmount] = useState('');
  const [summary, setSummary] = useState<Summary | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function run(action: () => Promise<unknown>, success: string) {
    setBusy(true); setMessage('');
    try { await action(); setMessage(success); }
    catch (error) { setMessage(error instanceof Error ? error.message : 'Не удалось выполнить запрос'); }
    finally { setBusy(false); }
  }

  function saveServer() {
    try {
      const address = normalizeServerAddress(serverInput);
      localStorage.setItem(SERVER_KEY, address);
      setServer(address);
      setStatus('Адрес сохранён. Проверьте соединение.');
      setMessage('Адрес сервера сохранён в браузере.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Некорректный адрес'); }
  }

  async function checkServer() {
    await run(async () => {
      const result = await api.health(server);
      setStatus(result.status === 'ok' ? 'Сервер доступен' : 'Неожиданный ответ сервера');
      await refresh();
    }, 'Подключение выполнено.');
  }

  async function refresh() {
    const data = await api.summary(server);
    setSummary(data);
  }

  useEffect(() => { void refresh().catch(() => undefined); }, [server]);

  return <main className="page">
    <header className="hero">
      <div className="eyebrow">SHARED GOAL TRACKER</div>
      <h1>Общая копилка</h1>
      <p>Следите за совместной целью и взносами участников в одном месте.</p>
    </header>

    <section className="panel">
      <h2>Подключение к серверу</h2>
      <label htmlFor="server">Адрес сервера</label>
      <div className="server-row">
        <input id="server" value={serverInput} onChange={e => setServerInput(e.target.value)}
          placeholder="localhost:3000" />
        <button onClick={saveServer} disabled={busy}>Сохранить</button>
        <button className="secondary" onClick={checkServer} disabled={busy}>Проверить</button>
      </div>
      <p className="muted">{status}</p>
    </section>

    <section className="grid">
      <div className="panel">
        <h2>Цель</h2>
        <label htmlFor="goal">Необходимая сумма</label>
        <input id="goal" type="number" min="1" value={goal} onChange={e => setGoal(e.target.value)} />
        <button disabled={busy} onClick={() => run(() => api.setGoal(server, Number(goal)), 'Цель обновлена.')}>Установить цель</button>
      </div>
      <div className="panel">
        <h2>Участник</h2>
        <label htmlFor="participant">Идентификатор участника</label>
        <input id="participant" value={participant} onChange={e => setParticipant(e.target.value)} placeholder="Например, user1" />
        <button disabled={busy} onClick={() => run(() => api.addParticipant(server, participant.trim()), 'Участник добавлен.')}>Добавить участника</button>
      </div>
    </section>

    <section className="panel">
      <h2>Новый взнос</h2>
      <div className="contribution-row">
        <div><label htmlFor="contributor">ID участника</label><input id="contributor" value={participant} onChange={e => setParticipant(e.target.value)} /></div>
        <div><label htmlFor="amount">Сумма взноса</label><input id="amount" type="number" min="0.01" value={amount} onChange={e => setAmount(e.target.value)} /></div>
        <button disabled={busy} onClick={() => run(async () => {
          await api.addContribution(server, participant.trim(), Number(amount));
          await refresh();
        }, 'Взнос добавлен.')}>Добавить взнос</button>
      </div>
    </section>

    <section className="panel">
      <div className="summary-head"><h2>Прогресс цели</h2><button className="secondary" disabled={busy} onClick={() => run(refresh, 'Данные обновлены.')}>Обновить</button></div>
      {summary ? <>
        <div className="numbers">
          <div><span>Собрано</span><strong>{summary.total}</strong></div>
          <div><span>Цель</span><strong>{summary.goal}</strong></div>
          <div><span>Осталось</span><strong>{summary.remaining}</strong></div>
        </div>
        <div className="progress"><div style={{width: `${Math.min(100, Math.max(0, summary.progressPercent))}%`}} /></div>
        <p className="muted">{summary.progressPercent}% выполнено</p>
        <h3>Взносы участников</h3>
        {Object.keys(summary.perParticipant).length ? <ul className="people">
          {Object.entries(summary.perParticipant).map(([id, value]) =>
            <li key={id}><span>{id}</span><strong>{value}</strong></li>)}
        </ul> : <p className="muted">Пока взносов нет.</p>}
      </> : <p className="muted">Нет данных. Запустите сервер и нажмите «Проверить» или «Обновить».</p>}
    </section>
    {message && <div role="status" className="notice">{message}</div>}
    <footer>Интерфейс для сервера лабораторной работы №6</footer>
  </main>;
}