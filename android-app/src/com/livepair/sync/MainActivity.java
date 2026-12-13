package com.livepair.sync;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.DialogInterface;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Bundle;
import android.text.TextUtils;
import android.util.LruCache;
import android.util.Size;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.widget.Button;
import android.widget.CheckBox;
import android.widget.CompoundButton;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.widget.GridLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class MainActivity extends Activity implements SyncState.Listener {

    private static final int REQ_PERMS = 101;
    private static final String PREFS_NAME = "livepair_prefs";
    private static final String KEY_SERVER_URL = "server_url";

    private final ExecutorService bgPool = Executors.newFixedThreadPool(4);
    private final LruCache<String, Bitmap> thumbCache = new LruCache<>(180);

    private List<AlbumBucket> albums = new ArrayList<>();
    private LanClient.ServerInfo connectedInfo = null;

    // UI References
    private EditText serverInput;
    private TextView serverStatusTv;
    private LinearLayout permBannerCard;
    private TextView scanSummaryTv;
    private LinearLayout albumsContainer;
    private LinearLayout progressCard;
    private TextView progPctTv;
    private ProgressBar progBar;
    private TextView progSpeedTv;
    private TextView progFileTv;
    private LinearLayout receiptCard;
    private TextView receiptTv;
    private TextView bottomSummaryTv;
    private Button confirmSyncBtn;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        if (Build.VERSION.SDK_INT >= 21) {
            getWindow().setStatusBarColor(Color.parseColor("#0B1120"));
            getWindow().setNavigationBarColor(Color.parseColor("#0F172A"));
        }

        buildRootLayout();
        SyncState.get().setListener(this);

        SharedPreferences sp = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
        String savedUrl = sp.getString(KEY_SERVER_URL, "");
        if (!savedUrl.isEmpty()) {
            serverInput.setText(savedUrl);
            verifyAndPrecheckAsync(savedUrl, false);
        } else {
            runAutoDiscoveryAsync();
        }

        if (hasMediaPermissions()) {
            permBannerCard.setVisibility(View.GONE);
            scanLocalMediaAsync(true);
        } else {
            permBannerCard.setVisibility(View.VISIBLE);
            requestMediaPermissions();
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        SyncState.get().setListener(this);
        onStateChanged();
        if (hasMediaPermissions() && albums.isEmpty()) {
            permBannerCard.setVisibility(View.GONE);
            scanLocalMediaAsync(true);
        }
    }

    @Override
    protected void onDestroy() {
        SyncState.get().setListener(null);
        super.onDestroy();
    }

    private int dp(int v) {
        return (int) TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, getResources().getDisplayMetrics());
    }

    private GradientDrawable roundBg(String hexFill, String hexBorder, int radiusDp) {
        GradientDrawable gd = new GradientDrawable();
        gd.setColor(Color.parseColor(hexFill));
        gd.setCornerRadius(dp(radiusDp));
        if (hexBorder != null) {
            gd.setStroke(dp(1), Color.parseColor(hexBorder));
        }
        return gd;
    }

    private Button styledBtn(String text, String fillHex, int textSp) {
        Button b = new Button(this);
        b.setAllCaps(false);
        b.setText(text);
        b.setTextColor(Color.WHITE);
        b.setTextSize(TypedValue.COMPLEX_UNIT_SP, textSp);
        b.setTypeface(Typeface.DEFAULT_BOLD);
        b.setBackground(roundBg(fillHex, null, 10));
        b.setPadding(dp(12), dp(8), dp(12), dp(8));
        return b;
    }

    private void buildRootLayout() {
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.parseColor("#0B1120"));

        ScrollView scroll = new ScrollView(this);
        LinearLayout content = new LinearLayout(this);
        content.setOrientation(LinearLayout.VERTICAL);
        content.setPadding(dp(14), dp(14), dp(14), dp(96));

        // 1. Header
        LinearLayout header = new LinearLayout(this);
        header.setOrientation(LinearLayout.VERTICAL);
        header.setPadding(dp(4), dp(2), dp(4), dp(10));

        TextView titleTv = new TextView(this);
        titleTv.setText("◉ LivePair 原画全量同步 v3.0");
        titleTv.setTextColor(Color.parseColor("#F8FAFC"));
        titleTv.setTextSize(TypedValue.COMPLEX_UNIT_SP, 20);
        titleTv.setTypeface(Typeface.DEFAULT_BOLD);
        header.addView(titleTv);

        TextView subTv = new TextView(this);
        subTv.setText("MediaStore 整机相册直读（无 100 张限制） · 预览确认 · 100% 原始文件直传电脑");
        subTv.setTextColor(Color.parseColor("#34D399"));
        subTv.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12);
        header.addView(subTv);
        content.addView(header);

        // 2. Server Connection Card
        LinearLayout srvCard = new LinearLayout(this);
        srvCard.setOrientation(LinearLayout.VERTICAL);
        srvCard.setBackground(roundBg("#111827", "#283548", 14));
        srvCard.setPadding(dp(14), dp(12), dp(14), dp(12));
        LinearLayout.LayoutParams cardLp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        cardLp.bottomMargin = dp(12);
        srvCard.setLayoutParams(cardLp);

        TextView srvLbl = new TextView(this);
        srvLbl.setText("💻 家庭电脑 LivePair 服务地址（同 Wi-Fi 自动发现）");
        srvLbl.setTextColor(Color.parseColor("#CBD5E1"));
        srvLbl.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12.5f);
        srvLbl.setTypeface(Typeface.DEFAULT_BOLD);
        srvCard.addView(srvLbl);

        LinearLayout srvRow = new LinearLayout(this);
        srvRow.setOrientation(LinearLayout.HORIZONTAL);
        srvRow.setGravity(Gravity.CENTER_VERTICAL);
        LinearLayout.LayoutParams rowLp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        rowLp.topMargin = dp(8);
        srvRow.setLayoutParams(rowLp);

        serverInput = new EditText(this);
        serverInput.setHint("例如 http://192.168.3.22:4570");
        serverInput.setHintTextColor(Color.parseColor("#64748B"));
        serverInput.setTextColor(Color.WHITE);
        serverInput.setTextSize(TypedValue.COMPLEX_UNIT_SP, 13.5f);
        serverInput.setSingleLine(true);
        serverInput.setBackground(roundBg("#0F172A", "#334155", 9));
        serverInput.setPadding(dp(10), dp(9), dp(10), dp(9));
        LinearLayout.LayoutParams editLp = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
        editLp.rightMargin = dp(6);
        serverInput.setLayoutParams(editLp);
        srvRow.addView(serverInput);

        Button autoFindBtn = styledBtn("自动搜电脑", "#1E293B", 12);
        autoFindBtn.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                runAutoDiscoveryAsync();
            }
        });
        LinearLayout.LayoutParams findLp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        findLp.rightMargin = dp(6);
        autoFindBtn.setLayoutParams(findLp);
        srvRow.addView(autoFindBtn);

        Button connBtn = styledBtn("连接", "#0284C7", 12);
        connBtn.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                verifyAndPrecheckAsync(serverInput.getText().toString(), true);
            }
        });
        srvRow.addView(connBtn);
        srvCard.addView(srvRow);

        serverStatusTv = new TextView(this);
        serverStatusTv.setText("正在局域网自动搜索电脑 LivePair 服务...");
        serverStatusTv.setTextColor(Color.parseColor("#94A3B8"));
        serverStatusTv.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12);
        serverStatusTv.setPadding(0, dp(6), 0, 0);
        srvCard.addView(serverStatusTv);
        content.addView(srvCard);

        // 3. Permission Prompt Banner
        permBannerCard = new LinearLayout(this);
        permBannerCard.setOrientation(LinearLayout.VERTICAL);
        permBannerCard.setBackground(roundBg("#1E1B4B", "#6366F1", 14));
        permBannerCard.setPadding(dp(14), dp(12), dp(14), dp(12));
        permBannerCard.setLayoutParams(cardLp);

        TextView permTv = new TextView(this);
        permTv.setText("🔐 需要授权读取整机相册（请在系统弹窗中选择「全部允许」，才能自动列出所有相册并突破 100 张上限）");
        permTv.setTextColor(Color.parseColor("#E0E7FF"));
        permTv.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12.5f);
        permBannerCard.addView(permTv);

        Button grantBtn = styledBtn("授权访问全部照片与视频", "#4F46E5", 13);
        LinearLayout.LayoutParams gLp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        gLp.topMargin = dp(8);
        grantBtn.setLayoutParams(gLp);
        grantBtn.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                requestMediaPermissions();
            }
        });
        permBannerCard.addView(grantBtn);
        content.addView(permBannerCard);

        // 4. Live Progress Card (visible during active upload)
        progressCard = new LinearLayout(this);
        progressCard.setOrientation(LinearLayout.VERTICAL);
        progressCard.setGravity(Gravity.CENTER_HORIZONTAL);
        progressCard.setBackground(roundBg("#0F172A", "#0284C7", 14));
        progressCard.setPadding(dp(16), dp(14), dp(16), dp(14));
        progressCard.setLayoutParams(cardLp);
        progressCard.setVisibility(View.GONE);

        TextView pHead = new TextView(this);
        pHead.setText("🚀 正在无损直传原片（通知栏后台保活已开启，息屏不断连）");
        pHead.setTextColor(Color.parseColor("#38BDF8"));
        pHead.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12);
        pHead.setTypeface(Typeface.DEFAULT_BOLD);
        progressCard.addView(pHead);

        progPctTv = new TextView(this);
        progPctTv.setText("0.0%");
        progPctTv.setTextColor(Color.parseColor("#10B981"));
        progPctTv.setTextSize(TypedValue.COMPLEX_UNIT_SP, 34);
        progPctTv.setTypeface(Typeface.DEFAULT_BOLD);
        progressCard.addView(progPctTv);

        progBar = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        progBar.setMax(1000);
        LinearLayout.LayoutParams pbLp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(12));
        pbLp.topMargin = dp(6);
        pbLp.bottomMargin = dp(6);
        progBar.setLayoutParams(pbLp);
        progressCard.addView(progBar);

        progSpeedTv = new TextView(this);
        progSpeedTv.setTextColor(Color.parseColor("#F8FAFC"));
        progSpeedTv.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12.5f);
        progressCard.addView(progSpeedTv);

        progFileTv = new TextView(this);
        progFileTv.setTextColor(Color.parseColor("#94A3B8"));
        progFileTv.setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.5f);
        progFileTv.setSingleLine(true);
        progFileTv.setEllipsize(TextUtils.TruncateAt.MIDDLE);
        progFileTv.setPadding(0, dp(4), 0, dp(8));
        progressCard.addView(progFileTv);

        Button cancelBtn = styledBtn("⏹️ 暂停 / 取消本次同步", "#9F1239", 12);
        cancelBtn.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                SyncState.get().cancelRequested = true;
                Toast.makeText(MainActivity.this, "正在安全暂停并保存已传文件...", Toast.LENGTH_SHORT).show();
            }
        });
        progressCard.addView(cancelBtn);
        content.addView(progressCard);

        // 5. Completion Receipt Card
        receiptCard = new LinearLayout(this);
        receiptCard.setOrientation(LinearLayout.VERTICAL);
        receiptCard.setBackground(roundBg("#064E3B", "#10B981", 14));
        receiptCard.setPadding(dp(14), dp(12), dp(14), dp(12));
        receiptCard.setLayoutParams(cardLp);
        receiptCard.setVisibility(View.GONE);

        receiptTv = new TextView(this);
        receiptTv.setTextColor(Color.WHITE);
        receiptTv.setTextSize(TypedValue.COMPLEX_UNIT_SP, 13);
        receiptCard.addView(receiptTv);
        content.addView(receiptCard);

        // 6. Whole-Phone Albums Section
        LinearLayout albCard = new LinearLayout(this);
        albCard.setOrientation(LinearLayout.VERTICAL);
        albCard.setBackground(roundBg("#111827", "#283548", 14));
        albCard.setPadding(dp(14), dp(12), dp(14), dp(12));
        albCard.setLayoutParams(cardLp);

        TextView albHead = new TextView(this);
        albHead.setText("🗂️ 手机全量相册分组（勾选要备份的相册，点预览可剔除单张）");
        albHead.setTextColor(Color.parseColor("#F8FAFC"));
        albHead.setTextSize(TypedValue.COMPLEX_UNIT_SP, 14.5f);
        albHead.setTypeface(Typeface.DEFAULT_BOLD);
        albCard.addView(albHead);

        scanSummaryTv = new TextView(this);
        scanSummaryTv.setText("正在扫描手机相册...");
        scanSummaryTv.setTextColor(Color.parseColor("#94A3B8"));
        scanSummaryTv.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12);
        scanSummaryTv.setPadding(0, dp(3), 0, dp(8));
        albCard.addView(scanSummaryTv);

        LinearLayout toolRow = new LinearLayout(this);
        toolRow.setOrientation(LinearLayout.HORIZONTAL);
        LinearLayout.LayoutParams tBtnLp = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
        tBtnLp.rightMargin = dp(6);

        Button selAllBtn = styledBtn("☑️ 全选相册", "#1E293B", 11);
        selAllBtn.setLayoutParams(tBtnLp);
        selAllBtn.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                for (AlbumBucket b : albums) b.checked = true;
                renderAlbumList();
            }
        });
        toolRow.addView(selAllBtn);

        Button unselBtn = styledBtn("取消全选", "#1E293B", 11);
        unselBtn.setLayoutParams(tBtnLp);
        unselBtn.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                for (AlbumBucket b : albums) b.checked = false;
                renderAlbumList();
            }
        });
        toolRow.addView(unselBtn);

        Button rescanBtn = styledBtn("🔄 刷新并对比电脑", "#0284C7", 11);
        rescanBtn.setLayoutParams(new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1.2f));
        rescanBtn.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                scanLocalMediaAsync(true);
            }
        });
        toolRow.addView(rescanBtn);
        albCard.addView(toolRow);

        albumsContainer = new LinearLayout(this);
        albumsContainer.setOrientation(LinearLayout.VERTICAL);
        albumsContainer.setPadding(0, dp(10), 0, 0);
        albCard.addView(albumsContainer);
        content.addView(albCard);

        scroll.addView(content);
        root.addView(scroll, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        // 7. Sticky Bottom Confirmation Bar
        LinearLayout bottomBar = new LinearLayout(this);
        bottomBar.setOrientation(LinearLayout.HORIZONTAL);
        bottomBar.setGravity(Gravity.CENTER_VERTICAL);
        bottomBar.setBackgroundColor(Color.parseColor("#F20F172A"));
        bottomBar.setPadding(dp(14), dp(10), dp(14), dp(12));
        FrameLayout.LayoutParams bBarLp = new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.BOTTOM);
        bottomBar.setLayoutParams(bBarLp);

        bottomSummaryTv = new TextView(this);
        bottomSummaryTv.setText("待上传 0 个原片");
        bottomSummaryTv.setTextColor(Color.WHITE);
        bottomSummaryTv.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12.5f);
        LinearLayout.LayoutParams bsLp = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
        bsLp.rightMargin = dp(8);
        bottomSummaryTv.setLayoutParams(bsLp);
        bottomBar.addView(bottomSummaryTv);

        confirmSyncBtn = styledBtn("🚀 预览确认上传", "#059669", 14);
        confirmSyncBtn.setPadding(dp(16), dp(11), dp(16), dp(11));
        confirmSyncBtn.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                showFinalConfirmDialog();
            }
        });
        bottomBar.addView(confirmSyncBtn);
        root.addView(bottomBar);

        setContentView(root);
    }

    private boolean hasMediaPermissions() {
        if (Build.VERSION.SDK_INT >= 33) {
            return checkSelfPermission("android.permission.READ_MEDIA_IMAGES") == PackageManager.PERMISSION_GRANTED
                    || checkSelfPermission("android.permission.READ_MEDIA_VIDEO") == PackageManager.PERMISSION_GRANTED;
        } else {
            return checkSelfPermission("android.permission.READ_EXTERNAL_STORAGE") == PackageManager.PERMISSION_GRANTED;
        }
    }

    private void requestMediaPermissions() {
        List<String> perms = new ArrayList<>();
        if (Build.VERSION.SDK_INT >= 33) {
            perms.add("android.permission.READ_MEDIA_IMAGES");
            perms.add("android.permission.READ_MEDIA_VIDEO");
            perms.add("android.permission.ACCESS_MEDIA_LOCATION");
            perms.add("android.permission.POST_NOTIFICATIONS");
        } else {
            perms.add("android.permission.READ_EXTERNAL_STORAGE");
            if (Build.VERSION.SDK_INT >= 29) {
                perms.add("android.permission.ACCESS_MEDIA_LOCATION");
            }
        }
        requestPermissions(perms.toArray(new String[0]), REQ_PERMS);
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        if (requestCode == REQ_PERMS) {
            if (hasMediaPermissions()) {
                permBannerCard.setVisibility(View.GONE);
                scanLocalMediaAsync(true);
            } else {
                Toast.makeText(this, "请在权限设置中允许访问照片与视频", Toast.LENGTH_LONG).show();
            }
        }
    }

    private void runAutoDiscoveryAsync() {
        serverStatusTv.setText("🔍 正在自动扫描当前 Wi-Fi 下的电脑 LivePair 服务 (4570 端口)...");
        serverStatusTv.setTextColor(Color.parseColor("#38BDF8"));
        bgPool.execute(new Runnable() {
            @Override
            public void run() {
                final String found = LanClient.autoDiscoverServer();
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        if (!found.isEmpty()) {
                            serverInput.setText(found);
                            verifyAndPrecheckAsync(found, true);
                        } else {
                            serverStatusTv.setText("⚠️ 未自动搜到电脑，请确认手机与电脑在同一 Wi-Fi 并手动填写电脑 IP:4570");
                            serverStatusTv.setTextColor(Color.parseColor("#FDA4AF"));
                        }
                    }
                });
            }
        });
    }

    private void verifyAndPrecheckAsync(final String rawUrl, final boolean runPrecheckAfter) {
        final String norm = LanClient.normalizeBaseUrl(rawUrl);
        if (norm.isEmpty()) return;
        serverStatusTv.setText("正在连接 " + norm + " ...");
        bgPool.execute(new Runnable() {
            @Override
            public void run() {
                try {
                    final LanClient.ServerInfo info = LanClient.fetchServerInfo(norm);
                    if (info == null) throw new Exception("服务未响应");
                    connectedInfo = info;
                    getSharedPreferences(PREFS_NAME, MODE_PRIVATE).edit().putString(KEY_SERVER_URL, norm).apply();

                    List<MediaItem> flat = collectAllMediaItems();
                    final int skipped = (runPrecheckAfter && !flat.isEmpty()) ? LanClient.precheckItems(norm, flat) : -1;

                    runOnUiThread(new Runnable() {
                        @Override
                        public void run() {
                            String freeStr = info.freeGB >= 0 ? String.format(Locale.US, " · 硬盘剩余 %.1f GB", info.freeGB) : "";
                            serverStatusTv.setText("🟢 已连接电脑库: " + info.vaultDir + freeStr + "（库内已存 " + info.vaultCount + " 组）");
                            serverStatusTv.setTextColor(Color.parseColor("#34D399"));
                            if (skipped >= 0) {
                                renderAlbumList();
                            }
                        }
                    });
                } catch (final Exception e) {
                    runOnUiThread(new Runnable() {
                        @Override
                        public void run() {
                            serverStatusTv.setText("❌ 无法连接 " + norm + " (" + e.getMessage() + ")");
                            serverStatusTv.setTextColor(Color.parseColor("#FDA4AF"));
                        }
                    });
                }
            }
        });
    }

    private List<MediaItem> collectAllMediaItems() {
        List<MediaItem> all = new ArrayList<>();
        for (AlbumBucket b : albums) {
            all.addAll(b.items);
        }
        return all;
    }

    private void scanLocalMediaAsync(final boolean alsoPrecheck) {
        scanSummaryTv.setText("⚡ 正在通过 MediaStore 直读整机全部相册...");
        bgPool.execute(new Runnable() {
            @Override
            public void run() {
                final List<AlbumBucket> scanned = MediaScanner.scanAllAlbums(MainActivity.this);
                String curServer = LanClient.normalizeBaseUrl(serverInput.getText().toString());
                if (alsoPrecheck && !curServer.isEmpty() && !scanned.isEmpty()) {
                    List<MediaItem> flat = new ArrayList<>();
                    for (AlbumBucket b : scanned) flat.addAll(b.items);
                    try {
                        LanClient.precheckItems(curServer, flat);
                    } catch (Exception ignored) {
                    }
                }
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        albums = scanned;
                        renderAlbumList();
                    }
                });
            }
        });
    }

    private void renderAlbumList() {
        albumsContainer.removeAllViews();
        int totalPhotos = 0;
        int totalVideos = 0;
        long totalBytes = 0L;

        for (final AlbumBucket bucket : albums) {
            totalPhotos += bucket.photoCount;
            totalVideos += bucket.videoCount;
            totalBytes += bucket.totalBytes;

            LinearLayout row = new LinearLayout(this);
            row.setOrientation(LinearLayout.HORIZONTAL);
            row.setGravity(Gravity.CENTER_VERTICAL);
            row.setBackground(roundBg(bucket.checked ? "#162033" : "#0F172A", bucket.checked ? "#10B981" : "#283548", 11));
            row.setPadding(dp(10), dp(9), dp(10), dp(9));
            LinearLayout.LayoutParams rLp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
            rLp.bottomMargin = dp(8);
            row.setLayoutParams(rLp);

            CheckBox cb = new CheckBox(this);
            cb.setChecked(bucket.checked);
            cb.setOnCheckedChangeListener(new CompoundButton.OnCheckedChangeListener() {
                @Override
                public void onCheckedChanged(CompoundButton buttonView, boolean isChecked) {
                    bucket.checked = isChecked;
                    renderAlbumList();
                }
            });
            row.addView(cb);

            // Cover Thumbnail
            final ImageView coverIv = new ImageView(this);
            coverIv.setScaleType(ImageView.ScaleType.CENTER_CROP);
            coverIv.setBackground(roundBg("#090E1A", "#334155", 8));
            LinearLayout.LayoutParams ivLp = new LinearLayout.LayoutParams(dp(50), dp(50));
            ivLp.leftMargin = dp(4);
            ivLp.rightMargin = dp(10);
            coverIv.setLayoutParams(ivLp);
            row.addView(coverIv);

            if (!bucket.items.isEmpty()) {
                loadThumbnailAsync(bucket.items.get(0), coverIv);
            }

            // Album Texts
            LinearLayout mid = new LinearLayout(this);
            mid.setOrientation(LinearLayout.VERTICAL);
            mid.setLayoutParams(new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));

            TextView nameTv = new TextView(this);
            nameTv.setText(bucket.name + " (" + bucket.items.size() + ")");
            nameTv.setTextColor(Color.WHITE);
            nameTv.setTextSize(TypedValue.COMPLEX_UNIT_SP, 14);
            nameTv.setTypeface(Typeface.DEFAULT_BOLD);
            mid.addView(nameTv);

            TextView metaTv = new TextView(this);
            metaTv.setText("照片 " + bucket.photoCount + " · 视频 " + bucket.videoCount + " · 共 " + fmtBytes(bucket.totalBytes));
            metaTv.setTextColor(Color.parseColor("#94A3B8"));
            metaTv.setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.5f);
            mid.addView(metaTv);

            int selNew = bucket.getSelectedNewCount();
            int exCnt = bucket.getExistsOnPcCount();
            TextView diffTv = new TextView(this);
            diffTv.setText("🆕 待传 " + selNew + " 个 (" + fmtBytes(bucket.getSelectedNewBytes()) + ")"
                    + (exCnt > 0 ? (" · ⏭️ 已存跳过 " + exCnt) : ""));
            diffTv.setTextColor(Color.parseColor(selNew > 0 ? "#34D399" : "#38BDF8"));
            diffTv.setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.5f);
            mid.addView(diffTv);
            row.addView(mid);

            Button prevBtn = styledBtn("预览/微调", "#1E293B", 11);
            prevBtn.setOnClickListener(new View.OnClickListener() {
                @Override
                public void onClick(View v) {
                    openAlbumPreviewDialog(bucket);
                }
            });
            row.addView(prevBtn);

            albumsContainer.addView(row);
        }

        scanSummaryTv.setText("整机共扫出 " + albums.size() + " 个相册 · " + totalPhotos + " 张原图 + " + totalVideos + " 个视频（共 " + fmtBytes(totalBytes) + "）");
        updateBottomSummary();
    }

    private void loadThumbnailAsync(final MediaItem item, final ImageView targetIv) {
        final String key = String.valueOf(item.id);
        targetIv.setTag(key);
        Bitmap cached = thumbCache.get(key);
        if (cached != null) {
            targetIv.setImageBitmap(cached);
            return;
        }
        bgPool.execute(new Runnable() {
            @Override
            public void run() {
                Bitmap bmp = null;
                try {
                    if (Build.VERSION.SDK_INT >= 29) {
                        bmp = getContentResolver().loadThumbnail(item.contentUri, new Size(160, 160), null);
                    }
                } catch (Exception ignored) {
                }
                if (bmp != null) {
                    thumbCache.put(key, bmp);
                    final Bitmap finalBmp = bmp;
                    runOnUiThread(new Runnable() {
                        @Override
                        public void run() {
                            if (key.equals(targetIv.getTag())) {
                                targetIv.setImageBitmap(finalBmp);
                            }
                        }
                    });
                }
            }
        });
    }

    /**
     * Opens a visual 3-column Thumbnail Grid Dialog for an album so user can inspect thumbnails
     * and uncheck any individual mistaken photos before uploading!
     */
    private void openAlbumPreviewDialog(final AlbumBucket bucket) {
        final int[] limit = new int[]{45};
        final AlertDialog.Builder builder = new AlertDialog.Builder(this, android.R.style.Theme_DeviceDefault_Dialog_Alert);
        builder.setTitle("🗂️ " + bucket.name + "（点击图片切换勾选）");

        ScrollView sv = new ScrollView(this);
        final LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setPadding(dp(10), dp(8), dp(10), dp(8));

        final GridLayout grid = new GridLayout(this);
        grid.setColumnCount(3);
        box.addView(grid);

        final Button moreBtn = styledBtn("加载更多缩略图...", "#1E293B", 12);
        box.addView(moreBtn);

        final Runnable populateGrid = new Runnable() {
            @Override
            public void run() {
                grid.removeAllViews();
                int screenW = getResources().getDisplayMetrics().widthPixels;
                int cellSize = (screenW - dp(86)) / 3;
                int count = Math.min(bucket.items.size(), limit[0]);

                for (int i = 0; i < count; i++) {
                    final MediaItem it = bucket.items.get(i);
                    final FrameLayout cell = new FrameLayout(MainActivity.this);
                    GridLayout.LayoutParams gLp = new GridLayout.LayoutParams();
                    gLp.width = cellSize;
                    gLp.height = cellSize;
                    gLp.setMargins(dp(3), dp(3), dp(3), dp(3));
                    cell.setLayoutParams(gLp);
                    cell.setBackground(roundBg("#0F172A", it.selected ? "#10B981" : "#334155", 8));
                    cell.setPadding(dp(2), dp(2), dp(2), dp(2));

                    ImageView iv = new ImageView(MainActivity.this);
                    iv.setScaleType(ImageView.ScaleType.CENTER_CROP);
                    cell.addView(iv, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
                    loadThumbnailAsync(it, iv);

                    final TextView badge = new TextView(MainActivity.this);
                    badge.setText((it.selected ? "✓ " : "☐ ") + (it.isVideo ? "视频" : fmtBytes(it.size)));
                    badge.setTextColor(Color.WHITE);
                    badge.setTextSize(TypedValue.COMPLEX_UNIT_SP, 10);
                    badge.setPadding(dp(5), dp(2), dp(5), dp(2));
                    badge.setBackgroundColor(Color.parseColor(it.selected ? "#CC059669" : "#AA0F172A"));
                    FrameLayout.LayoutParams bLp = new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.BOTTOM);
                    cell.addView(badge, bLp);

                    cell.setOnClickListener(new View.OnClickListener() {
                        @Override
                        public void onClick(View v) {
                            it.selected = !it.selected;
                            if (it.selected) bucket.checked = true;
                            cell.setBackground(roundBg("#0F172A", it.selected ? "#10B981" : "#334155", 8));
                            badge.setText((it.selected ? "✓ " : "☐ ") + (it.isVideo ? "视频" : fmtBytes(it.size)));
                            badge.setBackgroundColor(Color.parseColor(it.selected ? "#CC059669" : "#AA0F172A"));
                        }
                    });
                    grid.addView(cell);
                }
                moreBtn.setVisibility(bucket.items.size() > limit[0] ? View.VISIBLE : View.GONE);
            }
        };

        moreBtn.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                limit[0] += 60;
                populateGrid.run();
            }
        });

        populateGrid.run();
        sv.addView(box);
        builder.setView(sv);
        builder.setPositiveButton("完成微调", new DialogInterface.OnClickListener() {
            @Override
            public void onClick(DialogInterface dialog, int which) {
                renderAlbumList();
            }
        });
        builder.show();
    }

    private void updateBottomSummary() {
        int toUpload = 0;
        long bytes = 0L;
        int skipped = 0;
        for (AlbumBucket b : albums) {
            if (!b.checked) continue;
            for (MediaItem it : b.items) {
                if (it.selected) {
                    toUpload++;
                    bytes += it.size;
                } else if (it.existsOnPc) {
                    skipped++;
                }
            }
        }
        bottomSummaryTv.setText("已选待传 " + toUpload + " 个 (" + fmtBytes(bytes) + ")"
                + (skipped > 0 ? ("\n已存跳过 " + skipped + " 个") : ""));
        confirmSyncBtn.setEnabled(toUpload > 0 && !SyncState.get().running);
        confirmSyncBtn.setText(toUpload > 0 ? ("🚀 确认上传 (" + toUpload + ")") : "无需上传");
    }

    private void showFinalConfirmDialog() {
        final String base = LanClient.normalizeBaseUrl(serverInput.getText().toString());
        if (base.isEmpty()) {
            Toast.makeText(this, "请先连接家庭电脑 LivePair 服务地址", Toast.LENGTH_LONG).show();
            return;
        }

        final List<MediaItem> selectedQueue = new ArrayList<>();
        List<String> albumNames = new ArrayList<>();
        long totalBytes = 0L;
        int skipped = 0;

        for (AlbumBucket b : albums) {
            if (!b.checked) continue;
            int cnt = 0;
            for (MediaItem it : b.items) {
                if (it.selected) {
                    selectedQueue.add(it);
                    totalBytes += it.size;
                    cnt++;
                } else if (it.existsOnPc) {
                    skipped++;
                }
            }
            if (cnt > 0) albumNames.add(b.name + "(" + cnt + ")");
        }

        if (selectedQueue.isEmpty()) {
            Toast.makeText(this, "当前没有勾选任何待上传新文件", Toast.LENGTH_SHORT).show();
            return;
        }

        String destVault = (connectedInfo != null && !connectedInfo.vaultDir.isEmpty())
                ? connectedInfo.vaultDir
                : base;

        String msg = "• 待无损上传：" + selectedQueue.size() + " 个文件（共 " + fmtBytes(totalBytes) + "）\n"
                + "• 自动跳过已存：" + skipped + " 个（0 流量秒跳）\n"
                + "• 包含相册分组：" + TextUtils.join("、", albumNames) + "\n"
                + "• 电脑保存位置：" + destVault + "\n\n"
                + "确认现在启动高速原画上传吗？（支持后台通知栏实时百分比与随时暂停）";

        new AlertDialog.Builder(this, android.R.style.Theme_DeviceDefault_Dialog_Alert)
                .setTitle("🚀 确认开始无损原画同步")
                .setMessage(msg)
                .setNegativeButton("再检查一下", null)
                .setPositiveButton("✅ 确认开始上传", new DialogInterface.OnClickListener() {
                    @Override
                    public void onClick(DialogInterface dialog, int which) {
                        SyncState st = SyncState.get();
                        st.serverBaseUrl = base;
                        st.pendingUploadQueue = selectedQueue;
                        receiptCard.setVisibility(View.GONE);

                        Intent svc = new Intent(MainActivity.this, SyncForegroundService.class);
                        svc.setAction(SyncForegroundService.ACTION_START);
                        if (Build.VERSION.SDK_INT >= 26) {
                            startForegroundService(svc);
                        } else {
                            startService(svc);
                        }
                    }
                })
                .show();
    }

    @Override
    public void onStateChanged() {
        SyncState st = SyncState.get();
        if (st.running) {
            progressCard.setVisibility(View.VISIBLE);
            progPctTv.setText(String.format(Locale.US, "%.1f%%", st.percent));
            progBar.setProgress((int) Math.round(st.percent * 10));
            progSpeedTv.setText(String.format(Locale.US, "已传 %s / %s · %.1f MB/s · 约剩 %d 秒",
                    fmtBytes(st.doneBytes), fmtBytes(st.totalBytes), st.speedMBps, st.remainSec));
            progFileTv.setText("正在传输 (" + (st.doneFiles + 1) + "/" + st.totalFiles + "): " + st.currentFile);
            confirmSyncBtn.setEnabled(false);
        } else {
            progressCard.setVisibility(View.GONE);
            if ("done".equals(st.status) && st.totalFiles > 0) {
                receiptCard.setVisibility(View.VISIBLE);
                receiptTv.setText("🎉 全量无损同步 100% 完成！\n"
                        + "本次成功入库 " + st.archivedCount + " 组原片（总计传输 " + fmtBytes(st.doneBytes) + "），电脑归档库当前共保存 " + st.totalVaultItems + " 组。");
                st.status = "idle";
                renderAlbumList();
            } else if ("cancelled".equals(st.status)) {
                receiptCard.setVisibility(View.VISIBLE);
                receiptTv.setText("⏸️ 已暂停同步：前 " + st.doneFiles + " 个文件已安全入库，剩余未传文件仍保持勾选，随时可点击底部按钮继续断点续传。");
                st.status = "idle";
                renderAlbumList();
            } else if ("error".equals(st.status)) {
                receiptCard.setVisibility(View.VISIBLE);
                receiptTv.setText("❌ 同步中断：" + st.errorMessage + "\n（已完成的前 " + st.doneFiles + " 个文件已安全入库，网络恢复后点确认即可续传）");
                st.status = "idle";
                renderAlbumList();
            }
            updateBottomSummary();
        }
    }

    private static String fmtBytes(long b) {
        if (b >= 1073741824L) return String.format(Locale.US, "%.2f GB", b / 1073741824.0);
        if (b >= 1048576L) return String.format(Locale.US, "%.1f MB", b / 1048576.0);
        if (b >= 1024L) return String.format(Locale.US, "%.0f KB", b / 1024.0);
        return b + " B";
    }
}
