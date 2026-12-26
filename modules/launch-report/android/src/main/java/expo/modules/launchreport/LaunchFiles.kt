package expo.modules.launchreport

import android.content.Context
import java.io.File

/** Small text files kept on the phone, shared by the app and the separate report screen. */
internal object LaunchFiles {
  const val MAX_TEXT = 8000

  fun steps(context: Context) = File(context.filesDir, "launch-steps.txt")
  fun previousSteps(context: Context) = File(context.filesDir, "launch-steps-previous.txt")
  fun crash(context: Context) = File(context.filesDir, "launch-crash.txt")

  fun read(file: File): String = try {
    if (file.exists()) file.readText() else ""
  } catch (error: Throwable) {
    "Illisible : $error"
  }

  /** The report must never be the cause of a crash. */
  fun append(file: File, text: String) {
    try {
      file.appendText("$text\n")
    } catch (_: Throwable) {
    }
  }
}
