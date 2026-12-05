# mlops

テキスト分類モデルを、学習からAPIの公開まで一通りつなぐMLOpsのリポジトリです。

モデルは小さく保ち、学習・記録・品質チェック・コンテナ化・デプロイの流れを作ることに重点を置いています。

## できること

ニュースグループの投稿が「宇宙（sci.space）」と「自動車（rec.autos）」のどちらの話題かを判定するAPIです。

```sh
curl -X POST <API_URL>/predict \
  -H "Content-Type: application/json" \
  -d '{"text": "The rocket reached orbit"}'
```

```json
{"label": "sci.space", "probabilities": 0.999}
```

## 構成

![構成図](docs/architecture.png)

| 段階 | 使っているもの |
|---|---|
| 学習 | scikit-learn（TF-IDF + ロジスティック回帰）、GridSearchCV |
| 実験の記録・モデルの登録 | MLflow |
| API | FastAPI |
| コンテナ | Docker（モデルをイメージに焼き込む） |
| CI | GitHub Actions |
| イメージの置き場 | GitHub Container Registry、Amazon ECR |
| 実行環境 | AWS Lambda（arm64、Lambda Web Adapter） |
| インフラの定義 | Terraform |
| 依存関係の管理 | uv |

## モデル

| 項目 | 内容 |
|---|---|
| データ | 20 Newsgroups の sci.space と rec.autos |
| 特徴量 | TF-IDF |
| 分類器 | ロジスティック回帰 |
| ハイパーパラメータ | 交差検証で選択（正則化の強さ、語の最小出現数） |

投稿のヘッダー・署名・引用は除いています。残すと、投稿者のメールアドレスや所属で判定できてしまい、文章の中身を見ないモデルになるためです。

## ファイル構成

| パス | 役割 |
|---|---|
| `train.py` | 学習、品質ゲート、MLflowへの記録とモデルの登録 |
| `app.py` | 推論API（`POST /predict`） |
| `Dockerfile` | APIのイメージ。モデルを `model/` から焼き込む |
| `.github/workflows/ci.yml` | 学習からイメージの公開までのCI |
| `.github/dependabot.yml` | GitHub Actionsの更新を毎週確認 |
| `IaC/main.tf` | ECR、Lambda、IAMロール、Function URL |
| `docs/architecture.png` | 構成図 |
| `docs/architecture.slidev.md` | 構成図の元データ（Slidevのテンプレートで書き出す） |

## 手元で動かす

```sh
uv sync
uv run python train.py
uv run fastapi dev app.py
```

`http://localhost:8000/docs` から試せます。

MLflowの画面は次で開けます（macOSでは5000番がAirPlayと重なるため5001番を使っています）。

```sh
uv run mlflow ui --port 5001
```

Dockerで動かす場合は、登録したモデルを書き出してからビルドします。

```sh
uv run mlflow artifacts download --artifact-uri models:/newsgroup-classifier/latest --dst-path model
docker build -t newsgroup-api .
docker run --rm -p 8000:8000 newsgroup-api
```

## 設計で決めたこと

### モデルをイメージに焼き込む

APIの起動時にMLflowのサーバーやS3からモデルを取りに行く方法もありますが、イメージに焼き込む方法を選びました。イメージとモデルの版が1対1で決まるので、何が動いているかが明確になり、前のイメージに戻せばモデルも戻ります。

読み込む場所は環境変数 `MODEL_URI` で切り替えます。手元ではMLflowのモデルレジストリから、コンテナでは焼き込んだ `model/` から読みます。

### 品質ゲート

テストの正解率が基準を下回ったら、学習を失敗として止めます。判定はモデルの登録より前に行うので、基準に届かないモデルはレジストリに入りません。正解率の記録は判定より前に行うので、止まった回の数値もMLflowに残ります。

### CIの権限を分ける

CIは2つのジョブに分けています。

| ジョブ | 権限 | 内容 |
|---|---|---|
| `test` | 読み取りのみ | 学習、品質ゲート、モデルの書き出し、ビルド、スモークテスト |
| `publish` | `packages: write` | `test` からモデルを受け取り、ビルドしてGHCRに公開 |

外部のアクション（`astral-sh/setup-uv`）は、書き込み権限を持たない `test` だけで使っています。

### アクションとイメージを中身のハッシュで固定する

GitHub Actionsのアクションはコミットのハッシュで、Lambda Web Adapterのイメージは `sha256` のダイジェストで指定しています。タグは後から別の中身に付け替えられるため、タグの付け替えによるすり替えを防ぐためです。更新はDependabotが提案します。

ECRの名札も付け替えを禁止（`IMMUTABLE`）にし、コミットのハッシュを名札にしています。

### Lambda Web Adapter

FastAPIのコードを変えずにLambdaで動かすために、Lambda Web Adapterを使っています。Lambdaの外（手元やCI）では動かないので、同じイメージをどこでも使えます。

## わかっている課題

- **コールドスタートが遅い**：MLflowなどの大きな依存をイメージに含めているため、Lambdaで最初の1回の起動に時間がかかります。2回目以降は速く返ります
- **イメージが大きい**：学習用の依存まで含めているためです
- **ECRのスキャンでHIGHの脆弱性が出ている**：土台の `python:3.12-slim` に含まれる openssl と util-linux によるものです
- **APIに認証がない**：Function URLは誰でも呼べます
- **ECRへのpushとLambdaの更新は手作業**：CIからは自動で行っていません

## これから

1. 推論用の依存を減らしてイメージを軽くし、コールドスタートを短くする
2. 入力の長さの上限、ヘルスチェック、APIのテスト
3. Terraformの状態をS3に置き、CIからOIDCで自動デプロイ、Lambdaのバージョンで戻せるようにする
4. 監視、予測の記録、データドリフトの検知、再学習の自動化
