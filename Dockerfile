FROM python:3.12-slim

COPY --from=ghcr.io/astral-sh/uv:latest /uv /usr/local/bin/uv

WORKDIR /app

COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-default-groups --compile-bytecode

ARG MODEL=newsgroup
ARG GIT_SHA=unknown
ENV MODEL_NAME=${MODEL} GIT_SHA=${GIT_SHA}
COPY serving/app.py models/${MODEL}/predictor.py ./
COPY model ./model

ENV MODEL_DIR=/app/model
ENV PATH="/app/.venv/bin:$PATH"

COPY --from=public.ecr.aws/awsguru/aws-lambda-adapter:1.1.0@sha256:17cfd08eff1dfea3f6a9a1e9c65fdac80aa4919b6085e746615530f43f57d2f1 /lambda-adapter /opt/extensions/lambda-adapter
ENV AWS_LWA_PORT=8000
ENV AWS_LWA_ASYNC_INIT=true

EXPOSE 8000
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"]
