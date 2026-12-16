import type * as NodePen from '@/types'

export const isLiveCluster = (cluster: NodePen.DocumentCluster | null | undefined): boolean => {
    return !!cluster?.ref && cluster.ref.versionId === null
}

