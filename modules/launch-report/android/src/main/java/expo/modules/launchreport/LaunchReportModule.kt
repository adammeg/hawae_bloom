package expo.modules.launchreport

import android.content.Context
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File

/** Lets JavaScript note how far the launch went, and its own errors (test builds only). */
class LaunchReportModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("LaunchReport")

    Function("mark") { step: String ->
      record(step) { LaunchFiles.steps(it) }
    }

    Function("recordError") { text: String ->
      record(text.take(LaunchFiles.MAX_TEXT)) { LaunchFiles.crash(it) }
    }
  }

  private fun record(text: String, file: (Context) -> File) {
    val context = appContext.reactContext ?: return
    LaunchFiles.append(file(context), text)
  }
}
