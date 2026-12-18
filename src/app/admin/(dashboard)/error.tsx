'use client';

import { Button } from '@/components/ui';

export default function AdminError({ reset }: { reset: () => void }) {
  return (
    <div role="alert" className="space-y-3">
      <h1 className="font-headline text-xl font-semibold">This page could not be loaded</h1>
      <Button size="sm" variant="secondary" onClick={reset}>Try again</Button>
    </div>
  );
}
