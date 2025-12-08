FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY get-weather-data.py .

CMD ["python", "get-weather-data.py"]

