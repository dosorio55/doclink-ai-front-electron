import { useEffect, useState } from 'react'
import Tabs from './components/Tabs'
import UploadPanel from './components/UploadPanel'
import DownloadPanel from './components/DownloadPanel'
import { AvailableFile, TabType } from './types'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'

function App(): React.JSX.Element {
  // const ipcHandle = (): void => window.electron.ipcRenderer.send('ping')

  const [activeTab, setActiveTab] = useState<TabType>('upload')
  const [availableFiles, setAvailableFiles] = useState<AvailableFile[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string>('')

  const fetchAvailableFiles = async () => {
    setIsLoading(true)
    setError('')

    try {
      const response = await fetch(`${API_BASE_URL}/files`)
      const data = await response.json()

      if (response.ok) {
        setAvailableFiles(data.files)
      } else {
        setError(data.error || 'Failed to fetch available files')
      }
    } catch (err) {
      console.error(err)
      setError('Connection error. Make sure the backend server is running.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (activeTab === 'download') {
      fetchAvailableFiles()
    }
  }, [activeTab])

  const handleError = (error: string) => {
    setError(error)
  }

  return (
    <main className="container">
      <h1>DocLink AI - PDF to Markdown Converter</h1>
      <p>Upload a PDF file and convert it to AI-readable markdown format using Docling</p>
      <Tabs activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === 'upload' && <UploadPanel availableFiles={availableFiles} />}

      {activeTab === 'download' && (
        <DownloadPanel
          isLoading={isLoading}
          error={error}
          availableFiles={availableFiles}
          fetchAvailableFiles={fetchAvailableFiles}
          handleError={handleError}
        />
      )}
    </main>
  )
}

export default App
