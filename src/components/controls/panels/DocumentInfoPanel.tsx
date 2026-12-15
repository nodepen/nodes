import React, { useCallback, useEffect, useRef, useState } from 'react'
import { COLORS } from '@/constants'
import { useDispatch, useStore } from '@/store'
import { useIsEditable } from '@/hooks/useIsEditable'
import { saveDocument } from '@/store/utils/saveDocument'

export const DocumentInfoIcon = ({ className = 'np-size-4' }: { className?: string }) => (
    <svg aria-hidden="true" fill="none" strokeWidth={2} stroke={COLORS.DARK} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className={className}>
        <path d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
)

export const MAX_DOCUMENT_DESCRIPTION_LENGTH = 2000

export const DocumentInfoPanel = () => {
    const { apply } = useDispatch()

    const isEditable = useIsEditable()

    const description = useStore((state) => state.document.meta.description ?? '')

    const [internalDescription, setInternalDescription] = useState(description)
    useEffect(() => {
        setInternalDescription(description)
    }, [description])

    const pendingDescriptionRef = useRef<string | null>(null)

    const commitDescription = useCallback((nextDescription: string) => {
        apply((state) => {
            if ((state.document.meta.description ?? '') === nextDescription) {
                return
            }

            state.document.meta.description = nextDescription
            saveDocument(state)
        })
    }, [apply])

    useEffect(() => () => {
        if (pendingDescriptionRef.current !== null) {
            commitDescription(pendingDescriptionRef.current)
        }
    }, [commitDescription])

    const handleChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setInternalDescription(e.currentTarget.value)
        pendingDescriptionRef.current = e.currentTarget.value
    }, [])

    const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        e.stopPropagation()
        e.nativeEvent.stopImmediatePropagation()
    }, [])

    const handleBlur = useCallback((e: React.FocusEvent<HTMLTextAreaElement>) => {
        pendingDescriptionRef.current = null
        commitDescription(e.currentTarget.value)
    }, [commitDescription])

    return (
        <div className="np-w-full np-h-full np-hidden md:np-flex np-flex-col np-items-center np-pt-1 np-pb-2 np-pl-2 np-pr-2">
            <textarea
                className={`${isEditable ? 'hover:np-bg-grey' : ''} np-w-full np-grow np-pl-1.5 np-pt-1 np-rounded-sm np-text-xs np-text-dark np-font-panel np-font-[800] focus:np-outline-none`}
                style={{ resize: 'none' }}
                value={internalDescription}
                placeholder={isEditable ? 'Script description' : 'No description'}
                maxLength={MAX_DOCUMENT_DESCRIPTION_LENGTH}
                disabled={!isEditable}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                onBlur={handleBlur}
            />
        </div>
    )
}
