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

<Arch :cols="16" :rows="7.4">
  <ArchGroup type="plain" label="GitHub" :x="0.3" :y="0.3" :w="9.6" :h="3.9" />
  <ArchGroup type="region" label="AWS ap-southeast-2" :x="10.4" :y="0.3" :w="3.6" :h="6.8" />

  <ArchNode id="actions" icon="logos:github-actions" label="GitHub Actions" sub="CI" :x="1.4" :y="1.5" />
  <ArchNode id="train" label="scikit-learn" sub="学習" :x="3.6" :y="1.5"><img src="/diagrams/scikit-learn.svg" class="w-full h-full object-contain" /></ArchNode>
  <ArchNode id="mlflow" label="MLflow" sub="記録・品質ゲート" :x="5.8" :y="1.5"><img src="/diagrams/mlflow.svg" class="w-full h-full object-contain" /></ArchNode>
  <ArchNode id="docker" icon="logos:docker-icon" label="Docker" sub="ビルド・スモークテスト" :x="8.4" :y="1.5" />
  <ArchNode id="ghcr" icon="logos:github-icon" label="GHCR" :x="8.4" :y="3.2" label-pos="right" />
  <ArchNode id="dependabot" label="Dependabot" sub="actionの更新を提案" :x="1.4" :y="3.2"><img src="/diagrams/dependabot.svg" class="w-full h-full object-contain" /></ArchNode>

  <ArchNode id="mac" icon="carbon:laptop" label="手元" :x="1.4" :y="6.4" label-pos="right" />
  <ArchNode id="tf" icon="logos:terraform-icon" label="Terraform" sub="ECR・Lambda・IAMを定義" :x="5.8" :y="4.9" label-pos="right" />
  <ArchNode id="ecr" label="ECR" :x="12.2" :y="4.9" label-pos="right"><img src="/diagrams/aws-ecr.svg" class="w-full h-full object-contain" /></ArchNode>
  <ArchNode id="fn" icon="aws-lambda" label="Lambda" sub="FastAPI・Function URL" :x="12.2" :y="1.5" />
  <ArchNode id="user" icon="carbon:user-multiple" label="利用者" :x="15.2" :y="1.5" />

  <ArchLink from="actions" to="train" />
  <ArchLink from="train" to="mlflow" />
  <ArchLink from="mlflow" to="docker" />
  <ArchLink from="docker" to="ghcr" />
  <ArchLink from="dependabot" to="actions" dashed />
  <ArchLink from="mac" to="tf" bend="v" label="apply" />
  <ArchLink from="mac" to="ecr" bend="h" label="docker push" />
  <ArchLink from="tf" to="ecr" dashed label="作成" />
  <ArchLink from="ecr" to="fn" />
  <ArchLink from="user" to="fn" label="HTTPS" />
</Arch>
