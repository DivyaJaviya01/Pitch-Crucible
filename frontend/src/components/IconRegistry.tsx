import React from 'react';
import type { LucideProps } from 'lucide-react';
import {
  Briefcase,
  Terminal,
  Palette,
  Lock,
  MessageSquare,
  Coins,
  Layers,
  ShoppingBag,
  Cpu,
  Brain,
  LineChart
} from 'lucide-react';

export const iconMap: Record<string, React.ComponentType<LucideProps>> = {
  Briefcase,
  Terminal,
  Palette,
  Lock,
  MessageSquare,
  Coins,
  Layers,
  ShoppingBag,
  Cpu,
  Brain,
  LineChart
};

interface DynamicIconProps extends LucideProps {
  name: string;
}

export function DynamicIcon({ name, ...props }: DynamicIconProps) {
  const IconComponent = iconMap[name] || iconMap[name.charAt(0).toUpperCase() + name.slice(1)];
  if (!IconComponent) {
    return <Brain {...props} />;
  }
  return <IconComponent {...props} />;
}
