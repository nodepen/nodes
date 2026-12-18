import type { DocumentPreferences } from './types/settings/DocumentPreferences'
import type { DocumentLanguage } from './types/Document'

export const DEFAULT_DOCUMENT_PREFERENCES: DocumentPreferences = {
    componentLabels: 'names',
    parameterLabels: 'nickname',
    parameterTypeIcons: false,
}

export const LANGUAGE_DOCUMENT_PREFERENCES: Record<DocumentLanguage, Partial<DocumentPreferences>> = {
    gh: {
        componentLabels: 'names',
    },
    ghz: {
        componentLabels: 'icons'
    },
}

export const getLanguageDocumentPreferences = (language: DocumentLanguage = 'gh'): DocumentPreferences => ({
    ...DEFAULT_DOCUMENT_PREFERENCES,
    ...LANGUAGE_DOCUMENT_PREFERENCES[language],
})

export const CAMERA = {
    MINIMUM_ZOOM: 0.1,
    MAXIMUM_ZOOM: 4,
    ZOOM_BREAKPOINT_NEAR: 2.5,
    ZOOM_BREAKPOINT_FAR: 0.75,
    OVERDRAW: 0.5,
} as const

export const COLORS = {
    /* Grayscale */
    DARK: '#414141',
    DARKGREY: '#A8A8A8',
    GREY: '#E7E7E7',
    LIGHT: '#FFFFFF',
    /* Neutrals */
    PALE: '#EFF2F2',
    /* Primary */
    GREEN: '#98E2C6',
    SWAMPGREEN: '#7BBFA5',
    DARKGREEN: '#093824',
    BLUE: '#3FCCDD',
    /* Special */
    ERROR: '#FF7171',
    ERRORDARK: '#DD6363',
    WARN: '#FFBE71',
    WARNDARK: '#E3AF71',
} as const

export const DIMENSIONS = {
    NODE_INTERNAL_PADDING: 5,
    NODE_LABEL_FONT_SIZE: 16,
    NODE_VALUE_FONT_SIZE: 12,
    NODE_LABEL_WIDTH: 32,
    /** Size of the `template.icon` image drawn in a `GenericNode`'s label area when `componentLabels` is `'icons'`. */
    NODE_LABEL_ICON_SIZE: 24,
    NODE_MINIMUM_HEIGHT: 80,
    NODE_PORT_LABEL_FONT_SIZE: 18,
    NODE_PORT_LABEL_OFFSET: 12,
    NODE_PORT_TYPE_ICON_SIZE: 20,
    NODE_PORT_HEIGHT: 40,
    NODE_PORT_MINIMUM_WIDTH: 50,
    NODE_PORT_RADIUS: 5,
    NODE_PORT_FLAG_SIZE: 18,
    NODE_PORT_CHIP_SIZE: 9,
    NODE_NO_OUTPUT_MARGIN: 5,
    CLUSTER_PREVIEW_WIDTH: 96,
    CLUSTER_PREVIEW_HEIGHT: 72,
    /** NODE_LABEL_WIDTH + 2 */
    NODE_RUNTIME_MESSAGE_BUBBLE_SIZE: 34,
    CONTEXT_MENU_WIDTH: 192,
    CONTEXT_MENU_MARGIN: 9,
    NUMBER_SLIDER_VALUE_WIDTH: 48,
    NUMBER_SLIDER_SLIDER_WIDTH: 128,
    NUMBER_SLIDER_HEIGHT: 36,
    NUMBER_SLIDER_HANDLE_HEIGHT: 24,
    NUMBER_SLIDER_HANDLE_WIDTH: 8,
    PANEL_DEFAULT_HEIGHT: 150,
    PANEL_DEFAULT_WIDTH: 200,
    VALUE_LIST_WIDTH: 180,
    VALUE_LIST_HEIGHT: 36,
    BOOLEAN_TOGGLE_WIDTH: 125,
    BOOLEAN_TOGGLE_HEIGHT: 36,
    BOOLEAN_TOGGLE_SWITCH_SIZE: 22,
    COLOR_SWATCH_WIDTH: 36,
    COLOR_SWATCH_HEIGHT: 36,
    MD_SLIDER_SIZE: 196,
    GRAPH_MAPPER_SIZE: 196,
    RELAY_WIDTH: 48,
    RELAY_HEIGHT: 18,
    GRADIENT_WIDTH: 300,
    GRADIENT_CONTROL_AREA_HEIGHT: 50,
    EXPRESSION_CONTENT_WIDTH: 160,
    EXPRESSION_CONTENT_HEIGHT: 32,
    EXPRESSION_FONT_SIZE: 16,
    SCRIPTING_COMPONENT_LABEL_FONT_SIZE: 12,
    GROUP_PADDING: 24,
    GROUP_BORDER_RADIUS: 6,
    GROUP_BORDER_WIDTH: 2,
    GROUP_FILL_OPACITY: 0.1,
    GROUP_LABEL_HEIGHT: 24,
    GROUP_LABEL_PADDING_X: 8,
    GROUP_LABEL_GAP: 4,
    INTERACTION_BUFFER: 12
} as const

export const STYLES = {
    BUTTON: {
        SMALL: {
            xmlns: 'http://www.w3.org/2000/svg',
            width: 16,
            height: 16,
            fill: 'none',
            viewBox: '0 0 24 24',
            strokeWidth: 3,
            vectorEffect: 'non-scaling-stroke',
            stroke: COLORS.DARK,
        },
        MEDIUM: {
            xmlns: 'http://www.w3.org/2000/svg',
            width: 20,
            height: 20,
            fill: 'none',
            viewBox: '0 0 24 24',
            strokeWidth: 2,
            stroke: COLORS.DARK,
        },
    },
} as const

export const COMPONENTS = {
    GH: {
        NUMBER_SLIDER: '57da07bd-ecab-415d-9d86-af36d7073abc',
        MD_SLIDER: '318dacd7-9073-4ede-b043-a0c132eb77e0',
        GRAPH_MAPPER: 'bc984576-7aa6-491f-a91d-e444c33675a7',
        PANEL: '59e0b89a-e487-49f8-bab8-b5bab16be14c',
        VALUE_LIST: '00027467-0d24-4fa7-b178-8dc0ac5f42ec',
        BOOLEAN_TOGGLE: '2e78987b-9dfb-42a2-8b76-3923ac8bd91a',
        COLOR_SWATCH: '9c53bac0-ba66-40bd-8154-ce9829b9db1a',
        GRADIENT: '6da9f120-3ad0-4b6e-9fe0-f8cde3a649b7',
        COLOR: '203a91c3-287a-43b6-a9c5-ebb96240a650',
        ADDITION: 'a0d62394-a118-422d-abb3-6af115c75b25',
        SUBTRACTION: '9c007a04-d0d9-48e4-9da3-9ba142bc4d46',
        MULTIPLICATION: 'ce46b74e-00c9-43c4-805a-193b69ea4a11',
        DIVISION: '9c85271f-89fa-4e9f-9f4a-d75802120ccc',
        POINT_PARAMETER: 'fbac3e32-f100-4292-8692-77240a42fd1a',
        RELAY: 'b6236720-8d88-4289-93c3-ac4c99f9b97b',
        FILE_PATH: '06953bda-1d37-4d58-9b38-4b3c74e54c8f',
        READ_FILE: '6587fcbf-e3cf-480a-b2f5-641794474194',
        EXPRESSION: '9df5e896-552d-4c8c-b9ca-4fc147ffa022',
        SCRIPT_CSHARP: 'b6ba1144-02d6-4a2d-b53c-ec62e290eeb7',
        SCRIPT_PYTHON_3: '719467e6-7cf5-4848-99b0-c5dd57e5442c',
    },
    GHZ: {
        NUMBER_SLIDER: '00000000-984c-4141-ab95-3491434e7569',
        BOOLEAN_TOGGLE: '00000000-cc5d-450c-b4cd-15407551aaf6',
        COLOR_SWATCH: '00000000-065a-44c8-9d5e-832f8e6e69a6',
        VALUE_LIST: '00000000-58e4-43e4-970c-354ece1e30cd',
        RELAY: '00000000-d237-4592-bb5c-682ce98c9dce',
        PANEL: '00000000-1b2e-45d0-b808-a7806c466338',
        TEXT_INPUT: '00000000-c565-42c0-a45a-1d697b475f74',
    },
}

export const KEYS = {
    TOOLTIPS: {
        ADD_NODE_MENU_OPTION_HOVER: 'add-node-menu',
        PROGRESS_BAR_HOVER: 'progress-bar',
        PROGRESS_BAR_VIEW_DOCUMENT: 'progress-bar-document-progress',
        PROGRESS_BAR_VIEW_MODEL: 'progress-bar-model-progress',
        TEMPLATE_LIBRARY_CONTROL_OPTION_HOVER: 'template-library-control',
    },
    ELEMENT_IDS: {
        WIRES_MASK_ID: 'np-wires-mask',
    },
} as const

export const PARAMS = {
    PRIMITIVE: [
        'number',
        'integer',
        'boolean',
        'text',
        'string'
    ] as const,
    GEOMETRY: [
        'point',
        'circle',
        'curve',
        'line',
        'mesh',
        'surface',
        'extrusion',
        'brep',
        'geometry'
    ] as const,
    SPECIAL: [
        'file',
        'file path'
    ] as const
}

export const UNITS = {
    angstrom: 'Angstroms',
    nm: 'Nanometers',
    um: 'Microns',
    mm: 'Millimeters',
    cm: 'Centimeters',
    dm: 'Decimeters',
    m: 'Meters',
    dam: 'Dekameters',
    hm: 'Hectometers',
    km: 'Kilometers',
    megameter: 'Megameters',
    gigameter: 'Gigameters',
    microinch: 'Microinches',
    mil: 'Mils',
    in: 'Inches',
    ft: 'Feet',
    yd: 'Yards',
    mi: 'Miles',
    pt: 'Printer points',
    pica: 'Printer picas',
    nmi: 'Nautical miles',
    au: 'Astronomical units',
    ly: 'Light years',
    pc: 'Parsecs',
} as const