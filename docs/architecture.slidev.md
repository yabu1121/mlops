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

<Arch :cols="18.4" :rows="7.4">
  <ArchGroup type="plain" label="GitHub" :x="0.3" :y="0.3" :w="10.9" :h="4.3" />
  <ArchGroup type="region" label="AWS ap-southeast-2" :x="11.8" :y="0.3" :w="4.8" :h="6.9" />

  <ArchNode id="dependabot" label="Dependabot" sub="actionの更新を提案" :x="1.2" :y="1.5"><img src="/diagrams/dependabot.svg" class="w-full h-full object-contain" /></ArchNode>
  <ArchNode id="actions" icon="logos:github-actions" label="GitHub Actions" sub="CI/CD" :x="3.2" :y="1.5" />
  <ArchNode id="train" label="scikit-learn" sub="学習" :x="5.4" :y="1.5"><img src="/diagrams/scikit-learn.svg" class="w-full h-full object-contain" /></ArchNode>
  <ArchNode id="mlflow" label="MLflow" sub="記録・品質ゲート" :x="7.6" :y="1.5"><img src="/diagrams/mlflow.svg" class="w-full h-full object-contain" /></ArchNode>
  <ArchNode id="docker" icon="logos:docker-icon" label="Docker" sub="ビルド・スモークテスト" :x="10.0" :y="1.5" />
  <ArchNode id="ghcr" icon="logos:github-icon" label="GHCR" :x="10.0" :y="3.0" label-pos="right" />

  <ArchNode id="ecr" label="ECR" :x="13.0" :y="1.5"><img src="/diagrams/aws-ecr.svg" class="w-full h-full object-contain" /></ArchNode>
  <ArchNode id="fn" icon="aws-lambda" label="Lambda" sub="FastAPI・Function URL" :x="15.4" :y="1.5" label-pos="top" />
  <ArchNode id="iam" label="IAMロール" sub="mainのCIだけ・15分の鍵" :x="15.4" :y="3.9"><img src="/diagrams/aws-iam.svg" class="w-full h-full object-contain" /></ArchNode>
  <ArchNode id="s3" icon="aws-s3" label="S3" sub="Terraformのstate" :x="13.0" :y="5.6" label-pos="right" />
  <ArchNode id="user" icon="carbon:user-multiple" label="利用者" :x="17.6" :y="1.5" />

  <ArchNode id="mac" icon="carbon:laptop" label="手元" :x="1.2" :y="6.6" label-pos="right" />
  <ArchNode id="tf" icon="logos:terraform-icon" label="Terraform" sub="インフラの変更は人が実行" :x="5.4" :y="6.6" />

  <ArchLink from="dependabot" to="actions" dashed />
  <ArchLink from="actions" to="train" />
  <ArchLink from="train" to="mlflow" />
  <ArchLink from="mlflow" to="docker" />
  <ArchLink from="docker" to="ghcr" />
  <ArchLink from="docker" to="ecr" label="push" />
  <ArchLink from="ecr" to="fn" />
  <ArchLink from="actions" to="iam" bend="v" label="OIDC" />
  <ArchLink from="iam" to="fn" dashed label="入れ替え" />
  <ArchLink from="user" to="fn" label="HTTPS" />
  <ArchLink from="mac" to="tf" label="apply" />
  <ArchLink from="tf" to="s3" bend="h" label="state" />
</Arch>
