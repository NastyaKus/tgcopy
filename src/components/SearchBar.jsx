import { IconSearch } from './Icons.jsx'
import './SearchBar.css'

export default function SearchBar({ placeholder }) {
  return (
    <div className="searchbar">
      <IconSearch size={20} />
      <span className="searchbar-ph">{placeholder}</span>
    </div>
  )
}
