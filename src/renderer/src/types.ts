export interface ProcessedFile {
  processed_file_id: string
  original_filename: string
  processed_filename: string
}

export interface AvailableFile {
  id: string
  filename: string
  original_name: string
}

export type TabType = 'upload' | 'download'
