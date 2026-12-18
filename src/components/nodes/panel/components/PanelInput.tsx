import type * as NodePen from '@/types'
import { useStore } from '$'
import { COLORS, DIMENSIONS } from '@/constants'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { useNodeInternalState } from '../../context/node-state'
import { getPanelConfig } from '@/utils/nodes/getControlConfigs'

const {
    NODE_INTERNAL_PADDING
} = DIMENSIONS

type PanelInputProps = {
    node: NodePen.DocumentNode
    isActive: boolean
    /** False for a panel nobody types in (Grasshopper 2's Panel), wherever the document is editable. */
    isEditable: boolean
    onSubmit: (value: string) => void
}

export const PanelInput = ({ node, isActive, isEditable, onSubmit }: PanelInputProps) => {
    const { position } = useNodeInternalState()

    const { dimensions } = node
    const { textContent, multilineData } = getPanelConfig(node)

    const isSelected = useStore((state) => state.registry.selection.nodes.includes(node.instanceId))

    const inputRef = useRef<HTMLTextAreaElement | null>(null)

    useEffect(() => {
        if (isActive) {
            inputRef.current?.focus?.()
            inputRef.current?.select?.()
        }
    }, [isActive])

    const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        e.stopPropagation()
        e.nativeEvent.stopImmediatePropagation()

        switch (e.key.toLowerCase()) {
            case 'backspace':
            case 'del':
            case 'delete': {
                e.stopPropagation()
                e.nativeEvent.stopImmediatePropagation()
                break
            }
            case 'enter': {
                if (e.shiftKey) {
                    return
                }
                e.currentTarget.blur()
                break
            }
            case 'escape': {
                e.currentTarget.blur()
                break
            }
        }
    }, [])

    const x = position.x + NODE_INTERNAL_PADDING
    const y = position.y + NODE_INTERNAL_PADDING
    const width = dimensions.width - NODE_INTERNAL_PADDING * 2
    const height = dimensions.height - NODE_INTERNAL_PADDING * 2

    return isActive
        ? (
            <>
                <foreignObject
                    x={x}
                    y={y}
                    width={width}
                    height={height}>
                    <textarea ref={inputRef}
                        className='np-w-full np-h-full np-overflow-hidden np-border-none focus:np-outline-none np-text-sm np-text-center np-font-panel np-font-[800]'
                        style={{ resize: 'none', background: 'transparent' }}
                        defaultValue={textContent ?? ''}
                        onKeyDown={handleKeyDown}
                        onBlur={(e) => onSubmit(e.currentTarget.value)} />
                </foreignObject>
            </>
        )
        : (
            <>
                <rect
                    className={`${isEditable ? isSelected ? 'hover:np-fill-swampgreen hover:np-cursor-pointer' : 'hover:np-fill-grey hover:np-cursor-pointer' : ''} np-fill-none`}
                    style={{ pointerEvents: 'all' }}
                    x={x}
                    y={y}
                    width={width}
                    height={height}
                    rx={4}
                    ry={4}
                />
                <foreignObject
                    x={x}
                    y={y}
                    width={width}
                    height={height}
                    className='np-pointer-events-none'>
                    <textarea ref={inputRef}
                        className='np-w-full np-h-full np-overflow-hidden np-border-none np-pointer-events-none np-text-sm np-text-center np-font-panel np-font-[800] np-text-dark'
                        style={{ resize: 'none', background: 'transparent' }}
                        value={textContent ?? ''}
                        readOnly />
                </foreignObject>
            </>
        )

}