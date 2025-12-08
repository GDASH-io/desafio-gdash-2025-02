FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY main.py ./
ENV RABBITMQ_URL=amqp://guest:guest@rabbitmq:5672/
ENV LATITUDE=-23.5505
ENV LONGITUDE=-46.6333
ENV LOCATION=Salvador,BR
ENV COLLECT_INTERVAL_MINUTES=60
CMD ["python", "main.py"]

