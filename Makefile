
prod:
	docker compose up --build -d

dev:
	RUN_LEVEL=dev.py docker compose up --build -d

down:
	docker compose down --rmi all --volumes

prune:
	docker system prune -af
