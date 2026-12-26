package expo.modules.healthprivacy

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.os.Bundle

/** Opens the privacy policy screen of the app, then disappears. Nothing from the calling intent is used. */
class HealthPrivacyActivity : Activity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    try {
      startActivity(
        Intent(Intent.ACTION_VIEW, Uri.parse("hawaemdpatient://privacy"))
          .setPackage(packageName)
          .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      )
    } catch (_: Exception) {
    }
    finish()
  }
}
