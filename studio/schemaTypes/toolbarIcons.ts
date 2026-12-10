import React from 'react'

// Small text-based icons for editor toolbar buttons that have no standard Sanity icon.
// They use the current text colour, like the built-in icons.
export function textIcon(label: string, title: string, fontWeight = 600) {
  const Icon = () =>
    React.createElement(
      'span',
      {
        'aria-hidden': true,
        title,
        style: {
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          minWidth: '1.4em',
          fontSize: '0.7em',
          fontWeight,
          lineHeight: 1,
          fontFamily: 'inherit',
        },
      },
      label,
    )
  Icon.displayName = `TextIcon(${label})`
  return Icon
}
