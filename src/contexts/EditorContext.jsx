import { createContext } from 'react'

export const EditorContext = createContext(null)

export const EditorProvider = ({ value, children }) => {
  return (
    <EditorContext.Provider value={value}>{children}</EditorContext.Provider>
  )
}



