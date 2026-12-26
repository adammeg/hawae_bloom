package expo.modules.healthprivacy

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/** Only there so that the manifest above is linked into the app: nothing to call from JavaScript. */
class HealthPrivacyModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("HealthPrivacy")
  }
}
