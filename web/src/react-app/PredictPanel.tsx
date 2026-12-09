import { useState } from "react";
import { Alert, Button, Divider, Group, Paper, Progress, Stack, Text, Textarea } from "@mantine/core";
import { predict, type Prediction } from "./api";
import type { ModelInfo } from "./models";

const MAX_LENGTH = 500;

function formatPercent(p: number) {
	return p >= 0.999 ? "99.9%以上" : `${(p * 100).toFixed(1)}%`;
}

export default function PredictPanel({ model }: { model: ModelInfo }) {
	const [text, setText] = useState(model.examples[0].text);
	const [result, setResult] = useState<Prediction | null>(null);
	const [error, setError] = useState<string | null>(null);
	const [loading, setLoading] = useState(false);

	async function run(input: string) {
		setLoading(true);
		setError(null);
		try {
			setResult(await predict(model.id, input));
		} catch (e) {
			setResult(null);
			setError(e instanceof Error ? e.message : "エラーが起きました");
		} finally {
			setLoading(false);
		}
	}

	return (
		<Paper withBorder p="lg">
			<Stack gap="md">
				<Text>{model.summary}</Text>

				<Group gap="xs">
					<Text size="sm" c="dimmed">
						例文
					</Text>
					{model.examples.map((ex) => (
						<Button key={ex.title} variant="default" size="xs" onClick={() => setText(ex.text)}>
							{ex.title}
						</Button>
					))}
				</Group>

				<Textarea
					label="英語の文章"
					value={text}
					onChange={(e) => setText(e.currentTarget.value)}
					maxLength={MAX_LENGTH}
					autosize
					minRows={3}
					description={`${text.length} / ${MAX_LENGTH}文字`}
				/>

				<Button onClick={() => run(text)} loading={loading} disabled={!text.trim()} style={{ alignSelf: "flex-start" }}>
					判定する
				</Button>

				{error && (
					<Alert color="red" variant="light">
						{error}
					</Alert>
				)}

				{result && (
					<>
						<Divider />
						<Stack gap="xs">
							<Text size="sm" c="dimmed">
								結果
							</Text>
							<Text fz={24} fw={600}>
								{model.labels[result.label] ?? result.label}
							</Text>
							<Group gap="sm" wrap="nowrap">
								<Progress value={result.probability * 100} size="lg" style={{ flex: 1 }} />
								<Text size="sm" w={80} ta="right">
									{formatPercent(result.probability)}
								</Text>
							</Group>
							<Text size="sm" c="dimmed">
								モデルの確信度。応答まで {result.elapsed_ms} ミリ秒（初回はLambdaの起動で十数秒かかることがあります）
							</Text>
						</Stack>
					</>
				)}
			</Stack>
		</Paper>
	);
}
