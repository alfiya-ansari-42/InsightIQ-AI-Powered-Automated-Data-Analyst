
import { useRef, useState } from "react"
import type { ChangeEvent, DragEvent } from "react"
import {
  CloudUpload,
  FileSpreadsheet,
  X,
  AlertCircle,
  CheckCircle2,
  Loader2,
} from "lucide-react"

import { uploadDataset } from "../services/uploadService"

interface UploadPageProps {
  onUploadComplete: (datasetId: string, fileName: string) => void
}

const MAX_FILE_SIZE = 50 * 1024 * 1024
const ALLOWED_EXTENSIONS = [".csv", ".xlsx", ".xls"]

export default function UploadPage({
  onUploadComplete,
}: UploadPageProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  const validateFile = (file: File): boolean => {
    setError("")
    setSuccess("")

    const fileName = file.name.toLowerCase()

    const isValidExtension = ALLOWED_EXTENSIONS.some((extension) =>
      fileName.endsWith(extension)
    )

    if (!isValidExtension) {
      setError("Please select a CSV, XLSX, or XLS file.")
      return false
    }

    if (file.size === 0) {
      setError("The selected file is empty.")
      return false
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("File size must not exceed 50 MB.")
      return false
    }

    setSelectedFile(file)
    return true
  }

  const handleFileChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0]

    if (file) {
      validateFile(file)
    }

    event.target.value = ""
  }

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragging(false)

    const file = event.dataTransfer.files?.[0]

    if (file) {
      validateFile(file)
    }
  }

  const removeFile = () => {
    setSelectedFile(null)
    setError("")
    setSuccess("")

    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const handleUpload = async () => {
    if (!selectedFile) {
      setError("Please select a dataset before uploading.")
      return
    }

    setIsUploading(true)
    setError("")
    setSuccess("")

    try {
      const result = await uploadDataset(selectedFile)

      if (!result.dataset_id) {
        throw new Error(
          "Upload completed, but the backend did not return a dataset ID."
        )
      }
      const uploadedFileName =
      typeof result.filename === "string" && result.filename.trim()
      ? result.filename
      : selectedFile.name

      setSuccess("Dataset uploaded successfully!")
      onUploadComplete(result.dataset_id, uploadedFileName)
    } catch (err: any) {
      console.error(
        "Dataset upload failed:",
        err.response?.data || err
      )

      const detail = err.response?.data?.detail

      let errorMessage = "Dataset upload failed. Please try again."

      if (typeof detail === "string") {
        errorMessage = detail
      } else if (Array.isArray(detail)) {
        errorMessage = detail
          .map((item: any) => item.msg || JSON.stringify(item))
          .join(", ")
      } else if (detail) {
        errorMessage = JSON.stringify(detail)
      } else if (err.message) {
        errorMessage = err.message
      }

      setError(errorMessage)
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-110px)] items-center justify-center bg-white px-4 py-10">
      <div className="w-full max-w-[560px] rounded-[20px] border border-slate-200 bg-white p-8 shadow-xl shadow-slate-200/60 sm:p-10">

        {/* Header */}
        <div className="mb-7 text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50">
            <CloudUpload className="h-8 w-8 text-blue-600" />
          </div>

          <h1 className="text-2xl font-bold text-slate-900">
            Welcome to InsightIQ
          </h1>

          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500">
            Upload your dataset and let AI transform your data
            into meaningful business insights.
          </p>
        </div>

        {/* File Upload Area */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`flex min-h-[190px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 py-8 text-center transition-all ${
            isDragging
              ? "border-blue-500 bg-blue-50"
              : "border-slate-300 bg-slate-50 hover:border-blue-400 hover:bg-blue-50/50"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={handleFileChange}
            className="hidden"
          />

          {selectedFile ? (
            <>
              <FileSpreadsheet className="mb-4 h-10 w-10 text-blue-600" />

              <p className="max-w-full break-all text-sm font-semibold text-slate-800">
                {selectedFile.name}
              </p>

              <p className="mt-2 text-xs text-slate-500">
                {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
              </p>

              <p className="mt-2 text-xs text-slate-500">
                Click to choose another file
              </p>
            </>
          ) : (
            <>
              <CloudUpload className="mb-4 h-11 w-11 text-blue-600" />

              <p className="text-sm font-semibold text-slate-800">
                Drag and drop your dataset here
              </p>

              <p className="mt-2 text-sm text-slate-500">
                Or click here to browse CSV or Excel files
              </p>
            </>
          )}
        </div>

        {/* Selected File Remove */}
        {selectedFile && (
          <button
            type="button"
            onClick={removeFile}
            disabled={isUploading}
            className="mt-3 flex items-center gap-2 text-xs text-slate-500 transition hover:text-red-600 disabled:opacity-50"
          >
            <X className="h-4 w-4" />
            Remove selected file
          </button>
        )}

        {/* Error Message */}
        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <p className="break-words">{error}</p>
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {success}
          </div>
        )}

        {/* Upload Button */}
        <button
          type="button"
          onClick={handleUpload}
          disabled={!selectedFile || isUploading}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-4 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isUploading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              Uploading and Analyzing...
            </>
          ) : (
            "Upload and Analyze Dataset"
          )}
        </button>

        {/* Supported Formats */}
        <p className="mt-5 text-center text-xs text-slate-400">
          Supported formats: CSV, XLSX and XLS · Maximum size: 50 MB
        </p>

      </div>
    </div>
  )
}
