import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react'

/**
 * Home route (/). A neutral, FULL-BLEED starting point — no app chrome, no
 * sidebar. Replace this body with your real landing page or app home.
 *
 * Add more pages as files under `src/routes/` (e.g. `src/routes/about.tsx`
 * → /about). The HTML document + providers live once in `__root.tsx`.
 *
 * Building a SaaS / dashboard app? Opt into the sidebar shell by adding a
 * `src/routes/_app.tsx` layout route with pages under `src/routes/_app/`.
 * Landing pages, marketing sites, content, and games stay full-bleed (default).
 *
 * SEO: set per-page title/description/Open Graph here in `head()`.
 */
export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title: 'File Explorer · Hacker Hub' },
      { name: 'description', content: 'Explorador de arquivos com interface hacker.' },
    ],
  }),
  component: Home,
})

function Home() {
  const [isVisible, setIsVisible] = useState(true)
  const [isMinimized, setIsMinimized] = useState(false)
  const [position, setPosition] = useState({ x: 120, y: 80 })
  const [dragState, setDragState] = useState<{
    isDragging: boolean
    offsetX: number
    offsetY: number
  }>({
    isDragging: false,
    offsetX: 0,
    offsetY: 0,
  })
  const modalRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!dragState.isDragging) return

    const onMove = (event: MouseEvent) => {
      const modal = modalRef.current
      if (!modal) return

      const maxX = Math.max(window.innerWidth - modal.offsetWidth, 0)
      const maxY = Math.max(window.innerHeight - modal.offsetHeight, 0)
      const nextX = Math.min(Math.max(event.clientX - dragState.offsetX, 0), maxX)
      const nextY = Math.min(Math.max(event.clientY - dragState.offsetY, 0), maxY)

      setPosition({ x: nextX, y: nextY })
    }

    const onUp = () => {
      setDragState((prev) => ({ ...prev, isDragging: false }))
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)

    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
  }, [dragState.isDragging, dragState.offsetX, dragState.offsetY])

  const handleDragStart = (event: ReactMouseEvent<HTMLDivElement>) => {
    const modal = modalRef.current
    if (!modal) return

    const rect = modal.getBoundingClientRect()
    setDragState({
      isDragging: true,
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top,
    })
  }

  const handleRestore = () => {
    setIsVisible(true)
    setIsMinimized(false)
  }

  return (
    <main className="hacker-desktop">
      {!isVisible && (
        <button className="hacker-restore-btn" onClick={handleRestore} type="button">
          Abrir Explorador
        </button>
      )}

      {isVisible && (
        <section
          ref={modalRef}
          className={`hacker-modal ${isMinimized ? 'is-minimized' : ''}`}
          style={{ left: `${position.x}px`, top: `${position.y}px` }}
        >
          <header className="hacker-titlebar" onMouseDown={handleDragStart}>
            <div className="hacker-title">
              <span className="hacker-dot" />
              root@hacker-hub:/explorer
            </div>
            <div className="hacker-actions">
              <button
                className="hacker-action-btn"
                onClick={() => setIsMinimized((prev) => !prev)}
                type="button"
              >
                _
              </button>
              <button
                className="hacker-action-btn close"
                onClick={() => setIsVisible(false)}
                type="button"
              >
                x
              </button>
            </div>
          </header>

          {!isMinimized && (
            <div className="hacker-content">
              <aside className="hacker-sidebar">
                <p className="hacker-sidebar-title">DIRETÓRIOS</p>
                <ul>
                  <li>&gt; /root</li>
                  <li>&gt; /root/exploits</li>
                  <li>&gt; /root/scripts</li>
                  <li>&gt; /root/credentials</li>
                  <li>&gt; /root/logs</li>
                </ul>
              </aside>

              <div className="hacker-files">
                <p className="hacker-sidebar-title">ARQUIVOS</p>
                <table>
                  <thead>
                    <tr>
                      <th>Nome</th>
                      <th>Tipo</th>
                      <th>Tamanho</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>payload.sh</td>
                      <td>Script</td>
                      <td>4.1 KB</td>
                    </tr>
                    <tr>
                      <td>network-map.enc</td>
                      <td>Encrypted</td>
                      <td>23.8 MB</td>
                    </tr>
                    <tr>
                      <td>targets.list</td>
                      <td>Data</td>
                      <td>1.4 KB</td>
                    </tr>
                    <tr>
                      <td>access.log</td>
                      <td>Log</td>
                      <td>889 KB</td>
                    </tr>
                  </tbody>
                </table>
                <div className="hacker-terminal-line">
                  [status] scan completo :: 4 alvos ativos :: conexão segura
                </div>
              </div>
            </div>
          )}
        </section>
      )}
    </main>
  )
}
