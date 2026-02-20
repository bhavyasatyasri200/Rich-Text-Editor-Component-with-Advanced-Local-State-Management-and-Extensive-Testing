import { useContext, useRef, useEffect, useCallback } from 'react'
import { EditorContext } from '../../contexts/EditorContext.jsx'
import { saveSelection, restoreSelection } from '../../utils/editorUtils'
import styles from './EditorContent.module.css'

const EditorContent = () => {
  const { state, dispatch } = useContext(EditorContext)
  const contentRef = useRef(null)
  const isUpdatingRef = useRef(false)

  // Update content when state changes
  useEffect(() => {
    if (contentRef.current && !isUpdatingRef.current) {
      const selection = saveSelection()
      contentRef.current.innerHTML = state.content
      if (selection) {
        restoreSelection(selection)
      }
    }
  }, [state.content])

  // Handle input events
  const handleInput = useCallback((e) => {
    if (isUpdatingRef.current) return

    const newContent = e.target.innerHTML
    const selection = saveSelection()

    dispatch({
      type: 'SET_CONTENT',
      payload: newContent,
    })

    // Restore selection after state update
    requestAnimationFrame(() => {
      if (selection) {
        restoreSelection(selection)
      }
    })
  }, [dispatch])

  // Handle keydown for special keys
  const handleKeyDown = useCallback((e) => {
    // Handle undo/redo with Ctrl+Z / Ctrl+Y or Ctrl+Shift+Z
    if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
      e.preventDefault()
      dispatch({ type: 'UNDO' })
      return
    }

    if (
      (e.ctrlKey || e.metaKey) &&
      (e.key === 'y' || (e.key === 'z' && e.shiftKey))
    ) {
      e.preventDefault()
      dispatch({ type: 'REDO' })
      return
    }

    // Handle Enter key to create new paragraphs
    if (e.key === 'Enter') {
      // Let browser handle it, then capture in handleInput
      return
    }
  }, [dispatch])

  // Handle paste to clean HTML
  const handlePaste = useCallback((e) => {
    e.preventDefault()
    const text = e.clipboardData.getData('text/plain')
    document.execCommand('insertText', false, text)
  }, [])

  // Save selection on focus/blur
  const handleFocus = useCallback(() => {
    // Selection will be saved automatically on interaction
  }, [])

  const handleBlur = useCallback(() => {
    const selection = saveSelection()
    if (selection) {
      dispatch({
        type: 'SET_SELECTION',
        payload: selection,
      })
    }
  }, [dispatch])

  return (
    <div
      ref={contentRef}
      contentEditable
      className={styles.editorContent}
      role="textbox"
      aria-multiline="true"
      aria-label="Editor content area"
      onInput={handleInput}
      onKeyDown={handleKeyDown}
      onPaste={handlePaste}
      onFocus={handleFocus}
      onBlur={handleBlur}
      suppressContentEditableWarning
      tabIndex={0}
    />
  )
}

export default EditorContent

