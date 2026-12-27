
terraform {
  required_version = ">= 1.9"
  # Backend and providers are configured when the GCP project is decided.
}

variable "project_id" {
  type        = string
  description = "Google Cloud project ID (prod)"
  default     = ""
}

variable "region" {
  type        = string
  description = "Default region"
  default     = "asia-northeast1"
}

output "region" {
  value = var.region
}
