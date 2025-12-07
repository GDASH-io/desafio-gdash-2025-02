package consumer

import (
	"log"

	"go-worker/config"
	"go-worker/processor"
	"go-worker/sender"

	amqp "github.com/rabbitmq/amqp091-go"
)

func Start(cfg *config.Config) {
	conn, err := amqp.Dial(cfg.RabbitMQURL)
	if err != nil {
		log.Fatalf("Falha ao conectar ao RabbitMQ: %s", err)
	}
	defer conn.Close()

	ch, err := conn.Channel()
	if err != nil {
		log.Fatalf("Falha ao abrir um canal: %s", err)
	}
	defer ch.Close()

	q, err := ch.QueueDeclare(
		cfg.QueueName, 
		true,          
		false,         
		false,         
		false,         
		nil,           
	)
	if err != nil {
		log.Fatalf("Falha ao declarar uma fila: %s", err)
	}

	msgs, err := ch.Consume(
		q.Name, 
		"",     
		false,  
		false,  
		false,  
		false,  
		nil,    
	)
	if err != nil {
		log.Fatalf("Falha ao registrar um consumidor: %s", err)
	}

	forever := make(chan struct{})

	go func() {
		for d := range msgs {
			log.Printf("Recebido uma mensagem: %s", d.Body)

			data, err := processor.Process(d.Body)
			if err != nil {
				log.Printf("Erro ao processar mensagem: %s", err)
				d.Nack(false, false) 
				continue
			}
			//Enviar para o backend
			err = sender.Send(cfg.NestJSURL, data)
			if err != nil {
				log.Printf("Erro ao enviar para API: %s", err)
				d.Nack(false, true) 
				continue
			}

			d.Ack(false)
			log.Printf("Mensagem processada e enviada com sucesso")
		}
	}()

	log.Printf(" [*] Aguardando mensagens")
	<-forever
}
