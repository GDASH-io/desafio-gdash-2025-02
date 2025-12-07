package helpers

func WeatherCodeToText(code int) string {
	switch code {
	case 0:
		return "Céu limpo"
	case 1:
		return "Predominantemente limpo"
	case 2:
		return "Parcialmente nublado"
	case 3:
		return "Nublado"
	case 45:
		return "Nevoeiro"
	case 48:
		return "Nevoeiro com geada"

	case 51:
		return "Garoa fraca"
	case 53:
		return "Garoa moderada"
	case 55:
		return "Garoa intensa"

	case 61:
		return "Chuva fraca"
	case 63:
		return "Chuva moderada"
	case 65:
		return "Chuva forte"

	case 71:
		return "Neve fraca"
	case 73:
		return "Neve moderada"
	case 75:
		return "Neve forte"

	case 95:
		return "Tempestade"
	case 96:
		return "Tempestade com granizo leve"
	case 99:
		return "Tempestade com granizo forte"
	}

	return "Desconhecido"
}
