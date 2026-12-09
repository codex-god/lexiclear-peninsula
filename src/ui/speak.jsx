// "Hear both": the browser's own voice says the passage word, pauses, then says its lookalike. Nothing is sent
// anywhere and nothing is downloaded. The button is left out where the browser has no speech synthesis.
import React, { useEffect, useState } from 'react';
import { Volume2, AudioLines } from 'lucide-react';

export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function';

function voice() {
  const list = window.speechSynthesis.getVoices();
  return list.find(v => v.lang === 'en-US' && v.localService) || list.find(v => v.lang === 'en-US') || list.find(v => /^en/i.test(v.lang)) || null;
}

// Says each word in turn with a short pause between them. Calls onEnd when the last word has been said.
let ticket = 0;
export function sayWords(words, { onEnd } = {}) {
  if (!canSpeak) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const mine = ++ticket;
  const v = voice();
  const say = i => {
    if (mine !== ticket) return;
    if (i >= words.length) { onEnd?.(); return; }
    const u = new SpeechSynthesisUtterance(words[i]);
    u.rate = 0.8;
    u.lang = 'en-US';
    if (v) u.voice = v;
    u.onend = () => setTimeout(() => say(i + 1), 450);
    u.onerror = () => { if (mine === ticket) onEnd?.(); };
    synth.speak(u);
  };
  say(0);
}

export function HearBoth({ a, b, compact = false }) {
  const [on, setOn] = useState(false);
  useEffect(() => { setOn(false); return () => { if (canSpeak) { ticket++; window.speechSynthesis.cancel(); } }; }, [a, b]);
  if (!canSpeak) return null;
  return <button type="button" className={`hear${compact ? ' hear--compact' : ''}${on ? ' is-on' : ''}`} aria-label={`Hear ${a}, then ${b}`}
    onClick={() => { setOn(true); sayWords([a, b], { onEnd: () => setOn(false) }); }}>
    {on ? <AudioLines size={18} strokeWidth={2.2} aria-hidden="true" /> : <Volume2 size={18} strokeWidth={2.2} aria-hidden="true" />}
    <span>{compact ? 'Hear both' : <>Hear <b>{a}</b>, then <b className="t-letters">{b}</b></>}</span>
  </button>;
}
