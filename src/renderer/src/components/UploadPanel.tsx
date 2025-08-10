import { useRef, useState } from 'react'
import { PDFDocument } from 'pdf-lib'
import { AvailableFile, ProcessedFile } from '../types'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'

export default function UploadPanel({ availableFiles }: { availableFiles: AvailableFile[] }) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [processedFile, setProcessedFile] = useState<ProcessedFile | null>(null)
  const [error, setError] = useState<string>('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [newFileName, setNewFileName] = useState('')
  const [isDragOver, setIsDragOver] = useState(false)
  const [pageCount, setPageCount] = useState<number | null>(null)
  const [startPage, setStartPage] = useState<number>(1)
  const [endPage, setEndPage] = useState<number>(1)

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      if (file.type === 'application/pdf') {
        setSelectedFile(file)
        setError('')
        setProcessedFile(null)
        try {
          const buf = await file.arrayBuffer()
          const pdf = await PDFDocument.load(buf)
          const count = pdf.getPageCount()
          setPageCount(count)
          setStartPage(1)
          setEndPage(count)
        } catch {
          setPageCount(null)
          setStartPage(1)
          setEndPage(1)
        }
      } else {
        setError('Please select a PDF file only')
        setSelectedFile(null)
        setPageCount(null)
      }
    }
  }

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragOver(false)
  }

  const handleDrop = async (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragOver(false)
    const file = event.dataTransfer.files?.[0]
    if (file && file.type === 'application/pdf') {
      setSelectedFile(file)
      setError('')
      setProcessedFile(null)

      if (fileInputRef.current) fileInputRef.current.value = ''

      try {
        const buf = await file.arrayBuffer()
        const pdf = await PDFDocument.load(buf)
        const count = pdf.getPageCount()
        setPageCount(count)
        setStartPage(1)
        setEndPage(count)
      } catch {
        setPageCount(null)
        setStartPage(1)
        setEndPage(1)
      }
    } else {
      setError('Please drop a PDF file only')
      setSelectedFile(null)
      setPageCount(null)
    }
  }

  const handleUpload = async () => {
    if (!selectedFile) return

    setIsUploading(true)
    setError('')

    const formData = new FormData()
    formData.append('file', selectedFile)

    const params = new URLSearchParams()
    params.append('new-filename', newFileName)

    if (pageCount && startPage >= 1 && endPage >= startPage && endPage <= pageCount) {
      params.append('start-page', String(startPage))
      params.append('end-page', String(endPage))
    }

    try {
      const response = await fetch(`${API_BASE_URL}/upload?${params.toString()}`, {
        method: 'POST',
        body: formData
      })

      const result = await response.json()

      if (response.ok && result.success) {
        setProcessedFile(result)
        setSelectedFile(null)
        if (fileInputRef.current) {
          fileInputRef.current.value = ''
        }
      } else {
        setError(result.error || 'Upload failed')
      }
    } catch (err) {
      console.error(err)
      setError('Connection error. Make sure the backend server is running.')
    } finally {
      setIsUploading(false)
    }
  }

  const handleDownloadProcessed = async () => {
    if (!processedFile) return

    const fileId = processedFile.processed_file_id

    try {
      const response = await fetch(`${API_BASE_URL}/download/${fileId}`)

      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        const fileName =
          availableFiles.find((file) => file.id === fileId)?.filename || 'document.md'
        a.download = fileName
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      } else {
        setError('Download failed')
      }
    } catch (err) {
      console.error(err)
      setError('Download error occurred')
    }
  }

  return (
    <div className="tab-content">
      <div
        className={`upload-section drop-zone ${isDragOver ? 'drag-over' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className="file-input-container">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf"
            onChange={handleFileSelect}
            className="file-input"
            id="pdf-upload"
          />
          <label htmlFor="pdf-upload" className="file-input-label">
            {selectedFile ? selectedFile.name : 'Choose PDF file'}
          </label>
        </div>
        <div className="file-name-input">
          <label htmlFor="pdf-upload">New filename</label>
          <input
            type="text"
            value={newFileName}
            onChange={(e) => setNewFileName(e.target.value)}
            placeholder="New filename"
            className="text-input"
          />
        </div>

        {pageCount && (
          <div className="file-name-input">
            <label>Page range (1–{pageCount})</label>
            <div style={{ display: 'flex', gap: '0.75rem', width: '100%' }}>
              <input
                type="number"
                min={1}
                max={pageCount}
                value={startPage}
                onChange={(e) => {
                  const v = Math.max(1, Math.min(Number(e.target.value) || 1, pageCount))
                  setStartPage(v)
                  if (v > endPage) setEndPage(v)
                }}
                className="text-input"
                placeholder="From"
              />
              <input
                type="number"
                min={1}
                max={pageCount}
                value={endPage}
                onChange={(e) => {
                  const v = Math.max(1, Math.min(Number(e.target.value) || 1, pageCount))
                  setEndPage(v)
                  if (v < startPage) setStartPage(v)
                }}
                className="text-input"
                placeholder="To"
              />
            </div>
          </div>
        )}

        {selectedFile && (
          <button
            onClick={handleUpload}
            disabled={
              isUploading ||
              !newFileName ||
              (pageCount !== null && (startPage < 1 || endPage < startPage || endPage > pageCount))
            }
            className="upload-btn"
          >
            {isUploading ? 'Processing...' : 'Convert to Markdown'}
          </button>
        )}
      </div>

      {error && <div className="error-message">{error}</div>}

      {processedFile && (
        <div className="success-section">
          <div className="success-message">
            ✅ Successfully converted &quot;{processedFile.original_filename}&quot; to markdown!
          </div>
          <button onClick={handleDownloadProcessed} className="download-btn">
            Download {processedFile.processed_filename}
          </button>
        </div>
      )}
    </div>
  )
}
