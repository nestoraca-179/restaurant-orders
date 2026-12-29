import { healthSchema } from '@app/shared';
import { useEffect, useState } from 'react';

export function App() {
  const [status, setStatus] = useState('conectando…');
  useEffect(() => {
    fetch('/api/health/live')
      .then((r) => r.json())
      .then((body) => setStatus(healthSchema.parse(body).status))
      .catch(() => setStatus('sin conexión'));
  }, []);
  return <h1>API: {status}</h1>;
}
