import { COLORS } from '@/constants'

type IconProps = {
    className?: string
}

export const TrashIcon = ({ className = 'np-size-4' }: IconProps) => {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke={COLORS.DARK} className={className}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 7h15M9 7V4h6v3M6.5 7l1 13h9l1-13" vectorEffect="non-scaling-stroke" />
        </svg>
    )
}
