import axios from "axios";
import type { InsightResponse } from "@/types/insights";

export async function fetchInsight(): Promise<InsightResponse> {
  const res = await axios.get<InsightResponse>("http://localhost:3000/api/insights");
  return res.data;
}
