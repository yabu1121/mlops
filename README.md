# mlops

テキスト分類モデルを、学習からAPIの公開まで一通りつなぐMLOpsのリポジトリです。

モデルは小さく保ち、学習・記録・品質チェック・コンテナ化・デプロイの流れを作ることに重点を置いています。

## できること

2つのモデルを、1つの入口（API Gateway）からAPIとして出しています。どちらもAPIキーが要ります。

| 道 | モデル | 入力 | 答え |
|---|---|---|---|
| `/newsgroup/predict` | ニュースグループの投稿が「宇宙（sci.space）」と「自動車（rec.autos）」のどちらの話題か | `{"text": "..."}` | `sci.space` / `rec.autos` |
| `/spam/predict` | SMSがスパムかどうか | `{"text": "..."}` | `spam` / `ham` |

```sh
curl -X POST <GATEWAY_URL>/spam/predict \
  -H "x-api-key: <API_KEY>" \
  -H "Content-Type: application/json" \
  -d '{"text": "WINNER!! You have won a free prize. Call now to claim"}'
```

```json
{"label": "spam", "probability": 0.999}
```

どの道にも `/health`（生きているか）と `/version`（動いているコミット、モデルの版、テストの点数）があります。

ブラウザから試せるデモ：https://mlapi.y4bu.net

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
| 入口 | Amazon API Gateway（REST、APIキー、Usage Planで回数制限） |
| 実行環境 | AWS Lambda（モデルごとに1つ、arm64、Lambda Web Adapter） |
| 監視 | CloudWatch Logs（予測ログ、30日で削除）、CloudWatch Alarm（5xx）、SNS（メールで通知） |
| インフラの定義 | Terraform（stateはS3） |
| 依存関係の管理 | uv |

## モデル

| 項目 | newsgroup | spam |
|---|---|---|
| データ | 20 Newsgroups の sci.space と rec.autos | UCI SMS Spam Collection（5,574件、うちスパム747件） |
| 特徴量 | TF-IDF | TF-IDF |
| 分類器 | ロジスティック回帰 | ロジスティック回帰 |
| ハイパーパラメータ | 交差検証で選択（正則化の強さ、語の最小出現数） | 同じ |
| 品質ゲートの物差し | テストの正解率 0.85 以上 | テストのF1 0.85 以上 |

newsgroup は、投稿のヘッダー・署名・引用を除いています。残すと、投稿者のメールアドレスや所属で判定できてしまい、文章の中身を見ないモデルになるためです。

spam は、スパムが全体の13%しかありません。すべてを ham と答えるモデルでも正解率は87%になるので、正解率ではなく、スパムの見逃しと誤検知の両方を見るF1で判定しています。

## ファイル構成

| パス | 役割 |
|---|---|
| `serving/app.py` | どのモデルでも共通のAPI（ルーティング） |
| `models/<名前>/predictor.py` | モデル専用の部分（読み込み、入力の形、予測） |
| `models/<名前>/train.py` | 学習、品質ゲート、MLflowへの記録とモデルの登録（テストの点数もモデルに書く） |
| `models/<名前>/test_predict.py` | モデル専用のテスト |
| `tests/` | どのモデルでも共通のテスト（`/health`、`/version`、入力の形の誤り） |
| `Dockerfile` | APIのイメージ。`MODEL` で選んだモデルの `predictor.py` と `model/` を焼き込む |
| `.github/workflows/ci.yml` | 学習からLambdaへのデプロイまでのCI/CD |
| `.github/dependabot.yml` | GitHub Actionsの更新を毎週確認 |
| `IaC/*.tf` | API Gateway（入口・APIキー・回数制限）、5xxのアラームとSNS、GitHub Actions用のOIDCとロール |
| `IaC/model_api/` | モデル1つ分のECR・Lambda・ロググループ・API Gatewayの道（モジュール） |
| `IaC/bootstrap/` | Terraformのstateを置くS3バケット（最初に1回だけ作る） |
| `web/` | デモの画面（https://mlapi.y4bu.net）。Cloudflare Workersで動き、キーはサーバー側に置いてAPIへ中継する |
| `docs/architecture.png` | 構成図 |
| `docs/architecture.slidev.md` | 構成図の元データ（Slidevのテンプレートで書き出す） |

## 手元で動かす

```sh
uv sync
uv run python models/spam/train.py
uv run mlflow artifacts download --artifact-uri models:/spam-classifier/latest --dst-path model
PYTHONPATH=models/spam uv run fastapi dev serving/app.py
```

テストは、共通のものとモデル専用のものを一緒に動かします。

```sh
PYTHONPATH=models/spam uv run pytest tests models/spam
```

`http://localhost:8000/docs` から試せます。

MLflowの画面は次で開けます（macOSでは5000番がAirPlayと重なるため5001番を使っています）。

```sh
uv run mlflow ui --port 5001
```

Dockerで動かす場合は、登録したモデルを書き出してからビルドします。

```sh
uv run mlflow artifacts download --artifact-uri models:/spam-classifier/latest --dst-path model
docker build --build-arg MODEL=spam -t spam-api .
docker run --rm -p 8000:8000 spam-api
```

## 設計で決めたこと

### モデルをイメージに焼き込む

APIの起動時にMLflowのサーバーやS3からモデルを取りに行く方法もありますが、イメージに焼き込む方法を選びました。イメージとモデルの版が1対1で決まるので、何が動いているかが明確になり、前のイメージに戻せばモデルも戻ります。

推論のイメージにはMLflowを入れず、焼き込んだ `model/` を直接読みます。学習用の依存（MLflow、pandas）と推論用の依存を分けて、イメージを小さくし、起動を速くするためです。

### 共通のAPIとモデル専用の部分を分ける

複数のモデルをAPIとして出すことを前提に、`serving/app.py`（ルーティング）と `models/<名前>/predictor.py`（読み込み・入力の形・予測）を分けています。`serving/app.py` は `Input` と `Predictor` という名前だけを使い、中で何のライブラリが動いているかを知りません。

イメージを作るときに `MODEL` で選んだ `predictor.py` だけを `app.py` の隣にコピーするので、1つのイメージには1つのモデルだけが入ります。

### モデルの足し方

`models/<名前>/` に `train.py`・`predictor.py`・`test_predict.py` を置き、`IaC/main.tf` に `module "<名前>"` を1つ足し、CIの matrix に1行足します。ECR・Lambda・ロググループ・API Gatewayの道 `/<名前>` は、モジュールがまとめて作ります。

Lambdaは作る時点でイメージが要るので、新しいモデルの最初の1回だけ、ECRを先に作って `bootstrap` タグのイメージを手で入れてから、残りを作ります。

```sh
terraform apply -target=module.<名前>.aws_ecr_repository.api
docker push <ECRのURL>/<名前>-api:bootstrap
terraform apply
```

2つ目の spam は、`predictor.py` を newsgroup から1文字も変えずにコピーして動いています。

### 品質ゲートと比較ゲート

ゲートは2段です。

1. **品質ゲート（学習のとき）**：テストの点数が基準を下回ったら、学習を失敗として止めます。判定はモデルの登録より前に行うので、基準に届かないモデルはレジストリに入りません。点数の記録は判定より前に行うので、止まった回の数値もMLflowに残ります。
2. **比較ゲート（デプロイのとき）**：本番の `/version` から今の点数を聞き、新しいモデルの点数がそれより低ければ、入れ替えずに止めます。

CIの中のMLflowはジョブが終わると消えるため、前のモデルの点数はレジストリからは取れません。そこで、テストの点数をモデルの `metadata` に書いてイメージに焼き込み、本番のLambda自身に答えさせています。比べる相手は「いま本番で動いているモデル」です。

### 入口を1つにする

外から届く道は API Gateway だけです。APIキーのないリクエストは403、回数制限（Usage Plan）を超えたリクエストは429になり、どちらもLambdaまで届きません。モデルは `/<名前>/...` で振り分け、Lambda Web Adapter が先頭の `/<名前>` を外してFastAPIに渡します（`AWS_LWA_REMOVE_BASE_PATH`）。

最初はLambdaの Function URL で公開していましたが、キーと回数制限を通らない裏口になるため消しました。CIの本番スモークテストも、利用者と同じ入口をキー付きで通ります。

### 監視

予測のたびに、結果・確率・かかった時間・モデルの版を1行のJSONで標準出力に出し、CloudWatch Logsに送っています。入力の文章そのものは残しません。ロググループは30日で消えます。

API Gatewayが5xxを返すと、5分以内にアラームが鳴り、SNSからメールが届きます。4xx（キーの誤り、回数超え、入力の誤り）は使う側の問題なので、通知しません。

### CI/CDの権限を分ける

CI/CDは3つのジョブに分けています。`publish` と `deploy` は、`main` へのpushのときだけ動きます。

| ジョブ | 権限 | 内容 |
|---|---|---|
| `test` | 読み取りのみ | 学習、品質ゲート、モデルの書き出し、pytest、ビルド、スモークテスト |
| `publish` | `packages: write` | `test` からモデルを受け取り、ビルドしてGHCRに公開 |
| `deploy` | `id-token: write` | 比較ゲート、arm64でビルドしてECRにpush、Lambdaを入れ替え、API Gateway経由でスモークテスト |

どのジョブも matrix でモデルごとに並べて動かし、片方が落ちてももう片方は止めません（`fail-fast: false`）。

外部のアクション（`astral-sh/setup-uv`）は、書き込み権限を持たない `test` だけで使っています。

### デプロイはOIDCで、権限を絞る

`deploy` はアクセスキーを持たず、GitHubが発行するトークン（JWT）をAWS STSに見せて、短い期限の鍵をもらいます。ロールを借りられるのは、このリポジトリの `main` で動いたジョブだけです（`sub` をリポジトリとオーナーのIDまで含めて完全一致で比べています）。

借りたロールでできるのは、各モデルのECRリポジトリへのpushと、各モデルのLambdaのイメージの入れ替え・状態の確認だけです。IAMやTerraformのstateには触れません。インフラの変更は人が手元のTerraformで行い、イメージの入れ替えはCDが行う、という分担です。そのため、Terraformでは Lambda の `image_uri` の変化を無視しています。

### Terraformのstateを S3 に置く

stateは、Terraformが「自分が何を作ったか」を覚えておくファイルです。手元のMacだけに置くと、なくしたときにTerraformが自分の作ったものを見失います。S3に置き、バージョニングで前の版に戻せるようにし、`use_lockfile` で同時に書き換えられないようにしています。バケット自体は `IaC/bootstrap/` で別に作ります。

### アクションとイメージを中身のハッシュで固定する

GitHub Actionsのアクションはコミットのハッシュで、Lambda Web Adapterのイメージは `sha256` のダイジェストで指定しています。タグは後から別の中身に付け替えられるため、タグの付け替えによるすり替えを防ぐためです。更新はDependabotが提案します。

ECRの名札も付け替えを禁止（`IMMUTABLE`）にし、コミットのハッシュを名札にしています。

### Lambda Web Adapter

FastAPIのコードを変えずにLambdaで動かすために、Lambda Web Adapterを使っています。Lambdaの外（手元やCI）では動かないので、同じイメージをどこでも使えます。
