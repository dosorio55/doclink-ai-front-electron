import { AvailableFile } from '../types'

interface Props {
  isLoading: boolean
  error: string
  availableFiles: AvailableFile[]
  fetchAvailableFiles: () => void
  handleError: (error: string) => void
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'

export default function DownloadPanel({
  isLoading,
  error,
  availableFiles,
  fetchAvailableFiles,
  handleError
}: Props) {
  const handleDownload = async (fileId: string) => {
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
        handleError('Download failed')
      }
    } catch (err) {
      console.error(err)
      handleError('Download error occurred')
    }
  }

  return (
    <div className="tab-content">
      {isLoading ? (
        <div className="loading">Loading available files...</div>
      ) : error ? (
        <div className="error-message">{error}</div>
      ) : availableFiles.length === 0 ? (
        <div className="no-files">No converted files available. Upload a PDF first.</div>
      ) : (
        <div className="files-list">
          <h3>Available Files</h3>
          <ul>
            {availableFiles.map((file) => (
              <li key={file.id} className="file-item">
                <span className="file-name">{file.original_name}</span>
                <button onClick={() => handleDownload(file.id)} className="download-btn small">
                  Download
                </button>
              </li>
            ))}
          </ul>
          <button onClick={fetchAvailableFiles} className="refresh-btn">
            Refresh List
          </button>
        </div>
      )}
    </div>
  )
}
