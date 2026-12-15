import { COLORS } from '@/constants'
import { CircleButton } from '@/components/layout/CircleButton'
import type React from 'react'

type Props = React.PropsWithChildren<{
    isOpen: boolean
    icon: React.ReactNode
    label: string
    tooltip?: string
    height: number
    width?: number
    immediate?: boolean
    onOpen: () => void
    onClose: () => void
}>

const BUTTON_SIZE = 32
const HEADER_HEIGHT = 32
const OPEN_INSET_X = 8
const OPEN_INSET_Y = 2

export const SidebarPanel = ({ children, ...props }: Props) => {
    const {
        isOpen,
        icon,
        label,
        tooltip = label,
        width = 272,
        height,
        immediate = false,
        onOpen,
        onClose
    } = props

    // Each class list is written out whole below, so tailwind finds it in the source.
    const transition = (properties: string) => immediate ? 'np-transition-none' : `${properties} np-duration-300 np-ease-out`

    const handleClickIcon = () => {
        if (isOpen) {
            onClose()
        } else {
            onOpen()
        }
    }

    return (
        <div
            className={`${isOpen ? 'np-rounded-md' : 'np-rounded-[16px]'} np-relative np-shrink-0 np-mb-2 np-bg-light np-shadow-main np-overflow-hidden np-pointer-events-auto ${transition('np-transition-[width,height,border-radius,margin]')}`}
            style={{
                width: `${isOpen ? width : BUTTON_SIZE}px`,
                height: `${isOpen ? height : BUTTON_SIZE}px`,
                marginLeft: `${isOpen ? -OPEN_INSET_X : 0}px`,
                marginTop: `${isOpen ? -OPEN_INSET_Y : 0}px`
            }}
        >
            <div
                className={`np-absolute np-left-0 np-flex np-flex-col ${transition('np-transition-[top]')}`}
                style={{ width: `${width}px`, height: `${height}px`, top: `${isOpen ? 0 : -OPEN_INSET_Y}px`, paddingTop: `${OPEN_INSET_Y}px` }}
            >
                <div
                    className={`np-w-full np-shrink-0 np-flex np-items-center np-justify-start ${transition('np-transition-[padding]')}`}
                    style={{ height: `${HEADER_HEIGHT}px`, paddingLeft: `${isOpen ? OPEN_INSET_X : 0}px` }}
                >
                    <CircleButton size='sm' tooltip={isOpen ? '' : tooltip} tooltipDirection='right' tooltipAnchor='left' tooltipGap={9} onClick={handleClickIcon}>
                        {icon}
                    </CircleButton>
                    <div aria-hidden={!isOpen} className='np-grow np-flex np-items-center'>
                        <p className='np-ml-2 np-flex-grow np-text-[13px] np-text-dark np-font-panel np-font-[800] np-leading-tight np-translate-y-px np-select-none'>
                            {label}
                        </p>
                        <div className='np-w-6 np-h-6 np-mr-2 np-flex np-justify-center np-items-center np-rounded-full hover:np-bg-grey hover:np-cursor-pointer' onClick={onClose}>
                            <svg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' strokeWidth={2} stroke={COLORS.DARK} className='np-size-4'>
                                <path strokeLinecap='round' strokeLinejoin='round' d='M6 18 18 6M6 6l12 12' vectorEffect='non-scaling-stroke' />
                            </svg>
                        </div>
                    </div>
                </div>
                <div aria-hidden={!isOpen} className='np-w-full np-min-h-0 np-grow np-p-0.5 np-pt-0'>
                    <div className='np-w-full np-h-full np-rounded-sm np-overflow-hidden'>
                        {children}
                    </div>
                </div>
            </div>
        </div>
    )
}
