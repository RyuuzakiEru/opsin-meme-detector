.PHONY: start build stop

IMAGE_NAME := opsin-ts
CONTAINER_NAME := opsin-ts

start: build
	docker run --rm --name $(CONTAINER_NAME) --env-file .env $(IMAGE_NAME)

build:
	docker build -t $(IMAGE_NAME) .

stop:
	docker stop $(CONTAINER_NAME) || true

