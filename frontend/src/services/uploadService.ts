
import api from "./api"

export interface DatasetUploadResponse {
  success: boolean
  dataset_id: string
  filename: string
  total_rows: number
  total_columns: number
  message: string
}

export const uploadDataset = async (
  file: File
): Promise<DatasetUploadResponse> => {
  const formData = new FormData()

  // Backend expects the uploaded file under the field name "file"
  formData.append("file", file)

  try {
    const response = await api.post<DatasetUploadResponse>(
      "/api/datasets/upload",
      formData
    )

    return response.data
  } catch (error: any) {
    console.error(
      "Dataset upload error:",
      error.response?.data || error.message
    )

    throw error
  }
}
