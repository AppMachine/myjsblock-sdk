import { callRemoteFunction } from '../../messaging'
import { ArgumentErrors, UnknownErrors } from '../../types/BridgeErrors'
import BridgeFunction from '../../types/BridgeFunction'

export interface FileOptions {
  /**
   * Name of the file, e.g. `Report.pdf`
   *
   * The App reduces it to a single, safe file name. When the name has no
   * extension, the extension of the file type is added.
   */
  fileName: string
  /**
   * Content of the file: base64, or a base64 data URL as returned by
   * `FileReader.readAsDataURL`. At most 50 MB.
   */
  data: string
  /**
   * Type of the file, e.g. `application/pdf`
   *
   * When omitted the App takes it from the data URL, the file name or the content.
   */
  mimeType?: string
}

export interface ShareFileOptions extends FileOptions {
  /**
   * Subject when the user shares the file by e-mail
   */
  subject?: string
  /**
   * Text shared along with the file
   */
  text?: string
}

/**
 * Open the native share sheet with a file attached
 *
 * The user can send the file by e-mail or a chat app, or save it to Files or Drive.
 * The promise resolves when the share sheet closes; it does not tell whether
 * the user actually shared the file.
 *
 * @public
 * @param   {ShareFileOptions} options The file and the optional subject and text
 * @returns {Promise<void>}
 */
const shareFile = ({
  fileName,
  data,
  mimeType,
  subject,
  text,
}: ShareFileOptions): Promise<void> =>
  callRemoteFunction<void, UnknownErrors & ArgumentErrors>(
    BridgeFunction.shareFile,
    {
      fileName,
      data,
      mimeType,
      subject,
      text,
    },
    // The share sheet stays open as long as the user needs.
    { timeout: null },
  )

export default shareFile
