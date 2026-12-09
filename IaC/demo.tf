resource "aws_api_gateway_api_key" "demo" {
  name = "model-api-demo"
}

resource "aws_api_gateway_usage_plan" "demo" {
  name = "model-api-demo-plan"

  api_stages {
    api_id = aws_api_gateway_rest_api.main.id
    stage  = aws_api_gateway_stage.prod.stage_name
  }

  throttle_settings {
    rate_limit  = 2
    burst_limit = 5
  }

  quota_settings {
    limit  = 300
    period = "DAY"
  }
}

resource "aws_api_gateway_usage_plan_key" "demo" {
  key_id        = aws_api_gateway_api_key.demo.id
  key_type      = "API_KEY"
  usage_plan_id = aws_api_gateway_usage_plan.demo.id
}
