'use client';

import { RotateCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function ReloadButton() {
  return <Button variant="secondary" className="mt-6 self-start" onClick={() => location.reload()}><RotateCw size={16} aria-hidden /> Try again</Button>;
}
