import type * as NodePen from '@/types'

export const getLanguageLabel = (language: NodePen.DocumentLanguage): string => {
    switch (language) {
        case 'gh':
            return 'GH1'
        case 'ghz':
            return 'GH2'
    }
}
