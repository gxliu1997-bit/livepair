package com.livepair.sync;

import android.os.Handler;
import android.os.Looper;

import java.util.ArrayList;
import java.util.List;

public class SyncState {
    public interface Listener {
        void onStateChanged();
    }

    private static final SyncState INSTANCE = new SyncState();
    private final Handler mainHandler = new Handler(Looper.getMainLooper());

    public volatile String serverBaseUrl = "";
    public volatile List<MediaItem> pendingUploadQueue = new ArrayList<>();

    public volatile boolean running = false;
    public volatile boolean cancelRequested = false;
    public volatile String status = "idle"; // idle | uploading | archiving | done | cancelled | error
    public volatile double percent = 0.0;
    public volatile String currentFile = "";
    public volatile int doneFiles = 0;
    public volatile int totalFiles = 0;
    public volatile long doneBytes = 0L;
    public volatile long totalBytes = 0L;
    public volatile double speedMBps = 0.0;
    public volatile int remainSec = 0;
    public volatile int archivedCount = 0;
    public volatile int totalVaultItems = 0;
    public volatile String errorMessage = "";

    private Listener listener;

    public static SyncState get() {
        return INSTANCE;
    }

    public synchronized void setListener(Listener l) {
        this.listener = l;
    }

    public void notifyUi() {
        mainHandler.post(new Runnable() {
            @Override
            public void run() {
                Listener l;
                synchronized (SyncState.this) {
                    l = listener;
                }
                if (l != null) {
                    l.onStateChanged();
                }
            }
        });
    }
}
