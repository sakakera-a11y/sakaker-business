package co.sakaker.business;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.graphics.Typeface;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;
import androidx.browser.customtabs.CustomTabsClient;
import androidx.browser.customtabs.CustomTabsIntent;

public class MainActivity extends Activity {
    private static final String SITE_URL = "https://business.sakaker.co/";
    private static final int TEAL = 0xFF087E78;
    private static final int DARK = 0xFF092322;
    private static final int GOLD = 0xFFE6C66B;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(DARK);
        getWindow().setNavigationBarColor(DARK);
        showHome();
        if (state == null) openCustomTab();
    }

    private void showHome() {
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setGravity(Gravity.CENTER);
        root.setLayoutDirection(View.LAYOUT_DIRECTION_LOCALE);
        root.setPadding(dp(26), dp(30), dp(26), dp(30));
        root.setBackgroundColor(DARK);

        TextView title = new TextView(this);
        title.setText(R.string.app_name);
        title.setTextColor(GOLD);
        title.setTextSize(30);
        title.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        title.setGravity(Gravity.CENTER);
        root.addView(title, matchWrap());

        TextView subtitle = new TextView(this);
        subtitle.setText(R.string.subtitle);
        subtitle.setTextColor(0xFFFFFFFF);
        subtitle.setTextSize(19);
        subtitle.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams sub = matchWrap(); sub.topMargin = dp(12);
        root.addView(subtitle, sub);

        TextView desc = new TextView(this);
        desc.setText(R.string.description);
        desc.setTextColor(0xFFDCE8E5);
        desc.setTextSize(15);
        desc.setGravity(Gravity.CENTER);
        desc.setLineSpacing(dp(5), 1f);
        LinearLayout.LayoutParams dp = matchWrap(); dp.topMargin = dp(22); dp.bottomMargin = dp(26);
        root.addView(desc, dp);

        Button open = new Button(this);
        open.setText(R.string.open_app); open.setAllCaps(false);
        open.setTextColor(0xFFFFFFFF);
        open.setBackgroundTintList(android.content.res.ColorStateList.valueOf(TEAL));
        open.setOnClickListener(v -> openCustomTab());
        root.addView(open, matchWrap());

        Button external = new Button(this);
        external.setText(R.string.open_external); external.setAllCaps(false);
        external.setOnClickListener(v -> openExternal());
        LinearLayout.LayoutParams ext = matchWrap(); ext.topMargin = dp(10);
        root.addView(external, ext);
        setContentView(root);
    }

    private void openCustomTab() {
        try {
            String provider = CustomTabsClient.getPackageName(this, null);
            if (provider == null) {
                Toast.makeText(this, R.string.custom_tab_unavailable, Toast.LENGTH_LONG).show();
                return;
            }
            CustomTabsIntent tab = new CustomTabsIntent.Builder()
                .setShowTitle(true).setToolbarColor(TEAL)
                .setSecondaryToolbarColor(DARK)
                .setColorScheme(CustomTabsIntent.COLOR_SCHEME_DARK)
                .setShareState(CustomTabsIntent.SHARE_STATE_ON).build();
            tab.intent.setPackage(provider);
            tab.launchUrl(this, Uri.parse(SITE_URL));
        } catch (Exception e) {
            Toast.makeText(this, R.string.open_failed, Toast.LENGTH_LONG).show();
        }
    }

    private void openExternal() {
        try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(SITE_URL))); }
        catch (ActivityNotFoundException e) {
            Toast.makeText(this, R.string.browser_unavailable, Toast.LENGTH_LONG).show();
        }
    }
    private LinearLayout.LayoutParams matchWrap() {
        return new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
    }
    private int dp(int n) { return Math.round(n * getResources().getDisplayMetrics().density); }
}
