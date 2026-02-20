import { useReducer, useCallback, useRef, useEffect } from 'react'
import { EditorProvider } from '../../contexts/EditorContext.jsx'
import { useEditorReducer } from '../../hooks/useEditorReducer'
import EditorContent from './EditorContent'
import EditorToolbar from './EditorToolbar'
import PresenceIndicators from './PresenceIndicators'
import styles from './RichTextEditor.module.css'

const RichTextEditor = ({ initialContent = '<p></p>', onChange }) => {
  const [state, dispatch] = useEditorReducer(initialContent)
  const onChangeRef = useRef(onChange)
  const contentRef = useRef(state.content)

  // Update refs when props/state change
  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  useEffect(() => {
    contentRef.current = state.content
  }, [state.content])

  // Throttled onChange callback
  const handleContentChange = useCallback(() => {
    if (onChangeRef.current) {
      onChangeRef.current(contentRef.current)
    }
  }, [])

  // Throttle onChange to prevent excessive re-renders
  useEffect(() => {
    const timer = setTimeout(() => {
      handleContentChange()
    }, 300)

    return () => clearTimeout(timer)
  }, [state.content, handleContentChange])

  return (
    <EditorProvider value={{ state, dispatch }}>
      <div className={styles.editor} role="application" aria-label="Rich text editor">
        <EditorToolbar />
        <EditorContent />
        <PresenceIndicators />
      </div>
    </EditorProvider>
  )
}

export default RichTextEditor

