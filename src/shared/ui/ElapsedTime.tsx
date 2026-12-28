import {formatDuration} from '../formatDuration.js';
import {Text} from 'ink';
import {useEffect, useState} from 'react';

/** Time since `startedAt`, updated every second. */
export function ElapsedTime({startedAt}: {startedAt: number}) {
  const [now, setNow] = useState(startedAt);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return <Text>{formatDuration(now - startedAt)}</Text>;
}
