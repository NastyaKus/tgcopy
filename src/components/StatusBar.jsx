export default function StatusBar() {
  return (
    <div className="statusbar">
      <span>10:37</span>
      <span className="sb-right">
        <span aria-hidden>🔕</span>
        <span style={{
          background: 'var(--panel-2)', borderRadius: 4, padding: '1px 4px',
          fontSize: 10, fontWeight: 700,
        }}>VPN</span>
        <span aria-hidden>▲▲</span>
        <span>81%</span>
        <span aria-hidden style={{
          display: 'inline-block', width: 22, height: 12,
          border: '1px solid #fff', borderRadius: 3, position: 'relative',
        }}>
          <span style={{
            position: 'absolute', inset: 1.5, right: 5, background: '#fff', borderRadius: 1,
          }} />
        </span>
      </span>
    </div>
  )
}
