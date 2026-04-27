import React from 'react';
import { getBadge, type DividendHistory } from '../data/psuStocks';

interface Props {
  history: DividendHistory[];
}

export default function StockBadge({ history }: Props) {
  const badge = getBadge(history);
  return (
    <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${badge.color}`}>
      {badge.label}
    </span>
  );
}
