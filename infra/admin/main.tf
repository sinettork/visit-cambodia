terraform {
  required_version = ">= 1.11"
  required_providers {
    vercel = {
      source  = "vercel/vercel"
      version = "~> 5.34"
    }
  }
}

variable "team_id" {
  description = "Vercel team that owns camboquest.site"
  type        = string
}

provider "vercel" {
  team = var.team_id
}

# Keep deployment protection and firewall changes isolated from www.
resource "vercel_project" "admin" {
  name                                              = "camboquest-admin"
  framework                                         = "astro"
  node_version                                      = "24.x"
  automatically_expose_system_environment_variables = true
  git_repository = {
    type = "github"
    repo = "sinettork/visit-cambodia"
  }
  vercel_authentication = {
    deployment_type = "standard_protection_new"
  }
  lifecycle {
    prevent_destroy = true
  }
}

resource "vercel_project_environment_variable" "admin_project" {
  project_id = vercel_project.admin.id
  key        = "CAMBOQUEST_ADMIN_PROJECT_ID"
  value      = vercel_project.admin.id
  sensitive  = false
  target     = ["production"]
}

resource "vercel_firewall_config" "admin" {
  project_id = vercel_project.admin.id
  enabled    = true
  managed_rulesets {
    bot_protection {
      active = true
      action = "log"
    }
  }
  rules {
    rule {
      name = "Limit staff sign-in and verification attempts"
      condition_group = [{
        conditions = [
          { type = "method", op = "eq", value = "POST" },
          {
            type   = "path"
            op     = "inc"
            values = ["/api/admin/signin", "/api/admin/signin/", "/admin/2fa", "/admin/2fa/"]
          }
        ]
      }]
      action = {
        action = "rate_limit"
        rate_limit = {
          algo   = "fixed_window"
          keys   = ["ip"]
          limit  = 12
          window = 300
          action = "deny"
        }
      }
    }
    rule {
      name = "Deny cross-site staff form submissions"
      condition_group = [{
        conditions = [
          { type = "header", key = "sec-fetch-site", op = "eq", value = "cross-site" },
          { type = "method", op = "inc", values = ["POST", "PUT", "PATCH", "DELETE"] }
        ]
      }]
      action = { action = "deny" }
    }
  }
}

resource "vercel_project_domain" "admin" {
  project_id = vercel_project.admin.id
  domain     = "admin.camboquest.site"
  depends_on = [vercel_firewall_config.admin, vercel_project_environment_variable.admin_project]
}
