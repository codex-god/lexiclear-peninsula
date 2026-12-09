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
// Chrome can garbage-collect an utterance that nothing refers to before its end event fires, and then the second
// word never plays: the utterance being spoken is kept in a module variable, and a timer moves on to the next word
// if the end event is late or never comes.
let ticket = 0;
let current = null;
let timer = 0;
export function sayWords(words, { onEnd } = {}) {
  if (!canSpeak) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  clearTimeout(timer);
  const mine = ++ticket;
  const v = voice();
  const say = i => {
    if (mine !== ticket) return;
    clearTimeout(timer);
    if (i >= words.length) { current = null; onEnd?.(); return; }
    const u = new SpeechSynthesisUtterance(words[i]);
    u.rate = 0.8;
    u.lang = 'en-US';
    if (v) u.voice = v;
    let moved = false;
    const next = () => { if (moved) return; moved = true; if (current === u) current = null; clearTimeout(timer); timer = setTimeout(() => say(i + 1), 450); };
    u.onend = next;
    u.onerror = e => { if (e?.error === 'interrupted' || e?.error === 'canceled') return; next(); };
    current = u;
    synth.speak(u);
    if (synth.paused) synth.resume();
    // a single word takes well under two seconds at this rate; the fallback allows for a slow voice start
    timer = setTimeout(next, 2200 + 120 * words[i].length);
  };
  say(0);
}

export function HearBoth({ a, b, compact = false }) {
  const [on, setOn] = useState(false);
  useEffect(() => { setOn(false); return () => { if (canSpeak) { ticket++; clearTimeout(timer); current = null; window.speechSynthesis.cancel(); } }; }, [a, b]);
  if (!canSpeak) return null;
  return <button type="button" className={`hear${compact ? ' hear--compact' : ''}${on ? ' is-on' : ''}`} aria-label={`Hear ${a}, then ${b}`}
    onClick={() => { setOn(true); sayWords([a, b], { onEnd: () => setOn(false) }); }}>
    {on ? <AudioLines size={18} strokeWidth={2.2} aria-hidden="true" /> : <Volume2 size={18} strokeWidth={2.2} aria-hidden="true" />}
    <span>{compact ? 'Hear both' : <>Hear <b>{a}</b>, then <b className="t-letters">{b}</b></>}</span>
  </button>;
}
