import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { shallow } from 'zustand/shallow'
import { Layer } from '@/views/common'
import { useCallbacks, useDispatch, useStore } from '$'
import {
    DocumentInfoControl,
} from './panels'
import ActiveUserControl from './users/ActiveUserControl'
import DocumentToolsControl from './tools/DocumentToolsControl'
import ActiveDocumentControl from './document/ActiveDocumentControl'
import HelpButton from './HelpButton'
import { COLORS } from '@/constants'
import { CircleButton } from '../layout/CircleButton'
import { expireSolution } from '@/store/utils'
import { ExpandablePanel } from './common/ExpandablePanel'
import { SidebarPanel } from './common/SidebarPanel'
import { TemplateLibrary } from './template-library/TemplateLibrary'
import { ParameterLibrary } from './template-library/ParameterLibrary'
import { DocumentControls } from './document/DocumentControls'
import { DocumentSelection } from './selection/DocumentSelection'
import SessionUsers from './presence/SessionUsers'
import { clamp } from '@/utils/numerics'
import { useIsEditable } from '@/hooks/useIsEditable'
import { useFlag } from '@/hooks/useFlag'
import { useFeatureFlag } from '@/hooks/useFeatureFlag'
import { AgentPanel } from './panels/AgentPanel'
import { TestsIcon, TestsPanel } from './panels/TestsPanel'
import { DocumentInfoIcon, DocumentInfoPanel } from './panels/DocumentInfoPanel'

const ControlsContainer = (): React.ReactElement | null => {
    const { apply } = useDispatch()

    const hideInterface = useFlag('hideInterface')

    const hideControls = useFlag('hideControls')
    const hideControlsRunButton = useFlag('hideControlsRunButton')
    const defaultOpenControls = useFlag('defaultOpenControls')

    const enableDocumentControls = useFeatureFlag('enableDocumentControls')
    const enableShareButton = useFeatureFlag('enableShareButton')
    const enableFeedbackButton = useFeatureFlag('enableFeedbackButton')
    const enableProfileButton = useFeatureFlag('enableProfileButton')
    const enableSignUpButton = useFeatureFlag('enableSignUpButton')
    const enableAgentButton = useFeatureFlag('enableAgentButton')
    const enableUnitTests = useFeatureFlag('enableUnitTests')
    const enableInfo = useFeatureFlag('enableInfo')

    const isEditable = useIsEditable()

    const { onClickHome, onClickProfile, onClickSignUp, onClickFeedback } = useCallbacks()

    const handleClickHome = () => {
        onClickHome?.(useStore.getState())
    }

    const handleClickProfile = () => {
        onClickProfile?.(useStore.getState())
    }

    const handleClickSignUp = () => {
        onClickSignUp?.(useStore.getState())
    }

    const handleClickFeedback = () => {
        onClickFeedback?.(useStore.getState())
    }

    const documentLanguage = useStore((state) => state.document.meta.language)

    const showComponentLibraryPanel = useStore((state) => state.ui.sidebar.isComponentLibraryOpen)
    const [componentLibraryPosition, setComponentLibraryPosition] = useState<[number, number]>([0, 0])
    const handleClickComponentLibrary = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
        const { pageX, pageY } = e
        setComponentLibraryPosition([pageX, pageY])
        apply((state) => {
            state.ui.sidebar.isComponentLibraryOpen = true
        })
    }, [])
    const componentLibraryButtonRef = useRef<SVGSVGElement>(null)
    useLayoutEffect(() => {
        const el = componentLibraryButtonRef.current
        if (!el) {
            return
        }
        const { left, width, top, height } = el.getBoundingClientRect()
        setComponentLibraryPosition([left + width / 2, top + height / 2])
    }, [])

    const showParameterLibraryPanel = useStore((state) => state.ui.sidebar.isParameterLibraryOpen)
    const [parameterLibraryPosition, setParameterLibraryPosition] = useState<[number, number]>([0, 0])
    const handleClickParameterLibrary = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
        const { pageX, pageY } = e
        setParameterLibraryPosition([pageX, pageY])
        apply((state) => {
            state.ui.sidebar.isParameterLibraryOpen = true
        })
    }, [])
    const parameterLibraryButtonRef = useRef<SVGSVGElement>(null)
    useLayoutEffect(() => {
        const el = parameterLibraryButtonRef.current
        if (!el) {
            return
        }
        const { left, width, top, height } = el.getBoundingClientRect()
        setParameterLibraryPosition([left + width / 2, top + height / 2])
    }, [])

    const showDocumentControlsPanel = useStore((state) => state.ui.sidebar.isDocumentControlsOpen)
    const handleOpenDocumentControls = useCallback(() => {
        apply((state) => {
            state.ui.sidebar.isDocumentControlsOpen = true
        })
    }, [apply])
    const handleCloseDocumentControls = useCallback(() => {
        apply((state) => {
            state.ui.sidebar.isDocumentControlsOpen = false
        })
    }, [apply])
    useLayoutEffect(() => {
        if (defaultOpenControls) {
            apply((state) => {
                state.ui.sidebar.isDocumentControlsOpen = true
                state.ui.sidebar.isDocumentInfoOpen = enableInfo
            })
        }
    }, [defaultOpenControls, enableInfo])
    const documentControlsHeight = useStore((state) => {
        const inputCount = Object.keys(state.document.controls.input ?? {}).length
        const outputCount = Object.keys(state.document.controls.output ?? {}).length
        const hasControls = inputCount > 0 || outputCount > 0

        const dividerHeight = inputCount > 0 && outputCount > 0 ? 10 : 0

        const rowsHeight = hasControls
            ? (clamp(inputCount, 0, 6) * 46) + dividerHeight + (clamp(outputCount, 0, 6) * 46)
            : 46

        return 4 + 32 + 8 + rowsHeight + 8 + ((hasControls && !hideControlsRunButton) ? 32 : 0)
    })

    const showDocumentInfoPanel = useStore((state) => state.ui.sidebar.isDocumentInfoOpen)
    const handleOpenDocumentInfo = useCallback(() => {
        apply((state) => {
            state.ui.sidebar.isDocumentInfoOpen = true
        })
    }, [apply])
    const handleCloseDocumentInfo = useCallback(() => {
        apply((state) => {
            state.ui.sidebar.isDocumentInfoOpen = false
        })
    }, [apply])
    const documentInfoPanelHeight = 240

    const isGroupSelected = useStore((state) => state.registry.selection.groups.length > 0)
    const wasGroupSelected = useRef(isGroupSelected)

    const isInfoPanelOpen = showDocumentInfoPanel || isGroupSelected
    const isInfoPanelImmediate = wasGroupSelected.current !== isGroupSelected

    useEffect(() => {
        wasGroupSelected.current = isGroupSelected
    }, [isGroupSelected])

    const handleCloseInfoPanel = useCallback(() => {
        apply((state) => {
            state.registry.selection.groups = []
            state.ui.sidebar.isDocumentInfoOpen = false
        })
    }, [apply])

    const showTestsPanel = useStore((state) => state.ui.sidebar.isTestsOpen)
    const handleOpenTests = useCallback(() => {
        apply((state) => {
            state.ui.sidebar.isTestsOpen = true
        })
    }, [apply])
    const handleCloseTests = useCallback(() => {
        apply((state) => {
            state.ui.sidebar.isTestsOpen = false
        })
    }, [apply])
    const testsPanelHeight = 300

    const showAgentPanel = useStore((state) => state.ui.sidebar.isAgentOpen)
    const [agentPanelPosition, setAgentPanelPosition] = useState<[number, number]>([0, 0])
    const handleClickAgentButton = useCallback(() => {
        apply((state) => {
            state.ui.sidebar.isAgentOpen = true
        })
    }, [])
    useLayoutEffect(() => {
        const el = document.documentElement
        const { clientWidth, clientHeight } = el
        const padding = 40
        setAgentPanelPosition([clientWidth - padding, clientHeight - padding])
    }, [])

    const statusMessages = useStore((state) => {
        const { document, model } = state.solution.messages ?? {}
        return [document, model].filter((message) => !!message)
    }, shallow)
    const [activeStatusMessage, setActiveStatusMessage] = useState<string | null>(null)

    const statusColors = {
        'ok': COLORS.GREEN,
        'idle': COLORS.GREY,
        'pending': COLORS.WARN,
        'error': COLORS.ERROR
    }

    const showDocumentControlsButton = enableDocumentControls || !hideControls

    if (hideInterface) {
        return null
    }

    return (
        <Layer id="np-controls-layer" z={90}>
            <div className="np-w-full np-h-full np-relative">
                <div className='np-w-full np-h-full np-absolute np-z-50 np-top-0 np-left-0'>
                    <div className='np-invisible md:np-visible np-w-full np-h-full np-relative'>
                        <ExpandablePanel isOpen={showComponentLibraryPanel} from={componentLibraryPosition} height={220} bottom={38}>
                            <TemplateLibrary />
                        </ExpandablePanel>
                        <ExpandablePanel isOpen={showParameterLibraryPanel} from={parameterLibraryPosition} height={260} bottom={38}>
                            <ParameterLibrary />
                        </ExpandablePanel>
                        <ExpandablePanel isOpen={showAgentPanel} from={agentPanelPosition} height={400} width={300} bottom={38} side='right'>
                            <AgentPanel />
                        </ExpandablePanel>
                    </div>
                </div>
                <div className='np-w-full np-h-full np-overflow-hidden np-absolute np-flex np-flex-col np-justify-start np-items-center np-pointer-events-none np-z-40'>
                    <div className='np-w-full np-pt-3 md:np-pt-9 np-pl-3 md:np-pl-9 np-pr-3 md:np-pr-9 np-flex np-justify-between np-items-center'>
                        <div className='np-flex np-grow md:np-grow-0 np-items-center'>
                            {/* <div className='np-mr-1 np-bg-light np-rounded-tl-[32px] np-rounded-bl-[32px] np-rounded-tr-md np-rounded-br-md np-shadow-main'>
                                <CircleButton size="lg" onClick={handleClickHome}>
                                    <svg aria-hidden="true" fill="none" strokeWidth={2} stroke={COLORS.DARK} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className='np-size-6'>
                                        <path d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                                    </svg>
                                </CircleButton>
                            </div> */}
                            <ActiveDocumentControl />
                            {enableProfileButton ? (<div className='np-flex md:np-hidden np-items-center np-ml-1 np-gap-1'>
                                <CircleButton size="lg" shadow onClick={handleClickProfile}>
                                    <svg data-slot="icon" aria-hidden="true" fill="none" stroke-width={2} stroke={COLORS.DARK} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="np-size-6">
                                        <path d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                                    </svg>
                                </CircleButton>
                            </div>) : null}
                        </div>
                        <div className='np-hidden md:np-flex np-items-center'>
                            {documentLanguage === 'ghz' ? (
                                <div className='np-rounded-full np-p-1.5 np-bg-pale np-flex np-items-center'>
                                    <svg aria-hidden="true" fill={COLORS.DARKGREEN} viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" className='np-mr-1 np-size-4'>
                                        <path d="M11.983 1.364a.75.75 0 0 0-1.281.78c.096.158.184.321.264.489a5.48 5.48 0 0 1-.713.386A2.993 2.993 0 0 0 8 2c-.898 0-1.703.394-2.253 1.02a5.485 5.485 0 0 1-.713-.387c.08-.168.168-.33.264-.489a.75.75 0 1 0-1.28-.78c-.245.401-.45.83-.61 1.278a.75.75 0 0 0 .239.84 7 7 0 0 0 1.422.876A3.01 3.01 0 0 0 5 5c0 .126.072.24.183.3.386.205.796.37 1.227.487-.126.165-.227.35-.297.549A10.418 10.418 0 0 1 3.51 5.5a10.686 10.686 0 0 1-.008-.733.75.75 0 0 0-1.5-.033 12.222 12.222 0 0 0 .041 1.31.75.75 0 0 0 .4.6A11.922 11.922 0 0 0 6.199 7.87c.04.084.088.166.14.243l-.214.031-.027.005c-1.299.207-2.529.622-3.654 1.211a.75.75 0 0 0-.4.6 12.148 12.148 0 0 0 .197 3.443.75.75 0 0 0 1.47-.299 10.551 10.551 0 0 1-.2-2.6c.352-.167.714-.314 1.085-.441-.063.3-.096.614-.096.936 0 2.21 1.567 4 3.5 4s3.5-1.79 3.5-4c0-.322-.034-.636-.097-.937.372.128.734.275 1.085.442a10.703 10.703 0 0 1-.199 2.6.75.75 0 1 0 1.47.3 12.049 12.049 0 0 0 .197-3.443.75.75 0 0 0-.4-.6 11.921 11.921 0 0 0-3.671-1.215l-.011-.002a11.95 11.95 0 0 0-.213-.03c.052-.078.1-.16.14-.244 1.336-.202 2.6-.623 3.755-1.227a.75.75 0 0 0 .4-.6 12.178 12.178 0 0 0 .041-1.31.75.75 0 0 0-1.5.033 11.061 11.061 0 0 1-.008.733c-.815.386-1.688.67-2.602.836-.07-.2-.17-.384-.297-.55.43-.117.842-.282 1.228-.488A.34.34 0 0 0 11 5c0-.22-.024-.435-.069-.642a7 7 0 0 0 1.422-.876.75.75 0 0 0 .24-.84 6.97 6.97 0 0 0-.61-1.278Z" />
                                    </svg>
                                    <p className='np-text-xs np-text-darkgreen np-font-panel np-font-[800] np-pr-2 np-translate-y-px'>GH2 Beta</p>
                                </div>
                            ) : null}
                            {enableFeedbackButton ? (<div className={`${enableShareButton ? '' : 'np-mr-2'} np-ml-2 np-p-0.5 np-rounded-full np-bg-light np-shadow-main np-z-10 np-pointer-events-auto`}>
                                <div className='np-h-6 np-p-0.5 np-flex np-items-center np-justify-center np-rounded-full np-border-2 np-border-dark np-overflow-hidden np-group hover:np-cursor-pointer' onClick={handleClickFeedback}>
                                    <div className='np-h-full np-flex np-items-center np-justify-center np-rounded-full group-hover:np-bg-grey'>
                                        <svg aria-hidden="true" fill={COLORS.DARK} viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" className='np-w-4 np-h-4 np-ml-1 np-mr-1'>
                                            <path d="M2 6.342a3.375 3.375 0 0 1 6-2.088 3.375 3.375 0 0 1 5.997 2.26c-.063 2.134-1.618 3.76-2.955 4.784a14.437 14.437 0 0 1-2.676 1.61c-.02.01-.038.017-.05.022l-.014.006-.004.002h-.002a.75.75 0 0 1-.592.001h-.002l-.004-.003-.015-.006a5.528 5.528 0 0 1-.232-.107 14.395 14.395 0 0 1-2.535-1.557C3.564 10.22 1.999 8.558 1.999 6.38L2 6.342Z" />
                                        </svg>
                                        <p className='np-text-xs np-text-dark np-font-panel np-font-[800] np-pr-2 np-translate-y-px'>Feedback</p>
                                    </div>
                                </div>
                            </div>) : null}
                            {enableShareButton ? (<div className='np-ml-2 np-mr-2 np-p-0.5 np-rounded-full np-bg-light np-shadow-main np-z-10 np-pointer-events-auto'>
                                <div className='np-h-6 np-p-0.5 np-flex np-items-center np-justify-center np-rounded-full np-border-2 np-border-dark np-overflow-hidden np-group hover:np-cursor-pointer' onClick={() => useStore.getState().callbacks?.onClickShare?.(useStore.getState())}>
                                    <div className='np-h-full np-flex np-items-center np-justify-center np-rounded-full group-hover:np-bg-grey'>
                                        <svg aria-hidden="true" fill={COLORS.DARK} viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" className='np-w-4 np-h-4 np-ml-1 np-mr-1'>
                                            <path d="M2.87 2.298a.75.75 0 0 0-.812 1.021L3.39 6.624a1 1 0 0 0 .928.626H8.25a.75.75 0 0 1 0 1.5H4.318a1 1 0 0 0-.927.626l-1.333 3.305a.75.75 0 0 0 .811 1.022 24.89 24.89 0 0 0 11.668-5.115.75.75 0 0 0 0-1.175A24.89 24.89 0 0 0 2.869 2.298Z" />
                                        </svg>
                                        <p className='np-text-xs np-text-dark np-font-panel np-font-[800] np-pr-2 np-translate-y-px'>Share</p>
                                    </div>
                                </div>
                            </div>) : null}
                            {enableSignUpButton ? (<>
                                <div className='np-rounded-full np-p-1.5 np-bg-pale flex'>
                                    <p className='np-text-xs np-text-darkgreen np-font-panel np-font-[800] np-pr-2 np-translate-y-px'>Create a free account to download or edit!</p>
                                    <svg aria-hidden="true" fill="none" strokeWidth={2} stroke={COLORS.DARKGREEN} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className='np-ml-1 np-size-4'>
                                        <path d="M17.25 8.25 21 12m0 0-3.75 3.75M21 12H3" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                                    </svg>
                                </div>
                                <div className='np-ml-2 np-mr-2 np-p-0.5 np-rounded-full np-bg-light np-shadow-main np-z-10 np-pointer-events-auto'>
                                    <div className='np-h-6 np-p-0.5 np-flex np-items-center np-justify-center np-rounded-full np-border-2 np-border-dark np-overflow-hidden np-group hover:np-cursor-pointer' onClick={handleClickSignUp}>
                                        <div className='np-h-full np-flex np-items-center np-justify-center np-rounded-full group-hover:np-bg-grey'>
                                            <svg aria-hidden="true" fill={COLORS.DARK} viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" className='np-w-4 np-h-4 np-ml-1 np-mr-1'>
                                                <path clipRule="evenodd" d="M15 8A7 7 0 1 1 1 8a7 7 0 0 1 14 0Zm-5-2a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM8 9c-1.825 0-3.422.977-4.295 2.437A5.49 5.49 0 0 0 8 13.5a5.49 5.49 0 0 0 4.294-2.063A4.997 4.997 0 0 0 8 9Z" fillRule="evenodd" />
                                            </svg>
                                            <p className='np-text-xs np-text-dark np-font-panel np-font-[800] np-pr-2 np-translate-y-px'>Sign up</p>
                                        </div>
                                    </div>
                                </div>
                            </>) : null}
                            {enableProfileButton ? <SessionUsers /> : null}
                        </div>
                    </div>
                    <div className='np-w-full np-flex-grow np-flex np-flex-col np-justify-end md:np-justify-start'>
                        <div className='np-w-full np-pl-11 np-pt-4 np-hidden md:np-flex np-flex-col np-items-start'>
                            {enableInfo ? (
                                <SidebarPanel
                                    isOpen={isInfoPanelOpen}
                                    icon={<DocumentInfoIcon />}
                                    label='Info'
                                    height={documentInfoPanelHeight}
                                    immediate={isInfoPanelImmediate}
                                    onOpen={handleOpenDocumentInfo}
                                    onClose={isGroupSelected ? handleCloseInfoPanel : handleCloseDocumentInfo}
                                >
                                    {isGroupSelected ? <DocumentSelection /> : <DocumentInfoPanel />}
                                </SidebarPanel>
                            ) : null}
                            {showDocumentControlsButton ? (
                                <SidebarPanel
                                    isOpen={showDocumentControlsPanel}
                                    icon={(
                                        <svg aria-hidden="true" fill="none" strokeWidth={2} stroke={COLORS.DARK} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className='np-size-4'>
                                            <path d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                                        </svg>
                                    )}
                                    label='Script Controls'
                                    tooltip='Controls'
                                    height={documentControlsHeight}
                                    onOpen={handleOpenDocumentControls}
                                    onClose={handleCloseDocumentControls}
                                >
                                    <DocumentControls hideHeader />
                                </SidebarPanel>
                            ) : null}
                            {enableUnitTests ? (
                                <SidebarPanel
                                    isOpen={showTestsPanel}
                                    icon={<TestsIcon />}
                                    label='Unit Tests'
                                    height={testsPanelHeight}
                                    onOpen={handleOpenTests}
                                    onClose={handleCloseTests}
                                >
                                    <TestsPanel />
                                </SidebarPanel>
                            ) : null}
                        </div>
                        {/* <div className='np-w-full np-p-3 np-pb-4 np-inline md:np-hidden'>
                            <div className='np-w-full np-h-32 np-rounded-md np-bg-light np-shadow-main'>
                                <DocumentControls hideHeader />
                            </div>
                        </div> */}
                    </div>
                </div>
                <div className="np-w-full np-h-full np-overflow-hidden np-absolute np-flex np-flex-col np-justify-end np-items-center np-pointer-events-none np-z-40">
                    <div className='np-w-full np-pb-4 np-pl-3 np-pr-3 np-hidden md:np-grid np-grid-cols-3'>
                        <div className='np-w-full np-h-full np-flex np-flex-grow np-justify-start np-items-center'>
                            {isEditable ? (<div className='np-p-8 np-flex np-items-center np-gap-1'>
                                <CircleButton shadow tooltip='Component Library' onClick={handleClickComponentLibrary} >
                                    <svg ref={componentLibraryButtonRef} aria-hidden="true" fill="none" strokeWidth={2} stroke={COLORS.DARK} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className='np-size-6 np-mb-0.5'>
                                        <path d="M5.25 11.75A2.25 2.25 0 0 1 7.5 9.5h9a2.25 2.25 0 0 1 2.25 2.25v4.5a2.25 2.25 0 0 1-2.25 2.25h-9a2.25 2.25 0 0 1-2.25-2.25v-4.5Z" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                                        <path d="M5.25 9.75A2.25 2.25 0 0 1 7.5 7.5h9a2.25 2.25 0 0 1 2.25 2.25v4.5a2.25 2.25 0 0 1-2.25 2.25h-9a2.25 2.25 0 0 1-2.25-2.25v-4.5Z" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" fill={COLORS.LIGHT} />
                                    </svg>
                                </CircleButton>
                                <CircleButton shadow tooltip='Param Library' onClick={handleClickParameterLibrary}>
                                    <svg ref={parameterLibraryButtonRef} aria-hidden="true" fill="none" strokeWidth={2} stroke={COLORS.DARK} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className='np-size-5 np-mb-0.5'>
                                        <path d="M9.443 7.072 L14.557 7.072 A2.5 2.5 0 0 1 16.722 8.322 L19.278 12.75 A2.5 2.5 0 0 1 19.278 15.25 L16.722 19.678 A2.5 2.5 0 0 1 14.557 20.928 L9.443 20.928 A2.5 2.5 0 0 1 7.278 19.678 L4.722 15.25 A2.5 2.5 0 0 1 4.722 12.75 L7.278 8.322 A2.5 2.5 0 0 1 9.443 7.072 Z" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                                        <path d="M9.443 5.072 L14.557 5.072 A2.5 2.5 0 0 1 16.722 6.322 L19.278 10.75 A2.5 2.5 0 0 1 19.278 13.25 L16.722 17.678 A2.5 2.5 0 0 1 14.557 18.928 L9.443 18.928 A2.5 2.5 0 0 1 7.278 17.678 L4.722 13.25 A2.5 2.5 0 0 1 4.722 10.75 L7.278 6.322 A2.5 2.5 0 0 1 9.443 5.072 Z" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" fill={COLORS.PALE} />
                                    </svg>
                                </CircleButton>
                            </div>) : null}
                            {/* <ActiveUserControl /> */}
                        </div>
                        <div className='np-w-full np-h-full np-flex np-flex-grow np-justify-center np-items-center'>
                            {/* <DocumentToolsControl /> */}
                        </div>
                        <div className='np-w-full np-h-full np-p-8 np-pb-4 np-mb-0.5 np-flex np-flex-grow np-justify-end np-items-center'>
                            {/* {isEditable ? (<div className='np-flex np-items-center np-justify-end np-z-20'>
                                <div className='np-h-8 np-flex np-items-center np-mr-0.5 np-rounded-full np-bg-pale'>
                                    {activeStatusMessage ? (<p className='np-text-xs np-pl-2 np-pr-2 np-font-panel np-font-[800] np-font-semibold np-text-dark'>
                                        {activeStatusMessage}
                                    </p>) : null}
                                </div>
                                <div className='np-rounded-full np-bg-light np-shadow-main np-flex np-items-center np-pointer-events-auto'>
                                    <div className='np-rounded-full np-h-full np-pl-2 np-pr-1 np-flex np-items-center np-justify-center np-gap-1'>
                                        {statusMessages.map((message, i) => (<div key={`status-${i}`} className='np-w-3 np-h-3 np-rounded-full' style={{ background: statusColors[message.status] }} onPointerEnter={() => setActiveStatusMessage(message.message)} onPointerLeave={() => setActiveStatusMessage(null)} />))}
                                    </div>
                                    <CircleButton tooltip='Settings' onClick={() => {
                                        useStore.getState().callbacks?.onClickSettings?.(useStore.getState())
                                    }}>
                                        <svg aria-hidden="true" fill="none" strokeWidth={2} stroke={COLORS.DARK} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className='np-size-5'>
                                            <path d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                                            <path d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                                        </svg>
                                    </CircleButton>
                                </div>
                            </div>) : null} */}
                            {/* <div className='np-flex np-flex-col np-pr-0.5'>
                                <div className='np-ml-2 np-mb-2 np-p-0.5 np-rounded-full np-bg-light np-shadow-main np-z-10 np-pointer-events-auto'>
                                    <div className='np-flex np-items-center np-justify-center np-rounded-full np-overflow-hidden'>
                                        <CircleButton>
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke={COLORS.DARK} className="np-w-4 np-h-4">
                                                <path d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 0 1 0 1.972l-11.54 6.347a1.125 1.125 0 0 1-1.667-.986V5.653Z" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                                            </svg>
                                        </CircleButton>
                                        <div className='np-ml-0.5 np-mr-0.5 np-h-3 np-w-12 np-rounded-full np-border-2 np-border-dark' />
                                        <div className='np-h-3 np-w-12 np-rounded-full np-border-2 np-border-dark' />
                                    </div>
                                </div>
                            </div> */}
                            {enableAgentButton ? <HelpButton onClick={handleClickAgentButton} isOpen={showAgentPanel} /> : null}
                        </div>
                    </div>
                </div>
            </div>
        </Layer>
    )
}

export default React.memo(ControlsContainer)
