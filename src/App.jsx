import { useState, useEffect } from 'react'
import RichTextEditor from './components/RichTextEditor'
import ErrorBoundary from './ErrorBoundary'
import './styles/App.css'

function App() {
  const [content, setContent] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  // Simulate loading state
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 1000)
    return () => clearTimeout(timer)
  }, [])

  const handleChange = (newContent) => {
    setContent(newContent)
  }

  if (isLoading) {
    return (
      <div className="app-loading">
        <div className="loading-spinner"></div>
        <p>Loading editor...</p>
      </div>
    )
  }

  return (
    <ErrorBoundary>
      <div className="app">
        <header className="app-header">
          <h1>Rich Text Editor</h1>
          <p>A feature-rich, accessible text editing component</p>
        </header>
        <main className="app-main">
          <RichTextEditor 
            initialContent="<p>Start typing here...</p>"
            onChange={handleChange}
          />
        </main>
        {content && (
          <aside className="app-preview">
            <h2>Content Preview (HTML):</h2>
            <pre>{content}</pre>
          </aside>
        )}
      </div>
    </ErrorBoundary>
  )
}

export default App

