import { describe, it, expect } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useEditorReducer } from '../hooks/useEditorReducer'

describe('useEditorReducer', () => {
  it('should initialize with initial content', () => {
    const { result } = renderHook(() =>
      useEditorReducer('<p>Initial content</p>')
    )

    expect(result.current[0].content).toBe('<p>Initial content</p>')
    expect(result.current[0].history.length).toBe(1)
    expect(result.current[0].historyPointer).toBe(0)
  })

  it('should update content with SET_CONTENT action', () => {
    const { result } = renderHook(() => useEditorReducer('<p>Initial</p>'))

    act(() => {
      result.current[1]({ type: 'SET_CONTENT', payload: '<p>Updated</p>' })
    })

    expect(result.current[0].content).toBe('<p>Updated</p>')
    expect(result.current[0].history.length).toBe(2)
    expect(result.current[0].historyPointer).toBe(1)
  })

  it('should not add to history if content is unchanged', () => {
    const { result } = renderHook(() => useEditorReducer('<p>Same</p>'))

    act(() => {
      result.current[1]({ type: 'SET_CONTENT', payload: '<p>Same</p>' })
    })

    expect(result.current[0].content).toBe('<p>Same</p>')
    expect(result.current[0].history.length).toBe(1)
  })

  it('should handle APPLY_STYLE action', () => {
    const { result } = renderHook(() => useEditorReducer('<p>Text</p>'))

    act(() => {
      result.current[1]({
        type: 'APPLY_STYLE',
        payload: { style: 'bold', content: '<p><strong>Text</strong></p>' },
      })
    })

    expect(result.current[0].content).toBe('<p><strong>Text</strong></p>')
    expect(result.current[0].history.length).toBe(2)
  })

  it('should handle UNDO action', () => {
    const { result } = renderHook(() => useEditorReducer('<p>Initial</p>'))

    act(() => {
      result.current[1]({ type: 'SET_CONTENT', payload: '<p>First</p>' })
    })

    act(() => {
      result.current[1]({ type: 'SET_CONTENT', payload: '<p>Second</p>' })
    })

    expect(result.current[0].content).toBe('<p>Second</p>')

    act(() => {
      result.current[1]({ type: 'UNDO' })
    })

    expect(result.current[0].content).toBe('<p>First</p>')
    expect(result.current[0].historyPointer).toBe(1)
  })

  it('should handle REDO action', () => {
    const { result } = renderHook(() => useEditorReducer('<p>Initial</p>'))

    act(() => {
      result.current[1]({ type: 'SET_CONTENT', payload: '<p>First</p>' })
    })

    act(() => {
      result.current[1]({ type: 'SET_CONTENT', payload: '<p>Second</p>' })
    })

    act(() => {
      result.current[1]({ type: 'UNDO' })
    })

    expect(result.current[0].content).toBe('<p>First</p>')

    act(() => {
      result.current[1]({ type: 'REDO' })
    })

    expect(result.current[0].content).toBe('<p>Second</p>')
    expect(result.current[0].historyPointer).toBe(2)
  })

  it('should not undo when history is empty', () => {
    const { result } = renderHook(() => useEditorReducer('<p>Initial</p>'))

    act(() => {
      result.current[1]({ type: 'UNDO' })
    })

    expect(result.current[0].content).toBe('<p>Initial</p>')
  })

  it('should not redo when at end of history', () => {
    const { result } = renderHook(() => useEditorReducer('<p>Initial</p>'))

    act(() => {
      result.current[1]({ type: 'SET_CONTENT', payload: '<p>Updated</p>' })
    })

    act(() => {
      result.current[1]({ type: 'REDO' })
    })

    expect(result.current[0].content).toBe('<p>Updated</p>')
  })

  it('should clear future history when new action after undo', () => {
    const { result } = renderHook(() => useEditorReducer('<p>Initial</p>'))

    act(() => {
      result.current[1]({ type: 'SET_CONTENT', payload: '<p>First</p>' })
    })

    act(() => {
      result.current[1]({ type: 'SET_CONTENT', payload: '<p>Second</p>' })
    })

    act(() => {
      result.current[1]({ type: 'UNDO' })
    })

    act(() => {
      result.current[1]({ type: 'SET_CONTENT', payload: '<p>Third</p>' })
    })

    expect(result.current[0].content).toBe('<p>Third</p>')
    expect(result.current[0].history.length).toBe(3)
    expect(result.current[0].historyPointer).toBe(2)
  })

  it('should handle SET_SELECTION action', () => {
    const { result } = renderHook(() => useEditorReducer('<p>Text</p>'))

    const selection = { startOffset: 0, endOffset: 4 }

    act(() => {
      result.current[1]({ type: 'SET_SELECTION', payload: selection })
    })

    expect(result.current[0].selection).toEqual(selection)
  })

  it('should handle INIT_CONTENT action', () => {
    const { result } = renderHook(() => useEditorReducer('<p>Old</p>'))

    act(() => {
      result.current[1]({ type: 'SET_CONTENT', payload: '<p>Updated</p>' })
    })

    act(() => {
      result.current[1]({ type: 'INIT_CONTENT', payload: '<p>New</p>' })
    })

    expect(result.current[0].content).toBe('<p>New</p>')
    expect(result.current[0].history.length).toBe(1)
    expect(result.current[0].historyPointer).toBe(0)
  })
})

