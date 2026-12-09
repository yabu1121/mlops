import { useEffect, useState } from "react";
import { Anchor, Paper, Skeleton, Stack, Table, Text } from "@mantine/core";
import { fetchVersion, type Version } from "./api";
import type { ModelInfo } from "./models";

export default function VersionPanel({ model, repoUrl }: { model: ModelInfo; repoUrl: string }) {
	const [version, setVersion] = useState<Version | null>(null);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		let active = true;
		setVersion(null);
		setError(null);
		fetchVersion(model.id)
			.then((v) => active && setVersion(v))
			.catch((e) => active && setError(e instanceof Error ? e.message : "読み込めませんでした"));
		return () => {
			active = false;
		};
	}, [model.id]);

	return (
		<Paper withBorder p="lg">
			<Stack gap="sm">
				<Text fw={600}>いま動いているもの</Text>
				<Text size="sm" c="dimmed">
					mainにpushすると、CIが学習・テスト・比較を通したモデルだけをここに入れ替えます。
				</Text>
				{error && <Text c="red">{error}</Text>}
				{!error && (
					<Table withRowBorders verticalSpacing="xs">
						<Table.Tbody>
							<Table.Tr>
								<Table.Td c="dimmed" w={120}>
									コミット
								</Table.Td>
								<Table.Td>
									{version ? (
										<Anchor href={`${repoUrl}/commit/${version.commit}`} target="_blank" rel="noreferrer" ff="monospace">
											{version.commit.slice(0, 7)}
										</Anchor>
									) : (
										<Skeleton h={18} w={80} />
									)}
								</Table.Td>
							</Table.Tr>
							<Table.Tr>
								<Table.Td c="dimmed">モデルの版</Table.Td>
								<Table.Td ff="monospace">{version ? version.model_version.slice(0, 8) : <Skeleton h={18} w={90} />}</Table.Td>
							</Table.Tr>
							<Table.Tr>
								<Table.Td c="dimmed">テストの点数</Table.Td>
								<Table.Td>
									{version ? (
										version.score ? (
											`${version.score.value.toFixed(3)}（${version.score.name}）`
										) : (
											"—"
										)
									) : (
										<Skeleton h={18} w={140} />
									)}
								</Table.Td>
							</Table.Tr>
						</Table.Tbody>
					</Table>
				)}
			</Stack>
		</Paper>
	);
}
