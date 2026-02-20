/**
 * Save the current selection in the document
 * @returns {Object|null} Selection data or null if no selection
 */
export const saveSelection = () => {
  const selection = window.getSelection()
  if (!selection.rangeCount) return null

  const range = selection.getRangeAt(0)
  const container = range.commonAncestorContainer

  // Find the contentEditable element
  let editableElement = container
  while (editableElement && editableElement.contentEditable !== 'true') {
    editableElement = editableElement.parentElement
  }

  if (!editableElement) return null

  // Calculate offsets relative to the editable element
  const preCaretRange = range.cloneRange()
  preCaretRange.selectNodeContents(editableElement)
  preCaretRange.setEnd(range.startContainer, range.startOffset)

  const startOffset = preCaretRange.toString().length

  const postCaretRange = range.cloneRange()
  postCaretRange.selectNodeContents(editableElement)
  postCaretRange.setStart(range.endContainer, range.endOffset)

  const endOffset =
    editableElement.textContent.length - postCaretRange.toString().length

  return {
    startOffset,
    endOffset,
    containerHtml: editableElement.innerHTML,
  }
}

/**
 * Restore a previously saved selection
 * @param {Object} selectionData - Selection data from saveSelection
 */
export const restoreSelection = (selectionData) => {
  if (!selectionData) return

  const editableElement = document.querySelector('[contenteditable="true"]')
  if (!editableElement) return

  // If HTML has changed, we can't restore exact selection
  if (selectionData.containerHtml !== editableElement.innerHTML) {
    // Try to restore approximate position
    try {
      const textContent = editableElement.textContent || ''
      const start = Math.min(
        selectionData.startOffset,
        textContent.length
      )
      const end = Math.min(selectionData.endOffset, textContent.length)

      const range = document.createRange()
      const walker = document.createTreeWalker(
        editableElement,
        NodeFilter.SHOW_TEXT,
        null
      )

      let currentOffset = 0
      let startNode = null
      let startOffset = 0
      let endNode = null
      let endOffset = 0

      let node
      while ((node = walker.nextNode())) {
        const nodeLength = node.textContent.length

        if (!startNode && currentOffset + nodeLength >= start) {
          startNode = node
          startOffset = start - currentOffset
        }

        if (currentOffset + nodeLength >= end) {
          endNode = node
          endOffset = end - currentOffset
          break
        }

        currentOffset += nodeLength
      }

      if (startNode && endNode) {
        range.setStart(startNode, startOffset)
        range.setEnd(endNode, endOffset)

        const selection = window.getSelection()
        selection.removeAllRanges()
        selection.addRange(range)
      }
    } catch (e) {
      console.warn('Failed to restore selection:', e)
    }
    return
  }

  // Exact restoration
  try {
    const textContent = editableElement.textContent || ''
    const start = Math.min(selectionData.startOffset, textContent.length)
    const end = Math.min(selectionData.endOffset, textContent.length)

    const range = document.createRange()
    const walker = document.createTreeWalker(
      editableElement,
      NodeFilter.SHOW_TEXT,
      null
    )

    let currentOffset = 0
    let startNode = null
    let startOffset = 0
    let endNode = null
    let endOffset = 0

    let node
    while ((node = walker.nextNode())) {
      const nodeLength = node.textContent.length

      if (!startNode && currentOffset + nodeLength >= start) {
        startNode = node
        startOffset = start - currentOffset
      }

      if (currentOffset + nodeLength >= end) {
        endNode = node
        endOffset = end - currentOffset
        break
      }

      currentOffset += nodeLength
    }

    if (startNode && endNode) {
      range.setStart(startNode, startOffset)
      range.setEnd(endNode, endOffset)

      const selection = window.getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
    }
  } catch (e) {
    console.warn('Failed to restore selection:', e)
  }
}

/**
 * Apply a style to the current selection
 * @param {string} style - Style command (bold, italic, underline, formatBlock)
 * @param {string} value - Optional value for formatBlock
 */
export const applyStyle = (style, value = null) => {
  const editableElement = document.querySelector('[contenteditable="true"]')
  if (!editableElement) return

  // Focus the editable element
  editableElement.focus()

  const selection = window.getSelection()
  if (!selection.rangeCount) {
    // No selection, create a range at cursor position
    const range = document.createRange()
    range.selectNodeContents(editableElement)
    range.collapse(false) // Collapse to end
    selection.removeAllRanges()
    selection.addRange(range)
  }

  if (style === 'formatBlock' && value) {
    document.execCommand('formatBlock', false, value)
  } else {
    document.execCommand(style, false, null)
  }
}

/**
 * Check if undo is possible
 * @param {Object} state - Editor state
 * @returns {boolean}
 */
export const canUndo = (state) => {
  return state.historyPointer > 0 && state.history.length > 0
}

/**
 * Check if redo is possible
 * @param {Object} state - Editor state
 * @returns {boolean}
 */
export const canRedo = (state) => {
  return (
    state.historyPointer < state.history.length - 1 &&
    state.history.length > 0
  )
}

