FROM python:3.11-slim

ARG INSTALL_AI=false
WORKDIR /app

COPY ./requirements.txt /app/

RUN pip install --no-cache-dir -r /app/requirements.txt

RUN if [ "$INSTALL_AI" = "true" ] ; then pip install --no-cache-dir transformers torch ; fi

COPY ./src /app/src
ENV PYTHONPATH=/app
CMD ["python", "-m", "src.main"]