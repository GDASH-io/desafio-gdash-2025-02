FROM python:3.9-slim

WORKDIR /app

COPY . .
RUN pip install requests pika python-dotenv

CMD ["python", "coletaDados.py"]