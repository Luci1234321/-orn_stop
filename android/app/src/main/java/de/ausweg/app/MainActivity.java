package de.ausweg.app;

import android.content.Intent;
import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(AuswegUpdaterPlugin.class);
        registerPlugin(AuswegShortcutsPlugin.class);
        registerPlugin(AuswegLockPlugin.class);
        registerPlugin(AuswegTikTokPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        if (intent == null) return;
        String action = intent.getStringExtra("ausweg_action");
        if ("urge".equals(action)) {
            intent.removeExtra("ausweg_action");
            if (bridge != null && bridge.getWebView() != null) {
                bridge.getWebView().post(() ->
                    bridge.getWebView().evaluateJavascript(
                        "window.dispatchEvent(new CustomEvent('ausweg:shortcut', { detail: { action: 'urge' } }));",
                        null
                    )
                );
            }
        }
    }
}
