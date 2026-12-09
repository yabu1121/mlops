import type { ModelId } from "./models";

export type Prediction = {
	label: string;
	probability: number;
	elapsed_ms: number;
};

export type Version = {
	commit: string;
	model: string;
	model_version: string;
	score: { name: string; value: number } | null;
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
	const res = await fetch(path, init);
	const body = await res.json().catch(() => ({}));
	if (!res.ok) {
		throw new Error(body.error ?? body.message ?? `エラーが起きました（${res.status}）`);
	}
	return body as T;
}

export function predict(model: ModelId, text: string) {
	return request<Prediction>(`/api/${model}/predict`, {
		method: "POST",
		headers: { "content-type": "application/json" },
		body: JSON.stringify({ text }),
	});
}

export function fetchVersion(model: ModelId) {
	return request<Version>(`/api/${model}/version`);
}
