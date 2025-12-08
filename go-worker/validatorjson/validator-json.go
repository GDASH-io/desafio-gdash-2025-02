package validatorjson

import(
	"fmt"
	"encoding/json"
	"go-worker/utils"
)

// Definindo a estrutura de acordo com o JSON fornecido
type Clima struct {
    // Campos em Go usam CamelCase
    Pais             string  `json:"pais"`
    Cidade           string  `json:"cidade"`
    // Tags JSON usam snake_case para compatibilidade com o DTO do NestJS
    TemperaturaAtual float64 `json:"temperatura_atual"` 
    SensacaoTermica  float64 `json:"sensacao_termica"`
    TemperaturaMin   float64 `json:"temperatura_min"`
    TemperaturaMax   float64 `json:"temperatura_max"`
    Pressao          int     `json:"pressao"`
    Umidade          int     `json:"umidade"`
    DescricaoClima   string  `json:"descricao_clima"`
    VentoVelocidade  float64 `json:"vento_velocidade"`
    VentoDirecao     int     `json:"vento_direcao"`
    Nuvens           int     `json:"nuvens"`
    HoraAtual        string  `json:"hora_atual"`
}
func IsJsonValid(jsonData []byte) bool {
	var clima Clima
	err := json.Unmarshal(jsonData, &clima)
	if err != nil {
		fmt.Printf("%s - Invalid JSON: %w \n",utils.GetCurrentTime(), err)
		return false
	}
	fmt.Printf("%s - Valid JSON: %s\n", utils.GetCurrentTime(), string(jsonData))
	return true
}