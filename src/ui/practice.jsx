// Practice before reading, for the pair on the Compare card: a read-and-point exercise, hear both words, a "which word fits?" check
// built from the passage's own sentence, a cue of the reader's own, and a practiced mark kept on this device.
// Everything here runs in the browser; nothing is sent anywhere.
import React, { useMemo, useState } from 'react';
import { Target, Volume2, MessageSquarePlus, StickyNote, CircleCheck, CircleX, RotateCcw, Puzzle } from 'lucide-react';
import { Part } from '../part_slot.jsx';
import { PracticeCheck } from '../contrast_tools.jsx';
import MorphPopover from '../parts/morph-popover/morph-popover';
import { align } from './align.js';
import { HearBoth } from './speak.jsx';

// The sentence of the passage that holds the first use of `word`, split around that use.
export function sentenceFor(result, word) {
  const t = result.tokens.find(x => x.word === word);
  if (!t) return null;
  const text = result.text;
  let start = t.at;
  while (start > 0 && !/[.!?\n]/.test(text[start - 1])) start--;
  let end = t.at + t.text.length;
  while (end < text.length && !/[.!?\n]/.test(text[end])) end++;
  if (end < text.length && text[end] !== '\n') end++;
  const before = text.slice(start, t.at).replace(/^[\s"'“‘(]+/, '');
  const after = text.slice(t.at + t.text.length, end).trimEnd();
  // very long sentences are cut to about twelve words each side of the blank
  const clip = (s, fromEnd) => {
    const w = s.split(/(\s+)/);
    if (w.length <= 25) return s;
    return fromEnd ? '… ' + w.slice(-24).join('') : w.slice(0, 24).join('') + ' …';
  };
  return { before: clip(before, true), after: clip(after, false), shown: t.text };
}

// A word with the letters that differ from `other` marked.
function Marked({ word, other, tone }) {
  const cols = align([...word], [...other]);
  return <span className={`fit__word fit__word--${tone}`}>{cols.map((c, i) => c.a == null ? null
    : <span key={i} className={c.same ? undefined : 'fit__diff'}>{c.a}</span>)}</span>;
}

function FitCheck({ pair, sentence }) {
  // the order of the two buttons is fixed per pair, so it does not jump on every render
  const options = useMemo(() => {
    const flip = [...pair.word + pair.neighbor].reduce((s, ch) => s + ch.charCodeAt(0), 0) % 2 === 1;
    return flip ? [pair.neighbor, pair.word] : [pair.word, pair.neighbor];
  }, [pair]);
  const [picked, setPicked] = useState(null);
  const right = picked === pair.word;
  const caseLike = w => (/^[A-Z]/.test(sentence.shown) ? w[0].toUpperCase() + w.slice(1) : w);
  return <div className="fit" aria-live="polite">
    <p className="fit__q"><Puzzle size={18} strokeWidth={2.2} aria-hidden="true" />Which word fits?</p>
    <p className="fit__sentence">{sentence.before}
      {picked && right ? <b className="fit__filled">{sentence.shown}</b> : <span className="fit__blank" aria-label="blank">{' '.repeat(Math.max(4, pair.word.length))}</span>}
      {sentence.after}</p>
    <div className="fit__options" role="group" aria-label="Choose the word that fits the sentence">
      {options.map(w => {
        const state = picked === w ? (w === pair.word ? ' is-right' : ' is-wrong') : '';
        return <button key={w} type="button" className={`fit__opt${state}`} disabled={picked != null && right} onClick={() => setPicked(w)}>{caseLike(w)}</button>;
      })}
    </div>
    {picked && <div className={`fit__result${right ? ' is-right' : ' is-wrong'}`} role="status">
      {right ? <CircleCheck size={20} strokeWidth={2.2} aria-hidden="true" /> : <CircleX size={20} strokeWidth={2.2} aria-hidden="true" />}
      <span>{right ? <>Yes, <b>{pair.word}</b> fits. </> : <>Not this time: <b>{pair.neighbor}</b> is a different word. </>}
        Look at the letters that change: <Marked word={pair.word} other={pair.neighbor} tone="ink" /> and <Marked word={pair.neighbor} other={pair.word} tone="letters" />.</span>
      {!right && <button type="button" className="linkbtn" onClick={() => setPicked(null)}><RotateCcw size={15} aria-hidden="true" />Try again</button>}
    </div>}
  </div>;
}

export function Practice({ pair, pairKey, practiceKey, done, sentence, note, onNote, onCommit, revision }) {
  const head = <header className="card__head">
    <span className="tile tile--ok"><Target size={22} strokeWidth={2} aria-hidden="true" /></span>
    <div className="card__titles">
      <h2 id="practice-title" className="card__title">Practice before reading</h2>
      <p className="card__sub">{pair ? <>For <b className="t-ink">{pair.word}</b> and <b className="t-letters">{pair.neighbor}</b></> : 'Choose a passage with a lookalike'}</p>
    </div>
  </header>;
  if (!pair) return <section className="card practice" id="practice" aria-labelledby="practice-title">{head}
    <p className="empty-note">Practice opens when the passage has a lookalike. Choose another passage from the library or paste one.</p></section>;
  return <section className="card practice" id="practice" aria-labelledby="practice-title">
    {head}
    <div className="practice__body">
      <p className="practice__say"><Volume2 size={20} strokeWidth={2.2} aria-hidden="true" /><span>Read <b>{pair.word}</b>, then <b className="t-letters">{pair.neighbor}</b>. Point to the letters that change.</span></p>
      <HearBoth a={pair.word} b={pair.neighbor} />
      {sentence && <FitCheck key={`${revision}:${pairKey}`} pair={pair} sentence={sentence} />}
      <div className="practice__pair">
        <Part id="morph-popover" role="control" className="cue"><MorphPopover key={`${revision}:${pairKey}`} icon={<MessageSquarePlus aria-hidden="true" />} label={note ? 'Edit your cue' : 'Add a cue'} placeholder={`What helps tell ${pair.word} and ${pair.neighbor} apart?`} sentLabel="Cue added" width={300} align="start" onSubmit={onNote} /></Part>
        <PracticeCheck pairKey={practiceKey} done={done} onCommit={onCommit} />
      </div>
      {note && <p className="practice-cue" role="status"><StickyNote size={19} strokeWidth={2.2} aria-hidden="true" /><span><b>Your cue</b>{note}</span></p>}
    </div>
  </section>;
}
