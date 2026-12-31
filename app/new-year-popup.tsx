'use client';

import { useEffect, useState } from 'react';

export default function NewYearPopup() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem('nimzara-new-year-2027-dismissed') !== 'yes') {
      const timer = window.setTimeout(() => setVisible(true), 1100);
      return () => window.clearTimeout(timer);
    }
  }, []);

  function close() {
    sessionStorage.setItem('nimzara-new-year-2027-dismissed', 'yes');
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <aside className="newyear-popup" role="dialog" aria-label="New Year 2027 greeting">
      <button className="newyear-close" type="button" onClick={close} aria-label="Close New Year greeting">×</button>
      <div className="newyear-sparkle" aria-hidden="true">✦　✧　✦</div>
      <div className="newyear-kicker">A NEW CHAPTER BEGINS</div>
      <div className="newyear-year">2027</div>
      <div className="newyear-rule"><span>✧</span></div>
      <h2>Happy New Year!</h2>
      <p>May your year be filled with beautiful moments, bright beginnings, and memories worth keeping forever.</p>
      <div className="newyear-signoff">WITH LOVE · NIMZARA PHOTOGRAPHY</div>
    </aside>
  );
}
