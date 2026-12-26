package expo.modules.launchreport

import android.content.ContentProvider
import android.content.ContentValues
import android.database.Cursor
import android.net.Uri
import android.util.Log
import java.util.Date

/** Android creates providers before the app itself: the earliest place to watch for a crash. */
class LaunchWatchProvider : ContentProvider() {
  override fun onCreate(): Boolean {
    val context = context ?: return false
    try {
      val steps = LaunchFiles.steps(context)
      if (steps.exists()) steps.renameTo(LaunchFiles.previousSteps(context))
    } catch (_: Throwable) {
    }
    LaunchFiles.append(LaunchFiles.steps(context), "Démarrage ${Date()}")

    val previous = Thread.getDefaultUncaughtExceptionHandler()
    Thread.setDefaultUncaughtExceptionHandler { thread, error ->
      val crash = LaunchFiles.crash(context)
      if (crash.length() > 60_000) crash.delete()
      LaunchFiles.append(
        crash,
        "${Date()} [${thread.name}]\n${Log.getStackTraceString(error).take(LaunchFiles.MAX_TEXT)}"
      )
      previous?.uncaughtException(thread, error)
    }
    return true
  }

  override fun query(uri: Uri, p: Array<String>?, s: String?, a: Array<String>?, o: String?): Cursor? = null
  override fun getType(uri: Uri): String? = null
  override fun insert(uri: Uri, values: ContentValues?): Uri? = null
  override fun delete(uri: Uri, s: String?, a: Array<String>?): Int = 0
  override fun update(uri: Uri, values: ContentValues?, s: String?, a: Array<String>?): Int = 0
}
