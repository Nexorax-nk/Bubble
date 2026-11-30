package app.bubble.live

import com.google.firebase.ai.*
import com.google.firebase.ai.type.PublicPreviewAPI
import com.google.mlkit.common.model.DownloadConditions
import com.google.mlkit.common.model.RemoteModelManager
import com.google.mlkit.nl.translate.*
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.tasks.await
import kotlinx.coroutines.withTimeout
import kotlinx.coroutines.withTimeoutOrNull

@OptIn(PublicPreviewAPI::class)
internal class HybridTranslator(private val firebase: () -> FirebaseAI) {
  private fun model(local: Boolean) = firebase().generativeModel(
    modelName = "gemini-3.5-flash-lite",
    onDeviceConfig = OnDeviceConfig(
      mode = if (local) InferenceMode.ONLY_ON_DEVICE else InferenceMode.PREFER_ON_DEVICE,
      modelOption = OnDeviceModelOption.PREVIEW
    )
  )
  private val hybrid by lazy { model(false) }
  private val local by lazy { model(true) }

  private fun tag(code: String): String? {
    val base = code.substringBefore('-').lowercase(java.util.Locale.ROOT)
    return TranslateLanguage.fromLanguageTag(if (base == "cmn") "zh" else base)
  }
  private fun options(source: String, target: String): TranslatorOptions? {
    val from = tag(source) ?: return null
    val to = tag(target) ?: return null
    if (from == to) return null
    return TranslatorOptions.Builder().setSourceLanguage(from).setTargetLanguage(to).build()
  }

  private suspend fun packReady(source: String, target: String): Boolean {
    if (options(source, target) == null) return false
    val manager = RemoteModelManager.getInstance()
    return listOfNotNull(tag(source), tag(target)).filter { it != "en" }.all {
      manager.isModelDownloaded(TranslateRemoteModel.Builder(it).build()).await()
    }
  }

  suspend fun catalogue(): List<Map<String, String>> {
    val downloaded = RemoteModelManager.getInstance().getDownloadedModels(TranslateRemoteModel::class.java).await().map { it.language }.toSet()
    return TranslateLanguage.getAllLanguages().map { code ->
      mapOf("code" to code, "name" to java.util.Locale.forLanguageTag(code).getDisplayLanguage(java.util.Locale.ENGLISH),
        "state" to when { code == "en" -> "included"; code in downloaded -> "installed"; else -> "available" })
    }.sortedBy { it["name"] }
  }

  suspend fun manage(code: String, remove: Boolean) {
    require(code != "en" && code in TranslateLanguage.getAllLanguages())
    val model = TranslateRemoteModel.Builder(code).build()
    val manager = RemoteModelManager.getInstance()
    if (remove) manager.deleteDownloadedModel(model).await()
    else manager.download(model, DownloadConditions.Builder().build()).await()
  }

  suspend fun status(source: String, target: String): Map<String, String> {
    val nano = try {
      when (withTimeoutOrNull(5000) { local.onDeviceExtension?.checkStatus() }) {
        OnDeviceModelStatus.AVAILABLE -> "ready"
        OnDeviceModelStatus.DOWNLOADABLE -> "downloadable"
        OnDeviceModelStatus.DOWNLOADING -> "downloading"
        else -> "unavailable"
      }
    } catch (e: CancellationException) { throw e } catch (_: Exception) { "unavailable" }
    val pack = when {
      options(source, target) == null -> "unsupported"
      packReady(source, target) -> "ready"
      else -> "downloadable"
    }
    return mapOf("nano" to nano, "pack" to pack)
  }

  suspend fun prepare(source: String, target: String, nano: Boolean) {
    withTimeout(900000) {
      if (nano) {
        val extension = checkNotNull(local.onDeviceExtension) { "Gemini Nano is unavailable." }
        extension.download().collect { if (it is DownloadStatus.DownloadFailed) throw it.exception }
      } else {
        val config = requireNotNull(options(source, target)) { "No offline pack for this pair." }
        Translation.getClient(config).use { it.downloadModelIfNeeded(DownloadConditions.Builder().build()).await() }
      }
    }
  }

  suspend fun translate(source: String, target: String, text: String, offline: Boolean): Map<String, String> {
    require(text.isNotBlank() && text.length <= 1000)
    val prompt = "Translate the following text from $source to $target. Return only the translation. Preserve names, prices, negation and questions.\n\n$text"
    try {
      val result = withTimeoutOrNull(45000) { (if (offline) local else hybrid).generateContent(prompt) }
      val output = result?.text
      if (!output.isNullOrBlank()) {
        val engine = when (result.inferenceSource) {
          InferenceSource.ON_DEVICE -> "On device · Gemini Nano"
          InferenceSource.IN_CLOUD -> "Cloud · Gemini"
          else -> "Firebase AI"
        }
        return mapOf("text" to output.trim(), "engine" to engine)
      }
    } catch (e: CancellationException) { throw e } catch (_: Exception) {
      // In offline mode a downloaded language pack can handle devices without Nano.
    }
    if (offline && packReady(source, target)) {
      val output = Translation.getClient(options(source, target)!!).use {
        withTimeout(20000) { it.translate(text).await() }
      }
      return mapOf("text" to output, "engine" to "On device · Language pack")
    }
    error(if (offline) "Local translation is unavailable. Prepare a model while online or use the phrasebook."
      else "Translation unavailable. Check your connection or prepare an offline language pack.")
  }
}
