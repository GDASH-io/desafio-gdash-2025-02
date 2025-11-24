package helpers

import (
    "bytes"
    "encoding/json"
    "log"
    "net/http"
    "time"
)

func SendToAPI(url string, payload interface{}) error {
	jsonData, err := json.Marshal(payload)
	if err != nil {
		return err
	}

	client := http.Client{
		Timeout: 5 * time.Second,
	}

	response, err := client.Post(url, "application/json", bytes.NewBuffer(jsonData))
	if err != nil {
		return err
	}

	defer response.Body.Close()

	if response.StatusCode >= 400 {
		return fmt.Errorf("API responded with error status code: %d", response.StatusCode)
	}
	
	return nil
}