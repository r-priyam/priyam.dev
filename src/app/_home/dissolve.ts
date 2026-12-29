import { drift, LIFE_MS, speck } from './dust';

const CELL = 3;
const SWEEP_MS = 800;
const JITTER_MS = 260;
const CELL_FADE_MS = 240;
const COVERED_MS = SWEEP_MS + JITTER_MS + CELL_FADE_MS;
const FADE_MS = 900;
const SPECK_LIFE = 1.4;
const PIXELS_PER_SPECK = 180;
const MAX_SPECKS = 1800;
// A page that never arrives must not leave the screen blank.
const GIVE_UP_MS = 5000;

/**
 * Calls `open` once nothing is left to see, and uncovers the page when `isOpen` says the new one is there.
 * Calls `done` when it starts to uncover. Returns a function that removes the dust at once.
 */
export function dissolve(
	origin: Element,
	open: () => void,
	isOpen: () => boolean,
	done: () => void
) {
	const canvas = document.createElement('canvas');
	const context = canvas.getContext('2d');
	const cover = document.createElement('canvas');
	const coverContext = cover.getContext('2d');
	const width = innerWidth;
	const height = innerHeight;
	cover.width = Math.ceil(width / CELL);
	cover.height = Math.ceil(height / CELL);
	if (!context || !coverContext) {
		open();
		done();
		return () => {};
	}

	const scale = Math.min(devicePixelRatio, 2);
	canvas.width = width * scale;
	canvas.height = height * scale;
	canvas.ariaHidden = 'true';
	canvas.style.cssText = `position: fixed; inset: 0; z-index: 30; width: ${width}px; height: ${height}px; color: var(--accent); pointer-events: none;`;
	// Next to the body's React content, so it stays while the page under it changes.
	document.body.append(canvas);

	const box = origin.getBoundingClientRect();
	const x0 = box.left + box.width / 2;
	const y0 = box.top + box.height / 2;
	const reach = Math.hypot(Math.max(x0, width - x0), Math.max(y0, height - y0));
	const sweep = (x: number, y: number) =>
		(Math.hypot(x - x0, y - y0) / reach) ** 0.65 * SWEEP_MS + Math.random() * JITTER_MS;

	const dust = getComputedStyle(canvas).color;
	coverContext.fillStyle = getComputedStyle(document.body).backgroundColor;
	coverContext.fillRect(0, 0, 1, 1);
	const [page = 0] = new Uint32Array(coverContext.getImageData(0, 0, 1, 1).data.buffer);
	const image = coverContext.createImageData(cover.width, cover.height);
	const cells = new Uint32Array(image.data.buffer).fill(page);
	const coveredAt = Float32Array.from(cells, (_, i) =>
		sweep((i % cover.width) * CELL, Math.floor(i / cover.width) * CELL)
	);
	// Only from the card: specks from the whole page look like a broken screen, not like dust.
	const card = (origin.closest('article') ?? origin).getBoundingClientRect();
	const top = Math.max(card.top, 0);
	const visible = Math.min(card.bottom, height) - top;
	const count = Math.min((card.width * visible) / PIXELS_PER_SPECK, MAX_SPECKS);
	const specks = Array.from({ length: count }, () => {
		const x = card.left + Math.random() * card.width;
		const y = top + Math.random() * visible;
		const grain = speck(x, y, sweep(x, y));
		return { ...grain, life: grain.life * SPECK_LIFE };
	});

	const startedAt = performance.now();
	let opening = false;
	let openedAt = Infinity;
	let frame = 0;

	function draw() {
		if (!context || !coverContext) return;
		const now = performance.now() - startedAt;
		if (now >= COVERED_MS && !opening) {
			opening = true;
			open();
		}
		if (openedAt === Infinity && opening && (isOpen() || now > GIVE_UP_MS)) {
			openedAt = now;
			done();
		}

		context.setTransform(1, 0, 0, 1, 0, 0);
		context.clearRect(0, 0, canvas.width, canvas.height);
		const shown = Math.min(Math.max(now - openedAt, 0) / FADE_MS, 1);
		const fade = 1 - shown * shown * (3 - 2 * shown);
		if (fade > 0) {
			if (now < COVERED_MS + 100) {
				for (let i = 0; i < cells.length; i++) {
					// The array clamps this to 0-255.
					image.data[i * 4 + 3] = ((now - (coveredAt[i] ?? 0)) / CELL_FADE_MS) * 255;
				}
				coverContext.putImageData(image, 0, 0);
			}
			context.globalAlpha = fade;
			context.imageSmoothingEnabled = false;
			context.scale(scale, scale);
			context.drawImage(cover, 0, 0, cover.width * CELL, cover.height * CELL);
		} else {
			context.scale(scale, scale);
		}

		context.fillStyle = dust;
		for (const grain of specks) drift(context, grain, now, 2.5);

		if (fade > 0 || now < COVERED_MS + LIFE_MS * SPECK_LIFE)
			frame = requestAnimationFrame(draw);
		else canvas.remove();
	}
	draw();

	return () => {
		cancelAnimationFrame(frame);
		canvas.remove();
	};
}
