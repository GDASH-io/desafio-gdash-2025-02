package processor

import (
	"encoding/json"
	"fmt"
)

// Entrada do processamento
type InputData struct {
	Temperature         float64 `json:"temperature"`
	Rain                float64 `json:"rain"`
	WindSpeed           float64 `json:"wind_speed"`
	ApparentTemperature float64 `json:"apparent_temperature"`
}

// Saída do processamento
type OutputData struct {
	Temperature         float64 `json:"temperature"`
	Rain                float64 `json:"rain"`
	WindSpeed           float64 `json:"windSpeed"`
	ApparentTemperature float64 `json:"apparentTemperature"`
	Source              string  `json:"source"`
}

func Process(body []byte) (*OutputData, error) {
	var input InputData
	err := json.Unmarshal(body, &input)
	if err != nil {
		return nil, fmt.Errorf("failed to unmarshal JSON: %w", err)
	}

	// Validação lógica
	if input.Temperature < -100 || input.Temperature > 100 {
		return nil, fmt.Errorf("invalid temperature value: %f", input.Temperature)
	}

	// Transformação
	output := &OutputData{
		Temperature:         input.Temperature,
		Rain:                input.Rain,
		WindSpeed:           input.WindSpeed,
		ApparentTemperature: input.ApparentTemperature,
		Source:              "Open-Meteo API",
	}

	return output, nil
}
