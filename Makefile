
prod:
	docker compose -f docker-compose.yml -f services/docker-compose.yml up --build -d

prod-services:
	docker compose -f docker-compose.yml up --build -d

dev-services:
	RUN_LEVEL=dev.py docker compose -f docker-compose.yml -f services/docker-compose.yml up --build -d

dev:
	RUN_LEVEL=dev.py docker compose -f docker-compose.yml up --build -d

down:
	docker compose down --rmi all --volumes

prune:
	docker system prune -af
