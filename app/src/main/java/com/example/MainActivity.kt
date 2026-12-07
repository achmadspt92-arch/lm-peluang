package com.example

import android.annotation.SuppressLint
import android.os.Bundle
import android.view.ViewGroup
import android.webkit.WebChromeClient
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Download
import androidx.compose.material.icons.rounded.Fullscreen
import androidx.compose.material.icons.rounded.FullscreenExit
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import com.example.ui.theme.LabPeluangTheme
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class MainActivity : ComponentActivity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    enableEdgeToEdge()
    setContent {
      LabPeluangTheme {
        LabPeluangScreen()
      }
    }
  }
}

private const val ASSET_LAB_URL = "file:///android_asset/lab_peluang.html"
private const val ASSET_LAB_FILENAME = "lab_peluang.html"
private const val EXPORT_SUGGESTED_NAME = "lab-peluang-kelas-xii.html"

@OptIn(ExperimentalMaterial3Api::class)
@SuppressLint("SetJavaScriptEnabled")
@Composable
fun LabPeluangScreen() {
  val context = LocalContext.current
  val scope = rememberCoroutineScope()
  val snackbarHostState = remember { SnackbarHostState() }
  var webViewRef by remember { mutableStateOf<WebView?>(null) }
  var isFullscreen by rememberSaveable { mutableStateOf(false) }

  val exportSuccessMsg = stringResource(R.string.export_success)
  val exportFailedMsg = stringResource(R.string.export_failed)

  val createHtmlLauncher = rememberLauncherForActivityResult(
    contract = ActivityResultContracts.CreateDocument("text/html")
  ) { uri ->
    if (uri != null) {
      scope.launch {
        val ok = withContext(Dispatchers.IO) {
          runCatching {
            context.assets.open(ASSET_LAB_FILENAME).use { input ->
              context.contentResolver.openOutputStream(uri)?.use { output ->
                input.copyTo(output)
              } ?: error("OutputStream null")
            }
          }.isSuccess
        }
        snackbarHostState.showSnackbar(if (ok) exportSuccessMsg else exportFailedMsg)
      }
    }
  }

  BackHandler(enabled = isFullscreen || (webViewRef?.canGoBack() == true)) {
    when {
      isFullscreen -> isFullscreen = false
      webViewRef?.canGoBack() == true -> webViewRef?.goBack()
    }
  }

  Scaffold(
    modifier = Modifier.fillMaxSize(),
    contentWindowInsets = WindowInsets.safeDrawing,
    snackbarHost = { SnackbarHost(hostState = snackbarHostState) },
    topBar = {
      if (!isFullscreen) {
        TopAppBar(
          colors = TopAppBarDefaults.topAppBarColors(
            containerColor = MaterialTheme.colorScheme.surface,
            titleContentColor = MaterialTheme.colorScheme.onSurface,
          ),
          title = {
            Column {
              Text(
                text = stringResource(R.string.app_name),
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.Bold,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
              )
              Text(
                text = stringResource(R.string.app_subtitle),
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
              )
            }
          },
          actions = {
            IconButton(
              onClick = { webViewRef?.loadUrl(ASSET_LAB_URL) },
              modifier = Modifier
                .size(48.dp)
                .testTag("reset_lab_button"),
            ) {
              Icon(
                imageVector = Icons.Rounded.Refresh,
                contentDescription = stringResource(R.string.action_reset),
              )
            }
            IconButton(
              onClick = { createHtmlLauncher.launch(EXPORT_SUGGESTED_NAME) },
              modifier = Modifier
                .size(48.dp)
                .testTag("export_html_button"),
            ) {
              Icon(
                imageVector = Icons.Rounded.Download,
                contentDescription = stringResource(R.string.action_export_html),
              )
            }
            IconButton(
              onClick = { isFullscreen = true },
              modifier = Modifier
                .size(48.dp)
                .testTag("fullscreen_button"),
            ) {
              Icon(
                imageVector = Icons.Rounded.Fullscreen,
                contentDescription = stringResource(R.string.action_fullscreen),
              )
            }
          },
        )
      }
    },
  ) { innerPadding ->
    Box(
      modifier = Modifier
        .fillMaxSize()
        .padding(innerPadding),
    ) {
      AndroidView(
        modifier = Modifier
          .fillMaxSize()
          .testTag("lab_webview"),
        factory = { ctx ->
          WebView(ctx).apply {
            layoutParams = ViewGroup.LayoutParams(
              ViewGroup.LayoutParams.MATCH_PARENT,
              ViewGroup.LayoutParams.MATCH_PARENT,
            )
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.useWideViewPort = true
            settings.loadWithOverviewMode = true
            settings.setSupportZoom(true)
            settings.builtInZoomControls = true
            settings.displayZoomControls = false
            webViewClient = WebViewClient()
            webChromeClient = WebChromeClient()
            loadUrl(ASSET_LAB_URL)
            webViewRef = this
          }
        },
        update = { webView ->
          webViewRef = webView
        },
      )

      AnimatedVisibility(
        visible = isFullscreen,
        enter = fadeIn(),
        exit = fadeOut(),
        modifier = Modifier
          .align(Alignment.TopEnd)
          .statusBarsPadding()
          .padding(12.dp),
      ) {
        FilledTonalButton(
          onClick = { isFullscreen = false },
          modifier = Modifier.testTag("exit_fullscreen_button"),
        ) {
          Icon(
            imageVector = Icons.Rounded.FullscreenExit,
            contentDescription = stringResource(R.string.action_exit_fullscreen),
            modifier = Modifier.padding(end = 6.dp),
          )
          Text(text = stringResource(R.string.action_exit_fullscreen))
        }
      }
    }
  }
}
