
terraform {
  required_version = ">= 1.9"
}

variable "service_name" {
  type        = string
  description = "Cloud Run service name"
}

variable "image" {
  type        = string
  description = "Container image"
}

variable "max_instance_count" {
  type        = number
  description = "Cost ceiling: maximum instances"
  default     = 2
}

# Resources (google_cloud_run_v2_service etc.) land once the GCP project,
# invoker policy and service account design are decided.
output "service_name" {
  value = var.service_name
}
