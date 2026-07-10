import './TypingDots.css'

export default function TypingDots({ inline }) {
  return (
    <span className={`typing-dots ${inline ? 'inline' : ''}`}>
      <span /><span /><span />
    </span>
  )
}
