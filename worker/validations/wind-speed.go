package validations

func IsValidWindSpeed(windSpeed float64) bool {
	return windSpeed >= 0.0 && windSpeed <= 150.0
}