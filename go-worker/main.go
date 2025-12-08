package main

import (
    "fmt"
    "go-worker/rabbit"
    "go-worker/utils"
    "go-worker/validatorjson"
    "go-worker/http"
    "time"
)

func main() {
    // time.second = 1s tem que ser assim para aceitar no time.sleep
    retryInterval := 5 * time.Second
    for{
        err := rabbit.ConnectQueue()
        if err != nil {
            fmt.Printf("%s - Erro na conexão com RabbitMQ %w \n", utils.GetCurrentTime(),err)
            time.Sleep(retryInterval)
            continue
        }
    
        msgs, err := rabbit.ConsumeMessages()
        if err != nil {
            fmt.Printf("%s - Erro no consumo do RabbitMQ %w \n",utils.GetCurrentTime(), err)
            time.Sleep(retryInterval) 
            continue 
        }
    
        fmt.Println("Consumindo mensagens...")
    
        for msg := range msgs {
            fmt.Printf("%s - Recebido da fila \n",utils.GetCurrentTime())
            isValidated := validatorjson.IsJsonValid(msg.Body)
            if isValidated{
                fmt.Printf("%s - Realizando POST para a camada do NestJS \n",utils.GetCurrentTime())
                isValidPost := http.PostData(msg.Body)
                // True várias mensagens ack e false uma
                msg.Ack(false)
    
                if !isValidPost{
                    msg.Nack(false,true) // "false" rejeita apenas esta mensagem, "true" reenfileira
                }
            }else{
                msg.Nack(false,true) // "false" rejeita apenas esta mensagem, "true" reenfileira
            }
        }
        rabbit.Close()
    }
}
