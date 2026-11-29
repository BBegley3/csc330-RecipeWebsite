set -euo pipefail

cd "$(dirname "$0")"

#bring down the containers used for the testing
cleanup() {
    docker compose -f compose.test.yml down ||
        echo "Could not stop the test database."

    bash local.sh down ||
        echo "Could not stop the local website."
}

trap cleanup EXIT

#bring up the local website for end to end testing
bash local.sh up --build -d --wait

#testing database container
docker compose -f compose.test.yml up -d --wait

#run backend test suites
npm --prefix backend test

#run end to end tests
npm --prefix frontend run test:e2e