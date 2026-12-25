import type { ReactNode } from 'react'

interface ArenaDemoNoticeProps {
  tag?: string
  tone?: 'preview' | 'info'
  title?: string
  children: ReactNode
}

function ArenaDemoNotice({
  tag = 'Phase 2 Shell',
  tone = 'preview',
  title,
  children,
}: ArenaDemoNoticeProps) {
  return (
    <aside
      className={tone === 'info' ? 'arena-notice arena-notice--info' : 'arena-notice'}
      role="note"
    >
      <div>
        <span className="arena-notice__tag">{tag}</span>
        {title && <strong>{title} </strong>}
        {children}
      </div>
    </aside>
  )
}

export default ArenaDemoNotice
