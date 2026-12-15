import React, { useCallback, useEffect, useRef, useState } from 'react'
import { shallow } from 'zustand/shallow'
import { useDispatch, useStore } from '@/store'
import { useIsEditable } from '@/hooks/useIsEditable'
import { saveDocument } from '@/store/utils/saveDocument'

export const DocumentSelection = () => {
    const { apply } = useDispatch()

    const isEditable = useIsEditable()

    const selectedGroupIds = useStore((state) => state.registry.selection.groups, shallow)

    const [groupIds, setGroupIds] = useState(selectedGroupIds)
    useEffect(() => {
        if (selectedGroupIds.length > 0) {
            setGroupIds(selectedGroupIds)
        }
    }, [selectedGroupIds])

    // Only show one group for now
    const groupId = groupIds.length === 1 ? groupIds[0] : null

    const groupLabel = useStore((state) => (groupId ? state.document.groups[groupId]?.label : undefined) ?? '')
    const groupDescription = useStore((state) => (groupId ? state.document.groups[groupId]?.description : undefined) ?? '')

    const [internalLabel, setInternalLabel] = useState(groupLabel)
    useEffect(() => {
        setInternalLabel(groupLabel)
    }, [groupId, groupLabel])

    const [internalDescription, setInternalDescription] = useState(groupDescription)
    useEffect(() => {
        setInternalDescription(groupDescription)
    }, [groupId, groupDescription])

    const labelChangedRef = useRef(false)
    const pendingDescriptionRef = useRef<{ id: string, value: string } | null>(null)
    const pendingLabelIdRef = useRef<string | null>(null)

    const handleLabelChange = useCallback((id: string, e: React.ChangeEvent<HTMLInputElement>) => {
        const nextLabel = e.currentTarget.value

        setInternalLabel(nextLabel)
        labelChangedRef.current = true
        pendingLabelIdRef.current = id

        apply((state) => {
            const group = state.document.groups[id]

            if (!group) {
                console.log(`🐍 Could not find group ${id} to rename`)
                return
            }

            group.label = nextLabel
        })
    }, [apply])

    const handleDescriptionChange = useCallback((id: string, e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const nextDescription = e.currentTarget.value

        setInternalDescription(nextDescription)
        pendingDescriptionRef.current = { id, value: nextDescription }
    }, [])

    const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        e.stopPropagation()
        e.nativeEvent.stopImmediatePropagation()
    }, [])

    const handleLabelKeyUp = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key.toLowerCase() === 'enter') {
            e.currentTarget.blur()
        }
    }, [])

    const handleFocus = useCallback((e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        e.currentTarget.select()
    }, [])

    const handleLabelFocus = useCallback((e: React.FocusEvent<HTMLInputElement>) => {
        labelChangedRef.current = false
        e.currentTarget.select()
    }, [])

    const handleLabelBlur = useCallback((id: string, e: React.FocusEvent<HTMLInputElement>) => {
        e.currentTarget.scroll(0, 0)

        pendingLabelIdRef.current = null

        if (!labelChangedRef.current) {
            return
        }

        apply((state) => {
            const group = state.document.groups[id]

            if (!group) {
                console.log(`🐍 Could not find group ${id} to rename`)
                return
            }

            saveDocument(state)
        })
    }, [apply])

    const handleDescriptionBlur = useCallback((id: string, e: React.FocusEvent<HTMLTextAreaElement>) => {
        const nextDescription = e.currentTarget.value

        pendingDescriptionRef.current = null

        apply((state) => {
            const group = state.document.groups[id]

            if (!group) {
                console.log(`🐍 Could not find group ${id} to describe`)
                return
            }

            if (group.description === nextDescription) {
                return
            }

            group.description = nextDescription
            saveDocument(state)
        })
    }, [apply])

    const savePendingEdits = useCallback(() => {
        const pendingDescription = pendingDescriptionRef.current
        const pendingLabelId = pendingLabelIdRef.current

        pendingDescriptionRef.current = null
        pendingLabelIdRef.current = null

        if (!pendingDescription && !pendingLabelId) {
            return
        }

        apply((state) => {
            const described = pendingDescription ? state.document.groups[pendingDescription.id] : undefined

            if (described && pendingDescription && described.description !== pendingDescription.value) {
                described.description = pendingDescription.value
            }

            saveDocument(state)
        })
    }, [apply])

    useEffect(() => {
        savePendingEdits()
    }, [groupId, savePendingEdits])

    if (groupIds.length === 0) {
        return null
    }

    return (
        <div className="np-w-full np-h-full np-flex np-flex-col np-items-center np-pt-1 np-pb-2 np-pl-2 np-pr-2">
            <p className="np-w-full np-h-6 np-mb-1 np-pl-1.5 np-flex np-items-center np-text-xs np-text-dark np-font-panel np-font-[800] np-select-none">
                {groupIds.length} {groupIds.length === 1 ? 'group' : 'groups'} selected
            </p>
            {groupId ? (<>
                <input
                    className={`${isEditable ? 'hover:np-bg-grey' : ''} np-w-full np-h-6 np-mb-1 np-pl-1.5 np-pt-0.5 np-rounded-sm np-text-sm np-text-dark np-font-panel np-font-[800] focus:np-outline-none`}
                    value={internalLabel}
                    placeholder="Name"
                    disabled={!isEditable}
                    onChange={(e) => handleLabelChange(groupId, e)}
                    onKeyDown={handleKeyDown}
                    onKeyUp={handleLabelKeyUp}
                    onFocus={handleLabelFocus}
                    onBlur={(e) => handleLabelBlur(groupId, e)}
                />
                <textarea
                    className={`${isEditable ? 'hover:np-bg-grey' : ''} np-w-full np-grow np-pl-1.5 np-pt-1 np-rounded-sm np-text-xs np-text-dark np-font-panel np-font-[800] focus:np-outline-none`}
                    style={{ resize: 'none' }}
                    value={internalDescription}
                    placeholder={isEditable ? 'Description' : 'No description'}
                    disabled={!isEditable}
                    onChange={(e) => handleDescriptionChange(groupId, e)}
                    onKeyDown={handleKeyDown}
                    onFocus={handleFocus}
                    onBlur={(e) => handleDescriptionBlur(groupId, e)}
                />
            </>) : null}
        </div>
    )
}
