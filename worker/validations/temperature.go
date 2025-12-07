package validations

func IsValidTemperature(temp float64) bool {
	return temp >= -20.0 && temp <= 50.0
}