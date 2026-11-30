package app.bubble.live
import com.google.firebase.appcheck.debug.DebugAppCheckProviderFactory
internal fun appCheckProvider() = DebugAppCheckProviderFactory.getInstance()

internal const val isJudgeBuild = false
