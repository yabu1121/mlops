output "repository_url" {
  value = aws_ecr_repository.api.repository_url
}

output "api_url" {
  value = aws_lambda_function_url.api.function_url
}

output "repository_arn" {
  value = aws_ecr_repository.api.arn
}

output "function_arn" {
  value = aws_lambda_function.api.arn
}

output "api_gateway_ids" {
  value = [
    aws_api_gateway_resource.proxy.id,
    aws_api_gateway_method.proxy.id,
    aws_api_gateway_integration.proxy.id,
  ]
}
