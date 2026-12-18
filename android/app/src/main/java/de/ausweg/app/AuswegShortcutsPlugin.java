package de.ausweg.app;

import android.content.Intent;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "AuswegShortcuts")
public class AuswegShortcutsPlugin extends Plugin {

    @PluginMethod
    public void consumeLaunchAction(PluginCall call) {
        JSObject out = new JSObject();
        String action = "";
        if (getActivity() != null) {
            Intent intent = getActivity().getIntent();
            if (intent != null) {
                String value = intent.getStringExtra("ausweg_action");
                if (value != null) {
                    action = value;
                    intent.removeExtra("ausweg_action");
                }
            }
        }
        out.put("action", action);
        call.resolve(out);
    }
}
