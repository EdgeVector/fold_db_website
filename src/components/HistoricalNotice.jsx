import { Link } from 'react-router-dom';

export default function HistoricalNotice({ topic = 'design' }) {
  const detail = topic === 'durability'
    ? 'This article describes an earlier memory-first, disk-later write path. Current directly permitted writes commit locally before success; cloud upload may finish later.'
    : topic === 'sharing'
    ? 'This article describes an earlier sharing design. Current sharing uses a publisher, encrypted proposals, and publisher-side checks.'
    : 'This dated article records an earlier design or implementation. It is useful as history, not as a current installation or operations guide.';

  return (
    <aside className="fg-note" role="note" aria-label="Historical article notice">
      <strong>Dated engineering history.</strong> {detail} See the <Link to="/">current product overview</Link>,{' '}
      <Link to="/developer">developer guide</Link>, and <Link to="/docs">current docs</Link> for today’s behavior.
    </aside>
  );
}
