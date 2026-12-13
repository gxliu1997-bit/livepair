package com.livepair.sync;

import android.net.Uri;

public class MediaItem {
    public final long id;
    public final Uri contentUri;
    public final String name;
    public final long size;
    public final long mtimeMs;
    public final String album;
    public final boolean isVideo;

    public volatile boolean existsOnPc = false;
    public volatile boolean selected = true;

    public MediaItem(long id, Uri contentUri, String name, long size, long mtimeMs, String album, boolean isVideo) {
        this.id = id;
        this.contentUri = contentUri;
        this.name = name;
        this.size = size;
        this.mtimeMs = mtimeMs;
        this.album = album;
        this.isVideo = isVideo;
    }
}
