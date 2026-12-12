import React, { useCallback, useState } from 'react'
import type * as NodePen from '@/types'
import { COLORS } from '@/constants'
import { GradientPreview } from '@/components/nodes/gradient/components/GradientPreview'
import { getGradientGripStyle } from '@/components/nodes/gradient/utils/getGradientGripStyle'
import { useDispatch } from '@/store'
import { expireSolution } from '@/store/utils'
import { GRADIENT_EDITOR_GRIP_RADIUS, GradientEditorGrip } from './GradientEditorGrip'

type GradientEditorProps = {
    nodeInstanceId: string
    config: NodePen.GradientConfig
    onClose: () => void
}

export const GradientEditor = ({ nodeInstanceId, config, onClose }: GradientEditorProps) => {
    const { apply } = useDispatch()

    const [internalGrips, setInternalGrips] = useState(config.grips)

    const handleCommit = () => {
        apply((state) => {
            const node = state.document.nodes[nodeInstanceId]

            if (!node) {
                return
            }

            const currentConfig = node.nodeConfiguration as NodePen.GradientConfig
            currentConfig.grips = [...internalGrips].sort((a, b) => a.position - b.position)

            expireSolution(state)
        })

        onClose()
    }

    const handleMoveGrip = useCallback((gripIndex: number, nextPosition: number): void => {
        setInternalGrips((grips) => {
            const nextGrips = structuredClone(grips)

            nextGrips[gripIndex] = {
                ...nextGrips[gripIndex],
                position: nextPosition
            }

            return nextGrips
        })
    }, [])

    const s = GRADIENT_EDITOR_GRIP_RADIUS

    return (
        <div className="np-w-[450px] np-p-0.5">
            <div className='np-w-full np-h-32 np-p-2'>
                <div className='np-w-full np-h-full np-relative np-overflow-visible'>
                    <div className='np-w-full np-h-full np-absolute np-left-0 np-top-0 np-z-50'>
                        <div className='np-w-full np-h-full np-px-px np-flex np-items-center np-justify-center np-flex-col'>
                            <div className='np-w-full np-relative' style={{ height: `${s * 2}px` }}>
                                {internalGrips.map((grip, i) => <GradientEditorGrip
                                    key={`${i}-grip`}
                                    grip={grip}
                                    gripIndex={i}
                                    onMove={handleMoveGrip}
                                />)}
                            </div>
                        </div>
                    </div>
                    <div className='np-w-full np-h-full np-absolute np-left-0 np-top-0 np-z-40'>
                        <div className='np-w-full np-h-full np-flex np-flex-col np-justify-center np-items-center'>
                            <div className='np-w-full np-h-0.5 np-bg-dark' />
                        </div>
                    </div>
                    <div className='np-absolute np-w-full np-h-full np-p-1 np-left-0 np-top-0 np-z-30'>
                        <div className='np-w-full np-h-full np-rounded-sm np-overflow-hidden'>
                            <svg width={422} height={104}>
                                <GradientPreview
                                    nodeInstanceId={nodeInstanceId}
                                    grips={internalGrips}
                                    width={422}
                                    height={104}
                                />
                            </svg>
                        </div>
                    </div>
                    <div className='np-w-full np-h-full np-absolute np-left-0 np-top-0 np-z-20 np-overflow-hidden'>
                        <div className='np-w-full np-h-full np-px-px np-flex np-items-center np-justify-center np-flex-col'>
                            <div className='np-w-full np-relative' style={{ height: `${(s + 2) * 2}px` }}>
                                {internalGrips.map((grip, i) => <div
                                    key={`${i}-grip-knockout`}
                                    className='np-absolute np-rounded-full np-bg-light'
                                    style={getGradientGripStyle(grip.position, s + 2)}
                                />)}
                            </div>
                        </div>
                    </div>
                    <div className='np-w-full np-h-full np-absolute np-left-0 np-top-0 np-z-10 np-overflow-hidden'>
                        <div className='np-w-full np-h-full np-flex np-items-center np-justify-center np-flex-col'>
                            <div className='np-w-full np-h-1.5 np-bg-light' />
                        </div>
                    </div>
                    <div className='np-w-full np-h-full np-absolute np-left-0 np-top-0 np-z-0 np-rounded-md np-border-2 np-border-dark'>

                    </div>
                </div>
            </div>
            <div className="np-w-full np-p-2 np-pt-0 np-flex np-items-center np-justify-end">
                <div className="np-w-6 np-h-6 np-mr-2 np-flex np-items-center np-justify-center np-rounded-full np-border-2 np-border-dark hover:np-bg-grey hover:np-cursor-pointer" onClick={onClose}>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke={COLORS.DARK} className="np-size-4">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" vectorEffect="non-scaling-stroke" />
                    </svg>
                </div>
                <button type="button" className="np-w-6 np-h-6 np-flex np-items-center np-justify-center np-rounded-full np-border-2 np-border-dark hover:np-bg-grey hover:np-cursor-pointer" onClick={handleCommit}>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke={COLORS.DARK} className="np-size-4">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" vectorEffect="non-scaling-stroke" />
                    </svg>
                </button>
            </div>
        </div >
    )
}
