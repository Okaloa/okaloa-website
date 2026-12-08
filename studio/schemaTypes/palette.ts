import React from 'react'
import {defineField} from 'sanity'

// The Okaloa colour palette: the single list used by every colour option in the editor.
// Keep in sync with src/utils/palette.ts (website).
export const PALETTE = [
  {title: 'Okaloa Red', value: 'brand-red', hex: '#dd6343'},
  {title: 'Muted Gray', value: 'muted', hex: '#4a5568'},
  {title: 'Dark Charcoal', value: 'dark', hex: '#3e3f59'},
  {title: 'White', value: 'white', hex: '#ffffff'},
  {title: 'Risk Pink', value: 'risk-pink', hex: '#a4365f'},
  {title: 'Risk Blue', value: 'risk-blue', hex: '#5c81be'},
  {title: 'Risk Green', value: 'risk-green', hex: '#72a295'},
  {title: 'Risk Yellow', value: 'risk-yellow', hex: '#f7a231'},
  {title: 'Okaloa Green', value: 'okaloa-green', hex: '#82a272'},
  {title: 'Okaloa Blue', value: 'okaloa-blue', hex: '#627f96'},
]

export const CUSTOM = {title: 'Custom colour (hex code)', value: 'custom'}

const HEX = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/

/** Hex code for a stored colour value (palette key or custom hex); undefined when unknown. */
export function colorHex(value?: string, custom?: string): string | undefined {
  if (value === 'custom') return custom && HEX.test(custom) ? custom : undefined
  return PALETTE.find((c) => c.value === value)?.hex
}

/** Radio/list options: optional extra choices first, then the palette, then "Custom colour". */
export function colorOptions(extra: {title: string; value: string}[] = []) {
  return [...extra, ...PALETTE.map(({title, value}) => ({title, value})), CUSTOM]
}

/**
 * The "Custom colour" hex field that belongs to a colour field.
 * Only shown when that colour field is set to "Custom colour".
 */
export function customColorField(name: string, colorFieldName: string) {
  return defineField({
    name,
    title: 'Custom colour',
    type: 'string',
    description: 'A hex code such as #3a7bd5. For exceptions only; use the palette above where possible.',
    placeholder: '#3a7bd5',
    hidden: ({parent}) => parent?.[colorFieldName] !== 'custom',
    validation: (Rule) =>
      Rule.custom((value, context: any) => {
        if (context.parent?.[colorFieldName] !== 'custom') return true
        if (!value) return 'Type a hex code, e.g. #3a7bd5'
        return HEX.test(value as string) ? true : 'Use # followed by 3 or 6 characters 0–9 / a–f, e.g. #3a7bd5'
      }),
  })
}

/** A small colour square, used as preview thumbnail. */
export function swatch(hex?: string) {
  if (!hex) return undefined
  const Swatch = () =>
    React.createElement('span', {
      style: {display: 'block', width: '100%', height: '100%', background: hex, border: '1px solid rgba(0,0,0,0.15)', borderRadius: 3},
    })
  return Swatch
}

// Box / section backgrounds and box borders already use "dark" for the hero & footer colour
// and "red" for Okaloa Red, so there the palette uses "charcoal" and "red" as values.
const SURFACE_VALUE: Record<string, string> = {dark: 'charcoal', 'brand-red': 'red'}

/** Palette options for backgrounds and borders (values: red, muted, charcoal, white, risk-pink, …). */
export function surfacePaletteOptions(omit: string[] = []) {
  return PALETTE.map(({title, value}) => ({title, value: SURFACE_VALUE[value] || value})).filter(
    (o) => !omit.includes(o.value),
  )
}

/** Hex for a background/border value (including the fixed ones). */
export function surfaceHex(value?: string, custom?: string): string | undefined {
  const fixed: Record<string, string> = {lightGrey: '#f7f9fb', dark: '#253437', charcoal: '#3e3f59', red: '#dd6343'}
  return fixed[value || ''] || colorHex(value, custom)
}
