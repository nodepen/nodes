import React, { useState, type CSSProperties } from 'react'
import type * as NodePen from '@/types'
import { COLORS, DIMENSIONS } from '@/constants'
import { GradientPreview } from '@/components/nodes/gradient/components/GradientPreview'

const { NODE_PORT_RADIUS } = DIMENSIONS

type GradientEditorProps = {
    nodeInstanceId: string
    config: NodePen.GradientConfig
    onClose: () => void
}

export const GradientEditor = ({ nodeInstanceId, config, onClose }: GradientEditorProps) => {

    const [internalGrips, setInternalGrips] = useState(config.grips)

    const positions = internalGrips.map((grip) => grip.position)

    const s = NODE_PORT_RADIUS * 1.25

    const getGripStyle = (t: number, r: number): CSSProperties => ({
        width: `${r * 2}px`,
        height: `${r * 2}px`,
        top: '0',
        left: `${100 * t}%`,
        transform: `translateX(-${r - 1}px)`
    })

    const addStops = [0, ...positions, 1]

    const addPositions = addStops.map((n, i) => {
        const prev = addStops[i - 1]

        if (prev === null) {
            return null
        }

        const next = n

        const delta = n - prev

        if (delta < 0.1) {
            return null
        }

        return prev + ((next - prev) / 2)
    }).filter((n): n is number => !!n)

    return (
        <div className="np-w-[450px] np-p-0.5">
            <div className='np-w-full np-h-32 np-p-2'>
                <div className='np-w-full np-h-full np-relative np-overflow-visible'>
                    <div className='np-w-full np-h-full np-absolute np-left-0 np-top-0 np-z-50'>
                        <div className='np-w-full np-h-full np-px-px np-flex np-items-center np-justify-center np-flex-col'>
                            <div className='np-w-full np-relative' style={{ height: `${s * 2}px` }}>
                                {positions.map((n, i) => <div
                                    key={`${i}-grip`}
                                    className='np-absolute np-rounded-full np-border-2 np-border-dark np-bg-light hover:np-cursor-pointer'
                                    style={getGripStyle(n, s)}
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
                                    grips={config.grips}
                                    width={422}
                                    height={104}
                                />
                            </svg>
                        </div>
                    </div>
                    <div className='np-w-full np-h-full np-absolute np-left-0 np-top-0 np-z-20 np-overflow-hidden'>
                        <div className='np-w-full np-h-full np-flex np-items-center np-justify-center np-flex-col'>
                            <div className='np-w-full np-relative' style={{ height: `${(s + 2) * 2}px` }}>
                                {positions.map((n, i) => <div
                                    key={`${i}-grip-knockout`}
                                    className='np-absolute np-rounded-full np-bg-light'
                                    style={getGripStyle(n, s + 2)}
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
            <div className='np-w-full np-h-4 -np-mt-1 np-px-2'>
                <div className='np-w-full np-h-full np-px-px'>
                    <div className='np-w-full np-h-full np-relative'>
                        {internalGrips.map((grip, i) => <div key={`grip-${i}`} className='np-w-4 np-h-4 np-absolute np-rounded-full np-border-dark np-border-2' style={{ left: `${grip.position * 100}%`, top: 0, transform: `translateX(-${8}px)` }} />)}
                    </div>
                </div>
            </div>
            <div className="np-w-full np-p-2 np-flex np-items-center np-justify-end">
                <div className="np-w-6 np-h-6 np-flex np-items-center np-justify-center np-rounded-full np-border-2 np-border-dark hover:np-bg-grey hover:np-cursor-pointer" onClick={onClose}>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke={COLORS.DARK} className="np-size-4">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" vectorEffect="non-scaling-stroke" />
                    </svg>
                </div>
            </div>
        </div >
    )
}
