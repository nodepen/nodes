import React, { useCallback, useState } from 'react'
import type * as NodePen from '@/types'
import { COLORS } from '@/constants'
import { hexToRgb, rgbToHex } from '@/utils/color'

type GradientEditorColorInputProps = {
    color: NodePen.GradientGripColor | null
    onChange: (color: NodePen.GradientGripColor) => void
}

export const GradientEditorColorInput = ({ color, onChange }: GradientEditorColorInputProps) => {
    const [internalColorHex, setInternalColorHex] = useState<string | null>(null)

    const isDisabled = color === null
    const isValid = internalColorHex === null || hexToRgb(internalColorHex) !== null

    const hex = color ? rgbToHex(color) : null

    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const nextColorHex = e.currentTarget.value.trim().replace(/^#/, '').slice(0, 6)
        setInternalColorHex(nextColorHex)

        const nextColor = hexToRgb(nextColorHex)

        if (nextColor) {
            onChange(nextColor)
        }
    }, [onChange])

    const handleBlur = useCallback(() => {
        setInternalColorHex(null)
    }, [])

    const handleFocus = useCallback((e: React.FocusEvent<HTMLInputElement>) => {
        e.currentTarget.select()
    }, [])

    const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
        e.stopPropagation()
        e.nativeEvent.stopImmediatePropagation()

        if (e.key.toLowerCase() === 'enter') {
            e.preventDefault()
            e.currentTarget.blur()
        }
    }, [])

    return (
        <>
            <div className={`${isDisabled ? 'np-opacity-30' : ''} np-relative np-h-6 np-min-w-0 np-flex-1 np-mr-2`}>
                <div className="np-absolute np-left-2 np-top-0 np-h-full np-flex np-items-center np-font-sans np-font-medium np-text-sm np-text-dark np-pointer-events-none">
                    #
                </div>
                <input
                    className={`${isValid ? 'np-text-dark' : 'np-text-error'} ${isDisabled ? 'np-cursor-not-allowed' : ''} np-block np-w-full np-h-full np-pl-5 np-pr-1 np-font-sans np-font-medium np-text-sm np-bg-light np-rounded-md np-border-2 np-border-dark no-focus`}
                    value={internalColorHex ?? hex?.slice(1) ?? ''}
                    disabled={isDisabled}
                    autoComplete="off"
                    spellCheck={false}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    onFocus={handleFocus}
                    onKeyDown={handleKeyDown}
                />
            </div>
            <div className="np-w-14 np-h-6 np-mr-2 np-shrink-0 np-rounded-md" style={{ backgroundColor: hex ?? COLORS.GREY }} />
        </>
    )
}
