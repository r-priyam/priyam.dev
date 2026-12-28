const START_MS = 400;
const LETTER_MS = 100;
const WORD_END_MS = 180;
const COMMA_MS = 360;
const CARET_LINGER_MS = 600;
const WAVE_DELAY_MS = 150;
const WAVE_STEP_MS = 80;

/** Timings for the typed headline, in milliseconds from page load. */
export function typeHeadline(text: string) {
	let at = START_MS;
	const words = text.split(' ').map((word) =>
		Array.from(word, (char, i) => {
			const slot = char === ',' ? COMMA_MS : i === word.length - 1 ? WORD_END_MS : LETTER_MS;
			const letter = { char, at, caret: slot, waveAt: 0 };
			at += slot;
			return letter;
		})
	);

	const letters = words.flat();
	for (const [i, letter] of letters.entries())
		letter.waveAt = at + WAVE_DELAY_MS + i * WAVE_STEP_MS;

	const last = letters.at(-1);
	if (last) last.caret = CARET_LINGER_MS;

	return { words, caretEndsAt: last ? last.at + last.caret : at };
}
