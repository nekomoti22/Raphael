import {
  CreateStartUpPageContainer,
  TextContainerProperty,
  waitForEvenAppBridge,
} from '@evenrealities/even_hub_sdk'

// グラスマイクを使うフラグを立てる（index.html側で検知してブラウザマイク処理を回避する）
;(window as any).useGlassesMic = true

async function init() {
  console.log('[Even G2] Connecting to bridge...')
  const bridge = await waitForEvenAppBridge()
  console.log('[Even G2] Connected to bridge!')

  // 初期画面表示
  await renderDisplay('待機中 (グラスをタップして開始)')

  // 1. DOMの #status 要素の変更を監視して、グラスの画面表示を更新
  const statusEl = document.getElementById('status')
  if (statusEl) {
    const observer = new MutationObserver(async () => {
      const statusText = statusEl.innerText || ''
      console.log(`[Even G2] Status changed in DOM: ${statusText}`)
      
      // グラスディスプレイのテキストを更新
      await renderDisplay(statusText)

      // WebSocket接続状態に応じてマイクを制御
      if (statusText.includes('接続成功')) {
        console.log('[Even G2] Starting glasses microphone...')
        try {
          await bridge.audioControl(true)
          console.log('[Even G2] Glasses microphone started successfully!')
        } catch (err) {
          console.error('[Even G2] Failed to start glasses microphone:', err)
        }
      } else if (
        statusText.includes('待機中') ||
        statusText.includes('切断されました') ||
        statusText.includes('対話が終了しました') ||
        statusText.includes('失敗しました')
      ) {
        console.log('[Even G2] Stopping glasses microphone...')
        try {
          await bridge.audioControl(false)
          console.log('[Even G2] Glasses microphone stopped successfully!')
        } catch (err) {
          console.error('[Even G2] Failed to stop glasses microphone:', err)
        }
      }
    })

    observer.observe(statusEl, { childList: true, characterData: true, subtree: true })
  }

  // 2. グラスからのタッチイベントやマイク音声をリッスン
  bridge.onEvenHubEvent((event) => {
    // タッチ/クリックイベントの検知
    if (event.sysEvent) {
      const eventType = event.sysEvent.eventType
      // CLICK_EVENT は 0 (Protobufの特性上 undefined になる場合がある)
      const isClick = eventType === 0 || eventType === undefined
      console.log(`[Even G2] Touch Event received. type: ${eventType}, isClick: ${isClick}`)

      if (isClick) {
        const startBtn = document.getElementById('startBtn') as HTMLButtonElement | null
        if (startBtn && !startBtn.disabled) {
          console.log('[Even G2] Simulating click on startBtn from glasses tap...')
          startBtn.click()
        }
      }
    }

    // マイクPCM音声データの転送
    if (event.audioEvent && event.audioEvent.audioPcm) {
      const pcmData = event.audioEvent.audioPcm // Uint8Array
      sendAudioToGemini(pcmData)
    }
  })

  // グラスの描画ヘルパー関数
  async function renderDisplay(statusText: string) {
    try {
      const titleContainer = new TextContainerProperty({
        containerID: 1,
        containerName: 'title',
        content: 'ラファエル',
        xPosition: 40,
        yPosition: 40,
        width: 496,
        height: 50,
        isEventCapture: 1, // タップを検知できるようにする
      })

      const statusContainer = new TextContainerProperty({
        containerID: 2,
        containerName: 'status',
        content: statusText,
        xPosition: 40,
        yPosition: 100,
        width: 496,
        height: 40,
        isEventCapture: 0,
      })

      await bridge.createStartUpPageContainer(
        new CreateStartUpPageContainer({
          containerTotalNum: 2,
          textObject: [titleContainer, statusContainer],
          listObject: [],
          currentSelectedItem: 0,
        })
      )
      console.log(`[Even G2] Rendered status: ${statusText}`)
    } catch (err) {
      console.error('[Even G2] Failed to render display:', err)
    }
  }
}

// Uint8Array の PCM 16kHz データを Base64 に変換して Gemini WebSocket へ送信する関数
function sendAudioToGemini(pcmUint8: Uint8Array) {
  const ws = (window as any).ws as WebSocket | undefined
  if (ws && ws.readyState === WebSocket.OPEN) {
    // Uint8Array から Base64 文字列を作成
    let binary = ''
    const len = pcmUint8.byteLength
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(pcmUint8[i])
    }
    const base64Audio = btoa(binary)

    ws.send(
      JSON.stringify({
        realtimeInput: {
          audio: {
            mimeType: 'audio/pcm;rate=16000',
            data: base64Audio,
          },
        },
      })
    )
  }
}

// ページ読み込み完了後に初期化
if (document.readyState === 'complete') {
  init()
} else {
  window.addEventListener('load', init)
}
