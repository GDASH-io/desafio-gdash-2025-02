package http

import(
	"net/http"
	"fmt"
	"io/ioutil"
	"bytes"
)

func PostData(jsonData []byte) bool{
	url := "http://api:3000/api/v1/weather"

	// bytes converte o json para byte que aceita esse valor para o request
	resp, err := http.Post(url, "application/json",bytes.NewReader(jsonData))
	if err != nil{
		fmt.Printf("Não foi possível fazer requisição http para a url %s - %w", url, err)
		return false
	}

	defer resp.Body.Close()

	// Lendo a resposta
	body, err := ioutil.ReadAll(resp.Body)
	if err != nil {
		fmt.Println("Erro ao ler o corpo da resposta:", err)
		return false
	}

	// Exibindo a resposta
	fmt.Printf("Resposta: %s \n", string(body))
	return true
}