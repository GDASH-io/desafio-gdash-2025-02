import logging

logger = logging.getLogger("Consumer")
logger.setLevel(logging.INFO)

console_handler = logging.StreamHandler()
console_handler.setLevel(logging.INFO)

formatter = logging.Formatter('[%(name)s] %(message)s')
console_handler.setFormatter(formatter)

logger.addHandler(console_handler)
