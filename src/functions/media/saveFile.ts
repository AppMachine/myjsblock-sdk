import { callRemoteFunction } from '../../messaging'
import { ArgumentErrors, UnknownErrors } from '../../types/BridgeErrors'
import BridgeFunction from '../../types/BridgeFunction'
import { FileOptions } from './shareFile'

/**
 * Where the file was saved
 *
 * - `downloads`: in the Downloads folder without asking (Android 10 and later)
 * - `userSelected`: where the user picked in the save dialog
 */
export type SaveFileResult = 'downloads' | 'userSelected'

export enum SaveFileErrors {
  OPERATION_CANCELLED = 'OPERATION_CANCELLED',
}

export interface SaveFileOptions extends FileOptions {
  /**
   * Let the user pick the location, also where the App could save to
   * Downloads directly. Defaults to `false`.
   */
  showDialog?: boolean
}

/**
 * Save a file on the device
 *
 * On Android 10 and later the file is written to the Downloads folder without
 * a dialog. On iOS, on older Android versions, with `showDialog` and for files
 * that can run code, the native save dialog opens. Throws `OPERATION_CANCELLED`
 * when the user closes the save dialog without saving.
 *
 * @public
 * @param   {SaveFileOptions}         options The file and whether to show the save dialog
 * @returns {Promise<SaveFileResult>} Promise with where the file was saved
 */
const saveFile = ({
  fileName,
  data,
  mimeType,
  showDialog,
}: SaveFileOptions): Promise<SaveFileResult> =>
  callRemoteFunction<SaveFileResult, UnknownErrors & ArgumentErrors & SaveFileErrors>(
    BridgeFunction.saveFile,
    {
      fileName,
      data,
      mimeType,
      showDialog,
    },
    // The save dialog stays open as long as the user needs.
    { timeout: null },
  )

export default saveFile
