# mlops

テキスト分類モデルを、学習からAPIの公開まで一通りつなぐMLOpsのリポジトリです。

モデルは小さく保ち、学習・記録・品質チェック・コンテナ化・デプロイの流れを作ることに重点を置いています。

## できること

ニュースグループの投稿が「宇宙（sci.space）」と「自動車（rec.autos）」のどちらの話題かを判定するAPIです。

```sh
curl -X POST <GATEWAY_URL>/newsgroup/predict \
  -H "x-api-key: <API_KEY>" \
  -H "Content-Type: application/json" \
  -d '{"text": "The rocket reached orbit"}'
```

```json
{"label": "sci.space", "probability": 0.999}
```

## 構成

![構成図](docs/architecture.png)

| 段階 | 使っているもの |
|---|---|
| 学習 | scikit-learn（TF-IDF + ロジスティック回帰）、GridSearchCV |
| 実験の記録・モデルの登録 | MLflow |
| API | FastAPI |
| コンテナ | Docker（モデルをイメージに焼き込む） |
| CI/CD | GitHub Actions（AWSへはOIDCで一時的な鍵をもらって入る） |
| イメージの置き場 | GitHub Container Registry、Amazon ECR |
| 実行環境 | AWS Lambda（arm64、Lambda Web Adapter） |
| インフラの定義 | Terraform（stateはS3） |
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
| `serving/app.py` | どのモデルでも共通のAPI（ルーティング） |
| `models/newsgroup/predictor.py` | このモデル専用の部分（読み込み、入力の形、予測） |
| `models/newsgroup/train.py` | 学習、品質ゲート、MLflowへの記録とモデルの登録 |
| `Dockerfile` | APIのイメージ。`MODEL` で選んだモデルの `predictor.py` と `model/` を焼き込む |
| `.github/workflows/ci.yml` | 学習からLambdaへのデプロイまでのCI/CD |
| `.github/dependabot.yml` | GitHub Actionsの更新を毎週確認 |
| `IaC/*.tf` | API Gateway（入口・APIキー・回数制限）、GitHub Actions用のOIDCとロール |
| `IaC/model_api/` | モデル1つ分のECR・Lambda・API Gatewayの道（モジュール） |
| `IaC/bootstrap/` | Terraformのstateを置くS3バケット（最初に1回だけ作る） |
| `docs/architecture.png` | 構成図 |
| `docs/architecture.slidev.md` | 構成図の元データ（Slidevのテンプレートで書き出す） |

## 手元で動かす

```sh
uv sync
uv run python models/newsgroup/train.py
PYTHONPATH=models/newsgroup uv run fastapi dev serving/app.py
```

`http://localhost:8000/docs` から試せます。

MLflowの画面は次で開けます（macOSでは5000番がAirPlayと重なるため5001番を使っています）。

```sh
uv run mlflow ui --port 5001
```

Dockerで動かす場合は、登録したモデルを書き出してからビルドします。

```sh
uv run mlflow artifacts download --artifact-uri models:/newsgroup-classifier/latest --dst-path model
docker build -t newsgroup-api .   # 別のモデルは --build-arg MODEL=<名前>
docker run --rm -p 8000:8000 newsgroup-api
```

## 設計で決めたこと

### モデルをイメージに焼き込む

APIの起動時にMLflowのサーバーやS3からモデルを取りに行く方法もありますが、イメージに焼き込む方法を選びました。イメージとモデルの版が1対1で決まるので、何が動いているかが明確になり、前のイメージに戻せばモデルも戻ります。

推論のイメージにはMLflowを入れず、焼き込んだ `model/` を直接読みます。学習用の依存（MLflow、pandas）と推論用の依存を分けて、イメージを小さくし、起動を速くするためです。

### 共通のAPIとモデル専用の部分を分ける

複数のモデルをAPIとして出すことを前提に、`serving/app.py`（ルーティング）と `models/<名前>/predictor.py`（読み込み・入力の形・予測）を分けています。`serving/app.py` は `Input` と `Predictor` という名前だけを使い、中で何のライブラリが動いているかを知りません。

イメージを作るときに `MODEL` で選んだ `predictor.py` だけを `app.py` の隣にコピーするので、1つのイメージには1つのモデルだけが入ります。

### 品質ゲート

テストの正解率が基準を下回ったら、学習を失敗として止めます。判定はモデルの登録より前に行うので、基準に届かないモデルはレジストリに入りません。正解率の記録は判定より前に行うので、止まった回の数値もMLflowに残ります。

### CI/CDの権限を分ける

CI/CDは3つのジョブに分けています。`publish` と `deploy` は、`main` へのpushのときだけ動きます。

| ジョブ | 権限 | 内容 |
|---|---|---|
| `test` | 読み取りのみ | 学習、品質ゲート、モデルの書き出し、ビルド、スモークテスト |
| `publish` | `packages: write` | `test` からモデルを受け取り、ビルドしてGHCRに公開 |
| `deploy` | `id-token: write` | arm64でビルドしてECRにpush、Lambdaを入れ替え、本番のURLでスモークテスト |

外部のアクション（`astral-sh/setup-uv`）は、書き込み権限を持たない `test` だけで使っています。

### デプロイはOIDCで、権限を絞る

`deploy` はアクセスキーを持たず、GitHubが発行するトークン（JWT）をAWS STSに見せて、短い期限の鍵をもらいます。ロールを借りられるのは、このリポジトリの `main` で動いたジョブだけです（`sub` をリポジトリとオーナーのIDまで含めて完全一致で比べています）。

借りたロールでできるのは、ECRのこのリポジトリへのpushと、このLambdaのイメージの入れ替え・状態の確認だけです。IAMやTerraformのstateには触れません。インフラの変更は人が手元のTerraformで行い、イメージの入れ替えはCDが行う、という分担です。そのため、Terraformでは Lambda の `image_uri` の変化を無視しています。

### Terraformのstateを S3 に置く

stateは、Terraformが「自分が何を作ったか」を覚えておくファイルです。手元のMacだけに置くと、なくしたときにTerraformが自分の作ったものを見失います。S3に置き、バージョニングで前の版に戻せるようにし、`use_lockfile` で同時に書き換えられないようにしています。バケット自体は `IaC/bootstrap/` で別に作ります。

### アクションとイメージを中身のハッシュで固定する

GitHub Actionsのアクションはコミットのハッシュで、Lambda Web Adapterのイメージは `sha256` のダイジェストで指定しています。タグは後から別の中身に付け替えられるため、タグの付け替えによるすり替えを防ぐためです。更新はDependabotが提案します。

ECRの名札も付け替えを禁止（`IMMUTABLE`）にし、コミットのハッシュを名札にしています。

### Lambda Web Adapter

FastAPIのコードを変えずにLambdaで動かすために、Lambda Web Adapterを使っています。Lambdaの外（手元やCI）では動かないので、同じイメージをどこでも使えます。
