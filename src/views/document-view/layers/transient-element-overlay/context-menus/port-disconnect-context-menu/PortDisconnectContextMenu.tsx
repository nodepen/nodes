import React, { useCallback } from 'react'
import { MenuBody, MenuButton } from '../../common'
import type { ContextMenu } from '../../types'
import type { PortDisconnectContextMenuContext } from '../../types/ContextMenuContext'
import { useDispatch } from '$'
import { PortTypeIcon } from '@/components/icons'
import { expireSolution } from '@/store/utils'
import { usePortConnections, type PortConnection } from '@/hooks'

type PortDisconnectContextMenuProps = {
    position: ContextMenu['position']
    context: PortDisconnectContextMenuContext
}

export const PortDisconnectContextMenu = ({ position, context }: PortDisconnectContextMenuProps) => {
    const { nodeInstanceId, portInstanceId, direction } = context

    const { apply, clearInterface } = useDispatch()

    const connections = usePortConnections(nodeInstanceId, portInstanceId, direction)

    const handleDisconnect = useCallback(({ input, output }: PortConnection) => {
        apply((state) => {
            const node = state.document.nodes[input.nodeInstanceId]
            const sources = node?.sources[input.portInstanceId]

            if (!sources) {
                return
            }

            node.sources[input.portInstanceId] = sources.filter(
                (source) => !(source.nodeInstanceId === output.nodeInstanceId && source.portInstanceId === output.portInstanceId)
            )

            expireSolution(state)
        })

        clearInterface()
    }, [apply, clearInterface])

    if (connections.length === 0) {
        return (
            <MenuBody position={position} animate={false}>
                <div className="np-w-full np-h-8 np-pl-[6px] np-flex np-items-center np-cursor-default">
                    <p className="np-font-sans np-font-medium np-text-dark np-text-sm -np-translate-y-px np-whitespace-nowrap">
                        No connections
                    </p>
                </div>
            </MenuBody>
        )
    }

    return (
        <MenuBody position={position} animate={false}>
            {connections.map((connection) => {
                const { nodeInstanceId, portInstanceId } = direction === 'input' ? connection.output : connection.input
                return (
                    <MenuButton
                        key={`port-disconnect-${nodeInstanceId}-${portInstanceId}`}
                        icon={<PortTypeIcon typeName={connection.meta.typeName} />}
                        label={connection.meta.label}
                        action={() => handleDisconnect(connection)}
                    />
                )
            })}
        </MenuBody>
    )
}
