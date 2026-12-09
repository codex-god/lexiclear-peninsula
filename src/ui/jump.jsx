// On a phone the Compare card sits below the passage, so a tapped word's comparison can be out of sight. While the
// card is out of view, a small pill at the bottom of the screen names the pair and jumps to it. Wider screens show
// the card beside the passage and hide the pill with CSS.
import React, { useEffect, useState } from 'react';
import { ArrowDown } from 'lucide-react';

export function CompareJump({ pair }) {
  const [hidden, setHidden] = useState(false);
  const [reading, setReading] = useState(false);
  useEffect(() => {
    const card = document.getElementById('compare');
    const reader = document.getElementById('reader');
    if (!card || !reader || !window.IntersectionObserver) return undefined;
    // the pill shows while the passage is on screen and the Compare card is not
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.target === card) setHidden(e.isIntersecting);
      else setReading(e.isIntersecting);
    }), { threshold: 0.15 });
    io.observe(card);
    io.observe(reader);
    return () => io.disconnect();
  }, [pair?.word]);
  if (!pair) return null;
  const show = reading && !hidden;
  return <button type="button" className={`jump${show ? ' is-on' : ''}`} tabIndex={show ? 0 : -1} aria-hidden={!show}
    onClick={() => document.getElementById('compare')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
    <span>Compare <b>{pair.word}</b> / <b className="jump__alt">{pair.neighbor}</b></span><ArrowDown size={18} strokeWidth={2.4} aria-hidden="true" />
  </button>;
}
