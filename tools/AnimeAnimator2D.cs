using System;
using System.Collections;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Drawing.Text;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;
using System.Web.Script.Serialization;

public class AnimeAnimator2D
{
    public class SpriteAsset : IDisposable
    {
        public Bitmap Bmp; // Format32bppPArgb, trimmed to tight non-transparent bounding box
        public int Width;
        public int Height;

        public void Dispose()
        {
            if (Bmp != null) { Bmp.Dispose(); Bmp = null; }
        }
    }

    private static string CleanText(string s)
    {
        if (string.IsNullOrEmpty(s)) return "";
        s = s.Replace("\uFE0F", "");
        var sb = new StringBuilder(s.Length);
        for (int i = 0; i < s.Length; i++)
        {
            if (char.IsSurrogate(s[i]))
            {
                if (i + 1 < s.Length && char.IsLowSurrogate(s[i + 1])) i++;
                continue;
            }
            sb.Append(s[i]);
        }
        return sb.ToString().Trim();
    }

    private static void ApplyExifOrientation(Image img)
    {
        const int ExifOrientationId = 0x0112;
        try
        {
            if (Array.IndexOf(img.PropertyIdList, ExifOrientationId) < 0) return;
            var prop = img.GetPropertyItem(ExifOrientationId);
            if (prop == null || prop.Value == null || prop.Value.Length < 2) return;
            int val = BitConverter.ToUInt16(prop.Value, 0);
            RotateFlipType rf = RotateFlipType.RotateNoneFlipNone;
            switch (val)
            {
                case 2: rf = RotateFlipType.RotateNoneFlipX; break;
                case 3: rf = RotateFlipType.Rotate180FlipNone; break;
                case 4: rf = RotateFlipType.Rotate180FlipX; break;
                case 5: rf = RotateFlipType.Rotate90FlipX; break;
                case 6: rf = RotateFlipType.Rotate90FlipNone; break;
                case 7: rf = RotateFlipType.Rotate270FlipX; break;
                case 8: rf = RotateFlipType.Rotate270FlipNone; break;
            }
            if (rf != RotateFlipType.RotateNoneFlipNone)
            {
                img.RotateFlip(rf);
                try { img.RemovePropertyItem(ExifOrientationId); } catch { }
            }
        }
        catch { }
    }

    /// <summary>
    /// Precision Chroma-Key + Exterior BFS Flood-Fill + Interior Chroma Pocket Removal + Edge Color Unmixing & Despill!
    /// Produces razor-sharp, halo-free Format32bppPArgb character sprites trimmed to tight content bounds.
    /// Also saves a debug PNG if outPreviewPng is specified.
    /// </summary>
    public static SpriteAsset LoadChromaSprite(string imagePath, string outPreviewPng = null)
    {
        using (var rawImg = Image.FromFile(imagePath))
        {
            ApplyExifOrientation(rawImg);
            int w = rawImg.Width;
            int h = rawImg.Height;
            using (var src = new Bitmap(w, h, PixelFormat.Format32bppArgb))
            {
                using (var g = Graphics.FromImage(src))
                {
                    g.DrawImage(rawImg, 0, 0, w, h);
                }

                var rect = new Rectangle(0, 0, w, h);
                var data = src.LockBits(rect, ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
                int stride = data.Stride;
                byte[] buf = new byte[stride * h];
                Marshal.Copy(data.Scan0, buf, 0, buf.Length);

                // 1. Sample 4 corners (10x10 each) to measure actual studio chroma RGB
                long sumR = 0, sumG = 0, sumB = 0, cnt = 0;
                int patch = Math.Min(12, Math.Min(w / 8, h / 8));
                int[,] corners = new int[,] { { 0, 0 }, { w - patch, 0 }, { 0, h - patch }, { w - patch, h - patch } };
                for (int c = 0; c < 4; c++)
                {
                    int cx0 = corners[c, 0];
                    int cy0 = corners[c, 1];
                    for (int yy = cy0; yy < cy0 + patch; yy++)
                    {
                        for (int xx = cx0; xx < cx0 + patch; xx++)
                        {
                            int o = yy * stride + xx * 4;
                            sumB += buf[o];
                            sumG += buf[o + 1];
                            sumR += buf[o + 2];
                            cnt++;
                        }
                    }
                }
                double bgR = sumR / (double)Math.Max(1, cnt);
                double bgG = sumG / (double)Math.Max(1, cnt);
                double bgB = sumB / (double)Math.Max(1, cnt);

                bool isGreenKey = (bgG > bgR + 45 && bgG > bgB + 45);
                bool isMagentaKey = (bgR > bgG + 45 && bgB > bgG + 35);
                double bgExcess = isGreenKey
                    ? Math.Max(60.0, bgG - Math.Max(bgR, bgB))
                    : (isMagentaKey ? Math.Max(60.0, Math.Min(bgR, bgB) - bgG) : 80.0);

                // Helper to compute chroma excess & RGB distance to sampled corner color
                bool[] isBg = new bool[w * h];
                var q = new Queue<int>(w * 4 + h * 4);

                Func<int, int, bool> matchesExteriorBg = (xx, yy) =>
                {
                    int o = yy * stride + xx * 4;
                    int b = buf[o], gg = buf[o + 1], r = buf[o + 2];
                    double dr = r - bgR, dg = gg - bgG, db = b - bgB;
                    double dist = Math.Sqrt(dr * dr + dg * dg + db * db);
                    if (isGreenKey)
                    {
                        int ex = gg - Math.Max(r, b);
                        return (ex > bgExcess * 0.24 && dist < 150) || dist < 58;
                    }
                    if (isMagentaKey)
                    {
                        int ex = Math.Min(r, b) - gg;
                        return (ex > bgExcess * 0.24 && dist < 150) || dist < 58;
                    }
                    // Fallback white/solid key
                    return dist < 44;
                };

                // Seed all 4 borders
                for (int xx = 0; xx < w; xx++)
                {
                    if (matchesExteriorBg(xx, 0)) { isBg[xx] = true; q.Enqueue(xx); }
                    int botIdx = (h - 1) * w + xx;
                    if (!isBg[botIdx] && matchesExteriorBg(xx, h - 1)) { isBg[botIdx] = true; q.Enqueue(botIdx); }
                }
                for (int yy = 1; yy < h - 1; yy++)
                {
                    int lIdx = yy * w;
                    if (!isBg[lIdx] && matchesExteriorBg(0, yy)) { isBg[lIdx] = true; q.Enqueue(lIdx); }
                    int rIdx = yy * w + (w - 1);
                    if (!isBg[rIdx] && matchesExteriorBg(w - 1, yy)) { isBg[rIdx] = true; q.Enqueue(rIdx); }
                }

                // 4-connected BFS exterior flood-fill
                while (q.Count > 0)
                {
                    int cur = q.Dequeue();
                    int cx = cur % w;
                    int cy = cur / w;
                    if (cx > 0 && !isBg[cur - 1] && matchesExteriorBg(cx - 1, cy)) { isBg[cur - 1] = true; q.Enqueue(cur - 1); }
                    if (cx + 1 < w && !isBg[cur + 1] && matchesExteriorBg(cx + 1, cy)) { isBg[cur + 1] = true; q.Enqueue(cur + 1); }
                    if (cy > 0 && !isBg[cur - w] && matchesExteriorBg(cx, cy - 1)) { isBg[cur - w] = true; q.Enqueue(cur - w); }
                    if (cy + 1 < h && !isBg[cur + w] && matchesExteriorBg(cx, cy + 1)) { isBg[cur + w] = true; q.Enqueue(cur + w); }
                }

                // Clear enclosed pure chroma pockets (between arms/legs/wheel spokes!)
                if (isGreenKey || isMagentaKey)
                {
                    for (int yy = 0; yy < h; yy++)
                    {
                        for (int xx = 0; xx < w; xx++)
                        {
                            int idx = yy * w + xx;
                            if (isBg[idx]) continue;
                            int o = yy * stride + xx * 4;
                            int b = buf[o], gg = buf[o + 1], r = buf[o + 2];
                            double dr = r - bgR, dg = gg - bgG, db = b - bgB;
                            double dist = Math.Sqrt(dr * dr + dg * dg + db * db);
                            int ex = isGreenKey ? (gg - Math.Max(r, b)) : (Math.Min(r, b) - gg);
                            if ((ex > bgExcess * 0.28 && dist < 148) || (ex > 65 && dist < 165))
                            {
                                isBg[idx] = true;
                            }
                        }
                    }
                }

                // Apply alpha = 0 to background, and edge unmixing + despill to boundary foreground pixels!
                int minX = w, minY = h, maxX = 0, maxY = 0;
                for (int yy = 0; yy < h; yy++)
                {
                    for (int xx = 0; xx < w; xx++)
                    {
                        int idx = yy * w + xx;
                        int o = yy * stride + xx * 4;
                        if (isBg[idx])
                        {
                            buf[o] = 0; buf[o + 1] = 0; buf[o + 2] = 0; buf[o + 3] = 0;
                            continue;
                        }

                        // Check if within 2px of background for smooth anti-aliased edge unmixing
                        int bgNeighbors = 0;
                        for (int dy = -2; dy <= 2; dy++)
                        {
                            int ny = yy + dy;
                            if (ny < 0 || ny >= h) { bgNeighbors++; continue; }
                            for (int dx = -2; dx <= 2; dx++)
                            {
                                int nx = xx + dx;
                                if (nx < 0 || nx >= w || isBg[ny * w + nx]) bgNeighbors++;
                            }
                        }

                        int b = buf[o], gg = buf[o + 1], r = buf[o + 2];
                        double alpha = 1.0;

                        // Semi-transparent window/veil unmixing + universal chroma spill suppression
                        if (isGreenKey)
                        {
                            int gEx = gg - Math.Max(r, b);
                            if (gEx > 36 && r < 140 && b < 140)
                            {
                                alpha = Math.Min(alpha, Math.Max(0.22, 1.0 - gEx / Math.Max(80.0, bgExcess)));
                                gg = Math.Max(r, b);
                            }
                        }
                        else if (isMagentaKey)
                        {
                            int mEx = Math.Min(r, b) - gg;
                            if (mEx > 38 && r > 155 && b > 140)
                            {
                                // Semi-transparent window/plastic tinted by magenta backdrop -> turn into clean translucent glass!
                                alpha = Math.Min(alpha, Math.Max(0.28, 1.0 - mEx / Math.Max(80.0, bgExcess)));
                                int neutral = Math.Min(245, gg + 35);
                                r = neutral; b = neutral; gg = neutral;
                            }
                        }

                        if (bgNeighbors > 0 && (isGreenKey || isMagentaKey))
                        {
                            int ex = isGreenKey ? (gg - Math.Max(r, b)) : (Math.Min(r, b) - gg);
                            if (ex > 10)
                            {
                                alpha = 1.0 - Math.Min(0.92, Math.Max(0.0, (ex - 10.0) / (bgExcess * 0.62)));
                            }
                            // Soften 1px outermost contour slightly for silky cel edge
                            if (bgNeighbors >= 8) alpha = Math.Min(alpha, 0.78);

                            // Despill chroma cast completely!
                            if (isGreenKey && gg > Math.Max(r, b))
                            {
                                gg = Math.Max(r, b);
                            }
                            else if (isMagentaKey)
                            {
                                int mEx = Math.Min(r, b) - gg;
                                if (mEx > 12)
                                {
                                    r = Math.Max(0, r - (mEx - 8));
                                    b = Math.Max(0, b - (mEx - 8));
                                }
                            }
                        }

                        byte aByte = (byte)Math.Max(0, Math.Min(255, (int)Math.Round(alpha * 255.0)));
                        buf[o] = (byte)b;
                        buf[o + 1] = (byte)gg;
                        buf[o + 2] = (byte)r;
                        buf[o + 3] = aByte;

                        if (aByte > 20)
                        {
                            if (xx < minX) minX = xx;
                            if (xx > maxX) maxX = xx;
                            if (yy < minY) minY = yy;
                            if (yy > maxY) maxY = yy;
                        }
                    }
                }

                Marshal.Copy(buf, 0, data.Scan0, buf.Length);
                src.UnlockBits(data);

                if (maxX <= minX || maxY <= minY)
                {
                    minX = 0; minY = 0; maxX = w - 1; maxY = h - 1;
                }
                else
                {
                    minX = Math.Max(0, minX - 4);
                    minY = Math.Max(0, minY - 4);
                    maxX = Math.Min(w - 1, maxX + 4);
                    maxY = Math.Min(h - 1, maxY + 4);
                }

                int cw = maxX - minX + 1;
                int ch = maxY - minY + 1;
                var trimmed = new Bitmap(cw, ch, PixelFormat.Format32bppPArgb);
                using (var gt = Graphics.FromImage(trimmed))
                {
                    gt.Clear(Color.Transparent);
                    gt.DrawImage(src, new Rectangle(0, 0, cw, ch), new Rectangle(minX, minY, cw, ch), GraphicsUnit.Pixel);
                }

                if (!string.IsNullOrWhiteSpace(outPreviewPng))
                {
                    string pDir = Path.GetDirectoryName(outPreviewPng);
                    if (!string.IsNullOrEmpty(pDir) && !Directory.Exists(pDir)) Directory.CreateDirectory(pDir);
                    trimmed.Save(outPreviewPng, ImageFormat.Png);
                }

                return new SpriteAsset { Bmp = trimmed, Width = cw, Height = ch };
            }
        }
    }

    private static Bitmap LoadStageBg(string path, int targetW = 2280, int targetH = 1160)
    {
        using (var raw = Image.FromFile(path))
        {
            ApplyExifOrientation(raw);
            var bmp = new Bitmap(targetW, targetH, PixelFormat.Format24bppRgb);
            using (var g = Graphics.FromImage(bmp))
            {
                g.InterpolationMode = InterpolationMode.HighQualityBicubic;
                double sc = Math.Max((double)targetW / raw.Width, (double)targetH / raw.Height);
                int dw = (int)Math.Ceiling(raw.Width * sc);
                int dh = (int)Math.Ceiling(raw.Height * sc);
                g.DrawImage(raw, (targetW - dw) / 2, (targetH - dh) / 2, dw, dh);
            }
            return bmp;
        }
    }

    private static void DrawSpriteAnchoredBottom(
        Graphics g,
        SpriteAsset sp,
        float centerX,
        float bottomY,
        float targetHeight,
        float scaleXMult = 1.0f,
        float scaleYMult = 1.0f,
        float angleDeg = 0f,
        float opacity = 1.0f,
        bool flipX = false)
    {
        if (sp == null || sp.Bmp == null || opacity <= 0.01f) return;
        float baseScale = targetHeight / sp.Height;
        float drawW = sp.Width * baseScale * scaleXMult;
        float drawH = sp.Height * baseScale * scaleYMult;

        var state = g.Save();
        g.TranslateTransform(centerX, bottomY);
        if (Math.Abs(angleDeg) > 0.02f) g.RotateTransform(angleDeg);
        if (flipX) g.ScaleTransform(-1f, 1f);

        var destRect = new RectangleF(-drawW / 2f, -drawH, drawW, drawH);
        if (opacity >= 0.99f)
        {
            g.DrawImage(sp.Bmp, destRect);
        }
        else
        {
            var cm = new ColorMatrix { Matrix33 = Math.Max(0f, Math.Min(1f, opacity)) };
            using (var ia = new ImageAttributes())
            {
                ia.SetColorMatrix(cm);
                g.DrawImage(
                    sp.Bmp,
                    new PointF[] {
                        new PointF(destRect.Left, destRect.Top),
                        new PointF(destRect.Right, destRect.Top),
                        new PointF(destRect.Left, destRect.Bottom)
                    },
                    new RectangleF(0, 0, sp.Width, sp.Height),
                    GraphicsUnit.Pixel,
                    ia);
            }
        }
        g.Restore(state);
    }

    /// <summary>
    /// Draws a live 30fps water-rippled mirror reflection on Dongshan Island's wet sunset beach!
    /// </summary>
    private static void DrawRippledReflection(Graphics g, SpriteAsset sp, float centerX, float feetY, float targetHeight, double tSec)
    {
        if (sp == null || sp.Bmp == null) return;
        float baseScale = targetHeight / sp.Height;
        float drawW = sp.Width * baseScale;
        float drawH = sp.Height * baseScale * 0.62f;

        int slices = 14;
        float sliceSrcH = sp.Height / (float)slices;
        float sliceDstH = drawH / slices;

        var cm = new ColorMatrix { Matrix33 = 0.32f };
        using (var ia = new ImageAttributes())
        {
            ia.SetColorMatrix(cm);
            for (int i = 0; i < slices; i++)
            {
                // Bottom of sprite (feet) reflects closest to feetY!
                int srcSliceIdx = slices - 1 - i;
                float rippleX = (float)(Math.Sin(tSec * 4.2 + i * 0.65) * (2.5 + i * 0.7));
                float dstY = feetY + i * sliceDstH - 8f;
                var pts = new Point[]
                {
                    Point.Round(new PointF(centerX - drawW / 2f + rippleX, dstY + sliceDstH)),
                    Point.Round(new PointF(centerX + drawW / 2f + rippleX, dstY + sliceDstH)),
                    Point.Round(new PointF(centerX - drawW / 2f + rippleX, dstY))
                };
                var srcRect = new Rectangle(0, (int)Math.Floor(srcSliceIdx * sliceSrcH), sp.Width, Math.Max(1, (int)Math.Ceiling(sliceSrcH)));
                g.DrawImage(sp.Bmp, pts, srcRect, GraphicsUnit.Pixel, ia);
            }
        }
    }

    private static void DrawScrollingStageBg(Graphics g, Bitmap bg, double scrollOffsetPx, int W, int H)
    {
        int bw = bg.Width;
        int off = ((int)Math.Round(scrollOffsetPx)) % bw;
        if (off < 0) off += bw;

        // Draw seamless mirrored horizontal wrap so there is NEVER a hard seam when side-scrolling streets or greenways!
        int tileIdx = ((int)Math.Floor(scrollOffsetPx / bw));
        for (int k = 0; k <= 2; k++)
        {
            int drawX = -off + k * bw;
            if (drawX >= W || drawX + bw <= 0) continue;
            bool mirror = ((tileIdx + k) & 1) == 1;
            if (!mirror)
            {
                g.DrawImage(bg, drawX, (H - bg.Height) / 2, bw + 2, bg.Height);
            }
            else
            {
                var st = g.Save();
                g.TranslateTransform(drawX + bw + 1, 0);
                g.ScaleTransform(-1f, 1f);
                g.DrawImage(bg, 0, (H - bg.Height) / 2, bw + 2, bg.Height);
                g.Restore(st);
            }
        }
    }

    private static void DrawPanStageBg(Graphics g, Bitmap bg, double progress01, string dir, int W, int H)
    {
        double u = Math.Max(0.0, Math.Min(1.0, progress01));
        int extraW = Math.Max(0, bg.Width - W);
        int extraH = Math.Max(0, bg.Height - H);
        float dx = 0, dy = -extraH * 0.5f;
        if (dir == "left") dx = -(float)(extraW * (1.0 - u));
        else if (dir == "center") dx = -extraW * 0.5f;
        else dx = -(float)(extraW * u);
        g.DrawImage(bg, dx, dy, bg.Width, bg.Height);
    }

    /// <summary>
    /// Renders live 30fps world & atmospheric animation directly on the canvas!
    /// </summary>
    private static void DrawWorldAtmosphere(Graphics g, string fx, double tSec, int W, int H, int seed)
    {
        if (string.IsNullOrEmpty(fx)) return;
        var rng = new Random(seed);

        if (fx == "rain_fan")
        {
            // 1. Diagonal falling rain streaks outside left window region (x: 40..780, y: 50..700)
            using (var rainPen = new Pen(Color.FromArgb(85, 190, 220, 255), 1.8f))
            {
                for (int i = 0; i < 48; i++)
                {
                    double rx0 = 50 + rng.NextDouble() * 720;
                    double ry0 = rng.NextDouble() * 640;
                    double speed = 520 + rng.NextDouble() * 240;
                    float ry = (float)((ry0 + tSec * speed) % 620) + 55f;
                    float rx = (float)(rx0 - ((ry - 55f) * 0.16));
                    g.DrawLine(rainPen, rx, ry, rx - 7f, ry + 26f);
                }
            }
            // 2. Rotating ceiling fan silhouette at top center-left + breathing warm desk lamp glow!
            var st = g.Save();
            g.TranslateTransform(W * 0.52f, 68f);
            for (int b = 0; b < 3; b++)
            {
                double ang = tSec * 7.5 + b * (Math.PI * 2.0 / 3.0);
                float bx = (float)(Math.Cos(ang) * 165);
                float by = (float)(Math.Sin(ang) * 22);
                using (var fanPen = new Pen(Color.FromArgb(120, 25, 30, 42), 11f) { StartCap = LineCap.Round, EndCap = LineCap.Round })
                {
                    g.DrawLine(fanPen, 0, 0, bx, by);
                }
            }
            g.Restore(st);

            float lampPulse = (float)(0.86 + 0.14 * Math.Sin(tSec * 3.1));
            using (var glow = new SolidBrush(Color.FromArgb((int)(28 * lampPulse), 255, 210, 120)))
            {
                g.FillEllipse(glow, W * 0.45f, 120, 760, 680);
            }
        }
        else if (fx == "code_monitors")
        {
            // Live scrolling luminous code lines & algorithm pulse bars in the lab background!
            using (var codeFont = new Font("Consolas", 13f, FontStyle.Bold, GraphicsUnit.Pixel))
            using (var cyanBr = new SolidBrush(Color.FromArgb(145, 80, 235, 255)))
            using (var greenBr = new SolidBrush(Color.FromArgb(130, 110, 255, 175)))
            {
                string[] lines = new string[]
                {
                    "while (dream.IsAlive) { study.Step(); }",
                    "tensor.Forward(uestc_ginkgo_7yrs);",
                    "loss = Optimize(patience, perseverance);",
                    "commit('Master Thesis 2022 - Passed!');",
                    "async Task MeetDestinedPartner() => await Love();"
                };
                int scrollLine = (int)(tSec * 3.5);
                for (int i = 0; i < 6; i++)
                {
                    string ln = lines[(scrollLine + i) % lines.Length];
                    int chars = Math.Min(ln.Length, (int)((tSec * 28 + i * 9) % (ln.Length + 12)));
                    g.DrawString(ln.Substring(0, chars), codeFont, i % 2 == 0 ? cyanBr : greenBr, 1210, 250 + i * 24);
                }
            }
        }
        else if (fx == "ginkgo" || fx == "sakura")
        {
            bool isGinkgo = (fx == "ginkgo");
            for (int i = 0; i < 38; i++)
            {
                double x0 = rng.NextDouble() * W;
                double y0 = rng.NextDouble() * H;
                double spX = (isGinkgo ? 95 : 75) + rng.NextDouble() * 110;
                double spY = 65 + rng.NextDouble() * 85;
                double ph = rng.NextDouble() * 6.28;
                bool isFg = (i < 7); // Large fast foreground parallax leaves sweeping close to lens!
                if (isFg) { spX *= 2.4; spY *= 1.8; }

                float px = (float)((x0 + tSec * spX + Math.Sin(tSec * 2.2 + ph) * 32) % (W + 120)) - 60f;
                float py = (float)((y0 + tSec * spY) % (H + 80)) - 40f;
                float sz = isFg ? (24f + (i % 3) * 8f) : (9f + (float)(rng.NextDouble() * 11.0));
                float ang = (float)(tSec * 115 + ph * 57.3);
                float flutter = (float)(0.42 + 0.58 * Math.Abs(Math.Cos(tSec * 3.2 + ph)));

                Color col = isGinkgo
                    ? Color.FromArgb(isFg ? 145 : 215, 255, 210, 65)
                    : Color.FromArgb(isFg ? 145 : 215, 255, 205, 222);

                var st = g.Save();
                g.TranslateTransform(px, py);
                g.RotateTransform(ang);
                using (var br = new SolidBrush(col))
                {
                    g.FillEllipse(br, -sz / 2, -(sz * flutter) / 2, sz, sz * flutter);
                }
                g.Restore(st);
            }
        }
        else if (fx == "sea_sparkle")
        {
            for (int i = 0; i < 52; i++)
            {
                float sx = (float)(rng.NextDouble() * W);
                float sy = (float)(H * 0.34 + rng.NextDouble() * H * 0.52);
                double ph = rng.NextDouble() * 6.28;
                double tw = 0.5 + 0.5 * Math.Sin(tSec * 4.6 + ph);
                int alpha = (int)(210 * Math.Pow(tw, 2.4));
                if (alpha < 16) continue;
                float r = (float)(4.0 + 9.0 * tw);
                using (var br = new SolidBrush(Color.FromArgb(alpha, 255, 248, 200)))
                {
                    g.FillEllipse(br, sx - r / 2, sy - r / 2, r, r);
                }
            }
        }
        else if (fx == "speed_bokeh")
        {
            // Fast horizontal Bangkok neon wind streaks & passing foreground bokeh!
            for (int i = 0; i < 26; i++)
            {
                double y0 = 90 + rng.NextDouble() * (H - 220);
                double x0 = rng.NextDouble() * W;
                double spd = 750 + rng.NextDouble() * 650;
                float px = W - (float)((x0 + tSec * spd) % (W + 260));
                float len = (float)(45 + rng.NextDouble() * 95);
                Color c = i % 3 == 0
                    ? Color.FromArgb(95, 255, 195, 95)
                    : (i % 3 == 1 ? Color.FromArgb(85, 95, 220, 255) : Color.FromArgb(85, 255, 120, 175));
                using (var pen = new Pen(c, i % 4 == 0 ? 6f : 3f) { StartCap = LineCap.Round, EndCap = LineCap.Round })
                {
                    g.DrawLine(pen, px, (float)y0, px + len, (float)y0);
                }
            }
        }
        else if (fx == "warm_bokeh")
        {
            for (int i = 0; i < 30; i++)
            {
                double x0 = rng.NextDouble() * W;
                double y0 = rng.NextDouble() * H;
                double ph = rng.NextDouble() * 6.28;
                float px = (float)(x0 + Math.Sin(tSec * 1.4 + ph) * 24);
                float py = H - (float)((y0 + tSec * 38) % (H + 80));
                float sz = (float)(16 + rng.NextDouble() * 34);
                int a = (int)(55 + 35 * Math.Sin(tSec * 2.5 + ph));
                using (var br = new SolidBrush(Color.FromArgb(a, 255, 205, 130)))
                {
                    g.FillEllipse(br, px - sz / 2, py - sz / 2, sz, sz);
                }
            }
        }
    }

    private static void DrawHotSteam(Graphics g, float centerX, float topY, double tSec)
    {
        for (int i = 0; i < 9; i++)
        {
            double life = (tSec * 0.75 + i * 0.11) % 1.0;
            float sx = centerX + (float)(Math.Sin(life * 7.0 + i) * 26.0 + (i - 4) * 22);
            float sy = topY - (float)(life * 135.0);
            float r = (float)(18.0 + life * 36.0);
            int alpha = (int)(85 * Math.Sin(life * Math.PI));
            if (alpha <= 4) continue;
            using (var br = new SolidBrush(Color.FromArgb(alpha, 255, 252, 248)))
            {
                g.FillEllipse(br, sx - r / 2, sy - r / 2, r, r);
            }
        }
    }

    private static void DrawClinkSparkle(Graphics g, float cx, float cy, double dtSinceClink)
    {
        if (dtSinceClink < 0 || dtSinceClink > 0.85) return;
        double u = dtSinceClink / 0.85;
        int alpha = (int)(240 * (1.0 - u));
        float rad = (float)(16 + u * 85);
        using (var pen = new Pen(Color.FromArgb(alpha, 255, 240, 150), 3.2f))
        {
            g.DrawEllipse(pen, cx - rad, cy - rad, rad * 2, rad * 2);
            for (int k = 0; k < 8; k++)
            {
                double a = k * Math.PI / 4.0;
                g.DrawLine(
                    pen,
                    cx + (float)(Math.Cos(a) * rad * 0.45),
                    cy + (float)(Math.Sin(a) * rad * 0.45),
                    cx + (float)(Math.Cos(a) * rad * 1.35),
                    cy + (float)(Math.Sin(a) * rad * 1.35));
            }
        }
    }

    private static void DrawTheatricalLetterboxAndSubtitle(Graphics g, int W, int H, string stamp, string subtitle, string speakerRole)
    {
        if (!string.IsNullOrWhiteSpace(subtitle))
        {
            using (var vGrad = new LinearGradientBrush(
                new Rectangle(0, H - 224, W, 230),
                Color.FromArgb(0, 4, 6, 12),
                Color.FromArgb(165, 4, 6, 12),
                LinearGradientMode.Vertical))
            {
                vGrad.WrapMode = WrapMode.TileFlipXY;
                g.FillRectangle(vGrad, 0, H - 220, W, 220);
            }
        }

        using (var matte = new SolidBrush(Color.FromArgb(245, 4, 5, 10)))
        {
            g.FillRectangle(matte, 0, 0, W, 38);
            g.FillRectangle(matte, 0, H - 38, W, 38);
        }

        if (!string.IsNullOrWhiteSpace(stamp))
        {
            string st = CleanText(stamp);
            using (var f = new Font("Microsoft YaHei", 16f, FontStyle.Bold, GraphicsUnit.Pixel))
            using (var sh = new SolidBrush(Color.FromArgb(175, 0, 0, 0)))
            using (var fg = new SolidBrush(Color.FromArgb(220, 248, 250, 255)))
            {
                g.DrawString(st, f, sh, 44, 52);
                g.DrawString(st, f, fg, 42, 50);
            }
        }

        if (!string.IsNullOrWhiteSpace(subtitle))
        {
            string clean = CleanText(subtitle);
            bool isWife = (speakerRole == "wife" || speakerRole == "female");
            Color fillCol = isWife
                ? Color.FromArgb(255, 255, 244, 247)
                : Color.FromArgb(255, 250, 252, 255);

            using (var sf = new StringFormat { Alignment = StringAlignment.Center, LineAlignment = StringAlignment.Far })
            using (var fam = new FontFamily("Microsoft YaHei"))
            using (var path = new GraphicsPath())
            {
                path.AddString(clean, fam, (int)FontStyle.Bold, 27f, new RectangleF(170, H - 180, W - 340, 124), sf);
                using (var outPen = new Pen(Color.FromArgb(238, 6, 8, 15), 4.8f) { LineJoin = LineJoin.Round })
                using (var fillBr = new SolidBrush(fillCol))
                {
                    g.DrawPath(outPen, path);
                    g.FillPath(fillBr, path);
                }
            }
        }
    }

    private static float SmoothOutBack(double x)
    {
        if (x <= 0) return 0f;
        if (x >= 1) return 1f;
        double c1 = 1.35;
        double c3 = c1 + 1.0;
        return (float)(1.0 + c3 * Math.Pow(x - 1.0, 3) + c1 * Math.Pow(x - 1.0, 2));
    }

    private static float SmoothStep01(double x)
    {
        if (x <= 0) return 0f;
        if (x >= 1) return 1f;
        return (float)(x * x * (3.0 - 2.0 * x));
    }

    /// <summary>
    /// Renders an entire multi-scene 30fps 1920x1080 animated movie directly into an H.264 MP4 via raw BGR24 pipe to FFmpeg!
    /// </summary>
    public static int Main(string[] args)
    {
        if (args.Length >= 3 && args[0] == "--preview-sprite")
        {
            using (var sp = LoadChromaSprite(args[1], args[2]))
            {
                Console.WriteLine("Sprite matted: " + sp.Width + "x" + sp.Height + " -> " + args[2]);
            }
            return 0;
        }

        if (args.Length < 1 || !File.Exists(args[0]))
        {
            Console.Error.WriteLine("Usage: anime2d.exe <movie_spec.json> | --preview-sprite <in.jpg> <out.png>");
            return 1;
        }

        var serializer = new JavaScriptSerializer { MaxJsonLength = int.MaxValue };
        var spec = serializer.Deserialize<Dictionary<string, object>>(File.ReadAllText(args[0], Encoding.UTF8));

        string ffmpegBin = Convert.ToString(spec["ffmpegBin"]);
        string outVideoMp4 = Convert.ToString(spec["outVideoMp4"]);
        bool useNvenc = spec.ContainsKey("useNvenc") && Convert.ToBoolean(spec["useNvenc"]);
        var scenes = spec["scenes"] as ArrayList;
        if (scenes == null || scenes.Count == 0) return 1;

        int W = 1920;
        int H = 1080;
        int fps = 30;

        // Pre-cache sprites & backgrounds by path so shared assets only decode/matte once!
        var spriteCache = new Dictionary<string, SpriteAsset>();
        var bgCache = new Dictionary<string, Bitmap>();

        Func<string, SpriteAsset> getSprite = (p) =>
        {
            if (string.IsNullOrWhiteSpace(p) || !File.Exists(p)) return null;
            if (!spriteCache.ContainsKey(p)) spriteCache[p] = LoadChromaSprite(p);
            return spriteCache[p];
        };

        Func<string, Bitmap> getBg = (p) =>
        {
            if (string.IsNullOrWhiteSpace(p) || !File.Exists(p)) return null;
            if (!bgCache.ContainsKey(p)) bgCache[p] = LoadStageBg(p, 2280, 1160);
            return bgCache[p];
        };

        string vCodecArgs = useNvenc
            ? "-c:v h264_nvenc -preset p3 -cq 19 -pix_fmt yuv420p"
            : "-c:v libx264 -preset superfast -crf 18 -pix_fmt yuv420p";

        var psi = new ProcessStartInfo
        {
            FileName = ffmpegBin,
            Arguments = string.Format("-y -f rawvideo -pix_fmt bgr24 -s {0}x{1} -r {2} -i - {3} -an \"{4}\"", W, H, fps, vCodecArgs, outVideoMp4),
            UseShellExecute = false,
            RedirectStandardInput = true,
            RedirectStandardError = true,
            CreateNoWindow = true
        };

        using (var proc = Process.Start(psi))
        {
            // Drain stderr asynchronously so FFmpeg never blocks
            proc.ErrorDataReceived += (s, e) => { };
            proc.BeginErrorReadLine();

            var stdin = proc.StandardInput.BaseStream;
            using (var frameBmp = new Bitmap(W, H, PixelFormat.Format24bppRgb))
            using (var g = Graphics.FromImage(frameBmp))
            {
                g.InterpolationMode = InterpolationMode.Bilinear;
                g.SmoothingMode = SmoothingMode.AntiAlias;
                g.TextRenderingHint = TextRenderingHint.AntiAliasGridFit;

                byte[] rawFrame = new byte[W * H * 3];
                int startScene = spec.ContainsKey("startScene") ? Convert.ToInt32(spec["startScene"]) : 0;
                int endScene = spec.ContainsKey("endScene") ? Math.Min(scenes.Count, Convert.ToInt32(spec["endScene"])) : scenes.Count;

                for (int sIdx = startScene; sIdx < endScene; sIdx++)
                {
                    var sc = scenes[sIdx] as Dictionary<string, object>;
                    string mode = Convert.ToString(sc["mode"]);
                    double durSec = Convert.ToDouble(sc["durationSec"]);
                    int totalFrames = Math.Max(15, (int)Math.Round(durSec * fps));
                    string subtitle = sc.ContainsKey("dialogue") ? Convert.ToString(sc["dialogue"]) : "";
                    string stamp = sc.ContainsKey("stamp") ? Convert.ToString(sc["stamp"]) : "";
                    string voiceRole = sc.ContainsKey("voiceRole") ? Convert.ToString(sc["voiceRole"]) : "male";
                    string fx = sc.ContainsKey("fx") ? Convert.ToString(sc["fx"]) : "";

                    float[] env = new float[totalFrames];
                    if (sc.ContainsKey("voiceEnv") && sc["voiceEnv"] is ArrayList)
                    {
                        var envList = sc["voiceEnv"] as ArrayList;
                        for (int i = 0; i < totalFrames && i < envList.Count; i++)
                        {
                            env[i] = Convert.ToSingle(envList[i]);
                        }
                    }

                    Bitmap bg = sc.ContainsKey("bgPath") ? getBg(Convert.ToString(sc["bgPath"])) : null;
                    SpriteAsset sp1 = sc.ContainsKey("sp1Path") ? getSprite(Convert.ToString(sc["sp1Path"])) : null;
                    SpriteAsset sp2 = sc.ContainsKey("sp2Path") ? getSprite(Convert.ToString(sc["sp2Path"])) : null;
                    SpriteAsset sp3 = sc.ContainsKey("sp3Path") ? getSprite(Convert.ToString(sc["sp3Path"])) : null;

                    // Pre-render ending_real_photo once per scene instead of decoding 12MP JPEG every frame!
                    Bitmap prePhotoCard = null;
                    if (mode == "ending_real_photo" && sc.ContainsKey("photoPath"))
                    {
                        string photoPath = Convert.ToString(sc["photoPath"]);
                        if (!string.IsNullOrWhiteSpace(photoPath) && File.Exists(photoPath))
                        {
                            prePhotoCard = new Bitmap(2120, 1192, PixelFormat.Format24bppRgb);
                            using (var photo = Image.FromFile(photoPath))
                            using (var gp = Graphics.FromImage(prePhotoCard))
                            {
                                ApplyExifOrientation(photo);
                                gp.InterpolationMode = InterpolationMode.HighQualityBicubic;
                                gp.SmoothingMode = SmoothingMode.AntiAlias;
                                gp.TextRenderingHint = TextRenderingHint.AntiAliasGridFit;

                                using (var soft = new Bitmap(96, 54))
                                {
                                    using (var gs = Graphics.FromImage(soft))
                                    {
                                        double bsc = Math.Max(96.0 / photo.Width, 54.0 / photo.Height);
                                        gs.DrawImage(photo, (float)((96 - photo.Width * bsc) / 2), (float)((54 - photo.Height * bsc) / 2), (float)(photo.Width * bsc), (float)(photo.Height * bsc));
                                    }
                                    gp.DrawImage(soft, -20, -20, 2160, 1232);
                                }
                                using (var dim = new SolidBrush(Color.FromArgb(165, 8, 10, 18)))
                                {
                                    gp.FillRectangle(dim, 0, 0, 2120, 1192);
                                }

                                double fit = Math.Min((2120 - 420.0) / photo.Width, (1192 - 270.0) / photo.Height);
                                float pw = (float)(photo.Width * fit);
                                float ph = (float)(photo.Height * fit);
                                float px = (2120 - pw) / 2f;
                                float py = (1192 - ph) / 2f - 18f;

                                using (var cardBr = new SolidBrush(Color.FromArgb(250, 252, 250, 246)))
                                {
                                    gp.FillRectangle(cardBr, px - 20, py - 20, pw + 40, ph + 78);
                                }
                                gp.DrawImage(photo, px, py, pw, ph);

                                if (!string.IsNullOrWhiteSpace(stamp))
                                {
                                    using (var nf = new Font("Microsoft YaHei", 22f, FontStyle.Bold, GraphicsUnit.Pixel))
                                    using (var ink = new SolidBrush(Color.FromArgb(230, 45, 42, 38)))
                                    using (var sf = new StringFormat { Alignment = StringAlignment.Center })
                                    {
                                        gp.DrawString(CleanText(stamp), nf, ink, new RectangleF(px, py + ph + 16, pw, 40), sf);
                                    }
                                }
                            }
                        }
                    }

                    Console.WriteLine(string.Format("[Scene {0}/{1}] mode={2} ({3:F1}s, {4} frames)", sIdx + 1, scenes.Count, mode, durSec, totalFrames));

                    for (int f = 0; f < totalFrames; f++)
                    {
                        double t = f / (double)fps;
                        double u = f / (double)Math.Max(1, totalFrames - 1);
                        float talk = env[f];
                        float talkSy = 1.0f + 0.016f * talk;
                        float talkSx = 1.0f - 0.008f * talk;
                        float talkTilt = (float)(Math.Sin(t * 10.5) * 1.15 * talk);
                        float idleBreath1 = 1.0f + (float)(0.006 * Math.Sin(t * 2.3));
                        float idleBreath2 = 1.0f + (float)(0.006 * Math.Sin(t * 2.5 + 1.2));

                        g.Clear(Color.FromArgb(10, 14, 24));

                        if (mode == "chapter_card")
                        {
                            if (bg != null)
                            {
                                DrawPanStageBg(g, bg, u, "right", W, H);
                                using (var dim = new SolidBrush(Color.FromArgb(158, 8, 11, 22)))
                                {
                                    g.FillRectangle(dim, 0, 0, W, H);
                                }
                            }
                            DrawWorldAtmosphere(g, string.IsNullOrEmpty(fx) ? "warm_bokeh" : fx, t, W, H, 100 + sIdx);

                            string kicker = sc.ContainsKey("kicker") ? CleanText(Convert.ToString(sc["kicker"])) : "";
                            string title = sc.ContainsKey("title") ? CleanText(Convert.ToString(sc["title"])) : "";
                            string desc = sc.ContainsKey("desc") ? CleanText(Convert.ToString(sc["desc"])) : "";

                            using (var sf = new StringFormat { Alignment = StringAlignment.Center, LineAlignment = StringAlignment.Center })
                            using (var kf = new Font("Microsoft YaHei", 21f, FontStyle.Bold, GraphicsUnit.Pixel))
                            using (var tf = new Font("Microsoft YaHei", 52f, FontStyle.Bold, GraphicsUnit.Pixel))
                            using (var df = new Font("Microsoft YaHei", 23f, FontStyle.Regular, GraphicsUnit.Pixel))
                            using (var goldBr = new SolidBrush(Color.FromArgb(240, 253, 224, 135)))
                            using (var whiteBr = new SolidBrush(Color.FromArgb(255, 250, 252, 255)))
                            using (var subBr = new SolidBrush(Color.FromArgb(215, 220, 228, 242)))
                            {
                                float rise = (1f - SmoothStep01(Math.Min(1.0, t / 0.8))) * 22f;
                                g.DrawString(kicker, kf, goldBr, new RectangleF(200, H / 2f - 130 + rise, W - 400, 42), sf);
                                g.DrawString(title, tf, whiteBr, new RectangleF(140, H / 2f - 72 + rise, W - 280, 96), sf);
                                g.DrawString(desc, df, subBr, new RectangleF(180, H / 2f + 50 + rise, W - 360, 70), sf);
                            }
                            DrawTheatricalLetterboxAndSubtitle(g, W, H, "", "", voiceRole);
                        }
                        else if (mode == "cast_intro")
                        {
                            // Animated 3-Character Official Anime Cast Showcase!
                            if (bg != null) DrawPanStageBg(g, bg, u, "right", W, H);
                            DrawWorldAtmosphere(g, "sakura", t, W, H, 777);

                            float e1 = SmoothOutBack(Math.Min(1.0, Math.Max(0.0, (t - 0.15) / 0.85)));
                            float e2 = SmoothOutBack(Math.Min(1.0, Math.Max(0.0, (t - 1.55) / 0.85)));
                            float e3 = SmoothOutBack(Math.Min(1.0, Math.Max(0.0, (t - 2.95) / 0.85)));

                            if (e1 > 0.01f && sp1 != null)
                            {
                                float x1 = -260f + (530f - (-260f)) * e1;
                                DrawSpriteAnchoredBottom(g, sp1, x1, 1020f, 750f, talkSx, idleBreath1 * (t < 3.0 ? talkSy : 1f), (float)(Math.Sin(t * 2.1) * 0.8));
                            }
                            if (e2 > 0.01f && sp2 != null)
                            {
                                float x2 = W + 260f + (1390f - (W + 260f)) * e2;
                                DrawSpriteAnchoredBottom(g, sp2, x2, 1020f, 735f, 1f, idleBreath2 * (t >= 3.0 ? talkSy : 1f), (float)(Math.Sin(t * 2.3 + 1) * -0.9));
                            }
                            if (e3 > 0.01f && sp3 != null)
                            {
                                float y3 = 1360f + (1015f - 1360f) * e3;
                                float bounce = (float)(Math.Sin(t * 4.2) * 5.0);
                                DrawSpriteAnchoredBottom(g, sp3, 960f, y3 + bounce, 470f, 1f, 1f, (float)(Math.Sin(t * 3.6) * 2.2));
                            }

                            // Floating anime character name pills
                            using (var nf = new Font("Microsoft YaHei", 20f, FontStyle.Bold, GraphicsUnit.Pixel))
                            using (var rf = new Font("Microsoft YaHei", 14.5f, FontStyle.Bold, GraphicsUnit.Pixel))
                            using (var pillBg = new SolidBrush(Color.FromArgb(205, 16, 22, 36)))
                            using (var goldPen = new Pen(Color.FromArgb(210, 252, 211, 77), 2f))
                            using (var wBr = new SolidBrush(Color.White))
                            using (var gBr = new SolidBrush(Color.FromArgb(255, 253, 224, 130)))
                            {
                                Action<float, float, string, string> drawTag = (tx, ty, nm, rl) =>
                                {
                                    g.FillRectangle(pillBg, tx, ty, 248, 64);
                                    g.DrawRectangle(goldPen, tx, ty, 248, 64);
                                    g.DrawString(nm, nf, wBr, tx + 14, ty + 8);
                                    g.DrawString(rl, rf, gBr, tx + 14, ty + 37);
                                };
                                string c1Name = sc.ContainsKey("char1Name") ? CleanText(Convert.ToString(sc["char1Name"])) : "男主角";
                                string c1Role = sc.ContainsKey("char1Role") ? CleanText(Convert.ToString(sc["char1Role"])) : "寒窗学子 / 程序员 / 爸爸";
                                string c2Name = sc.ContainsKey("char2Name") ? CleanText(Convert.ToString(sc["char2Name"])) : "女主角";
                                string c2Role = sc.ContainsKey("char2Role") ? CleanText(Convert.ToString(sc["char2Role"])) : "温柔爱笑的妻子 / 妈妈";
                                string c3Name = sc.ContainsKey("char3Name") ? CleanText(Convert.ToString(sc["char3Name"])) : "小宝贝";
                                string c3Role = sc.ContainsKey("char3Role") ? CleanText(Convert.ToString(sc["char3Role"])) : "戴小熊耳朵帽的萌宝";
                                if (t > 0.7) drawTag(180, 175, c1Name, c1Role);
                                if (t > 2.1) drawTag(W - 430, 175, c2Name, c2Role);
                                if (t > 3.5) drawTag(W / 2f - 124, 435, c3Name, c3Role);
                            }

                            DrawTheatricalLetterboxAndSubtitle(g, W, H, "专属动漫角色登场", subtitle, voiceRole);
                        }
                        else if (mode == "study_desk")
                        {
                            if (bg != null) DrawPanStageBg(g, bg, u, "right", W, H);
                            DrawWorldAtmosphere(g, fx, t, W, H, 200 + sIdx);
                            float cx0 = sc.ContainsKey("centerX") ? Convert.ToSingle(sc["centerX"]) : 960f;
                            float ch0 = sc.ContainsKey("charH") ? Convert.ToSingle(sc["charH"]) : 785f;
                            float by0 = sc.ContainsKey("feetY") ? Convert.ToSingle(sc["feetY"]) : 1045f;
                            float swayX = (float)(Math.Sin(t * 3.2) * 3.5);
                            float gentleTilt = (float)(Math.Sin(t * 2.6) * 0.85) + talkTilt * 0.6f;
                            DrawSpriteAnchoredBottom(g, sp1, cx0 + swayX, by0, ch0, talkSx, idleBreath1 * talkSy, gentleTilt);
                            DrawTheatricalLetterboxAndSubtitle(g, W, H, stamp, subtitle, voiceRole);
                        }
                        else if (mode == "walk_across")
                        {
                            if (bg != null) DrawPanStageBg(g, bg, u, "right", W, H);
                            bool mirrorSand = sc.ContainsKey("mirrorSand") && Convert.ToBoolean(sc["mirrorSand"]);
                            float startX = sc.ContainsKey("startX") ? Convert.ToSingle(sc["startX"]) : 460f;
                            float endX = sc.ContainsKey("endX") ? Convert.ToSingle(sc["endX"]) : 1260f;
                            float charH = sc.ContainsKey("charH") ? Convert.ToSingle(sc["charH"]) : 800f;
                            float feetY = sc.ContainsKey("feetY") ? Convert.ToSingle(sc["feetY"]) : 980f;

                            float cx = startX + (endX - startX) * (float)u;
                            float walkBob = -(float)(Math.Abs(Math.Sin(t * 5.4)) * 14.0);
                            float walkSway = (float)(Math.Sin(t * 5.4) * 1.35);

                            if (mirrorSand && sp1 != null)
                            {
                                DrawRippledReflection(g, sp1, cx, feetY, charH, t);
                            }
                            DrawSpriteAnchoredBottom(g, sp1, cx, feetY + walkBob, charH, talkSx, talkSy, walkSway);
                            DrawWorldAtmosphere(g, fx, t, W, H, 300 + sIdx);
                            DrawTheatricalLetterboxAndSubtitle(g, W, H, stamp, subtitle, voiceRole);
                        }
                        else if (mode == "duo_stage")
                        {
                            // Two independent characters conversing/acting (pottery, clinking soda cans / sunset cocktails, wedding approach, red marriage studio!)
                            bool isRedStudio = sc.ContainsKey("redStudio") && Convert.ToBoolean(sc["redStudio"]);
                            if (isRedStudio)
                            {
                                using (var redGrad = new LinearGradientBrush(new Rectangle(0, 0, W, H), Color.FromArgb(255, 168, 22, 32), Color.FromArgb(255, 118, 12, 20), LinearGradientMode.Vertical))
                                {
                                    g.FillRectangle(redGrad, 0, 0, W, H);
                                }
                                using (var spot = new SolidBrush(Color.FromArgb(42, 255, 220, 200)))
                                {
                                    g.FillEllipse(spot, W / 2 - 560, 60, 1120, 920);
                                }
                            }
                            else if (bg != null)
                            {
                                DrawPanStageBg(g, bg, u, "center", W, H);
                            }

                            bool isClink = sc.ContainsKey("clink") && Convert.ToBoolean(sc["clink"]);
                            bool isApproach = sc.ContainsKey("approach") && Convert.ToBoolean(sc["approach"]);
                            bool isCameraFlash = sc.ContainsKey("cameraFlash") && Convert.ToBoolean(sc["cameraFlash"]);
                            bool leftSpeaks = (voiceRole != "wife" && voiceRole != "female");
                            if (sc.ContainsKey("leftIsWife") && Convert.ToBoolean(sc["leftIsWife"])) leftSpeaks = !leftSpeaks;

                            float lx = sc.ContainsKey("leftX") ? Convert.ToSingle(sc["leftX"]) : 610f;
                            float rx = sc.ContainsKey("rightX") ? Convert.ToSingle(sc["rightX"]) : 1310f;
                            float charH = sc.ContainsKey("charH") ? Convert.ToSingle(sc["charH"]) : 760f;
                            float botY = sc.ContainsKey("feetY") ? Convert.ToSingle(sc["feetY"]) : 1035f;

                            float clinkMove = 0f;
                            float clinkTilt = 0f;
                            if (isClink)
                            {
                                // Lean in to clink glasses/cans around t = 1.8s!
                                double cWave = Math.Exp(-Math.Pow((t - 1.85) / 0.55, 2));
                                clinkMove = (float)(95.0 * cWave);
                                clinkTilt = (float)(5.5 * cWave);
                            }
                            else if (isApproach)
                            {
                                float ap = SmoothStep01(Math.Min(1.0, t / Math.Max(2.5, durSec * 0.72)));
                                lx = 430f + (785f - 430f) * ap;
                                rx = 1490f + (1135f - 1490f) * ap;
                            }
                            else if (isCameraFlash)
                            {
                                float ap = SmoothStep01(Math.Min(1.0, t / 1.8));
                                lx = 640f + (765f - 640f) * ap;
                                rx = 1280f + (1155f - 1280f) * ap;
                            }

                            DrawSpriteAnchoredBottom(
                                g, sp1, lx + clinkMove, botY, charH,
                                leftSpeaks ? talkSx : 1f,
                                idleBreath1 * (leftSpeaks ? talkSy : 1f),
                                clinkTilt + (leftSpeaks ? talkTilt : 0f));

                            DrawSpriteAnchoredBottom(
                                g, sp2, rx - clinkMove, botY, charH,
                                !leftSpeaks ? talkSx : 1f,
                                idleBreath2 * (!leftSpeaks ? talkSy : 1f),
                                -clinkTilt + (!leftSpeaks ? -talkTilt : 0f));

                            // Optional tabletop prop (e.g. Xiamen garlic lobster platter + hot rising steam!)
                            if (sp3 != null)
                            {
                                DrawSpriteAnchoredBottom(g, sp3, 960f, 1055f, 310f);
                                DrawHotSteam(g, 950f, 835f, t);
                            }

                            if (isClink)
                            {
                                DrawClinkSparkle(g, 960f, 540f, t - 1.82);
                            }

                            DrawWorldAtmosphere(g, fx, t, W, H, 400 + sIdx);

                            if (isCameraFlash && t > 2.2 && t < 3.0)
                            {
                                int flashA = (int)(235 * Math.Exp(-(t - 2.2) * 5.2));
                                if (flashA > 4)
                                {
                                    using (var fb = new SolidBrush(Color.FromArgb(Math.Min(245, flashA), 255, 255, 255)))
                                    {
                                        g.FillRectangle(fb, 0, 0, W, H);
                                    }
                                }
                            }

                            DrawTheatricalLetterboxAndSubtitle(g, W, H, stamp, subtitle, voiceRole);
                        }
                        else if (mode == "car_ride")
                        {
                            // Moving highway scenery + gentle car suspension bounce!
                            if (bg != null) DrawScrollingStageBg(g, bg, t * 140.0, W, H);
                            float carBounce = (float)(Math.Sin(t * 4.2) * 4.0 + Math.Sin(t * 9.3) * 1.5);
                            DrawSpriteAnchoredBottom(g, sp1, 960f, 1045f + carBounce, 800f, talkSx, idleBreath1 * talkSy, talkTilt * 0.5f);
                            DrawWorldAtmosphere(g, "ginkgo", t, W, H, 505);
                            DrawTheatricalLetterboxAndSubtitle(g, W, H, stamp, subtitle, voiceRole);
                        }
                        else if (mode == "side_scroll_ride")
                        {
                            // True side-scrolling vehicle animation (Bangkok Grab motorbike & Finale Autumn Greenway Bike + Trailer!)
                            double speed = sc.ContainsKey("scrollSpeed") ? Convert.ToDouble(sc["scrollSpeed"]) : 320.0;
                            if (bg != null) DrawScrollingStageBg(g, bg, t * speed, W, H);

                            float charH = sc.ContainsKey("charH") ? Convert.ToSingle(sc["charH"]) : 760f;
                            float feetY = sc.ContainsKey("feetY") ? Convert.ToSingle(sc["feetY"]) : 995f;
                            // Vehicle glides smoothly forward from x=680 to x=1060 while road bounces dynamically!
                            float vx = 720f + 320f * (float)u + (float)(Math.Sin(t * 1.8) * 26.0);
                            float roadBounce = (float)(Math.Sin(t * 15.0) * 2.8 + Math.Sin(t * 5.2) * 5.5);
                            float bankTilt = (float)(Math.Sin(t * 2.6) * 1.1);

                            DrawSpriteAnchoredBottom(g, sp1, vx, feetY + roadBounce, charH, 1f, talkSy * 0.99f + 0.01f, bankTilt);
                            DrawWorldAtmosphere(g, fx, t, W, H, 600 + sIdx);
                            DrawTheatricalLetterboxAndSubtitle(g, W, H, stamp, subtitle, voiceRole);
                        }
                        else if (mode == "baby_crawl")
                        {
                            // Baby Leyou in safety helmet crawling across the hardwood floor from left into Mom's waiting arms on right!
                            if (bg != null) DrawPanStageBg(g, bg, u, "right", W, H);

                            // Mom squatting on right cheering
                            float momBob = (float)(Math.Sin(t * 3.8) * 5.0);
                            DrawSpriteAnchoredBottom(g, sp2, 1420f, 975f + momBob, 680f, 1f, idleBreath2 * talkSy, (float)(Math.Sin(t * 3.8) * -1.4));

                            // Baby crawling step-by-step across the floor (x: 380 -> 1040)!
                            float bx = 380f + (1040f - 380f) * SmoothStep01(u);
                            float crawlBob = -(float)(Math.Abs(Math.Sin(t * 7.2)) * 13.0);
                            float crawlWiggle = (float)(Math.Sin(t * 7.2) * 2.6);
                            DrawSpriteAnchoredBottom(g, sp1, bx, 985f + crawlBob, 385f, 1f, 1f, crawlWiggle);

                            DrawWorldAtmosphere(g, "warm_bokeh", t, W, H, 714);
                            DrawTheatricalLetterboxAndSubtitle(g, W, H, stamp, subtitle, voiceRole);
                        }
                        else if (mode == "ending_real_photo")
                        {
                            if (prePhotoCard != null)
                            {
                                float zoom = 1.0f - 0.045f * (float)u;
                                float sw = prePhotoCard.Width * zoom;
                                float sh = prePhotoCard.Height * zoom;
                                float sx = (prePhotoCard.Width - sw) / 2f;
                                float sy = (prePhotoCard.Height - sh) / 2f;
                                g.DrawImage(prePhotoCard, new RectangleF(0, 0, W, H), new RectangleF(sx, sy, sw, sh), GraphicsUnit.Pixel);
                            }
                            DrawWorldAtmosphere(g, "warm_bokeh", t, W, H, 900 + sIdx);
                            DrawTheatricalLetterboxAndSubtitle(g, W, H, "片尾彩蛋 · 动画背后的真实记忆", subtitle, voiceRole);
                        }

                        // Smooth scene fade-in (first 11 frames) and fade-out (last 11 frames)
                        int fadeFrames = 11;
                        if (f < fadeFrames || f >= totalFrames - fadeFrames)
                        {
                            double fAlpha = f < fadeFrames
                                ? (1.0 - f / (double)fadeFrames)
                                : (1.0 - (totalFrames - 1 - f) / (double)fadeFrames);
                            int a = Math.Max(0, Math.Min(255, (int)Math.Round(fAlpha * 255)));
                            if (a > 2)
                            {
                                using (var blk = new SolidBrush(Color.FromArgb(a, 4, 5, 10)))
                                {
                                    g.FillRectangle(blk, 0, 0, W, H);
                                }
                            }
                        }

                        // Pipe raw BGR24 frame straight into FFmpeg stdin!
                        var bd = frameBmp.LockBits(new Rectangle(0, 0, W, H), ImageLockMode.ReadOnly, PixelFormat.Format24bppRgb);
                        if (bd.Stride == W * 3)
                        {
                            Marshal.Copy(bd.Scan0, rawFrame, 0, rawFrame.Length);
                        }
                        else
                        {
                            for (int row = 0; row < H; row++)
                            {
                                Marshal.Copy(IntPtr.Add(bd.Scan0, row * bd.Stride), rawFrame, row * W * 3, W * 3);
                            }
                        }
                        frameBmp.UnlockBits(bd);
                        stdin.Write(rawFrame, 0, rawFrame.Length);
                    }
                    if (prePhotoCard != null) { prePhotoCard.Dispose(); prePhotoCard = null; }
                }
            }

            stdin.Flush();
            stdin.Close();
            proc.WaitForExit();
            return proc.ExitCode;
        }
    }
}
