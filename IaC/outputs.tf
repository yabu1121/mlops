output "repository_url" {
  value = aws_ecr_repository.api.repository_url
}

output "api_url" {
  value = aws_lambda_function_url.api.function_url
}
