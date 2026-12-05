terraform {
  required_version = ">= 1.17"

  required_providers {
    aws = {
      source = "hashicorp/aws"
      version = "~> 6.75"
    }
  }
}

provider "aws" {
  region = "ap-southeast-2"
}

resource "aws_ecr_repository" "api" {
  name = "newsgroup-api"
  image_tag_mutability = "IMMUTABLE"
  force_delete = true

  image_scanning_configuration {
    scan_on_push = true
  }
}

resource "aws_ecr_lifecycle_policy" "api" {
  repository = aws_ecr_repository.api.name

  policy = jsonencode({
    rules = [{
      rulePriority = 1
      description = "keep last 3 images"
      selection = {
        tagStatus = "any"
        countType = "imageCountMoreThan"
        countNumber = 3
      }
      action = { type = "expire" }
    }]
  })
}

output "repository_url" {
  value = aws_ecr_repository.api.repository_url
}
