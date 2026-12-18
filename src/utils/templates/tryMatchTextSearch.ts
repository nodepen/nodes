import { COMPONENTS } from '@/constants'
import type * as NodePen from '@/types'
import { clamp } from '../numerics'

export type TemplateMatch =
    | {
        type: 'panel'
        templateId: string
        config: NodePen.PanelConfig
    }
    | {
        type: 'number-slider'
        templateId: string
        value: string
        config: NodePen.NumberSliderConfig
    }
    | {
        type: 'point'
        templateId: string
        value: [x: number, y: number, z: number]
    }
    | {
        type: 'addition' | 'subtraction' | 'multiplication' | 'division',
        templateId: string
        // The value to set as the "B" value
        value?: string
    }

const NUM = '(-?\\d+(?:\\.\\d+)?)'

const patterns = {
    panel: /"([^"]*)"?$/,
    // panel: /^"(.*)$/,
    panel2: /^\/\/(.*)$/,
    numberSliderValue: new RegExp(`${NUM}`),
    numberSliderMaximum: new RegExp(`^${NUM}(?:<|\\.\\.)${NUM}$`),
    numberSliderRange: new RegExp(`^${NUM}<${NUM}<${NUM}$`),
    addition: /^\+(-?\d+(\.\d+)?)?$/,
    subraction: /^\-(-?\d+(\.\d+)?)?$/,
    multiplication: /^\*(-?\d+(\.\d+)?)?$/,
    division: /^\/(-?\d+(\.\d+)?)?$/,
    point2d: new RegExp(`^${NUM},${NUM},?$`),
    point3d: new RegExp(`^${NUM},${NUM},${NUM}$`)
}

export const tryMatchTextSearch = (search: string, language: NodePen.DocumentLanguage = 'gh'): TemplateMatch | null => {
    const s = search.trim()

    let m: RegExpMatchArray | null

    if ((m = s.match(patterns.panel))) {
        const textContent = m[1]

        switch (language) {
            case 'gh': {
                return {
                    type: 'panel',
                    templateId: COMPONENTS.GH.PANEL,
                    config: {
                        textContent,
                        multilineData: false
                    }
                }
            }
            case 'ghz': {
                // Grasshopper 2's Panel holds no text: what says something is its Text Input.
                return {
                    type: 'panel',
                    templateId: COMPONENTS.GHZ.TEXT_INPUT,
                    config: {
                        textContent,
                        multilineData: false
                    }
                }
            }
        }
    }

    if ((m = s.match(patterns.panel2))) {
        const textContent = m[1]

        switch (language) {
            case 'gh': {
                return {
                    type: 'panel',
                    templateId: COMPONENTS.GH.PANEL,
                    config: {
                        textContent,
                        multilineData: false
                    }
                }
            }
            case 'ghz': {
                return {
                    type: 'panel',
                    templateId: COMPONENTS.GHZ.TEXT_INPUT,
                    config: {
                        textContent,
                        multilineData: false
                    }
                }
            }
        }
    }

    if ((m = s.match(patterns.point2d))) {
        const x = Number.parseFloat(m[1] ?? '0')
        const y = Number.parseFloat(m[2] ?? '0')

        switch (language) {
            case 'gh': {
                return {
                    type: 'point',
                    templateId: COMPONENTS.GH.POINT_PARAMETER,
                    value: [x, y, 0]
                }
            }
            case 'ghz': {
                // Not yet supported
            }
        }
    }

    if ((m = s.match(patterns.point3d))) {
        const x = Number.parseFloat(m[1] ?? '0')
        const y = Number.parseFloat(m[2] ?? '0')
        const z = Number.parseFloat(m[3] ?? '0')

        switch (language) {
            case 'gh': {
                return {
                    type: 'point',
                    templateId: COMPONENTS.GH.POINT_PARAMETER,
                    value: [x, y, z]
                }
            }
            case 'ghz': {
                // Not yet supported
            }
        }
    }

    if ((m = s.match(patterns.addition))) {
        const value = m[1]

        switch (language) {
            case 'gh': {
                return {
                    type: 'addition',
                    templateId: COMPONENTS.GH.ADDITION,
                    value
                }
            }
            case 'ghz': {
                // Not yet supported
            }
        }
    }

    if ((m = s.match(patterns.subraction))) {
        const value = m[1]

        switch (language) {
            case 'gh': {
                return {
                    type: 'subtraction',
                    templateId: COMPONENTS.GH.SUBTRACTION,
                    value
                }
            }
            case 'ghz': {
                // Not yet supported
            }
        }
    }

    if ((m = s.match(patterns.multiplication))) {
        const value = m[1]

        switch (language) {
            case 'gh': {
                return {
                    type: 'multiplication',
                    templateId: COMPONENTS.GH.MULTIPLICATION,
                    value
                }
            }
            case 'ghz': {
                // Not yet supported
            }
        }
    }

    if ((m = s.match(patterns.division))) {
        const value = m[1]

        switch (language) {
            case 'gh': {
                return {
                    type: 'division',
                    templateId: COMPONENTS.GH.DIVISION,
                    value
                }
            }
            case 'ghz': {
                // Not yet supported
            }
        }
    }

    if ((m = s.match(patterns.numberSliderRange))) {
        const n = Number.parseFloat(m[2])
        const min = Number.parseFloat(m[1])
        const max = Number.parseFloat(m[3])
        const precision = getMaxPrecision(m[1], m[2], m[3])

        switch (language) {
            case 'gh': {
                return {
                    type: 'number-slider',
                    templateId: COMPONENTS.GH.NUMBER_SLIDER,
                    value: n.toFixed(precision),
                    config: {
                        min,
                        max,
                        precision
                    }
                }
            }
            case 'ghz': {
                return {
                    type: 'number-slider',
                    templateId: COMPONENTS.GHZ.NUMBER_SLIDER,
                    value: n.toFixed(precision),
                    config: {
                        min,
                        max,
                        precision
                    }
                }
            }
        }
    }

    if ((m = s.match(patterns.numberSliderMaximum))) {
        const n = Number.parseFloat(m[1])
        const min = Number.parseFloat(m[1])
        const max = Number.parseFloat(m[2])
        const precision = getMaxPrecision(m[1], m[2])

        switch (language) {
            case 'gh': {
                return {
                    type: 'number-slider',
                    templateId: COMPONENTS.GH.NUMBER_SLIDER,
                    value: n.toFixed(precision),
                    config: {
                        min,
                        max,
                        precision
                    }
                }
            }
            case 'ghz': {
                return {
                    type: 'number-slider',
                    templateId: COMPONENTS.GHZ.NUMBER_SLIDER,
                    value: n.toFixed(precision),
                    config: {
                        min,
                        max,
                        precision
                    }
                }
            }
        }
    }

    if ((m = s.match(patterns.numberSliderValue))) {
        const n = Number.parseFloat(m[1])
        const config = decomposeNumber(m[1])

        switch (language) {
            case 'gh': {
                return {
                    type: 'number-slider',
                    templateId: COMPONENTS.GH.NUMBER_SLIDER,
                    value: n.toFixed(config.precision),
                    config
                }
            }
            case 'ghz': {
                return {
                    type: 'number-slider',
                    templateId: COMPONENTS.GHZ.NUMBER_SLIDER,
                    value: n.toFixed(config.precision),
                    config
                }
            }
        }
    }

    return null
}

const getMaxPrecision = (...valueStrings: string[]): NodePen.NumberSliderConfig['precision'] => {
    return Math.max(...valueStrings.map((valueString) => decomposeNumber(valueString).precision)) as NodePen.NumberSliderConfig['precision']
}

const decomposeNumber = (valueString: string): NodePen.NumberSliderConfig & { value: string } => {
    const fragments = valueString?.split('.')

    const value = fragments?.at(0) ?? '0'
    const decimals = fragments?.at(1) ?? ''

    const precision = clamp(decimals.length, 0, 4) as 0 | 1 | 2 | 3

    const numericValue = clamp(Number.parseFloat(value), -1_000_000, 1_000_000)

    const maxAbs = Math.pow(10, numericValue === 0 ? 0 : numericValue.toString().length)

    const n = Number.parseFloat(valueString)

    return {
        min: numericValue >= 0 ? 0 : -maxAbs,
        max: numericValue >= 0 ? maxAbs : 0,
        precision,
        value: n.toFixed(precision)
    }
}