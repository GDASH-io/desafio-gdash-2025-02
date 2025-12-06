package usecase

import (
	"errors"
	"strconv"
	"time"

	"worker/internal/domain"
)

func (p *Processor) normalize(payload map[string]interface{}) (*domain.WeatherLog, error) {

	getString := func(key string) (string, error) {
		v, ok := payload[key]
		if !ok {
			return "", errors.New("missing field " + key)
		}
		s, ok := v.(string)
		if !ok {
			return "", errors.New("invalid string field " + key)
		}
		return s, nil
	}

	getFloat := func(key string) (float64, error) {
		v, ok := payload[key]
		if !ok {
			return 0, errors.New("missing field " + key)
		}
		switch t := v.(type) {
		case float64:
			return t, nil
		case int:
			return float64(t), nil
		case string:
			f, err := strconv.ParseFloat(t, 64)
			if err != nil {
				return 0, errors.New("invalid float field " + key)
			}
			return f, nil
		default:
			return 0, errors.New("invalid float field " + key)
		}
	}

	toFloat := func(v interface{}) (*float64, bool) {
		if v == nil {
			return nil, false
		}
		switch t := v.(type) {
		case float64:
			return &t, true
		case int:
			f := float64(t)
			return &f, true
		case string:
			if f, e := strconv.ParseFloat(t, 64); e == nil {
				return &f, true
			}
		}
		return nil, false
	}

	toString := func(v interface{}) (*string, bool) {
		if v == nil {
			return nil, false
		}
		switch t := v.(type) {
		case string:
			return &t, true
		case bool:
			s := "false"
			if t {
				s = "true"
			}
			return &s, true
		case float64:
			s := strconv.FormatFloat(t, 'f', -1, 64)
			return &s, true
		case int:
			s := strconv.Itoa(t)
			return &s, true
		}
		return nil, false
	}

	location, err := getString("location")
	if err != nil {
		return nil, err
	}

	lat, err := getFloat("lat")
	if err != nil {
		return nil, err
	}

	lon, err := getFloat("lon")
	if err != nil {
		return nil, err
	}

	tsStr, err := getString("timestamp")
	if err != nil {
		return nil, err
	}

	timestamp, err := time.Parse(time.RFC3339, tsStr)
	if err != nil {
		return nil, errors.New("invalid timestamp format")
	}

	temp, _ := getFloat("temperature_c")
	hum, _ := getFloat("humidity_pct")
	wind, _ := getFloat("wind_speed_m_s")

	var pcp float64 = 0.0
	if v, ok := payload["precip_probability_pct"]; ok {
		switch t := v.(type) {
		case float64:
			pcp = t
		case int:
			pcp = float64(t)
		case string:
			if f, e := strconv.ParseFloat(t, 64); e == nil {
				pcp = f
			}
		}
	}

	condition := ""
	if v, ok := payload["condition"].(string); ok {
		condition = v
	}

	var insights *domain.Insight
	var core map[string]interface{}
	var ai map[string]interface{}

	if rawInsight, ok := payload["insights"].(map[string]interface{}); ok {

		if c, ok := rawInsight["core"].(map[string]interface{}); ok {
			core = c
		}

		if a, ok := rawInsight["ai"].(map[string]interface{}); ok {
			ai = a
		}

		if core == nil && ai == nil {
			core = rawInsight
		}
	}

	if core != nil {
		var tempAvg *float64
		if v, ok := core["temp_avg"]; ok {
			tempAvg, _ = toFloat(v)
		}
		if tempAvg == nil && temp != 0 {
			f := temp
			tempAvg = &f
		}

		var trend *string
		if v, ok := core["trend"]; ok {
			trend, _ = toString(v)
		}

		var alert *string
		if v, ok := core["alert"]; ok {
			alert, _ = toString(v)
		} else if v, ok := core["rain_alert"]; ok {
			s, _ := toString(v)
			if s != nil {
				if *s == "true" || *s == "1" {
					val := "rain_high_chance"
					alert = &val
				} else {
					val := "no_rain_alert"
					alert = &val
				}
			}
		}

		var rawModelOutput *string
		if v, ok := core["raw_model_output"]; ok {
			rawModelOutput, _ = toString(v)
		}
		if rawModelOutput == nil {
			if v, ok := core["summary"]; ok {
				rawModelOutput, _ = toString(v)
			}
		}

		insights = &domain.Insight{
			TempAvg:        tempAvg,
			Trend:          trend,
			Alert:          alert,
			RawModelOutput: rawModelOutput,
			RawAI:          ai,
		}
	}

	now := time.Now().UTC()

	return &domain.WeatherLog{
		Location:             location,
		Lat:                  lat,
		Lon:                  lon,
		Timestamp:            timestamp,
		TemperatureC:         temp,
		HumidityPct:          hum,
		WindSpeedMps:         wind,
		Condition:            condition,
		PrecipProbabilityPct: &pcp,
		Insights:             insights,
		Raw:                  payload,
		CreatedAt:            now,
		UpdatedAt:            now,
	}, nil
}
