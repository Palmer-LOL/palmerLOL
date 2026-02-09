// Server-side HTML rewrite for deploy-aware "Updated" stamps.
// No client JS needed; keeps page source simple and inspectable.

function formatShortDateNY(date) {
	const parts = new Intl.DateTimeFormat("en-US", {
		timeZone: "America/New_York",
		month: "numeric",
		day: "numeric",
		year: "2-digit",
	}).formatToParts(date);

	const month = parts.find((p) => p.type === "month")?.value;
	const day = parts.find((p) => p.type === "day")?.value;
	const year = parts.find((p) => p.type === "year")?.value;

	if (!month || !day || !year) return null;
	return `${month}/${day}/${year}`;
}

async function readBuildMetaUpdated(context) {
	const assets = context.env && context.env.ASSETS;
	if (!assets) return null;

	try {
		const url = new URL("/build-meta.json", context.request.url);
		const res = await assets.fetch(new Request(url.toString()));
		if (!res.ok) return null;

		const json = await res.json();
		if (!json || typeof json.updated !== "string") return null;

		const value = json.updated.trim();
		return value.length > 0 ? value : null;
	} catch {
		return null;
	}
}

class UpdatedStampHandler {
	constructor(value) {
		this.value = value;
	}

	element(element) {
		element.setInnerContent(this.value);
	}
}

export async function onRequest(context) {
	const response = await context.next();
	const contentType = response.headers.get("content-type") || "";

	if (!contentType.includes("text/html")) {
		return response;
	}

	// Preferred source: deploy-generated metadata file.
	// Fallback: Last-Modified when available.
	let updated = await readBuildMetaUpdated(context);
	if (!updated) {
		const lastModified = response.headers.get("last-modified");
		if (lastModified) {
			const parsed = new Date(lastModified);
			if (!Number.isNaN(parsed.getTime())) {
				updated = formatShortDateNY(parsed);
			}
		}
	}

	if (!updated) {
		return response;
	}

	return new HTMLRewriter()
		.on("[data-auto-updated]", new UpdatedStampHandler(updated))
		.transform(response);
}
