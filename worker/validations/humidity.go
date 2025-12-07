package validations

func IsValidHumidity(humidity float64) bool {
	return humidity >= 0.0 && humidity <= 100.0
}