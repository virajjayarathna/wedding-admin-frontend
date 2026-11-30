'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useWedding, useUpdateTimeline } from './hooks';
import type { TimelineEvent } from './schema';

export function TimelineTab() {
  const { data: wedding } = useWedding();
  const updateTimeline = useUpdateTimeline();
  // Lazy initial state, not an effect: by the time this tab renders, the
  // wedding query has already resolved (the page gates on isPending), and
  // after a save the local list is already the source of truth, so there's
  // nothing to resync from a later refetch.
  const [items, setItems] = useState<TimelineEvent[]>(() => wedding?.timeline ?? []);

  function update(idx: number, key: keyof TimelineEvent, value: string) {
    setItems((list) => list.map((item, i) => (i === idx ? { ...item, [key]: value } : item)));
  }

  function save() {
    updateTimeline.mutate(items, {
      onSuccess: () => toast.success('Timeline saved!'),
      onError: (error) => toast.error(error.message),
    });
  }

  return (
    <div className="rounded-xl border bg-card p-5">
      <p className="text-sm text-muted-foreground">Add the key moments guests will see on your invite page.</p>

      <div className="mt-4 flex flex-col gap-3">
        {items.map((item, idx) => (
          <div key={idx} className="rounded-lg border bg-muted p-3.5">
            <div className="mb-2 grid grid-cols-[1fr_2fr] gap-2.5">
              <Input placeholder="Time (e.g. 4:00 PM)" value={item.time} onChange={(e) => update(idx, 'time', e.target.value)} />
              <Input placeholder="Event title" value={item.title} onChange={(e) => update(idx, 'title', e.target.value)} />
            </div>
            <div className="flex gap-2">
              <Input
                className="flex-1"
                placeholder="Description (optional)"
                value={item.description ?? ''}
                onChange={(e) => update(idx, 'description', e.target.value)}
              />
              <Button type="button" variant="destructive" size="icon" onClick={() => setItems((list) => list.filter((_, i) => i !== idx))}>
                ✕
              </Button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3.5 flex gap-2.5">
        <Button type="button" variant="secondary" onClick={() => setItems((list) => [...list, { time: '', title: '', description: '' }])}>
          + Add Event
        </Button>
        <Button type="button" onClick={save} disabled={updateTimeline.isPending}>
          {updateTimeline.isPending ? 'Saving…' : 'Save Timeline'}
        </Button>
      </div>
    </div>
  );
}
