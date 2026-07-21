'use client';

import { useState } from 'react';
import { Switch } from '@/components/ui/switch';

interface NotificationToggleProps {
  title: string;
  desc: string;
  defaultEnabled?: boolean;
  onChange?: (enabled: boolean) => void;
}

export function NotificationToggle({ title, desc, defaultEnabled = true, onChange }: NotificationToggleProps) {
  const [enabled, setEnabled] = useState(defaultEnabled);

  const handleChange = (value: boolean) => {
    setEnabled(value);
    onChange?.(value);
  };

  return (
    <div className="flex items-center justify-between p-3 rounded-lg border">
      <div>
        <p className="font-medium">{title}</p>
        <p className="text-sm text-muted-foreground">{desc}</p>
      </div>
      <Switch checked={enabled} onCheckedChange={handleChange} />
    </div>
  );
}
