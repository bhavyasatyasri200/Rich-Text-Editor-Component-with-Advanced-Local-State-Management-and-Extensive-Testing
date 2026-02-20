import { useContext, useCallback } from 'react'
import { EditorContext } from '../../contexts/EditorContext.jsx'
import { applyStyle, canUndo, canRedo } from '../../utils/editorUtils'
import styles from './EditorToolbar.module.css'

const EditorToolbar = () => {
  const { state, dispatch } = useContext(EditorContext)

  const handleStyleClick = useCallback(
    (style) => {
      const selection = window.getSelection()
      if (!selection.rangeCount) return

      // Save current content before applying style
      const currentContent = document.querySelector('[contenteditable="true"]')
        ?.innerHTML || state.content

      dispatch({
        type: 'SET_CONTENT',
        payload: currentContent,
      })

      // Apply style using execCommand
      applyStyle(style)

      // Capture new content after style application
      requestAnimationFrame(() => {
        const newContent = document.querySelector('[contenteditable="true"]')
          ?.innerHTML || currentContent

        dispatch({
          type: 'APPLY_STYLE',
          payload: { style, content: newContent },
        })
      })
    },
    [dispatch, state.content]
  )

  const handleUndo = useCallback(() => {
    if (canUndo(state)) {
      dispatch({ type: 'UNDO' })
    }
  }, [dispatch, state])

  const handleRedo = useCallback(() => {
    if (canRedo(state)) {
      dispatch({ type: 'REDO' })
    }
  }, [dispatch, state])

  const toolbarButtons = [
    {
      id: 'bold',
      label: 'Bold',
      action: () => handleStyleClick('bold'),
      shortcut: 'Ctrl+B',
      icon: 'B',
    },
    {
      id: 'italic',
      label: 'Italic',
      action: () => handleStyleClick('italic'),
      shortcut: 'Ctrl+I',
      icon: 'I',
    },
    {
      id: 'underline',
      label: 'Underline',
      action: () => handleStyleClick('underline'),
      shortcut: 'Ctrl+U',
      icon: 'U',
    },
    { id: 'separator', type: 'separator' },
    {
      id: 'h1',
      label: 'Heading 1',
      action: () => handleStyleClick('formatBlock'),
      shortcut: '',
      icon: 'H1',
      formatValue: '<h1>',
    },
    {
      id: 'h2',
      label: 'Heading 2',
      action: () => handleStyleClick('formatBlock'),
      shortcut: '',
      icon: 'H2',
      formatValue: '<h2>',
    },
    {
      id: 'h3',
      label: 'Heading 3',
      action: () => handleStyleClick('formatBlock'),
      shortcut: '',
      icon: 'H3',
      formatValue: '<h3>',
    },
    { id: 'separator2', type: 'separator' },
    {
      id: 'undo',
      label: 'Undo',
      action: handleUndo,
      shortcut: 'Ctrl+Z',
      icon: '↶',
      disabled: !canUndo(state),
    },
    {
      id: 'redo',
      label: 'Redo',
      action: handleRedo,
      shortcut: 'Ctrl+Y',
      icon: '↷',
      disabled: !canRedo(state),
    },
  ]

  return (
    <div
      className={styles.toolbar}
      role="toolbar"
      aria-label="Text formatting toolbar"
    >
      {toolbarButtons.map((button) => {
        if (button.type === 'separator') {
          return <div key={button.id} className={styles.separator} aria-hidden="true" />
        }

        const handleClick = () => {
          if (button.formatValue) {
            // For headings, we need to use formatBlock with the value
            const currentContent =
              document.querySelector('[contenteditable="true"]')?.innerHTML ||
              state.content

            dispatch({
              type: 'SET_CONTENT',
              payload: currentContent,
            })

            document.execCommand('formatBlock', false, button.formatValue)

            requestAnimationFrame(() => {
              const newContent =
                document.querySelector('[contenteditable="true"]')?.innerHTML ||
                currentContent

              dispatch({
                type: 'APPLY_STYLE',
                payload: { style: button.formatValue, content: newContent },
              })
            })
          } else {
            button.action()
          }
        }

        return (
          <button
            key={button.id}
            type="button"
            className={`${styles.toolbarButton} ${
              button.disabled ? styles.disabled : ''
            }`}
            onClick={handleClick}
            disabled={button.disabled}
            aria-label={`${button.label}${button.shortcut ? ` (${button.shortcut})` : ''}`}
            title={`${button.label}${button.shortcut ? ` (${button.shortcut})` : ''}`}
          >
            <span className={styles.buttonIcon} aria-hidden="true">
              {button.icon}
            </span>
            <span className="sr-only">{button.label}</span>
          </button>
        )
      })}
    </div>
  )
}

export default EditorToolbar

