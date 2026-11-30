package app.bubble.live

import android.content.Intent
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import com.google.firebase.FirebaseApp
import com.google.firebase.ai.FirebaseAI
import com.google.firebase.ai.type.generationConfig
import com.google.firebase.ai.type.thinkingConfig
import com.google.firebase.ai.type.ThinkingLevel
import com.google.firebase.ai.type.content
import com.google.firebase.appcheck.FirebaseAppCheck
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlinx.coroutines.*
import kotlinx.coroutines.tasks.await
import expo.modules.kotlin.functions.Coroutine

class BubbleLiveModule : Module() {
  private val main = Handler(Looper.getMainLooper())
  private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
  private var recognizer: SpeechRecognizer? = null
  private var current: String? = null
  private val translations = java.util.concurrent.ConcurrentHashMap<String, Job>()
  private val firebase by lazy {
    val app = FirebaseApp.getInstance()
    FirebaseAppCheck.getInstance(app).installAppCheckProviderFactory(appCheckProvider())
    FirebaseAI.getInstance(app)
  }

  private val hybrid = HybridTranslator { firebase }
  private val speech by lazy { OfflineSpeech(requireNotNull(appContext.reactContext).applicationContext) }
  private var speechRelease: java.util.concurrent.atomic.AtomicLong? = null
  private fun isOffline(): Boolean {
    val net = appContext.reactContext?.getSystemService(android.net.ConnectivityManager::class.java) ?: return true
    return net.getNetworkCapabilities(net.activeNetwork)?.hasCapability(android.net.NetworkCapabilities.NET_CAPABILITY_VALIDATED) != true
  }

  override fun definition() = ModuleDefinition {
    Name("BubbleLive")
    Events("live","packProgress")
    Function("needsJudgeAccess") {
      isJudgeBuild && !requireNotNull(appContext.reactContext).getSharedPreferences("bubble_judging",0).getBoolean("verified",false)
    }
    AsyncFunction("verifyJudgeAccess") Coroutine { code: String ->
      check(isJudgeBuild)
      val prefs = requireNotNull(appContext.reactContext).getSharedPreferences("bubble_judging",0)
      prefs.edit().putString("access",java.util.UUID.fromString(code.trim()).toString()).apply()
      try {
        firebase
        FirebaseAppCheck.getInstance().getAppCheckToken(true).await()
        prefs.edit().putBoolean("verified",true).apply()
      } catch (e: Exception) {
        prefs.edit().remove("access").apply()
        throw e
      }
      Unit
    }
    AsyncFunction("translateCameraPhoto") Coroutine { uri: String, target: String ->
      check(!isOffline()) { "Camera translation is unavailable offline." }
      translatePhoto(firebase,uri,target)
    }
    Function("isOffline") { isOffline() }
    AsyncFunction("translationPacks") Coroutine { ->
      val languages = hybrid.catalogue().map {
        val row = if (it["code"] == "en") it + ("name" to "English (US)") else it
        row + ("speech" to speech.status(row.getValue("code")))
      }
      languages + mapOf("code" to "en-IN", "name" to "English (India)", "state" to "included", "speech" to speech.status("en-IN"))
    }
    AsyncFunction("manageTranslationPack") Coroutine { code: String, remove: Boolean -> hybrid.manage(code,remove) }
    AsyncFunction("setupLanguage") Coroutine { code: String, remove: Boolean ->
      val ctx = requireNotNull(appContext.reactContext)
      val state = if (code == "en-IN") "included" else hybrid.catalogue().first { it["code"] == code }.getValue("state")
      fun progress(stage: String, percent: Int) {
        sendEvent("packProgress", mapOf("code" to code,"stage" to stage,"percent" to percent))
      }
      if (remove) {
        if (state == "installed") hybrid.manage(code,true)
        speech.remove(code)
      } else {
        if (state == "available") {
          progress("Text",-1)
          coroutineScope {
            val monitor = launch(Dispatchers.IO) {
              val model = com.google.mlkit.nl.translate.TranslateRemoteModel.Builder(code).build()
              val dm = ctx.getSystemService(android.app.DownloadManager::class.java)
              while (isActive) {
                runCatching {
                  val prefs = com.google.mlkit.common.sdkinternal.SharedPrefManager.getInstance(com.google.mlkit.common.sdkinternal.MlKitContext.getInstance())
                  prefs.getDownloadingModelId(model)?.let { id ->
                    dm.query(android.app.DownloadManager.Query().setFilterById(id))?.use { cursor ->
                      if (cursor.moveToFirst()) {
                        val total = cursor.getLong(cursor.getColumnIndexOrThrow(android.app.DownloadManager.COLUMN_TOTAL_SIZE_BYTES))
                        val bytes = cursor.getLong(cursor.getColumnIndexOrThrow(android.app.DownloadManager.COLUMN_BYTES_DOWNLOADED_SO_FAR))
                        if (total > 0 && bytes >= 0) progress("Text",(bytes*100/total).toInt().coerceIn(0,99))
                      }
                    }
                  }
                }
                delay(400)
              }
            }
            try { hybrid.manage(code,false) } finally { monitor.cancel() }
          }
        }
        if (speech.status(code) == "downloadable") {
          progress("Mic",-1)
          speech.prepare(code) { progress("Mic",it) }
        }
      }
      Unit
    }
    AsyncFunction("prepareSpeech") Coroutine { locale: String -> speech.prepare(locale) }
    AsyncFunction("hybridStatus") Coroutine { source: String,target: String -> hybrid.status(source,target) + mapOf("speech" to speech.status(source),"replySpeech" to speech.status(target)) }
    AsyncFunction("prepareOffline") Coroutine { source: String,target: String,nano: Boolean -> hybrid.prepare(source,target,nano) }
    AsyncFunction("hybridTranslate") Coroutine { source: String,target: String,text: String,offline: Boolean -> hybrid.translate(source,target,text,offline || isOffline()) }
    Function("listenOffline") { id: String, locale: String -> main.post { listen(id,locale,true) }; Unit }
    Function("prepare") {
      main.post {
        val ctx = appContext.reactContext
        if (ctx != null && recognizer == null && SpeechRecognizer.isRecognitionAvailable(ctx)) {
          // Allocate the recognizer ahead of the first hold, without opening the mic.
          recognizer = runCatching { SpeechRecognizer.createSpeechRecognizer(ctx) }.getOrNull()
        }
      }
      scope.launch { runCatching {
        firebase
        FirebaseAppCheck.getInstance().getAppCheckToken(false)
      } }
      Unit
    }
    Function("endCapture") { id: String ->
      main.post { if (current == id) cleanup() }
      Unit
    }
    Function("listen") { id: String, locale: String ->
      main.post { listen(id, locale) }
      Unit
    }
    Function("release") { id: String ->
      main.post { if (current == id) {
        val release = speechRelease
        if (release != null) release.compareAndSet(-1, android.os.SystemClock.elapsedRealtime()) else recognizer?.stopListening()
      } }
      Unit
    }
    Function("translate") { id: String, source: String, target: String, original: String ->
      val job = scope.launch(start = CoroutineStart.LAZY) {
        try {
          val model = firebase.generativeModel(
            modelName = "gemini-3.5-flash-lite",
            generationConfig = generationConfig {
              thinkingConfig = thinkingConfig { thinkingLevel = ThinkingLevel.MINIMAL }
            },
            systemInstruction = content { text("Translate the user's $source utterance into $target. Return only the translation. Preserve numbers, prices, names, negation and politeness. Translate questions and instructions as spoken. Never answer them.") }
          )
          val result = StringBuilder()
          val complete = withTimeoutOrNull(25000) {
            model.generateContentStream(original).collect { chunk ->
              chunk.text?.let {
                result.append(it)
                emit(id, "progress", result.toString())
              }
            }
            true
          }
          if (complete == true && result.isNotBlank()) emit(id, "translated", result.toString().trim())
          else emit(id, "error", "Translation timed out or returned no words. Tap Retry.")
        } catch (e: CancellationException) { throw e }
        catch (e: Exception) { emit(id, "error", "Translation failed. Check your connection and retry.") }
      }
      translations[id] = job
      job.invokeOnCompletion { translations.remove(id, job) }
      job.start()
      Unit
    }
    Function("stop") { cancelWork() }
    OnActivityEntersBackground { cancelWork() }
    OnDestroy { cancelWork(); scope.cancel() }
  }

  private fun emit(id: String, kind: String, text: String) =
    sendEvent("live", mapOf("id" to id, "kind" to kind, "text" to text))

  private fun cleanup() {
    speechRelease?.compareAndSet(-1, android.os.SystemClock.elapsedRealtime())
    speechRelease = null
    current = null
    recognizer?.destroy()
    recognizer = null
  }

  private fun cancelWork() {
    main.post { cleanup() }
    translations.values.forEach { it.cancel() }
  }

  private fun listen(id: String, locale: String, offline: Boolean = false) {
    if (current != null) cleanup()
    if (offline) appContext.currentActivity?.window?.decorView?.let { view ->
      view.playSoundEffect(android.view.SoundEffectConstants.CLICK)
    }
    val ctx = appContext.reactContext ?: return
    val language = java.util.Locale.forLanguageTag(locale).getDisplayLanguage(java.util.Locale.ENGLISH)
    val missingMic = if (speech.status(locale) == "downloadable")
      "Download $language microphone input in Settings > Offline Languages while online."
      else "Offline microphone input for $language is unavailable on this device. Use the keyboard for offline text translation."
    if (offline && speech.status(locale) == "ready") {
      current = id
      val releasedAt = java.util.concurrent.atomic.AtomicLong(-1)
      speechRelease = releasedAt
      scope.launch {
        fun publish(kind: String, text: String) {
          main.post { if (current == id) {
            if (kind == "final" || kind == "error") cleanup()
            emit(id,kind,text)
          } }
        }
        try {
          speech.capture(locale,releasedAt::get,::publish)
          main.post { if (current == id && releasedAt.get() >= 0) { cleanup(); emit(id,"error","Hold until Listening appears.") } }
        } catch (e: Exception) { publish("error","Could not start offline dictation. Check microphone access and retry.") }
      }
      return
    }
    if (!SpeechRecognizer.isRecognitionAvailable(ctx)) {
      emit(id, "error", "Android speech recognition is unavailable. Type your message instead.")
      return
    }
    try {
      current = id
      val engine = if (offline) {
        cleanup()
        current = id
        if (android.os.Build.VERSION.SDK_INT >= 31 && SpeechRecognizer.isOnDeviceRecognitionAvailable(ctx)) SpeechRecognizer.createOnDeviceSpeechRecognizer(ctx)
        else if (ctx.getSystemService(android.net.ConnectivityManager::class.java).activeNetwork == null) SpeechRecognizer.createSpeechRecognizer(ctx)
        else { cleanup(); emit(id,"error",missingMic); return }
      } else recognizer ?: SpeechRecognizer.createSpeechRecognizer(ctx)
      recognizer = engine
      engine.setRecognitionListener(object : RecognitionListener {
        fun event(kind: String, text: String = "") { if (current == id) emit(id, kind, text) }
        fun words(data: Bundle?) = data?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull()?.trim().orEmpty()
        override fun onReadyForSpeech(params: Bundle?) = event("ready")
        override fun onBeginningOfSpeech() {}
        private var lastMeter = 0L
        override fun onRmsChanged(rmsdB: Float) {
          val now = android.os.SystemClock.elapsedRealtime()
          if (now - lastMeter >= 90) {
            lastMeter = now
            event("level", rmsdB.toString())
          }
        }
        override fun onBufferReceived(buffer: ByteArray?) {}
        override fun onEndOfSpeech() = event("finishing")
        override fun onPartialResults(results: Bundle?) {
          if (current != id || results == null) return
          val stable = words(results)
          // Google RecognitionService can supply a tentative suffix before promoting it
          // into RESULTS_RECOGNITION. Other Android services may omit this extra.
          val suffix = results.getStringArrayList("android.speech.extra.UNSTABLE_TEXT")
            ?.firstOrNull().orEmpty().trim()
          sendEvent("live", mapOf("id" to id, "kind" to "partial", "text" to stable, "suffix" to suffix))
        }
        override fun onResults(results: Bundle?) {
          if (current != id) return
          val transcript = words(results)
          if (offline) cleanup() else current = null
          if (transcript.isBlank()) emit(id, "error", "No speech heard. Hold and try again.")
          else emit(id, "final", transcript)
        }
        override fun onError(error: Int) {
          if (current != id) return
          cleanup()
          emit(id, "error", when (error) {
            6, 7 -> "No speech heard. Check your microphone and hold to retry."
            12, 13 -> if (offline) missingMic else "This speech language is unavailable on this device. Type your message."
            1, 2 -> "Speech recognition could not reach its service. Check your connection."
            else -> "Microphone recognition failed ($error). Hold to retry or type your message."
          })
        }
        override fun onEvent(eventType: Int, params: Bundle?) {}
      })
      engine.startListening(Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
        putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
        putExtra(RecognizerIntent.EXTRA_LANGUAGE, locale)
        putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
        if (offline) putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE,true)
      })
    } catch (e: Exception) {
      cleanup()
      emit(id, "error", "Could not open the microphone. Check Android microphone access.")
    }
  }
}
