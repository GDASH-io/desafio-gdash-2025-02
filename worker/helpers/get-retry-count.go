package helpers

import (
	"fmt"
	"strconv"

	amqp "github.com/rabbitmq/amqp091-go"
)


func GetRetryCount(headers amqp.Table) int {
	if headers == nil {
		return 0
	}

	val, ok := headers["x-retries"]
	if !ok {
		return 0
	}

	num, err := strconv.Atoi(fmt.Sprintf("%v", val))
	if err != nil {
		return 0
	}

	return num
}