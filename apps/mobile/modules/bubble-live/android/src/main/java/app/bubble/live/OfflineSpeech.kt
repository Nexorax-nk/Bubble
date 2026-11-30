package app.bubble.live

import android.content.Context
import android.media.AudioFormat
import android.media.AudioRecord
import android.media.MediaRecorder
import kotlinx.coroutines.*
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import java.io.File
import java.net.URL
import java.util.zip.ZipInputStream
import org.json.JSONObject
import org.vosk.Model
import org.vosk.Recognizer

internal class OfflineSpeech(private val context: Context) {
  private val models = mapOf("en" to "vosk-model-small-en-us-0.15", "ja" to "vosk-model-small-ja-0.22", "hi" to "vosk-model-small-hi-0.22")
  private val root = File(context.noBackupFilesDir, "speech")
  private val installLock = Mutex()
  private fun modelName(locale: String): String? {
    if (locale.equals("en-IN", ignoreCase = true)) return "vosk-model-small-en-in-0.4"
    return models[locale.substringBefore('-').lowercase()]
  }
  fun status(locale: String): String {
    val name = modelName(locale) ?: return "unsupported"
    return if (File(root, name).isDirectory) "ready" else "downloadable"
  }

  suspend fun remove(locale: String) = withContext(Dispatchers.IO) {
    installLock.withLock { modelName(locale)?.let { check(File(root,it).deleteRecursively()) }; Unit }
  }

  suspend fun prepare(locale: String, progress: (Int) -> Unit = {}) = withContext(Dispatchers.IO) {
    installLock.withLock {
      val name = modelName(locale) ?: return@withLock
      if (status(locale) == "ready") return@withLock
      root.mkdirs()
      val staging = File(root, "$name.partial")
      staging.deleteRecursively()
      staging.mkdirs()
      try {
        val connection = URL("https://alphacephei.com/vosk/models/$name.zip").openConnection()
        connection.connectTimeout = 20000
        connection.readTimeout = 60000
        val stream = connection.getInputStream()
        val total = connection.contentLengthLong
        val counted = object : java.io.FilterInputStream(stream) {
          var received = 0L
          var last = -1
          override fun read(buffer: ByteArray, offset: Int, length: Int): Int {
            val n = super.read(buffer,offset,length)
            if (n > 0 && total > 0) {
              received += n
              val percent = (received * 100 / total).toInt().coerceIn(0,99)
              if (percent != last) { last = percent; progress(percent) }
            }
            return n
          }
        }
        ZipInputStream(counted.buffered()).use { zip ->
          var entry = zip.nextEntry
          while (entry != null) {
            ensureActive()
            val path = entry.name.removePrefix("$name/")
            if (path.isNotEmpty() && !entry.isDirectory) {
              val file = File(staging,path)
              require(file.canonicalPath.startsWith(staging.canonicalPath + File.separator))
              file.parentFile?.mkdirs()
              file.outputStream().use { zip.copyTo(it) }
            }
            entry = zip.nextEntry
          }
        }
        check(File(staging,"am/final.mdl").isFile && File(staging,"conf/model.conf").isFile && staging.renameTo(File(root,name))) { "Speech download incomplete. Please retry." }
      } finally { staging.deleteRecursively() }
    }
  }

  // Start recording before loading Vosk so the first words survive a cold start.
  suspend fun capture(locale: String, releasedAt: () -> Long, event: (String,String) -> Unit) = coroutineScope {
    if (releasedAt() >= 0) return@coroutineScope
    val rate = 16000
    val min = AudioRecord.getMinBufferSize(rate,AudioFormat.CHANNEL_IN_MONO,AudioFormat.ENCODING_PCM_16BIT)
    require(min > 0)
    val mic = AudioRecord(MediaRecorder.AudioSource.VOICE_RECOGNITION,rate,AudioFormat.CHANNEL_IN_MONO,
      AudioFormat.ENCODING_PCM_16BIT,maxOf(min,rate * 2 * 4))
    val segments = mutableListOf<String>()
    val separator = if (locale.startsWith("ja")) "" else " "
    fun words(json: String, key: String) = JSONObject(json).optString(key).trim()
    try {
      mic.startRecording()
      check(mic.recordingState == AudioRecord.RECORDSTATE_RECORDING)
      val started = android.os.SystemClock.elapsedRealtime()
      event("ready","")
      // Drain the microphone independently of model loading and decoding on slower phones.
      val frames = kotlinx.coroutines.channels.Channel<ShortArray>(400)
      val reader = launch(Dispatchers.IO) {
        try {
          var samples = 0L
          var lastMeter = 0L
          val buffer = ShortArray(800)
          while (isActive) {
            val release = releasedAt()
            val size = if (release < 0) buffer.size else {
              val end = (release - started).coerceAtLeast(0) * rate / 1000
              (end - samples).coerceIn(0L,buffer.size.toLong()).toInt()
            }
            if (size == 0) break
            val count = mic.read(buffer,0,size,if (release < 0) AudioRecord.READ_BLOCKING else AudioRecord.READ_NON_BLOCKING)
            if (count == 0 && release >= 0) break
            check(count > 0)
            samples += count
            val now = android.os.SystemClock.elapsedRealtime()
            if (release < 0 && now - lastMeter >= 90) {
              var energy = 0.0
              for (i in 0 until count) energy += buffer[i].toDouble() * buffer[i]
              val rms = kotlin.math.sqrt(energy / count)
              val level = (20 * kotlin.math.log10(rms.coerceAtLeast(1.0) / 32768) + 60) / 6
              event("level",level.coerceIn(0.0,10.0).toString())
              lastMeter = now
            }
            check(frames.trySend(buffer.copyOf(count)).isSuccess) { "Offline decoder fell behind recording." }
          }
        } finally { frames.close() }
      }
      try {
      Model(File(root,modelName(locale)!!).path).use { model ->
        Recognizer(model,rate.toFloat()).use { decoder ->
          var previous = ""
          var lastWords = ""
          for (buffer in frames) {
            val count = buffer.size
            val partial = if (decoder.acceptWaveForm(buffer,count)) {
              words(decoder.result,"text").takeIf { it.isNotEmpty() }?.let(segments::add)
              ""
            } else words(decoder.partialResult,"partial")
            val text = (segments + partial).joinToString(separator).trim()
            if (text.isNotBlank()) lastWords = text
            if (text != previous) { event("partial",text); previous = text }
          }
          val final = (segments + words(decoder.finalResult,"text")).joinToString(separator).trim().ifEmpty { lastWords }
          if (final.isEmpty()) event("error","No speech heard. Hold again and speak after Listening appears.")
          else event("final",final)
        }
      }
      } finally { withContext(NonCancellable) { reader.cancelAndJoin() } }
    } finally { mic.release() }
  }
}
