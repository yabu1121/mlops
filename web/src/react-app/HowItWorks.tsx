import { Anchor, Image, List, Paper, Stack, Text } from "@mantine/core";

export default function HowItWorks({ repoUrl }: { repoUrl: string }) {
	return (
		<Paper withBorder p="lg">
			<Stack gap="md">
				<Text fw={600}>仕組み</Text>
				<List spacing={6} size="sm">
					<List.Item>モデルごとにAWS Lambdaで動き、API Gatewayの1つの入口からAPIキーと回数制限つきで呼び出します。</List.Item>
					<List.Item>このページはCloudflare Workersで動き、キーはサーバー側だけに置いてAPIへ中継しています。</List.Item>
					<List.Item>学習の基準（品質ゲート）と、本番より点数が下がらないか（比較ゲート）の2段で、モデルの入れ替えを止めます。</List.Item>
					<List.Item>予測は1件ずつログに残し、エラーが出たらメールで知らせます。入力の文章そのものは残しません。</List.Item>
				</List>
				<Image src="/architecture.png" alt="構成図" radius="sm" />
				<Text size="sm">
					コードと設計の判断は{" "}
					<Anchor href={repoUrl} target="_blank" rel="noreferrer">
						GitHubのリポジトリ
					</Anchor>
					にあります。
				</Text>
			</Stack>
		</Paper>
	);
}
