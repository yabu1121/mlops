---
theme: default
colorSchema: light
title: mlops
titleTemplate: '%s'
transition: fade
mdc: true
lineNumbers: false
# magic-move は「溶ける」のではなく「動く」ように寄せる
magicMoveDuration: 700
shiki:
  magicMove:
    stagger: 0          # 1 文字ずつずれて動くのをやめる
    delayMove: 0        # まず動く
    delayLeave: 0       # 消える分はすぐ消す
    delayEnter: 0.75    # 増える分は動き終わってから出す
    animateContainer: true   # 枠の高さも一緒に伸ばす。これがないと段差ができる
    easing: 'cubic-bezier(0.4, 0, 0.2, 1)'
drawings:
  persist: false
hideInToc: true
fonts:
  sans: 'Inter, Hiragino Sans, Noto Sans JP'
  mono: 'Geist Mono, JetBrains Mono, SF Mono, Menlo'
  local: ['Inter', 'Hiragino Sans', 'Noto Sans JP', 'Geist Mono', 'JetBrains Mono', 'SF Mono', 'Menlo']
layout: default
---

<Arch :cols="25.0" :rows="7.6">
  <ArchGroup type="plain" label="GitHub" :x="0.3" :y="0.3" :w="10.9" :h="4.5" />
  <ArchGroup type="region" label="AWS ap-southeast-2" :x="11.8" :y="0.3" :w="8.0" :h="7.0" />
  <ArchGroup type="plain" label="Cloudflare" :x="20.5" :y="0.3" :w="2.8" :h="2.6" />

  <ArchNode id="dependabot" icon="logos:dependabot" label="Dependabot" sub="actionの更新を提案" :x="1.0" :y="1.5" />
  <ArchNode id="actions" icon="logos:github-actions" label="GitHub Actions" sub="CI/CD" :x="3.4" :y="1.5" />
  <ArchNode id="train" label="scikit-learn" sub="学習・品質ゲート" :x="5.7" :y="1.5"><img src="/diagrams/scikit-learn.svg" class="w-full h-full object-contain" /></ArchNode>
  <ArchNode id="mlflow" label="MLflow" sub="記録・登録・点数" :x="7.9" :y="1.5"><img src="/diagrams/mlflow.svg" class="w-full h-full object-contain" /></ArchNode>
  <ArchNode id="docker" icon="logos:docker-icon" label="Docker" sub="ビルド・スモーク" :x="10.0" :y="1.5" />
  <ArchNode id="ghcr" icon="logos:github-icon" label="GHCR" :x="10.0" :y="3.2" label-pos="right" />

  <ArchNode id="ecr" label="ECR" :x="13.0" :y="1.5"><img src="/diagrams/aws-ecr.svg" class="w-full h-full object-contain" /></ArchNode>
  <ArchNode id="fn" icon="aws-lambda" label="Lambda" sub="モデルごとに1つ" :x="15.6" :y="1.5" label-pos="top" />
  <ArchNode id="apigw" icon="aws-api-gateway" label="API Gateway" sub="APIキー・回数制限" :x="18.4" :y="1.5" label-pos="top" />
  <ArchNode id="iam" icon="aws-iam" label="IAMロール" sub="mainのCIだけ・15分の鍵" :x="13.0" :y="3.9" />
  <ArchNode id="cw" icon="aws-cloudwatch" label="CloudWatch" sub="ログ・アラーム" :x="15.6" :y="3.9" />
  <ArchNode id="sns" icon="aws-sns" label="SNS" :x="18.4" :y="6.0" label-pos="right" />
  <ArchNode id="s3" icon="aws-s3" label="S3" sub="Terraformのstate" :x="13.0" :y="6.1" label-pos="right" />

  <ArchNode id="cf" icon="logos:cloudflare-workers-icon" label="Workers" sub="mlapi.y4bu.net" :x="21.9" :y="1.5" />
  <ArchNode id="user" icon="carbon:user-multiple" label="利用者" :x="24.3" :y="1.5" />
  <ArchNode id="mail" icon="carbon:email" label="メール" :x="21.9" :y="6.0" />

  <ArchNode id="mac" icon="carbon:laptop" label="手元" :x="1.2" :y="6.8" label-pos="right" />
  <ArchNode id="tf" icon="logos:terraform-icon" label="Terraform" sub="インフラの変更は人が実行" :x="5.4" :y="6.8" />

  <ArchLink from="dependabot" to="actions" dashed />
  <ArchLink from="actions" to="train" />
  <ArchLink from="train" to="mlflow" />
  <ArchLink from="mlflow" to="docker" />
  <ArchLink from="docker" to="ghcr" />
  <ArchLink from="docker" to="ecr" label="push" />
  <ArchLink from="ecr" to="fn" />
  <ArchLink from="actions" to="iam" bend="v" label="OIDC" />
  <ArchLink from="iam" to="ecr" dashed label="比較ゲート→push・入れ替え" />
  <ArchLink from="user" to="cf" />
  <ArchLink from="cf" to="apigw" label="キー付き" />
  <ArchLink from="apigw" to="fn" label="/モデル名" />
  <ArchLink from="fn" to="cw" label="予測ログ" />
  <ArchLink from="apigw" to="cw" bend="v" label="5xxの数" />
  <ArchLink from="cw" to="sns" bend="v" label="アラーム" />
  <ArchLink from="sns" to="mail" />
  <ArchLink from="mac" to="tf" label="apply" />
  <ArchLink from="tf" to="s3" bend="h" label="state" />
</Arch>
