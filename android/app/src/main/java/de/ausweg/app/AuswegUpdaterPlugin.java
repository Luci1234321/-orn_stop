package de.ausweg.app;

import android.content.ClipData;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@CapacitorPlugin(name = "AuswegUpdater")
public class AuswegUpdaterPlugin extends Plugin {

    private final ExecutorService executor = Executors.newSingleThreadExecutor();
    private volatile PluginCall pendingCall;
    private volatile String pendingUrl;
    private volatile boolean waitingForPermission;

    @PluginMethod
    public void installApk(PluginCall call) {
        String url = call.getString("url");
        if (url == null) {
            call.reject("Download-Adresse fehlt.");
            return;
        }
        Uri uri;
        try {
            uri = Uri.parse(url);
        } catch (Exception error) {
            call.reject("Download-Adresse ist ungültig.");
            return;
        }
        String host = uri.getHost();
        boolean allowedHost =
            host != null && (host.equals("github.com") || host.endsWith(".githubusercontent.com"));
        if (!"https".equals(uri.getScheme()) || !allowedHost) {
            call.reject("Download-Adresse ist nicht erlaubt.");
            return;
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !canInstallPackages()) {
            pendingCall = call;
            pendingUrl = url;
            waitingForPermission = true;
            getActivity().runOnUiThread(() -> {
                try {
                    Intent settingsIntent = new Intent(
                        Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                        Uri.parse("package:" + getContext().getPackageName())
                    );
                    getActivity().startActivity(settingsIntent);
                } catch (Exception error) {
                    waitingForPermission = false;
                    pendingCall = null;
                    pendingUrl = null;
                    call.reject("Einstellungen konnten nicht geöffnet werden.");
                }
            });
            return;
        }

        startDownload(call, url);
    }

    @Override
    protected void handleOnResume() {
        super.handleOnResume();
        if (!waitingForPermission || pendingCall == null || pendingUrl == null) {
            return;
        }
        waitingForPermission = false;
        PluginCall call = pendingCall;
        String url = pendingUrl;
        pendingCall = null;
        pendingUrl = null;
        if (canInstallPackages()) {
            startDownload(call, url);
        } else {
            JSObject result = new JSObject();
            result.put("status", "permission");
            call.resolve(result);
        }
    }

    @Override
    protected void handleOnDestroy() {
        waitingForPermission = false;
        pendingCall = null;
        pendingUrl = null;
        executor.shutdownNow();
        super.handleOnDestroy();
    }

    private boolean canInstallPackages() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            return true;
        }
        return getContext().getPackageManager().canRequestPackageInstalls();
    }

    private void startDownload(PluginCall call, String url) {
        executor.execute(() -> {
            HttpURLConnection connection = null;
            File tempFile = null;
            try {
                URL downloadUrl = new URL(url);
                connection = (HttpURLConnection) downloadUrl.openConnection();
                connection.setInstanceFollowRedirects(true);
                connection.setConnectTimeout(20000);
                connection.setReadTimeout(60000);
                connection.setRequestProperty("Accept", "application/octet-stream");
                connection.setRequestProperty("User-Agent", "AUSWEG-Android-Updater");
                int status = connection.getResponseCode();
                if (status != HttpURLConnection.HTTP_OK) {
                    throw new IOException("Download fehlgeschlagen (HTTP " + status + ").");
                }

                File dir = new File(getContext().getCacheDir(), "updates");
                if (!dir.exists() && !dir.mkdirs()) {
                    throw new IOException("Update-Ordner konnte nicht angelegt werden.");
                }
                File apkFile = new File(dir, "ausweg-update.apk");
                tempFile = new File(dir, "ausweg-update.apk.part");

                try (
                    InputStream input = connection.getInputStream();
                    FileOutputStream output = new FileOutputStream(tempFile)
                ) {
                    byte[] buffer = new byte[32768];
                    int read;
                    long total = 0;
                    while ((read = input.read(buffer)) != -1) {
                        output.write(buffer, 0, read);
                        total += read;
                    }
                    if (total < 100000) {
                        throw new IOException("Die heruntergeladene Datei ist zu klein.");
                    }
                }

                verifyApk(tempFile);

                if (apkFile.exists() && !apkFile.delete()) {
                    throw new IOException("Alte Update-Datei konnte nicht entfernt werden.");
                }
                if (!tempFile.renameTo(apkFile)) {
                    throw new IOException("Update-Datei konnte nicht gespeichert werden.");
                }
                tempFile = null;

                Uri apkUri = FileProvider.getUriForFile(
                    getContext(),
                    getContext().getPackageName() + ".fileprovider",
                    apkFile
                );
                getActivity().runOnUiThread(() -> openInstaller(call, apkUri));
            } catch (Exception error) {
                if (tempFile != null && tempFile.exists()) {
                    // unvollständige Datei entfernen
                    tempFile.delete();
                }
                String message = error.getMessage() != null ? error.getMessage() : "Download fehlgeschlagen.";
                getActivity().runOnUiThread(() -> call.reject(message));
            } finally {
                if (connection != null) {
                    connection.disconnect();
                }
            }
        });
    }

    private void verifyApk(File file) throws IOException {
        PackageManager packageManager = getContext().getPackageManager();
        PackageInfo updateInfo;
        PackageInfo currentInfo;
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                updateInfo = packageManager.getPackageArchiveInfo(
                    file.getAbsolutePath(),
                    PackageManager.PackageInfoFlags.of(0)
                );
                currentInfo = packageManager.getPackageInfo(
                    getContext().getPackageName(),
                    PackageManager.PackageInfoFlags.of(0)
                );
            } else {
                updateInfo = packageManager.getPackageArchiveInfo(file.getAbsolutePath(), 0);
                currentInfo = packageManager.getPackageInfo(getContext().getPackageName(), 0);
            }
        } catch (Exception error) {
            throw new IOException("Die geladene Datei konnte nicht geprüft werden.");
        }
        if (updateInfo == null) {
            throw new IOException("Die geladene Datei ist keine gültige APK.");
        }
        if (!getContext().getPackageName().equals(updateInfo.packageName)) {
            throw new IOException("Die geladene APK gehört nicht zu AUSWEG.");
        }
        long updateCode =
            Build.VERSION.SDK_INT >= Build.VERSION_CODES.P ? updateInfo.getLongVersionCode() : updateInfo.versionCode;
        long currentCode =
            Build.VERSION.SDK_INT >= Build.VERSION_CODES.P ? currentInfo.getLongVersionCode() : currentInfo.versionCode;
        if (updateCode <= currentCode) {
            throw new IOException("Die geladene Datei enthält keine neuere Version.");
        }
    }

    private void openInstaller(PluginCall call, Uri apkUri) {
        try {
            Intent installIntent = new Intent(Intent.ACTION_VIEW);
            installIntent.setDataAndType(apkUri, "application/vnd.android.package-archive");
            installIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
            installIntent.setClipData(ClipData.newRawUri("ausweg-update.apk", apkUri));
            getActivity().startActivity(installIntent);
            JSObject result = new JSObject();
            result.put("status", "installer");
            call.resolve(result);
        } catch (Exception error) {
            call.reject("Installationsdialog konnte nicht geöffnet werden.");
        }
    }
}
