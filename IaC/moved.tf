moved {
  from = aws_ecr_repository.api
  to   = module.newsgroup.aws_ecr_repository.api
}

moved {
  from = aws_ecr_lifecycle_policy.api
  to   = module.newsgroup.aws_ecr_lifecycle_policy.api
}

moved {
  from = aws_iam_role.lambda
  to   = module.newsgroup.aws_iam_role.lambda
}

moved {
  from = aws_iam_role_policy_attachment.lambda_logs
  to   = module.newsgroup.aws_iam_role_policy_attachment.lambda_logs
}

moved {
  from = aws_lambda_function.api
  to   = module.newsgroup.aws_lambda_function.api
}

moved {
  from = aws_lambda_function_url.api
  to   = module.newsgroup.aws_lambda_function_url.api
}

moved {
  from = aws_lambda_permission.url_invoke_url
  to   = module.newsgroup.aws_lambda_permission.url_invoke_url
}

moved {
  from = aws_lambda_permission.url_invoke_function
  to   = module.newsgroup.aws_lambda_permission.url_invoke_function
}

import {
  to = module.newsgroup.aws_cloudwatch_log_group.lambda
  id = "/aws/lambda/newsgroup-api"
}
