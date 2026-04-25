PROJECT_ID ?= serene-star-494403-n0
REGION     ?= asia-northeast3
SERVICE    ?= ai-chat
IMAGE      = gcr.io/$(PROJECT_ID)/$(SERVICE)

.PHONY: init install dev build start lint deploy gcloud-init set-env logs

# 초기화
init: install gcloud-init

install:
	npm install

gcloud-init:
	gcloud auth login
	gcloud config set project $(PROJECT_ID)
	gcloud services enable run.googleapis.com cloudbuild.googleapis.com

# 개발
dev:
	npm run dev

# 빌드
build:
	npm run build

start:
	npm run start

lint:
	npm run lint

# 배포
deploy:
	gcloud run deploy $(SERVICE) \
		--source . \
		--region $(REGION) \
		--allow-unauthenticated \
		--project $(PROJECT_ID)

set-env:
	gcloud run services update $(SERVICE) \
		--region $(REGION) \
		--set-env-vars ANTHROPIC_API_KEY=$(ANTHROPIC_API_KEY),MONGODB_URI=$(MONGODB_URI)

logs:
	gcloud run services logs read $(SERVICE) --region $(REGION) --limit 50
