package rabbit

import (
    "fmt"
	"time"
    amqp "github.com/rabbitmq/amqp091-go"
	"go-worker/utils"
)

var conn *amqp.Connection
var ch   *amqp.Channel

// Apenas conecta + declara fila
func ConnectQueue() error {

    fmt.Println("%s - Conectando ao RabbitMQ...", utils.GetCurrentTime())

    var err error
	// Retry básico o RabbitMQ demora um pouco para conectar por isso é necessário certas tentativas
    // Pelo que olhei seria para evitar de o container rabbit desconectar por inatividade
    conn, err = amqp.Dial("amqp://guest:guest@rabbitmq:5672/?heartbeat=30")

	for i := 1; i <= 10; i++ {
		fmt.Printf("%s - Tentando conectar ao RabbitMQ (%d/10)...\n", utils.GetCurrentTime(),i)

		conn, err = amqp.Dial("amqp://guest:guest@rabbitmq:5672/")
		if err == nil {
			break
		}

		time.Sleep(3 * time.Second)
	}

	if err != nil {
		return fmt.Errorf("%s - falha na conexão após várias tentativas: %w", utils.GetCurrentTime(),err)
	}

	// nil = ausência de valor ou instância
    if err != nil {
        return fmt.Errorf("%s - falha na conexão: %w",utils.GetCurrentTime(), err)
    }

    ch, err = conn.Channel()
    if err != nil {
        return fmt.Errorf("%s - falha ao abrir canal: %w",utils.GetCurrentTime(), err)
    }

    _, err = ch.QueueDeclare(
        "my_queue",
        true,
        false,
        false,
        false,
        nil,
    )
    if err != nil {
        fmt.Errorf("%s - falha ao declarar fila: %w", utils.GetCurrentTime(),err)
        return err
    }
	// Obs: println -> pula a linha e f -> formata com %s e semelhantes
    fmt.Printf("%s - Conexão estabelecida e fila declarada! \n", utils.GetCurrentTime())
    return nil
}

// Função para consumir mensagens
func ConsumeMessages() (<-chan amqp.Delivery, error) {
    msgs, err := ch.Consume(
        "my_queue",
        "",
        false, // auto-ack desligado → ACK manual
        false,
        false,
        false,
        nil,
    )

    if err != nil {
        return nil, err
    }

    return msgs, nil
}

func Close() {
    if ch != nil {
        ch.Close()
    }
    if conn != nil {
        conn.Close()
    }
}
