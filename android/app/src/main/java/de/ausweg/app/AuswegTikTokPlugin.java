package de.ausweg.app;

import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.provider.Settings;
import android.text.TextUtils;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "AuswegTikTok")
public class AuswegTikTokPlugin extends Plugin {

    @PluginMethod
    public void getStatus(PluginCall call) {
        call.resolve(buildStatus());
    }

    @PluginMethod
    public void setEnabled(PluginCall call) {
        boolean enabled = Boolean.TRUE.equals(call.getBoolean("enabled", false));
        SharedPreferences prefs = getContext().getSharedPreferences(
            AuswegTikTokService.PREFS_NAME,
            Context.MODE_PRIVATE
        );
        prefs.edit().putBoolean(AuswegTikTokService.PREF_ENABLED, enabled).apply();
        if (!enabled) AuswegTikTokService.hideIfShowing();
        call.resolve(buildStatus());
    }

    @PluginMethod
    public void openAccessibilitySettings(PluginCall call) {
        try {
            Intent intent = new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS);
            if (getActivity() != null) {
                getActivity().startActivity(intent);
            } else {
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(intent);
            }
            JSObject out = new JSObject();
            out.put("ok", true);
            call.resolve(out);
        } catch (Exception error) {
            call.reject("Einstellungen konnten nicht geöffnet werden.");
        }
    }

    private JSObject buildStatus() {
        Context context = getContext();
        JSObject out = new JSObject();
        out.put("available", true);
        out.put("enabled", AuswegTikTokService.isGuardEnabled(context));
        out.put("accessibilityEnabled", isServiceEnabled(context));
        out.put("running", AuswegTikTokService.isServiceConnected());
        return out;
    }

    private boolean isServiceEnabled(Context context) {
        ComponentName component = new ComponentName(context, AuswegTikTokService.class);
        String enabledServices = Settings.Secure.getString(
            context.getContentResolver(),
            Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES
        );
        if (enabledServices == null || enabledServices.isEmpty()) return false;
        String full = component.flattenToString();
        String shortName = component.flattenToShortString();
        TextUtils.SimpleStringSplitter splitter = new TextUtils.SimpleStringSplitter(':');
        splitter.setString(enabledServices);
        while (splitter.hasNext()) {
            String item = splitter.next();
            if (item.equalsIgnoreCase(full) || item.equalsIgnoreCase(shortName)) return true;
        }
        return false;
    }
}
