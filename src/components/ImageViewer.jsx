import { IconClose, IconDownload } from './Icons.jsx'
import './ImageViewer.css'

export default function ImageViewer({ url, onClose }) {
  return (
    <div className="iv-overlay" onClick={onClose}>
      <div className="iv-top" onClick={(e) => e.stopPropagation()}>
        <a className="iv-btn" href={url} target="_blank" rel="noreferrer" download aria-label="Скачать">
          <IconDownload size={24} />
        </a>
        <button className="iv-btn" onClick={onClose} aria-label="Закрыть">
          <IconClose size={26} />
        </button>
      </div>
      <img className="iv-img" src={url} alt="" onClick={(e) => e.stopPropagation()} />
    </div>
  )
}
