package de.ausweg.app;

import android.content.Context;
import androidx.annotation.NonNull;
import androidx.biometric.BiometricManager;
import androidx.biometric.BiometricPrompt;
import androidx.core.content.ContextCompat;
import androidx.fragment.app.FragmentActivity;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "AuswegLock")
public class AuswegLockPlugin extends Plugin {

    private static final int ALLOWED_AUTHENTICATORS =
        BiometricManager.Authenticators.BIOMETRIC_STRONG | BiometricManager.Authenticators.DEVICE_CREDENTIAL;

    @PluginMethod
    public void isAvailable(PluginCall call) {
        int result = BiometricManager.from(getContext()).canAuthenticate(ALLOWED_AUTHENTICATORS);
        JSObject out = new JSObject();
        out.put("available", result == BiometricManager.BIOMETRIC_SUCCESS);
        out.put("reason", result);
        call.resolve(out);
    }

    @PluginMethod
    public void authenticate(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            try {
                Context context = getContext();
                int can = BiometricManager.from(context).canAuthenticate(ALLOWED_AUTHENTICATORS);
                if (can != BiometricManager.BIOMETRIC_SUCCESS || !(getActivity() instanceof FragmentActivity)) {
                    JSObject out = new JSObject();
                    out.put("ok", false);
                    out.put("reason", "unavailable");
                    call.resolve(out);
                    return;
                }
                BiometricPrompt.PromptInfo promptInfo = new BiometricPrompt.PromptInfo.Builder()
                    .setTitle("AUSWEG entsperren")
                    .setSubtitle("Bestätige mit Fingerabdruck oder Geräte-PIN")
                    .setAllowedAuthenticators(ALLOWED_AUTHENTICATORS)
                    .build();
                BiometricPrompt prompt = new BiometricPrompt(
                    (FragmentActivity) getActivity(),
                    ContextCompat.getMainExecutor(context),
                    new BiometricPrompt.AuthenticationCallback() {
                        @Override
                        public void onAuthenticationSucceeded(@NonNull BiometricPrompt.AuthenticationResult result) {
                            JSObject out = new JSObject();
                            out.put("ok", true);
                            call.resolve(out);
                        }

                        @Override
                        public void onAuthenticationError(int errorCode, @NonNull CharSequence errString) {
                            JSObject out = new JSObject();
                            out.put("ok", false);
                            out.put("reason", "cancelled");
                            out.put("message", errString.toString());
                            call.resolve(out);
                        }
                    }
                );
                prompt.authenticate(promptInfo);
            } catch (Exception error) {
                JSObject out = new JSObject();
                out.put("ok", false);
                out.put("reason", "error");
                call.resolve(out);
            }
        });
    }
}
