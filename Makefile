
prod:
	docker-compose -f docker-compose.yml -f services/docker-compose.yml up --build -d

prod-services:
	docker-compose -f docker-compose.yml up --build -d

dev-services:
	RUN_LEVEL=dev.py docker-compose -f docker-compose-dev.yml -f services/docker-compose.yml up --build -d

dev:
	RUN_LEVEL=dev.py docker compose -f docker-compose-dev.yml up --build


down:
	docker compose  -f docker-compose-dev.yml down --rmi all --volumes

prune:
	docker system prune -af
