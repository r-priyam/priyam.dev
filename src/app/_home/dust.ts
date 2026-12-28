const BLEED = 56;
const SWEEP_MS = 800;
const JITTER_MS = 220;
export const LIFE_MS = 1600;

export function blowAway(source: HTMLElement, canvas: HTMLCanvasElement) {
	const context = canvas.getContext('2d', { willReadFrequently: true });
	const frame = canvas.offsetParent?.getBoundingClientRect();
	if (!context || !frame) return () => {};

	const text = source.textContent;
	const box = source.getBoundingClientRect();
	const { color: ink, font } = getComputedStyle(source);
	const { color: dust } = getComputedStyle(canvas);
	const width = box.width + BLEED * 2;
	const height = box.height + BLEED * 2;
	const scale = Math.min(devicePixelRatio, 2);

	canvas.width = Math.ceil(width * scale);
	canvas.height = Math.ceil(height * scale);
	canvas.style.width = `${canvas.width / scale}px`;
	canvas.style.height = `${canvas.height / scale}px`;
	canvas.style.left = `${box.left - frame.left - BLEED}px`;
	canvas.style.top = `${box.top - frame.top - BLEED}px`;

	const write = () => {
		context.fillStyle = ink;
		context.fillText(text, BLEED, BLEED + context.measureText(text).fontBoundingBoxAscent);
	};
	context.scale(scale, scale);
	context.font = font;
	write();

	const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
	const specks: Speck[] = [];
	for (let i = 3; i < data.length; i += 4) {
		if ((data[i] ?? 0) < 110) continue;
		const pixel = (i - 3) / 4;
		const x = (pixel % canvas.width) / scale;
		const bornAt = ((x - BLEED) / box.width) * SWEEP_MS + Math.random() * JITTER_MS;
		specks.push(speck(x, Math.floor(pixel / canvas.width) / scale, bornAt));
	}

	const startedAt = performance.now();
	let request = 0;

	function draw() {
		if (!context) return;
		const now = performance.now() - startedAt;
		context.clearRect(0, 0, width, height);

		context.save();
		context.beginPath();
		context.rect(BLEED + (now / SWEEP_MS) * box.width, 0, width, height);
		context.clip();
		write();
		context.restore();

		for (const grain of specks) {
			const { x, y } = grain;
			if (now <= grain.bornAt) {
				if ((x - BLEED) / box.width > now / SWEEP_MS) continue;
				context.globalAlpha = 1;
				context.fillStyle = ink;
				context.fillRect(x, y, 1 / scale, 1 / scale);
				continue;
			}
			context.fillStyle = dust;
			drift(context, grain, now);
		}
		context.globalAlpha = 1;
		if (now < SWEEP_MS + JITTER_MS + LIFE_MS) request = requestAnimationFrame(draw);
	}
	draw();

	return () => {
		cancelAnimationFrame(request);
		context.clearRect(0, 0, width, height);
	};
}

type Speck = ReturnType<typeof speck>;

export const speck = (x: number, y: number, bornAt: number) => ({
	x,
	y,
	bornAt,
	life: LIFE_MS * (0.45 + Math.random() * 0.55),
	driftX: 8 + Math.random() * 40,
	driftY: -4 - Math.random() * 32,
	phase: Math.random() * Math.PI * 2,
	size: 0.5 + Math.random() * 0.6
});

export function drift(context: CanvasRenderingContext2D, grain: Speck, now: number, scale = 1) {
	const { x, y, bornAt, life, driftX, driftY, phase, size } = grain;
	const age = (now - bornAt) / life;
	if (age <= 0 || age >= 1) return;
	const blown = age ** 1.4 * scale;
	context.globalAlpha = 1 - age ** 2;
	context.fillRect(
		x + driftX * blown + Math.sin(phase + age * 5) * 4 * age * scale,
		y + driftY * blown + Math.cos(phase + age * 4) * 3 * age * scale,
		size * scale,
		size * scale
	);
}
