package app.bubble.live

import com.google.android.gms.tasks.Tasks
import com.google.firebase.appcheck.AppCheckProvider
import com.google.firebase.appcheck.AppCheckProviderFactory
import com.google.firebase.appcheck.AppCheckToken
import org.json.JSONObject
import java.net.URL
import java.util.concurrent.Executors
import javax.net.ssl.HttpsURLConnection

internal const val isJudgeBuild = true
private val worker = Executors.newSingleThreadExecutor()
internal fun appCheckProvider() = AppCheckProviderFactory { app ->
  AppCheckProvider {
    Tasks.call(worker) {
      val settings = app.applicationContext.getSharedPreferences("bubble_judging", 0)
      val code = requireNotNull(settings.getString("access", null))
      val opts = app.options
      val path = "projects/${opts.gcmSenderId}/apps/${opts.applicationId}:exchangeDebugToken"
      val conn = URL("https://firebaseappcheck.googleapis.com/v1/$path").openConnection() as HttpsURLConnection
      try {
        conn.connectTimeout = 12000
        conn.readTimeout = 15000
        conn.requestMethod = "POST"
        conn.doOutput = true
        conn.setRequestProperty("Content-Type", "application/json")
        conn.setRequestProperty("X-Goog-Api-Key", opts.apiKey)
        conn.outputStream.use { it.write(JSONObject().put("debugToken",code).toString().toByteArray()) }
        check(conn.responseCode == 200) { "Firebase rejected judge access (HTTP ${conn.responseCode})." }
        val body = JSONObject(conn.inputStream.bufferedReader().use { it.readText() })
        val value = body.getString("token")
        val expires = System.currentTimeMillis() + (body.getString("ttl").removeSuffix("s").toDouble()*1000).toLong()
        object : AppCheckToken() {
          override fun getToken() = value
          override fun getExpireTimeMillis() = expires
        }
      } finally { conn.disconnect() }
    }
  }
}
