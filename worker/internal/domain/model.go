package domain

import "time"

type Insight struct {
	TempAvg        *float64               `bson:"temp_avg,omitempty" json:"temp_avg,omitempty"`
	Alert          *string                `bson:"alert,omitempty" json:"alert,omitempty"`
	Trend          *string                `bson:"trend,omitempty" json:"trend,omitempty"`
	RawModelOutput *string                `bson:"raw_model_output,omitempty" json:"raw_model_output,omitempty"`
	RawAI          map[string]interface{} `bson:"ai,omitempty" json:"ai,omitempty"`
}

type WeatherLog struct {
	ID                   string      `bson:"_id,omitempty" json:"id,omitempty"`
	Location             string      `bson:"location" json:"location"`
	Lat                  float64     `bson:"lat" json:"lat"`
	Lon                  float64     `bson:"lon" json:"lon"`
	Timestamp            time.Time   `bson:"timestamp" json:"timestamp"`
	TemperatureC         float64     `bson:"temperature_c" json:"temperature_c"`
	HumidityPct          float64     `bson:"humidity_pct" json:"humidity_pct"`
	WindSpeedMps         float64     `bson:"wind_speed_m_s" json:"wind_speed_m_s"`
	Condition            string      `bson:"condition,omitempty" json:"condition,omitempty"`
	PrecipProbabilityPct *float64    `bson:"precip_probability_pct,omitempty" json:"precip_probability_pct,omitempty"`
	Insights             *Insight    `bson:"insights,omitempty" json:"insights,omitempty"`
	Raw                  interface{} `bson:"raw,omitempty" json:"raw,omitempty"`
	CreatedAt            time.Time   `bson:"createdAt,omitempty" json:"createdAt,omitempty"`
	UpdatedAt            time.Time   `bson:"updatedAt,omitempty" json:"updatedAt,omitempty"`
}
