import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import RichTextEditor from '../components/RichTextEditor'

// Mock document.execCommand
beforeEach(() => {
  document.execCommand = vi.fn(() => true)
})

describe('RichTextEditor Integration Tests', () => {
  it('should render the editor component', () => {
    render(<RichTextEditor initialContent="<p>Test</p>" />)
    expect(screen.getByRole('application')).toBeInTheDocument()
  })

  it('should render toolbar with all buttons', () => {
    render(<RichTextEditor />)
    expect(screen.getByRole('toolbar')).toBeInTheDocument()
    expect(screen.getByLabelText(/bold/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/italic/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/underline/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/heading 1/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/heading 2/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/heading 3/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/undo/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/redo/i)).toBeInTheDocument()
  })

  it('should render editable content area', () => {
    render(<RichTextEditor initialContent="<p>Test content</p>" />)
    const contentArea = screen.getByRole('textbox')
    expect(contentArea).toBeInTheDocument()
    expect(contentArea).toHaveAttribute('contenteditable', 'true')
    expect(contentArea).toHaveAttribute('aria-multiline', 'true')
  })

  it('should call onChange when content changes', async () => {
    const onChange = vi.fn()
    render(<RichTextEditor initialContent="<p>Initial</p>" onChange={onChange} />)

    const contentArea = screen.getByRole('textbox')

    await waitFor(() => {
      expect(onChange).toHaveBeenCalled()
    }, { timeout: 1000 })
  })

  it('should apply bold style when bold button is clicked', async () => {
    const user = userEvent.setup()
    render(<RichTextEditor initialContent="<p>Test</p>" />)

    const contentArea = screen.getByRole('textbox')
    const boldButton = screen.getByLabelText(/bold/i)

    // Focus and select text
    contentArea.focus()
    const range = document.createRange()
    range.selectNodeContents(contentArea)
    const selection = window.getSelection()
    selection.removeAllRanges()
    selection.addRange(range)

    await user.click(boldButton)

    expect(document.execCommand).toHaveBeenCalledWith('bold', false, null)
  })

  it('should apply italic style when italic button is clicked', async () => {
    const user = userEvent.setup()
    render(<RichTextEditor initialContent="<p>Test</p>" />)

    const contentArea = screen.getByRole('textbox')
    const italicButton = screen.getByLabelText(/italic/i)

    contentArea.focus()
    const range = document.createRange()
    range.selectNodeContents(contentArea)
    const selection = window.getSelection()
    selection.removeAllRanges()
    selection.addRange(range)

    await user.click(italicButton)

    expect(document.execCommand).toHaveBeenCalledWith('italic', false, null)
  })

  it('should handle undo action', async () => {
    const user = userEvent.setup()
    render(<RichTextEditor initialContent="<p>Initial</p>" />)

    const contentArea = screen.getByRole('textbox')
    const undoButton = screen.getByLabelText(/undo/i)

    // Type some text
    contentArea.focus()
    fireEvent.input(contentArea, {
      target: { innerHTML: '<p>Updated</p>' },
    })

    await waitFor(() => {
      expect(undoButton).not.toBeDisabled()
    })

    await user.click(undoButton)

    // Content should be restored
    await waitFor(() => {
      expect(contentArea.innerHTML).toBe('<p>Initial</p>')
    })
  })

  it('should disable undo button when no history', () => {
    render(<RichTextEditor initialContent="<p>Initial</p>" />)
    const undoButton = screen.getByLabelText(/undo/i)
    expect(undoButton).toBeDisabled()
  })

  it('should disable redo button when at end of history', () => {
    render(<RichTextEditor initialContent="<p>Initial</p>" />)
    const redoButton = screen.getByLabelText(/redo/i)
    expect(redoButton).toBeDisabled()
  })

  it('should handle keyboard shortcuts for undo/redo', async () => {
    render(<RichTextEditor initialContent="<p>Initial</p>" />)

    const contentArea = screen.getByRole('textbox')
    contentArea.focus()

    // Type some content
    fireEvent.input(contentArea, {
      target: { innerHTML: '<p>Updated</p>' },
    })

    // Trigger undo with Ctrl+Z
    fireEvent.keyDown(contentArea, {
      key: 'z',
      ctrlKey: true,
      bubbles: true,
    })

    await waitFor(() => {
      expect(contentArea.innerHTML).toBe('<p>Initial</p>')
    })
  })

  it('should render presence indicators', () => {
    render(<RichTextEditor />)
    expect(screen.getByText(/active users/i)).toBeInTheDocument()
    expect(screen.getByText(/current user/i)).toBeInTheDocument()
  })

  it('should be accessible via keyboard navigation', async () => {
    const user = userEvent.setup()
    render(<RichTextEditor />)

    const toolbar = screen.getByRole('toolbar')
    const firstButton = screen.getByLabelText(/bold/i)

    // Tab to first button
    await user.tab()
    expect(firstButton).toHaveFocus()

    // Tab to next button
    await user.tab()
    const italicButton = screen.getByLabelText(/italic/i)
    expect(italicButton).toHaveFocus()
  })

  it('should handle paste events', async () => {
    render(<RichTextEditor initialContent="<p>Test</p>" />)

    const contentArea = screen.getByRole('textbox')
    contentArea.focus()

    fireEvent.paste(contentArea, {
      clipboardData: {
        getData: () => 'Pasted text',
      },
    })

    expect(document.execCommand).toHaveBeenCalledWith('insertText', false, 'Pasted text')
  })
})

