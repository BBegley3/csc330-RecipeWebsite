set -euo pipefail

cd "$(dirname "$0")"

source .env

# get secrets from version paths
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

# get values before starting containers
CLERK_PUBLISHABLE_KEY="$(get_secret "$CLERK_PUBLISHABLE_KEY_VERSION")"
CLERK_SECRET_KEY="$(get_secret "$CLERK_SECRET_KEY_VERSION")"

export CLERK_PUBLISHABLE_KEY
export CLERK_SECRET_KEY

# allow interaction with the docker compose function with the secrets
if [ "$#" -eq 0 ]; then
    docker compose up --build -d
else
    docker compose "$@"
fi