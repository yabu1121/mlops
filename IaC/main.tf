module "newsgroup" {
  source = "./model_api"

  name      = "newsgroup"
  image_tag = var.image_tag

  rest_api_id        = aws_api_gateway_rest_api.main.id
  parent_resource_id = aws_api_gateway_rest_api.main.root_resource_id
  execution_arn      = aws_api_gateway_rest_api.main.execution_arn
}

module "spam" {
  source = "./model_api"

  name      = "spam"
  image_tag = var.image_tag

  rest_api_id        = aws_api_gateway_rest_api.main.id
  parent_resource_id = aws_api_gateway_rest_api.main.root_resource_id
  execution_arn      = aws_api_gateway_rest_api.main.execution_arn
}
