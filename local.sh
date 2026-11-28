#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

# Load your configuration. Use shell-compatible NAME=value lines.
source .env

# Read a secret using its full version path.
get_secret() {
    local reference="$1"

    local project="${reference#projects/}"
    project="${project%%/*}"

    local secret="${reference#*/secrets/}"
    secret="${secret%%/*}"

    local version="${reference##*/}"

    gcloud secrets versions access "$version" \
        --project="$project" \
        --secret="$secret"
}

# Retrieve actual values before starting the containers.
CLERK_PUBLISHABLE_KEY="$(get_secret "$CLERK_PUBLISHABLE_KEY_VERSION")"
CLERK_SECRET_KEY="$(get_secret "$CLERK_SECRET_KEY_VERSION")"

export CLERK_PUBLISHABLE_KEY
export CLERK_SECRET_KEY

if [ "$#" -eq 0 ]; then
    docker compose up --build -d
else
    docker compose "$@"
fi