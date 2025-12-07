package helpers

import (
	"log"

	amqp "github.com/rabbitmq/amqp091-go"
)


func HandleRetryOrFail(
	ch *amqp.Channel, 
	d *amqp.Delivery, 
	retryCount int, 
	maxRetries int,
	queueName string, 
	reason string,
) {
	if retryCount+1 >= maxRetries {
		// Retry limit reached, discard the message
		log.Printf("Permanent error: %s → discarding message.\n", reason)
		d.Nack(false, false) // send to DLQ because DLX was configured
		return
	}

	// Update the retry count in headers
	headers := d.Headers
	if headers == nil {
		headers = amqp.Table{}
	}
	headers["x-retries"] = retryCount + 1

	// Republish the message in queue
	err := ch.Publish(
		"",
		queueName,
		false,
		false,
		amqp.Publishing{
			ContentType: "application/json",
			Body:        d.Body,
			Headers:     headers,
		},
	)
	if err != nil {
		log.Println("Failed to republish message:", err)
		d.Nack(false, true) // requeue without modification
		return
	}

	log.Printf("🔁 Retry %d/%d → republished.\n",
		retryCount+1, maxRetries)

	// Acknowledge the original message
	d.Ack(false)
}