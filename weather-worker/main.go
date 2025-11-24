package main

import (
	"log"
)

func main() {
	log.Println("Starting Weather Worker")

	err := StartConsumer()
	if err != nil {
		log.Fatalf("Error starting consumer: %v", err)
	}
}
