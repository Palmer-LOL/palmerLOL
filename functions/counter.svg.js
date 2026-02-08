// functions/counter.svg.js
// Cloudflare Pages Function: increments a counter in R2 and returns a 90s-style 7-seg SVG.
// Counting semantics: every request = +1 hit. No bot filtering. No per-visitor IDs. No tracking.

export async function onRequest(context) {
	const { env } = context;

	if (!env.COUNTER_BUCKET) {
		return new Response("Missing R2 binding COUNTER_BUCKET", {
			status: 500,
		});
	}

	const KEY = "counter.txt";

	// 1) Read current count (default 0 if missing or invalid)
	let current = 0;
	try {
		const obj = await env.COUNTER_BUCKET.get(KEY);
		if (obj) {
			const txt = (await obj.text()).trim();
			const n = parseInt(txt, 10);
			if (Number.isFinite(n) && n >= 0) current = n;
		}
	} catch {
		// If R2 read fails, we still try to proceed with current=0.
		// (Keeps the endpoint resilient; correctness/concurrency isn't critical per your constraints.)
	}

	// 2) Increment and write back
	const next = current + 1;
	try {
		await env.COUNTER_BUCKET.put(KEY, String(next), {
			httpMetadata: { contentType: "text/plain; charset=utf-8" },
		});
	} catch {
		// If write fails, we still return an SVG using `next` as the intended value.
		// You’ll see the number advance visually even if storage had a hiccup.
	}

	// 3) Format digits: variable width, but always show ONE leading zero when count < 10
	// Examples: 1 -> "01", 9 -> "09", 10 -> "10", 105 -> "105"
	const display = formatOneLeadingZero(next);

	// 4) Render SVG
	const svg = renderSevenSegSvg(display);

	// 5) Force no caching anywhere (browser + edge)
	// Goal: every request reaches the Function.
	const headers = new Headers({
		"Content-Type": "image/svg+xml; charset=utf-8",
		"Cache-Control": "no-store, no-cache, max-age=0, must-revalidate",
		Pragma: "no-cache",
		Expires: "0",
	});

	return new Response(svg, { status: 200, headers });
}

function formatOneLeadingZero(n) {
	const s = String(n);
	return n < 10 ? "0" + s : s;
}

// 7-seg mapping: segments A,B,C,D,E,F,G
// We’ll draw 7 rectangles per digit and toggle opacity.
const SEGMENTS = {
	0: [1, 1, 1, 1, 1, 1, 0],
	1: [0, 1, 1, 0, 0, 0, 0],
	2: [1, 1, 0, 1, 1, 0, 1],
	3: [1, 1, 1, 1, 0, 0, 1],
	4: [0, 1, 1, 0, 0, 1, 1],
	5: [1, 0, 1, 1, 0, 1, 1],
	6: [1, 0, 1, 1, 1, 1, 1],
	7: [1, 1, 1, 0, 0, 0, 0],
	8: [1, 1, 1, 1, 1, 1, 1],
	9: [1, 1, 1, 1, 0, 1, 1],
};

// 5x7 bitmap font for: V I S T O R
// Each string is 7 rows of 5 chars ('1' = pixel on, '0' = off)
const PIX5x7 = {
	V: ["10001", "10001", "10001", "10001", "01010", "01010", "00100"],
	I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
	S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
	T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
	O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
	R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
	" ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
};

function renderPixelText(text, x, y, options = {}) {
	const {
		pixel = 2, // pixel size in SVG units (bigger = chunkier)
		gap = 1, // spacing between pixels
		tracking = 2, // spacing between characters
	} = options;

	const rows = 7;
	const cols = 5;

	let cursorX = x;
	let out = "";

	for (const ch of text) {
		const glyph = PIX5x7[ch] || PIX5x7[" "];

		for (let r = 0; r < rows; r++) {
			const row = glyph[r];
			for (let c = 0; c < cols; c++) {
				if (row[c] === "1") {
					out += `<rect x="${cursorX + c * (pixel + gap)}" y="${y + r * (pixel + gap)}" width="${pixel}" height="${pixel}" rx="0.6" ry="0.6" />`;
				}
			}
		}

		cursorX += cols * (pixel + gap) + tracking;
	}

	const totalW = text.length * (cols * (pixel + gap) + tracking) - tracking;
	return { svg: out, width: totalW, height: rows * (pixel + gap) - gap };
}

// Visual constants (tuned for a Geocities-ish LED vibe)
function renderSevenSegSvg(text) {
	const digitW = 26;
	const digitH = 44;
	const gap = 6;
	const pad = 8;

	const labelH = 24; // vertical space for "VISITORS"
	const width = pad * 2 + text.length * digitW + (text.length - 1) * gap;
	const height = pad * 2 + digitH + labelH;

	const label = "VISITORS";
	const px = 2; // increase for chunkiness in the future perhaps
	const digitsWidth = text.length * digitW + (text.length - 1) * gap;
	const labelY = pad + 2;
	const labelRender = renderPixelText(label, 0, 0, {
		pixel: px,
		gap: 1,
		tracking: 3,
	});
	const labelX = Math.round(pad + (digitsWidth - labelRender.width) / 2);
	const centeredLabel = renderPixelText(label, labelX, labelY, {
		pixel: px,
		gap: 1,
		tracking: 3,
	});

	// Segment geometry inside a digit box
	const t = 5; // segment thickness
	const inset = 4;
	const innerW = digitW - inset * 2;
	const innerH = digitH - inset * 2;

	// Coordinates for segments (A,B,C,D,E,F,G)
	// A: top horizontal
	// B: upper right vertical
	// C: lower right vertical
	// D: bottom horizontal
	// E: lower left vertical
	// F: upper left vertical
	// G: middle horizontal
	const seg = {
		A: { x: inset + t, y: inset, w: innerW - 2 * t, h: t },
		D: { x: inset + t, y: inset + innerH - t, w: innerW - 2 * t, h: t },
		G: {
			x: inset + t,
			y: inset + Math.floor(innerH / 2) - Math.floor(t / 2),
			w: innerW - 2 * t,
			h: t,
		},

		F: { x: inset, y: inset + t, w: t, h: Math.floor(innerH / 2) - 2 * t },
		E: {
			x: inset,
			y: inset + Math.floor(innerH / 2) + t,
			w: t,
			h: Math.floor(innerH / 2) - 2 * t,
		},

		B: {
			x: inset + innerW - t,
			y: inset + t,
			w: t,
			h: Math.floor(innerH / 2) - 2 * t,
		},
		C: {
			x: inset + innerW - t,
			y: inset + Math.floor(innerH / 2) + t,
			w: t,
			h: Math.floor(innerH / 2) - 2 * t,
		},
	};

	const order = ["A", "B", "C", "D", "E", "F", "G"];

	const digits = [...text].map((ch, i) => {
		const mask = SEGMENTS[ch] || SEGMENTS["0"];
		const dx = pad + i * (digitW + gap);
		const dy = pad + labelH;

		const segRects = order
			.map((name, idx) => {
				const on = mask[idx] === 1;
				const { x, y, w, h } = seg[name];
				// We draw "off" segments faintly for that classic cheap LED look.
				const opacity = on ? "1" : "0.12";
				return `<rect x="${dx + x}" y="${dy + y}" width="${w}" height="${h}" rx="2" ry="2" opacity="${opacity}" />`;
			})
			.join("");

		return segRects;
	});

	// Slight scanline + glow vibe, still simple/maintainable.
	return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Visitor counter ${escapeXml(text)}">
  <defs>
    <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="1.6" result="b"/>
      <feMerge>
        <feMergeNode in="b"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse">
      <rect width="4" height="1" opacity="0.10"/>
    </pattern>
  </defs>

  <!-- background -->
  <rect x="0" y="0" width="${width}" height="${height}" rx="6" ry="6" fill="#121212"/>
  <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="5" ry="5" fill="none" stroke="#303030" opacity="0.8"/>

  <!-- scanlines -->
  <rect x="0" y="0" width="${width}" height="${height}" fill="url(#scan)" opacity="0.35"/>

  <!-- label (bitmap) -->
  <g fill="#ff9f59" opacity="0.78" filter="url(#glow)">
    ${centeredLabel.svg}
  </g>

  <!-- segments -->
  <g fill="#fc6f03" filter="url(#glow)">
    ${digits.join("\n    ")}
  </g>
</svg>`;
}

function escapeXml(s) {
	return s.replace(/[<>&'"]/g, (c) =>
		c === "<"
			? "&lt;"
			: c === ">"
				? "&gt;"
				: c === "&"
					? "&amp;"
					: c === "'"
						? "&apos;"
						: "&quot;",
	);
}
