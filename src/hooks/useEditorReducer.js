import { useReducer, useEffect } from 'react'

const MAX_HISTORY_SIZE = 50

const makeSnapshot = (content) => ({
  content,
  timestamp: Date.now(),
})

const initialState = {
  content: '',
  // History stores snapshots of *every* content state, and the pointer indicates
  // the currently active snapshot (standard undo/redo model).
  history: [],
  historyPointer: 0,
  selection: null,
}

const editorReducer = (state, action) => {
  switch (action.type) {
    case 'INIT_CONTENT': {
      const content = action.payload ?? ''
      return {
        ...state,
        content,
        history: [makeSnapshot(content)],
        historyPointer: 0,
      }
    }

    case 'SET_CONTENT': {
      const newContent = action.payload
      if (newContent === state.content) return state

      // Drop any "future" states if we edit after undo.
      const baseHistory = state.history.slice(0, state.historyPointer + 1)
      const nextHistory = [...baseHistory, makeSnapshot(newContent)]
      let nextPointer = nextHistory.length - 1

      // Enforce max history size.
      if (nextHistory.length > MAX_HISTORY_SIZE) {
        const overflow = nextHistory.length - MAX_HISTORY_SIZE
        nextHistory.splice(0, overflow)
        nextPointer = Math.max(0, nextPointer - overflow)
      }

      return {
        ...state,
        content: newContent,
        history: nextHistory,
        historyPointer: nextPointer,
      }
    }

    case 'APPLY_STYLE': {
      const { content } = action.payload
      if (content === state.content) return state

      // Treat style application as a content change snapshot.
      const baseHistory = state.history.slice(0, state.historyPointer + 1)
      const nextHistory = [...baseHistory, makeSnapshot(content)]
      let nextPointer = nextHistory.length - 1

      if (nextHistory.length > MAX_HISTORY_SIZE) {
        const overflow = nextHistory.length - MAX_HISTORY_SIZE
        nextHistory.splice(0, overflow)
        nextPointer = Math.max(0, nextPointer - overflow)
      }

      return {
        ...state,
        content,
        history: nextHistory,
        historyPointer: nextPointer,
      }
    }

    case 'UNDO': {
      if (state.historyPointer <= 0) return state
      const nextPointer = state.historyPointer - 1
      const snap = state.history[nextPointer]
      if (!snap) return state
      return {
        ...state,
        content: snap.content,
        historyPointer: nextPointer,
      }
    }

    case 'REDO': {
      if (state.historyPointer >= state.history.length - 1) return state
      const nextPointer = state.historyPointer + 1
      const snap = state.history[nextPointer]
      if (!snap) return state
      return {
        ...state,
        content: snap.content,
        historyPointer: nextPointer,
      }
    }

    case 'SET_SELECTION': {
      return {
        ...state,
        selection: action.payload,
      }
    }

    default:
      return state
  }
}

export const useEditorReducer = (initialContent = '') => {
  const [state, dispatch] = useReducer(editorReducer, {
    ...initialState,
    content: initialContent,
    history: [makeSnapshot(initialContent ?? '')],
    historyPointer: 0,
  })

  // Initialize/replace content when initialContent changes.
  useEffect(() => {
    dispatch({ type: 'INIT_CONTENT', payload: initialContent })
  }, [initialContent])

  return [state, dispatch]
}

