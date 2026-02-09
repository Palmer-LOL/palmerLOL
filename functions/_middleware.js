// Server-side HTML rewrite for deploy-aware "Updated" stamps.
// No client JS needed; keeps page source simple and inspectable.

function formatShortDateUTC(date) {
	const m = date.getUTCMonth() + 1;
	const d = date.getUTCDate();
	const yy = String(date.getUTCFullYear()).slice(-2);
	return `${m}/${d}/${yy}`;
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

	const lastModified = response.headers.get("last-modified");
	if (!lastModified) {
		return response;
	}

	const parsed = new Date(lastModified);
	if (Number.isNaN(parsed.getTime())) {
		return response;
	}

	const updated = formatShortDateUTC(parsed);
	return new HTMLRewriter()
		.on("[data-auto-updated]", new UpdatedStampHandler(updated))
		.transform(response);
}
