
import api from "./api"
import type { DashboardResponse } from "../types/dashboard"

export const getDashboardData = async (
  datasetId: string
): Promise<DashboardResponse> => {
  const response = await api.get<DashboardResponse>(
    `/api/datasets/${datasetId}/dashboard`
  )

  return response.data
}
