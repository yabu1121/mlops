import { Hono } from "hono";
import type { ContentfulStatusCode } from "hono/utils/http-status";

const MODELS = new Set(["spam", "newsgroup"]);
const MAX_TEXT_LENGTH = 500;

const app = new Hono<{ Bindings: Env }>();

app.use("/api/*", async (c, next) => {
	const ip = c.req.header("cf-connecting-ip") ?? "unknown";
	const { success } = await c.env.LIMITER.limit({ key: ip });
	if (!success) {
		return c.json({ error: "リクエストが多すぎます。1分ほど待ってから試してください。" }, 429);
	}
	if (!MODELS.has(c.req.path.split("/")[2] ?? "")) {
		return c.json({ error: "そのモデルはありません。" }, 404);
	}
	await next();
});

async function forward(env: Env, path: string, init: RequestInit = {}) {
	const started = Date.now();
	const res = await fetch(`${env.MLAPI_URL}${path}`, {
		...init,
		headers: { "content-type": "application/json", "x-api-key": env.MLAPI_KEY },
	});
	const body = await res.json<Record<string, unknown>>().catch(() => ({ error: "APIから読めない応答が返りました。" }));
	return { status: res.status as ContentfulStatusCode, body, elapsedMs: Date.now() - started };
}

app.post("/api/:model/predict", async (c) => {
	const input = await c.req.json<{ text?: unknown }>().catch(() => ({ text: undefined }));
	const text = typeof input.text === "string" ? input.text.trim() : "";
	if (!text || text.length > MAX_TEXT_LENGTH) {
		return c.json({ error: `文章は1〜${MAX_TEXT_LENGTH}文字で入れてください。` }, 400);
	}
	const { status, body, elapsedMs } = await forward(c.env, `/${c.req.param("model")}/predict`, {
		method: "POST",
		body: JSON.stringify({ text }),
	});
	return c.json({ ...body, elapsed_ms: elapsedMs }, status);
});

app.get("/api/:model/version", async (c) => {
	const { status, body } = await forward(c.env, `/${c.req.param("model")}/version`);
	return c.json(body, status, { "cache-control": "public, max-age=60" });
});

export default app;
