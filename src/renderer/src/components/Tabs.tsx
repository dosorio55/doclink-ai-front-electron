import { TabType } from '../types'

interface Props {
  activeTab: TabType
  onChange: (tab: TabType) => void
}

export default function Tabs({ activeTab, onChange }: Props) {
  return (
    <div className="tabs">
      <button
        className={`tab ${activeTab === 'upload' ? 'active' : ''}`}
        onClick={() => onChange('upload')}
      >
        Upload New File
      </button>
      <button
        className={`tab ${activeTab === 'download' ? 'active' : ''}`}
        onClick={() => onChange('download')}
      >
        Download Converted Files
      </button>
    </div>
  )
}
