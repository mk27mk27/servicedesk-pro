terraform {
  backend "s3" {
    # Bootstrap this bucket first. Supply values with a private backend config file.
    use_lockfile = true
  }
}
