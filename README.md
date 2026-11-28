## For Initial Startup

- Create a file called ".env" in the same directory as "compose.yml"

## Paste the following into the .env:
POSTGRES_PASSWORD=replace_me
CLERK_PUBLISHABLE_KEY_VERSION=projects/100777434940/secrets/clerk-pub-key/versions/1
CLERK_SECRET_KEY_VERSION=projects/100777434940/secrets/clerk-secret-key/versions/1

## Install Google Cloud CLI
https://docs.cloud.google.com/sdk/docs/install-sdk 

## Download and Install Docker
https://www.docker.com/products/docker-desktop/

## Authenticate using Google(Provide GMail to Bryan, Use That Same Account)
gcloud auth login

## Make Sure Docker is running
## Open a Terminal in the same directory as "compose.yml"
## Run the local.sh script
## This Script Gets Secrets from Google's Secret Manager before Composing Docker Containers
bash local.sh

## Navigate to one of the following URLs to test
http://localhost:8080/ — plain-text public recipe list and Clerk login
http://localhost:8080/create — create a recipe
http://localhost:8080/my-recipes — reopen your saved drafts or published recipes
http://localhost:8080/saved-recipes — your saved recipe list

## API Routes and Usage
### GET:
http://localhost:8080/api/health

http://localhost:8080/api/users/me

http://localhost:8080/api/recipes
http://localhost:8080/api/recipes?sort_by=save_count&order=DESC&search=cookies&tags=BAKING&tags=COOKING&page=1&perpage=10

http://localhost:8080/api/saved-recipes
http://localhost:8080/api/saved-recipes?sort_by=save_count&order=DESC&search=cookies&tags=BAKING&tags=COOKING&page=1&perpage=10

http://localhost:8080/api/my-recipes
http://localhost:8080/api/my-recipes?sort_by=save_count&order=DESC&search=cookies&tags=BAKING&tags=COOKING&page=1&perpage=10

http://localhost:8080/api/recipes/1

### POST:
http://localhost:8080/api/users

http://localhost:8080/api/recipes
BODY:
{
  "title": "Example recipe",
  "descript": "",
  "credits": "",
  "isPrivate": true,
  "img": "",
  "tag_ids": [],
  "sections": [
    {
      "title": "",
      "ingredients": [
        {
          "ingredient": "A pinch of salt",
          "amount": "",
          "metric": ""
        }
      ],
      "steps": [
        {
          "instruction": "Mix the ingredients.",
          "img": ""
        }
      ]
    }
  ]
}

http://localhost:8080/api/saved-recipes
BODY:
{
  "recipe_id": 1
}

### PUT:
http://localhost:8080/api/users/me/username
BODY: 
{ 
  "username": "cookie_master" 
}

http://localhost:8080/api/recipes/:id
Body:
{
  "title": "Example recipe",
  "descript": "",
  "credits": "",
  "isPrivate": true,
  "img": "",
  "tag_ids": [],
  "sections": [
    {
      "title": "",
      "ingredients": [
        {
          "ingredient": "A pinch of salt",
          "amount": "",
          "metric": ""
        }
      ],
      "steps": [
        {
          "instruction": "Mix the ingredients.",
          "img": ""
        }
      ]
    }
  ]
}

### DELETE
http://localhost:8080/api/users/me

http://localhost:8080/api/recipes/:id

http://localhost:8080/api/saved-recipes/:recipeId


## To shut down use the following command
bash local.sh down

## To Update Database with New Seed Data
bash local.sh down -v
bash local.sh

## For troubleshooting and checking on containers:
docker ps
bash local.sh logs -f frontend backend db nginx
