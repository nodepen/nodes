import React, { useCallback, useEffect, useRef } from 'react'
import type * as NodePen from '@/types'
import { DIMENSIONS } from '@/constants'
import { getGradientGripStyle } from '@/components/nodes/gradient/utils/getGradientGripStyle'
import { clamp } from '@/utils'

const { NODE_PORT_RADIUS } = DIMENSIONS

export const GRADIENT_EDITOR_GRIP_RADIUS = NODE_PORT_RADIUS * 1.25

type GradientEditorGripProps = {
    grip: NodePen.GradientGrip
    gripIndex: number
    /** 0-1 position */
    onMove: (gripIndex: number, nextPosition: number) => void
    onSelect: (gripIndex: number) => void
}

export const GradientEditorGrip = ({ grip, gripIndex, onMove, onSelect }: GradientEditorGripProps) => {
    const gripRef = useRef<HTMLDivElement>(null)

    const trackWidth = useRef(0)

    useEffect(() => {
        trackWidth.current = gripRef.current?.parentElement?.getBoundingClientRect().width ?? 0
    }, [])

    const pointerId = useRef<number | null>(null)
    const startClientX = useRef(0)
    const startGripPosition = useRef(0)

    const handlePointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
        if (e.button !== 0 || pointerId.current !== null || !trackWidth.current) {
            return
        }

        e.currentTarget.setPointerCapture(e.pointerId)

        pointerId.current = e.pointerId
        startClientX.current = e.clientX
        startGripPosition.current = grip.position

        onSelect(gripIndex)
    }, [grip.position, gripIndex, onSelect])

    const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
        if (pointerId.current !== e.pointerId) {
            return
        }

        const delta = (e.clientX - startClientX.current) / trackWidth.current

        onMove(gripIndex, clamp(startGripPosition.current + delta, 0, 1))
    }, [gripIndex, onMove])

    const handlePointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
        if (pointerId.current === e.pointerId) {
            pointerId.current = null
        }
    }, [])

    const handlePointerCancel = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
        if (pointerId.current !== e.pointerId) {
            return
        }

        pointerId.current = null
        onMove(gripIndex, startGripPosition.current)
    }, [gripIndex, onMove])

    return (
        <div
            ref={gripRef}
            className='np-absolute np-rounded-full np-border-2 np-border-dark np-bg-light np-touch-none hover:np-cursor-pointer -np-translate-x-px'
            style={getGradientGripStyle(grip.position, GRADIENT_EDITOR_GRIP_RADIUS)}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
        />
    )
}
