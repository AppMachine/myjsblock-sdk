import BridgeFunction from '../../src/types/BridgeFunction'
import functionData from '../../src/functions/__test__/functions.dummy'
import * as libFunctions from '../../src/functions'

import {
  showLoader,
  hideLoader,
  getImageUrl,
  shareFile,
  saveFile,
} from '../../src/sdk'

export interface Argument {
  name: string
  value: unknown
  hide?: boolean
  serialize?: (value: string) => unknown
}

export interface FunctionOption {
  args?: Argument[]
  jsonInput?: boolean
  description?: string
  callFunction?: (...args: any[]) => Promise<unknown> // eslint-disable-line @typescript-eslint/no-explicit-any,
  hide?: boolean
}

// btoa only takes Latin-1, so encode the text as UTF-8 first.
const toBase64 = (text: string) => btoa(String.fromCharCode(...new TextEncoder().encode(text)))

const functionOverrides: Partial<{ [key in BridgeFunction]: FunctionOption }> = {
  [BridgeFunction.showLoader]: {
    args: [],
    description: 'Shows native loader, will call hideLoader after 2 seconds.',
    callFunction: async () => {
      await showLoader()

      await new Promise<void>((resolve) => { setTimeout(resolve, 2000) })
      await hideLoader()
    },
  },
  [BridgeFunction.getImageUrl]: {
    args: [
      {
        name: 'imageId',
        value: 'a181f12c-3116-11e5-80d0-00155d130a43',
      },
      {
        name: 'width',
        value: 300,
      },
      {
        name: 'height',
        value: 300,
      },
    ],
    callFunction: async (imageId, width, height) => {
      await getImageUrl(imageId, { width, height })
    },
  },
  [BridgeFunction.hideLoader]: {
    hide: true,
  },
  [BridgeFunction.shareFile]: {
    args: [
      { name: 'fileName', value: 'hello.txt' },
      { name: 'content', value: 'Hello from a JS block' },
    ],
    description: 'Shares a text file with the given content.',
    callFunction: (fileName: string, content: string) =>
      shareFile({ fileName, data: toBase64(content), mimeType: 'text/plain' }),
  },
  [BridgeFunction.saveFile]: {
    args: [
      { name: 'fileName', value: 'hello.txt' },
      { name: 'content', value: 'Hello from a JS block' },
    ],
    description: 'Saves a text file with the given content.',
    callFunction: (fileName: string, content: string) =>
      saveFile({ fileName, data: toBase64(content), mimeType: 'text/plain' }),
  },
}

const functions = Object.fromEntries(
  Object.entries(functionData).map(([functionName, options]) => {
    const newOptions = options

    if (functionName in libFunctions) {
      Object.assign(newOptions, {
        callFunction: (libFunctions as unknown as Record<BridgeFunction, FunctionOption['callFunction']>)[functionName as BridgeFunction],
      })
    }

    if (functionName in functionOverrides) {
      Object.assign(newOptions, functionOverrides[functionName as BridgeFunction])
    }

    return [functionName, newOptions]
  }),
)

export default functions
