provider "aws" {
  region = var.aws_region
}

# VPC and Network
module "vpc" {
  source = "./modules/vpc"
  
  environment = var.environment
  vpc_cidr    = var.vpc_cidr
  azs         = var.availability_zones
}

# ECS Cluster
module "ecs" {
  source = "./modules/ecs"
  
  environment     = var.environment
  vpc_id         = module.vpc.vpc_id
  private_subnets = module.vpc.private_subnets
  app_image      = var.app_image
  app_count      = var.app_count
  app_port       = var.app_port
  cpu            = var.cpu
  memory         = var.memory
}

# Application Load Balancer
module "alb" {
  source = "./modules/alb"
  
  environment    = var.environment
  vpc_id        = module.vpc.vpc_id
  public_subnets = module.vpc.public_subnets
  app_port      = var.app_port
}

# CloudWatch Monitoring
module "monitoring" {
  source = "./modules/monitoring"
  
  environment = var.environment
  app_name    = var.app_name
  alb_arn     = module.alb.alb_arn
  ecs_cluster = module.ecs.cluster_name
} 