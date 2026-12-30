import React from 'react'

/** The lime line on the left rail, drawn down the sections inside it as the page scrolls. */
export const Thread: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="thread">
    <div aria-hidden="true" className="thread-track">
      <div className="container h-full">
        <div className="grid-frame">
          <div className="thread-line" />
        </div>
      </div>
    </div>
    {children}
  </div>
)
