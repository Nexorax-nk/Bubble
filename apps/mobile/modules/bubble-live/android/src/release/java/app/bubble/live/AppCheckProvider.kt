package app.bubble.live
import com.google.firebase.appcheck.playintegrity.PlayIntegrityAppCheckProviderFactory
internal fun appCheckProvider() = PlayIntegrityAppCheckProviderFactory.getInstance()

internal const val isJudgeBuild = false
