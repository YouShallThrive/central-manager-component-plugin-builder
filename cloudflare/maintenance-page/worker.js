const DOWN = new Set([502, 503, 504, 521, 522, 523, 530]);

const PAGE = `<!doctype html>
<html lang="en">
<head>
	<meta charset="utf-8">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<meta http-equiv="refresh" content="10">
	<meta name="robots" content="noindex">
	<title>Temporarily unavailable</title>
	<style>
		body { margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px; box-sizing: border-box; font-family: system-ui, sans-serif; text-align: center; background: #f8fafc; color: #0f172a; }
		h1 { font-size: 1.75rem; margin: 0 0 12px; }
		p { margin: 0; color: #475569; }
	</style>
</head>
<body>
	<main>
		<h1>Temporarily unavailable</h1>
		<p>This page will reload by itself in a few seconds.</p>
	</main>
</body>
</html>`;

function unavailable(request) {
	const { pathname } = new URL(request.url);
	const wantsPage =
		(request.headers.get("accept") || "").includes("text/html") &&
		!pathname.startsWith("/api/") &&
		!pathname.startsWith("/wp-updates/");
	return new Response(wantsPage ? PAGE : "Temporarily unavailable", {
		status: 503,
		headers: {
			"content-type": `${wantsPage ? "text/html" : "text/plain"}; charset=utf-8`,
			"cache-control": "no-store",
			"retry-after": "10",
		},
	});
}

export default {
	async fetch(request) {
		try {
			const response = await fetch(request);
			return DOWN.has(response.status) ? unavailable(request) : response;
		} catch {
			return unavailable(request);
		}
	},
};
