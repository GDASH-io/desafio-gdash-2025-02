docker-compose down -v
docker-compose build --no-cache
docker-compose up --build -d
docker-compose logs -f weather_service
