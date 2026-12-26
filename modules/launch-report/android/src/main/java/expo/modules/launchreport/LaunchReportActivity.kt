package expo.modules.launchreport

import android.app.Activity
import android.app.ActivityManager
import android.app.ApplicationExitInfo
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.Bundle
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast
import java.util.Date

/**
 * Test builds only: a second icon, in its own process, that shows why the app
 * closed even when the app cannot start. Nothing is sent by itself: the tester
 * chooses to copy or share the text.
 */
class LaunchReportActivity : Activity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    val report = try {
      buildReport()
    } catch (error: Throwable) {
      "Relevé illisible : $error"
    }
    val text = TextView(this).apply {
      setText(report)
      textSize = 11f
      setTextIsSelectable(true)
    }
    val layout = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      fitsSystemWindows = true
      setPadding(32, 96, 32, 96)
      addView(button("Copier le relevé") { copy(report) })
      addView(button("Partager le relevé") { share(report) })
      addView(ScrollView(this@LaunchReportActivity).apply { addView(text) })
    }
    setContentView(layout)
  }

  private fun button(label: String, action: () -> Unit) = Button(this).apply {
    text = label
    setOnClickListener { action() }
  }

  private fun copy(report: String) {
    val clipboard = getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
    clipboard.setPrimaryClip(ClipData.newPlainText("Diagnostic Bloom", report))
    Toast.makeText(this, "Relevé copié", Toast.LENGTH_SHORT).show()
  }

  private fun share(report: String) {
    val intent = Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, report)
    startActivity(Intent.createChooser(intent, "Partager le relevé"))
  }

  private fun buildReport(): String = listOf(
    "${Build.MANUFACTURER} ${Build.MODEL}, Android ${Build.VERSION.RELEASE}, ${Build.SUPPORTED_ABIS.firstOrNull()}",
    "ERREURS\n${LaunchFiles.read(LaunchFiles.crash(this)).takeLast(16_000).ifEmpty { "Aucune notée" }}",
    "DERNIER LANCEMENT\n${LaunchFiles.read(LaunchFiles.steps(this))}",
    "LANCEMENT PRÉCÉDENT\n${LaunchFiles.read(LaunchFiles.previousSteps(this))}",
    "FERMETURES NOTÉES PAR ANDROID\n${exits()}"
  ).joinToString("\n\n")

  private fun exits(): String {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R) return "Non disponible avant Android 11"
    val manager = getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
    return manager.getHistoricalProcessExitReasons(packageName, 0, 16)
      .filter { it.processName == packageName }
      .take(8)
      .mapIndexed { index, info ->
        "${Date(info.timestamp)} : raison ${info.reason}, statut ${info.status}, ${info.description ?: ""}" +
          (if (index < 3) "\n${trace(info)}" else "")
      }
      .joinToString("\n")
  }

  @android.annotation.TargetApi(Build.VERSION_CODES.R)
  private fun trace(info: ApplicationExitInfo): String = try {
    val bytes = info.traceInputStream?.use { it.readBytes() } ?: ByteArray(0)
    // Native traces are binary: keep the readable parts that name code.
    Regex("[\\x20-\\x7E]{6,}").findAll(String(bytes, Charsets.ISO_8859_1))
      .map { it.value.take(200) }
      .filter { INTERESTING.containsMatchIn(it) }
      .distinct()
      .take(60)
      .joinToString("\n")
  } catch (error: Throwable) {
    "Trace illisible : $error"
  }

  private companion object {
    val INTERESTING = Regex("\\.so|[Aa]bort|SIG[A-Z]{3}|Exception|Error|::|_Z")
  }
}
