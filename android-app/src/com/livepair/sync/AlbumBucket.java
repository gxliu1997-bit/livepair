package com.livepair.sync;

import java.util.ArrayList;
import java.util.List;

public class AlbumBucket {
    public final String name;
    public int photoCount = 0;
    public int videoCount = 0;
    public long totalBytes = 0;
    public boolean checked = true;
    public final List<MediaItem> items = new ArrayList<>();

    public AlbumBucket(String name) {
        this.name = name;
    }

    public int getSelectedNewCount() {
        if (!checked) return 0;
        int c = 0;
        for (MediaItem it : items) {
            if (it.selected) c++;
        }
        return c;
    }

    public long getSelectedNewBytes() {
        if (!checked) return 0L;
        long b = 0L;
        for (MediaItem it : items) {
            if (it.selected) b += it.size;
        }
        return b;
    }

    public int getExistsOnPcCount() {
        int c = 0;
        for (MediaItem it : items) {
            if (it.existsOnPc) c++;
        }
        return c;
    }
}
