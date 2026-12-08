module "newsgroup" {
  source = "./model_api"

  name      = "newsgroup"
  image_tag = var.image_tag
}
