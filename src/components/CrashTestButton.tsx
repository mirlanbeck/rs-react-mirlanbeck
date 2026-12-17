import { useState } from 'react';

export default function CrashTestButton() {
  const [shouldCrash, setShouldCrash] = useState(false);

  if (shouldCrash) {
    throw new Error('Test error from the crash button');
  }

  return (
    <button type="button" onClick={() => setShouldCrash(true)}>
      Trigger test error
    </button>
  );
}
