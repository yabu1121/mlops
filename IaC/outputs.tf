output "repository_url" {
  value = module.newsgroup.repository_url
}

output "gateway_url" {
  value = aws_api_gateway_stage.prod.invoke_url
}

output "api_key" {
  value     = aws_api_gateway_api_key.main.value
  sensitive = true
}

output "demo_api_key" {
  value     = aws_api_gateway_api_key.demo.value
  sensitive = true
}
