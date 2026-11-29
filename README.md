## For Initial Startup

- Create a file called ".env" in the same directory as "compose.yml"

## Paste the following into the .env:
POSTGRES_PASSWORD=replace_me
CLERK_PUBLISHABLE_KEY=replace_me
CLERK_SECRET_KEY=replace_me

## Get a Clerk Publishable Key and Clerk Secret Key
https://clerk.com/
(or from Bryan)

## Download and Install Docker
https://www.docker.com/products/docker-desktop/

## Make Sure Docker is running and Open a Terminal in the same directory as "compose.yml"
## Run the following command
docker compose up --build -d

## Navigate to one of the following URLs to test
http://localhost:8080/ — plain-text public recipe list and Clerk login
http://localhost:8080/create — create a recipe
http://localhost:8080/my-recipes — reopen your saved drafts or published recipes
http://localhost:8080/saved-recipes — your saved recipe list

http://localhost:8080/api/health 
http://localhost:8080/api/recipes
http://localhost:8080/api/recipes/1

## For troubleshooting and checking on containers:
docker ps
docker compose logs -f frontend backend db nginx

## To shut down use the following command
docker compose down

## To Update Database with New Seed Data
docker compose down -v
docker compose up --build -d

How to Run

Clone or download the repository.

Create a .env file with the required database and Clerk credentials.

Open a terminal in the project folder.

Run:

docker compose up -d --build

Open your browser and visit:

http://localhost:8080
