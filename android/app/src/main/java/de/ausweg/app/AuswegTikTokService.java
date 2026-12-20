package de.ausweg.app;

import android.accessibilityservice.AccessibilityService;
import android.animation.ValueAnimator;
import android.app.KeyguardManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.res.ColorStateList;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.CountDownTimer;
import android.os.Handler;
import android.os.Looper;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowManager;
import android.view.accessibility.AccessibilityEvent;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.ScrollView;
import android.widget.TextView;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

public class AuswegTikTokService extends AccessibilityService {

    static final String PREFS_NAME = "ausweg_tiktok";
    static final String PREF_ENABLED = "enabled";

    private static final long BREATH_MILLIS = 20000L;
    private static final long TICK_MILLIS = 100L;
    private static final Set<String> TIKTOK_PACKAGES = new HashSet<>(Arrays.asList(
        "com.zhiliaoapp.musically",
        "com.zhiliaoapp.musically.go",
        "com.ss.android.ugc.trill",
        "com.ss.android.ugc.aweme"
    ));

    private static final int COLOR_BG = Color.parseColor("#12251F");
    private static final int COLOR_TEXT = Color.parseColor("#FFFDF8");
    private static final int COLOR_MUTED = Color.parseColor("#C7CEC5");
    private static final int COLOR_ACCENT = Color.parseColor("#D7E58D");
    private static final int COLOR_ACCENT_DARK = Color.parseColor("#16241D");

    private static AuswegTikTokService instance;

    private WindowManager windowManager;
    private Handler mainHandler;
    private View overlayView;
    private View introView;
    private View breathCircle;
    private TextView countdownText;
    private TextView phaseText;
    private ProgressBar progressBar;
    private LinearLayout choiceGroup;
    private CountDownTimer countDownTimer;
    private ValueAnimator breathAnimator;
    private boolean allowedUntilLeave = false;

    @Override
    protected void onServiceConnected() {
        super.onServiceConnected();
        instance = this;
        windowManager = (WindowManager) getSystemService(Context.WINDOW_SERVICE);
        mainHandler = new Handler(Looper.getMainLooper());
    }

    @Override
    public void onAccessibilityEvent(AccessibilityEvent event) {
        if (event == null) return;
        String pkg = event.getPackageName() == null ? "" : event.getPackageName().toString();
        int type = event.getEventType();

        if (TIKTOK_PACKAGES.contains(pkg)) {
            if (type != AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED
                && type != AccessibilityEvent.TYPE_WINDOWS_CHANGED) return;
            if (!isGuardEnabled(this) || allowedUntilLeave) return;
            if (isDeviceLocked()) return;
            showOverlayIfNeeded();
            return;
        }

        if (type == AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED && !pkg.isEmpty()) {
            if (pkg.equals("com.android.systemui") || pkg.equals(getPackageName())) return;
            allowedUntilLeave = false;
            if (overlayView != null) hideOverlay();
        }
    }

    @Override
    public void onInterrupt() {
        /* Kein Sprech- oder Feedbackdienst. */
    }

    @Override
    public boolean onUnbind(Intent intent) {
        hideOverlay();
        if (instance == this) instance = null;
        return super.onUnbind(intent);
    }

    @Override
    public void onDestroy() {
        hideOverlay();
        if (instance == this) instance = null;
        super.onDestroy();
    }

    static boolean isGuardEnabled(Context context) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        return prefs.getBoolean(PREF_ENABLED, false);
    }

    static boolean isServiceConnected() {
        return instance != null;
    }

    static void hideIfShowing() {
        final AuswegTikTokService service = instance;
        if (service == null || service.mainHandler == null) return;
        service.mainHandler.post(service::hideOverlay);
    }

    private boolean isDeviceLocked() {
        KeyguardManager keyguard = (KeyguardManager) getSystemService(Context.KEYGUARD_SERVICE);
        return keyguard != null && keyguard.isKeyguardLocked();
    }

    private int dp(float value) {
        return Math.round(TypedValue.applyDimension(
            TypedValue.COMPLEX_UNIT_DIP,
            value,
            getResources().getDisplayMetrics()
        ));
    }

    private GradientDrawable pill(int color, float radiusDp) {
        GradientDrawable shape = new GradientDrawable();
        shape.setShape(GradientDrawable.RECTANGLE);
        shape.setColor(color);
        shape.setCornerRadius(dp(radiusDp));
        return shape;
    }

    private TextView makeText(String text, float sizeSp, int color, int style) {
        TextView view = new TextView(this);
        view.setText(text);
        view.setTextSize(TypedValue.COMPLEX_UNIT_SP, sizeSp);
        view.setTextColor(color);
        view.setTypeface(Typeface.create("sans-serif", style));
        view.setGravity(Gravity.CENTER);
        view.setLineSpacing(dp(2), 1f);
        return view;
    }

    private LinearLayout.LayoutParams wrapParams(int topDp) {
        LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.WRAP_CONTENT,
            LinearLayout.LayoutParams.WRAP_CONTENT
        );
        params.topMargin = dp(topDp);
        return params;
    }

    private LinearLayout.LayoutParams matchParams(int heightPx, int topDp) {
        LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT,
            heightPx
        );
        params.topMargin = dp(topDp);
        return params;
    }

    private LinearLayout.LayoutParams fixedParams(int widthPx, int heightPx, int topDp) {
        LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(widthPx, heightPx);
        params.topMargin = dp(topDp);
        return params;
    }

    private Button makeButton(String label, int bgColor, int textColor, int strokeColor) {
        Button button = new Button(this);
        button.setText(label);
        button.setAllCaps(false);
        button.setTextSize(TypedValue.COMPLEX_UNIT_SP, 16f);
        button.setTextColor(textColor);
        button.setTypeface(Typeface.create("sans-serif", Typeface.BOLD));
        GradientDrawable background = pill(bgColor, 18f);
        if (strokeColor != 0) background.setStroke(dp(1.5f), strokeColor);
        button.setBackground(background);
        button.setMinHeight(dp(54));
        button.setPadding(dp(18), dp(12), dp(18), dp(12));
        button.setStateListAnimator(null);
        return button;
    }

    private void showOverlayIfNeeded() {
        if (overlayView != null || windowManager == null) return;
        buildOverlay();
        if (overlayView == null) return;
        WindowManager.LayoutParams params = new WindowManager.LayoutParams(
            WindowManager.LayoutParams.MATCH_PARENT,
            WindowManager.LayoutParams.MATCH_PARENT,
            WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
            WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN
                | WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS
                | WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON,
            PixelFormat.TRANSLUCENT
        );
        params.gravity = Gravity.TOP | Gravity.START;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            params.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        }
        try {
            windowManager.addView(overlayView, params);
            overlayView.requestFocus();
        } catch (Exception error) {
            overlayView = null;
            return;
        }
        startCountdown();
    }

    private void buildOverlay() {
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(COLOR_BG);
        root.setFocusable(true);
        root.setFocusableInTouchMode(true);
        root.setOnKeyListener((view, keyCode, event) -> keyCode == KeyEvent.KEYCODE_BACK);

        ScrollView scroll = new ScrollView(this);
        scroll.setFillViewport(true);
        scroll.setVerticalScrollBarEnabled(false);

        LinearLayout content = new LinearLayout(this);
        content.setOrientation(LinearLayout.VERTICAL);
        content.setGravity(Gravity.CENTER_HORIZONTAL);
        content.setPadding(dp(28), dp(48), dp(28), dp(48));
        int screenHeight = getResources().getDisplayMetrics().heightPixels;
        content.setLayoutParams(new FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.MATCH_PARENT,
            Math.max(screenHeight, dp(480))
        ));

        TextView kicker = makeText("AUSWEG · TIKTOK-SCHUTZ", 12f, COLOR_ACCENT, Typeface.BOLD);
        kicker.setLetterSpacing(0.14f);
        content.addView(kicker, wrapParams(0));

        TextView title = makeText("Durchatmen", 40f, COLOR_TEXT, Typeface.NORMAL);
        title.setTypeface(Typeface.create("serif", Typeface.NORMAL));
        content.addView(title, wrapParams(6));

        TextView intro = makeText("TikTok wartet. Atme erst einmal ruhig durch.", 15f, COLOR_MUTED, Typeface.NORMAL);
        intro.setLineSpacing(dp(3), 1f);
        content.addView(intro, matchParams(LinearLayout.LayoutParams.WRAP_CONTENT, 8));
        introView = intro;

        FrameLayout circle = new FrameLayout(this);
        GradientDrawable circleBg = new GradientDrawable();
        circleBg.setShape(GradientDrawable.OVAL);
        circleBg.setColor(Color.argb(36, 215, 229, 141));
        circleBg.setStroke(dp(3), COLOR_ACCENT);
        circle.setBackground(circleBg);
        countdownText = makeText("20", 56f, COLOR_TEXT, Typeface.BOLD);
        circle.addView(countdownText, new FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.WRAP_CONTENT,
            FrameLayout.LayoutParams.WRAP_CONTENT,
            Gravity.CENTER
        ));
        breathCircle = circle;
        content.addView(circle, fixedParams(dp(156), dp(156), 26));

        phaseText = makeText("Atme ruhig ein …", 16f, COLOR_ACCENT, Typeface.BOLD);
        content.addView(phaseText, wrapParams(18));

        progressBar = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        progressBar.setMax(100);
        progressBar.setProgress(0);
        progressBar.setProgressTintList(ColorStateList.valueOf(COLOR_ACCENT));
        progressBar.setProgressBackgroundTintList(ColorStateList.valueOf(Color.argb(56, 255, 253, 248)));
        content.addView(progressBar, fixedParams(dp(220), dp(8), 16));

        choiceGroup = new LinearLayout(this);
        choiceGroup.setOrientation(LinearLayout.VERTICAL);
        choiceGroup.setGravity(Gravity.CENTER_HORIZONTAL);
        choiceGroup.setVisibility(View.GONE);

        TextView question = makeText("Wie möchtest du weitermachen?", 22f, COLOR_TEXT, Typeface.BOLD);
        choiceGroup.addView(question, matchParams(LinearLayout.LayoutParams.WRAP_CONTENT, 0));

        TextView sub = makeText("Du hast 20 Sekunden durchgeatmet. Jetzt entscheidest du.", 14f, COLOR_MUTED, Typeface.NORMAL);
        sub.setLineSpacing(dp(3), 1f);
        choiceGroup.addView(sub, matchParams(LinearLayout.LayoutParams.WRAP_CONTENT, 8));

        Button openButton = makeButton("TikTok öffnen", COLOR_ACCENT, COLOR_ACCENT_DARK, 0);
        openButton.setOnClickListener(view -> {
            allowedUntilLeave = true;
            hideOverlay();
        });
        choiceGroup.addView(openButton, matchParams(dp(54), 26));

        Button closeButton = makeButton("Schließen", Color.TRANSPARENT, COLOR_TEXT, Color.argb(70, 255, 253, 248));
        closeButton.setOnClickListener(view -> {
            allowedUntilLeave = true;
            hideOverlay();
            performGlobalAction(GLOBAL_ACTION_HOME);
        });
        choiceGroup.addView(closeButton, matchParams(dp(54), 12));

        content.addView(choiceGroup, matchParams(LinearLayout.LayoutParams.WRAP_CONTENT, 8));

        scroll.addView(content);
        root.addView(scroll, new FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.MATCH_PARENT,
            FrameLayout.LayoutParams.MATCH_PARENT
        ));
        overlayView = root;
    }

    private void startCountdown() {
        if (countdownText == null) return;
        final TextView numberView = countdownText;
        final TextView phaseView = phaseText;
        final ProgressBar bar = progressBar;
        countDownTimer = new CountDownTimer(BREATH_MILLIS, TICK_MILLIS) {
            @Override
            public void onTick(long millisUntilFinished) {
                long elapsed = BREATH_MILLIS - millisUntilFinished;
                int remaining = (int) Math.ceil(millisUntilFinished / 1000.0);
                numberView.setText(String.valueOf(Math.max(0, remaining)));
                if (bar != null) {
                    bar.setProgress((int) Math.round((elapsed / (double) BREATH_MILLIS) * 100));
                }
                if (phaseView != null) {
                    boolean inhale = ((elapsed / 1000L) % 8L) < 4L;
                    phaseView.setText(inhale ? "Atme ruhig ein …" : "Atme langsam aus …");
                }
            }

            @Override
            public void onFinish() {
                numberView.setText("0");
                if (bar != null) bar.setProgress(100);
                showChoice();
            }
        };
        countDownTimer.start();

        if (breathCircle != null) {
            breathAnimator = ValueAnimator.ofFloat(1f, 1.16f);
            breathAnimator.setDuration(4000L);
            breathAnimator.setRepeatCount(ValueAnimator.INFINITE);
            breathAnimator.setRepeatMode(ValueAnimator.REVERSE);
            breathAnimator.addUpdateListener(animation -> {
                float value = (float) animation.getAnimatedValue();
                breathCircle.setScaleX(value);
                breathCircle.setScaleY(value);
            });
            breathAnimator.start();
        }
    }

    private void showChoice() {
        if (breathAnimator != null) {
            breathAnimator.cancel();
            breathAnimator = null;
        }
        if (breathCircle != null) breathCircle.setVisibility(View.GONE);
        if (introView != null) introView.setVisibility(View.GONE);
        if (phaseText != null) phaseText.setVisibility(View.GONE);
        if (progressBar != null) progressBar.setVisibility(View.GONE);
        if (choiceGroup != null) choiceGroup.setVisibility(View.VISIBLE);
        if (overlayView != null) overlayView.requestFocus();
    }

    private void hideOverlay() {
        if (countDownTimer != null) {
            countDownTimer.cancel();
            countDownTimer = null;
        }
        if (breathAnimator != null) {
            breathAnimator.cancel();
            breathAnimator = null;
        }
        if (overlayView != null && windowManager != null) {
            try {
                windowManager.removeView(overlayView);
            } catch (Exception ignored) {
                /* Ansicht wurde bereits entfernt. */
            }
        }
        overlayView = null;
        introView = null;
        breathCircle = null;
        countdownText = null;
        phaseText = null;
        progressBar = null;
        choiceGroup = null;
    }
}
