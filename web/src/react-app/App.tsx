import { useState } from "react";
import { Anchor, Container, Grid, Group, SegmentedControl, Stack, Text, Title } from "@mantine/core";
import { MODELS, type ModelId } from "./models";
import PredictPanel from "./PredictPanel";
import VersionPanel from "./VersionPanel";
import HowItWorks from "./HowItWorks";

const REPO_URL = "https://github.com/yabu1121/mlops";

export default function App() {
	const [modelId, setModelId] = useState<ModelId>("spam");
	const model = MODELS.find((m) => m.id === modelId)!;

	return (
		<Container size="xl" py="xl">
			<Stack gap="xl">
				<Group justify="space-between" align="flex-end">
					<Stack gap={4}>
						<Title order={1} fz={28}>
							mlapi
						</Title>
						<Text c="dimmed">小さな分析モデルを、キー付きのAPIとして出しているデモです。</Text>
					</Stack>
					<Anchor href={REPO_URL} target="_blank" rel="noreferrer">
						GitHub
					</Anchor>
				</Group>

				<SegmentedControl
					value={modelId}
					onChange={(v) => setModelId(v as ModelId)}
					data={MODELS.map((m) => ({ value: m.id, label: m.name }))}
					size="md"
					w={{ base: "100%", sm: "auto" }}
					style={{ alignSelf: "flex-start" }}
				/>

				<Grid gap="xl">
					<Grid.Col span={{ base: 12, md: 7 }}>
						<PredictPanel key={model.id} model={model} />
					</Grid.Col>
					<Grid.Col span={{ base: 12, md: 5 }}>
						<VersionPanel model={model} repoUrl={REPO_URL} />
					</Grid.Col>
				</Grid>

				<HowItWorks repoUrl={REPO_URL} />
			</Stack>
		</Container>
	);
}
