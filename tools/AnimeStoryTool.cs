using System;
using System.Collections;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Drawing.Text;
using System.IO;
using System.Linq;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Web.Script.Serialization;

public class AnimeStoryTool
{
    private static ImageCodecInfo GetJpegCodec()
    {
        return ImageCodecInfo.GetImageDecoders().First(c => c.FormatID == ImageFormat.Jpeg.Guid);
    }

    private static void SaveJpeg(Bitmap bmp, string path, long quality = 93L)
    {
        var enc = new EncoderParameters(1);
        enc.Param[0] = new EncoderParameter(System.Drawing.Imaging.Encoder.Quality, quality);
        bmp.Save(path, GetJpegCodec(), enc);
    }

    private static void ApplyExifOrientation(Image img)
    {
        if (Array.IndexOf(img.PropertyIdList, 0x0112) >= 0)
        {
            int orient = img.GetPropertyItem(0x0112).Value[0];
            if (orient == 6) img.RotateFlip(RotateFlipType.Rotate90FlipNone);
            else if (orient == 3) img.RotateFlip(RotateFlipType.Rotate180FlipNone);
            else if (orient == 8) img.RotateFlip(RotateFlipType.Rotate270FlipNone);
        }
    }

    private static GraphicsPath RoundedRect(Rectangle bounds, int radius)
    {
        int d = radius * 2;
        var path = new GraphicsPath();
        if (radius <= 0) { path.AddRectangle(bounds); return path; }
        path.AddArc(bounds.Left, bounds.Top, d, d, 180, 90);
        path.AddArc(bounds.Right - d, bounds.Top, d, d, 270, 90);
        path.AddArc(bounds.Right - d, bounds.Bottom - d, d, d, 0, 90);
        path.AddArc(bounds.Left, bounds.Bottom - d, d, d, 90, 90);
        path.CloseFigure();
        return path;
    }

    private static Color ParseHex(string hex, Color fallback)
    {
        if (string.IsNullOrWhiteSpace(hex)) return fallback;
        string h = hex.Trim().TrimStart('#');
        try
        {
            if (h.Length == 6)
            {
                return Color.FromArgb(255,
                    Convert.ToInt32(h.Substring(0, 2), 16),
                    Convert.ToInt32(h.Substring(2, 2), 16),
                    Convert.ToInt32(h.Substring(4, 2), 16));
            }
        }
        catch { }
        return fallback;
    }

    private static byte ClampByte(double v)
    {
        if (v < 0) return 0;
        if (v > 255) return 255;
        return (byte)Math.Round(v);
    }

    /// <summary>
    /// Fast C# Cel-Shaded Makoto-Shinkai Anime Filter:
    /// 1) Edge-preserving color smoothing + warm anime palette quantization & sky/highlight glow
    /// 2) Adaptive Sobel ink-outline detection blended cleanly in warm dark-indigo ink
    /// </summary>
    private static Bitmap StylizeBitmapToAnime(Bitmap src)
    {
        int w = src.Width;
        int h = src.Height;

        // Create a smoothed half-res copy for flat cel-shaded color regions
        int sw = Math.Max(64, w / 3);
        int sh = Math.Max(64, h / 3);
        var smoothFull = new Bitmap(w, h, PixelFormat.Format24bppRgb);
        using (var tiny = new Bitmap(sw, sh, PixelFormat.Format24bppRgb))
        {
            using (var gt = Graphics.FromImage(tiny))
            {
                gt.InterpolationMode = InterpolationMode.HighQualityBilinear;
                gt.DrawImage(src, 0, 0, sw, sh);
            }
            using (var gf = Graphics.FromImage(smoothFull))
            {
                gf.InterpolationMode = InterpolationMode.HighQualityBicubic;
                gf.DrawImage(tiny, 0, 0, w, h);
            }
        }

        var rect = new Rectangle(0, 0, w, h);
        var srcData = src.LockBits(rect, ImageLockMode.ReadOnly, PixelFormat.Format24bppRgb);
        var smData = smoothFull.LockBits(rect, ImageLockMode.ReadOnly, PixelFormat.Format24bppRgb);
        var outBmp = new Bitmap(w, h, PixelFormat.Format24bppRgb);
        var outData = outBmp.LockBits(rect, ImageLockMode.WriteOnly, PixelFormat.Format24bppRgb);

        int stride = srcData.Stride;
        int bytes = Math.Abs(stride) * h;
        byte[] sBuf = new byte[bytes];
        byte[] mBuf = new byte[bytes];
        byte[] dBuf = new byte[bytes];

        Marshal.Copy(srcData.Scan0, sBuf, 0, bytes);
        Marshal.Copy(smData.Scan0, mBuf, 0, bytes);
        src.UnlockBits(srcData);
        smoothFull.UnlockBits(smData);
        smoothFull.Dispose();

        // Precompute luma on original for crisp anime line-art
        float[] luma = new float[w * h];
        for (int y = 0; y < h; y++)
        {
            int row = y * stride;
            int lRow = y * w;
            for (int x = 0; x < w; x++)
            {
                int idx = row + x * 3;
                luma[lRow + x] = 0.114f * sBuf[idx] + 0.587f * sBuf[idx + 1] + 0.299f * sBuf[idx + 2];
            }
        }

        for (int y = 0; y < h; y++)
        {
            int row = y * stride;
            for (int x = 0; x < w; x++)
            {
                int idx = row + x * 3;
                double b = mBuf[idx];
                double g = mBuf[idx + 1];
                double r = mBuf[idx + 2];

                // Boost saturation (anime vividness) + gentle Makoto Shinkai cyan/violet shadow & warm golden highlight tint
                double avg = (r + g + b) / 3.0;
                double sat = 1.42;
                r = avg + (r - avg) * sat;
                g = avg + (g - avg) * sat;
                b = avg + (b - avg) * sat;

                // Soft cel-shading quantization (smooth stepped posterization so faces stay flattering!)
                double step = 22.0;
                double qr = Math.Round(r / step) * step;
                double qg = Math.Round(g / step) * step;
                double qb = Math.Round(b / step) * step;
                r = r * 0.45 + qr * 0.55;
                g = g * 0.45 + qg * 0.55;
                b = b * 0.45 + qb * 0.55;

                // Shinkai color grade: lift shadows into dreamy indigo-blue, warm up bright highlights
                if (avg < 110)
                {
                    b += (110 - avg) * 0.16;
                    r += (110 - avg) * 0.05;
                }
                else
                {
                    r = r * 1.05 + 6;
                    g = g * 1.03 + 4;
                    b = b * 1.02 + 3;
                }

                // Sobel edge detection for anime ink lines
                double edgeStrength = 0;
                if (x > 0 && x < w - 1 && y > 0 && y < h - 1)
                {
                    float tl = luma[(y - 1) * w + (x - 1)];
                    float tc = luma[(y - 1) * w + x];
                    float tr = luma[(y - 1) * w + (x + 1)];
                    float ml = luma[y * w + (x - 1)];
                    float mr = luma[y * w + (x + 1)];
                    float bl = luma[(y + 1) * w + (x - 1)];
                    float bc = luma[(y + 1) * w + x];
                    float br = luma[(y + 1) * w + (x + 1)];

                    float gx = (tr + 2 * mr + br) - (tl + 2 * ml + bl);
                    float gy = (bl + 2 * bc + br) - (tl + 2 * tc + tr);
                    double mag = Math.Sqrt(gx * gx + gy * gy);
                    if (mag > 68)
                    {
                        edgeStrength = Math.Min(0.68, (mag - 68) / 210.0);
                    }
                }

                // Blend warm dark indigo anime ink line (#231934)
                if (edgeStrength > 0)
                {
                    r = r * (1.0 - edgeStrength) + 35 * edgeStrength;
                    g = g * (1.0 - edgeStrength) + 25 * edgeStrength;
                    b = b * (1.0 - edgeStrength) + 54 * edgeStrength;
                }

                dBuf[idx] = ClampByte(b);
                dBuf[idx + 1] = ClampByte(g);
                dBuf[idx + 2] = ClampByte(r);
            }
        }

        Marshal.Copy(dBuf, 0, outData.Scan0, bytes);
        outBmp.UnlockBits(outData);

        // Add subtle dreamy anime light-leak / stardust bokeh particles on top!
        using (var g = Graphics.FromImage(outBmp))
        {
            g.SmoothingMode = SmoothingMode.AntiAlias;
            using (var sunGlow = new SolidBrush(Color.FromArgb(26, 255, 220, 150)))
            using (var skyGlow = new SolidBrush(Color.FromArgb(22, 120, 190, 255)))
            {
                g.FillEllipse(sunGlow, -120, -100, w / 2, h / 2);
                g.FillEllipse(skyGlow, w - w / 2, h - h / 2, w / 2 + 100, h / 2 + 100);
            }
            var rng = new Random(19970421 + w + h);
            for (int p = 0; p < 28; p++)
            {
                int px = rng.Next(40, w - 40);
                int py = rng.Next(30, h - 180);
                int pr = rng.Next(4, 14);
                int alpha = rng.Next(35, 95);
                using (var sp = new SolidBrush(p % 2 == 0 ? Color.FromArgb(alpha, 255, 240, 190) : Color.FromArgb(alpha, 180, 230, 255)))
                {
                    g.FillEllipse(sp, px, py, pr, pr);
                }
            }
        }

        return outBmp;
    }

    private static Bitmap Build16x9PhotoCanvas(Image raw, Color accentColor, bool isAnimeMode)
    {
        int W = 2240;
        int H = 1260;
        var canvas = new Bitmap(W, H, PixelFormat.Format24bppRgb);
        using (var g = Graphics.FromImage(canvas))
        {
            g.InterpolationMode = InterpolationMode.HighQualityBicubic;
            g.SmoothingMode = SmoothingMode.AntiAlias;
            g.Clear(Color.FromArgb(11, 16, 32));

            // Blurred backdrop
            using (var tiny = new Bitmap(72, 42))
            {
                using (var gt = Graphics.FromImage(tiny))
                {
                    gt.InterpolationMode = InterpolationMode.HighQualityBilinear;
                    double bgScale = Math.Max(72.0 / raw.Width, 42.0 / raw.Height);
                    int bw = (int)Math.Ceiling(raw.Width * bgScale);
                    int bh = (int)Math.Ceiling(raw.Height * bgScale);
                    gt.DrawImage(raw, (72 - bw) / 2, (42 - bh) / 2, bw, bh);
                }
                g.DrawImage(tiny, -24, -24, W + 48, H + 48);
            }

            using (var wash = new SolidBrush(isAnimeMode ? Color.FromArgb(135, 16, 18, 42) : Color.FromArgb(152, 8, 13, 26)))
            {
                g.FillRectangle(wash, 0, 0, W, H);
            }

            double srcRatio = raw.Width / (double)raw.Height;
            if (srcRatio >= 1.48 && srcRatio <= 2.18)
            {
                double coverScale = Math.Max(W / (double)raw.Width, H / (double)raw.Height);
                int dw = (int)Math.Round(raw.Width * coverScale);
                int dh = (int)Math.Round(raw.Height * coverScale);
                int dx = (W - dw) / 2;
                int dy = (int)Math.Round((H - dh) * 0.34);
                g.DrawImage(raw, dx, dy, dw, dh);
            }
            else
            {
                // Keep full uncropped portrait/4:3 above the anime dialogue bar!
                int topPad = 76;
                int botPad = 210;
                int availH = H - topPad - botPad;
                int availW = W - 240;
                double fitScale = Math.Min(availW / (double)raw.Width, availH / (double)raw.Height);
                int fw = Math.Max(1, (int)Math.Round(raw.Width * fitScale));
                int fh = Math.Max(1, (int)Math.Round(raw.Height * fitScale));
                int fx = (W - fw) / 2;
                int fy = topPad + (availH - fh) / 2;

                for (int s = 20; s >= 5; s -= 5)
                {
                    using (var shBrush = new SolidBrush(Color.FromArgb(36, 0, 0, 0)))
                    using (var shPath = RoundedRect(new Rectangle(fx - s, fy - s + 5, fw + s * 2, fh + s * 2), 20))
                    {
                        g.FillPath(shBrush, shPath);
                    }
                }

                var imgRect = new Rectangle(fx, fy, fw, fh);
                using (var clipPath = RoundedRect(imgRect, 16))
                {
                    var oldClip = g.Clip;
                    g.SetClip(clipPath);
                    g.DrawImage(raw, fx, fy, fw, fh);
                    g.Clip = oldClip;

                    using (var glowPen = new Pen(Color.FromArgb(190, accentColor.R, accentColor.G, accentColor.B), 3.5f))
                    {
                        g.DrawPath(glowPen, clipPath);
                    }
                }
            }
        }

        if (isAnimeMode)
        {
            var stylized = StylizeBitmapToAnime(canvas);
            canvas.Dispose();
            return stylized;
        }
        return canvas;
    }

    /// <summary>
    /// Renders 1920x1080 transparent Anime RPG Quest HUD + Visual-Novel Character Dialogue Overlay!
    /// </summary>
    private static string CleanGdiText(string s)
    {
        if (string.IsNullOrEmpty(s)) return "";
        s = s.Replace("\uFE0F", "").Replace("⚔", "✦").Replace("📍", "◈").Replace("🏆", "★").Replace("🌟", "✦").Replace("💞", "♥");
        var sb = new System.Text.StringBuilder(s.Length);
        for (int i = 0; i < s.Length; i++)
        {
            if (char.IsSurrogate(s[i]))
            {
                if (i + 1 < s.Length && char.IsLowSurrogate(s[i + 1])) i++;
                sb.Append("✦");
            }
            else
            {
                sb.Append(s[i]);
            }
        }
        return sb.ToString();
    }

    private static void RenderAnimeHudOverlay(
        string outPng,
        string questTag,
        string questTitle,
        string levelBadge,
        string unlockBanner,
        string speakerName,
        string dialogueText,
        string memoryStamp,
        string avatarImgPath,
        Color accent)
    {
        int W = 1920;
        int H = 1080;
        using (var bmp = new Bitmap(W, H, PixelFormat.Format32bppArgb))
        using (var g = Graphics.FromImage(bmp))
        {
            g.Clear(Color.Transparent);
            g.SmoothingMode = SmoothingMode.AntiAlias;
            g.TextRenderingHint = TextRenderingHint.AntiAliasGridFit;

            // 1. Top-Left Anime RPG Main Quest Tracker Box
            if (!string.IsNullOrWhiteSpace(questTitle))
            {
                var qRect = new Rectangle(42, 34, 540, 82);
                using (var qPath = RoundedRect(qRect, 14))
                using (var qBg = new LinearGradientBrush(qRect, Color.FromArgb(215, 10, 17, 36), Color.FromArgb(165, 18, 28, 56), LinearGradientMode.Horizontal))
                using (var qBorder = new Pen(Color.FromArgb(185, accent.R, accent.G, accent.B), 2f))
                using (var tagFont = new Font("Microsoft YaHei", 14.5f, FontStyle.Bold, GraphicsUnit.Pixel))
                using (var titleFont = new Font("Microsoft YaHei", 19.5f, FontStyle.Bold, GraphicsUnit.Pixel))
                using (var accentBrush = new SolidBrush(accent))
                using (var whiteBrush = new SolidBrush(Color.FromArgb(250, 248, 250, 255)))
                {
                    g.FillPath(qBg, qPath);
                    g.DrawPath(qBorder, qPath);
                    // Glowing left accent bar
                    using (var barPath = RoundedRect(new Rectangle(42, 34, 7, 82), 3))
                    {
                        g.FillPath(accentBrush, barPath);
                    }
                    string topHeader = CleanGdiText(string.IsNullOrWhiteSpace(questTag) ? "✦ 主线任务 · MAIN QUEST" : questTag);
                    if (!string.IsNullOrWhiteSpace(levelBadge)) topHeader += "   |   " + CleanGdiText(levelBadge);
                    g.DrawString(topHeader, tagFont, accentBrush, 62, 45);
                    g.DrawString(CleanGdiText(questTitle), titleFont, whiteBrush, 62, 72);
                }
            }

            // 2. Top-Right Achievement / Quest Clear / Memory Crystal Toast
            if (!string.IsNullOrWhiteSpace(unlockBanner))
            {
                string cleanUnlock = CleanGdiText(unlockBanner).TrimStart('✦', '★', ' ');
                using (var uFont = new Font("Microsoft YaHei", 17.5f, FontStyle.Bold, GraphicsUnit.Pixel))
                {
                    var sz = g.MeasureString("★ " + cleanUnlock, uFont);
                    int uw = Math.Min(700, (int)Math.Ceiling(sz.Width) + 52);
                    var uRect = new Rectangle(W - uw - 44, 38, uw, 52);
                    using (var uPath = RoundedRect(uRect, 26))
                    using (var uBg = new LinearGradientBrush(uRect, Color.FromArgb(228, 45, 28, 10), Color.FromArgb(215, 22, 18, 38), LinearGradientMode.Horizontal))
                    using (var uPen = new Pen(Color.FromArgb(235, 251, 191, 36), 2.2f))
                    using (var goldBrush = new SolidBrush(Color.FromArgb(255, 253, 224, 71)))
                    {
                        g.FillPath(uBg, uPath);
                        g.DrawPath(uPen, uPath);
                        g.DrawString("★ " + cleanUnlock, uFont, goldBrush, uRect.Left + 20, uRect.Top + 14);
                    }
                }
            }

            // 3. Bottom Visual-Novel Anime Character Dialogue Box
            if (!string.IsNullOrWhiteSpace(dialogueText))
            {
                // Soft bottom ambient vignette (padded 3px to prevent GDI+ wrap line!)
                using (var vGrad = new LinearGradientBrush(
                    new Rectangle(0, H - 264, W, 270),
                    Color.FromArgb(0, 5, 8, 18),
                    Color.FromArgb(205, 5, 8, 18),
                    LinearGradientMode.Vertical))
                {
                    vGrad.WrapMode = WrapMode.TileFlipXY;
                    g.FillRectangle(vGrad, 0, H - 260, W, 260);
                }

                var dRect = new Rectangle(110, H - 178, W - 220, 140);
                using (var dPath = RoundedRect(dRect, 18))
                using (var dBg = new LinearGradientBrush(dRect, Color.FromArgb(228, 11, 18, 38), Color.FromArgb(212, 20, 27, 54), LinearGradientMode.Vertical))
                using (var dPen = new Pen(Color.FromArgb(195, accent.R, accent.G, accent.B), 2.2f))
                {
                    g.FillPath(dBg, dPath);
                    g.DrawPath(dPen, dPath);
                }

                int textLeft = 148;

                // Draw Circular Anime Character Avatar on Left of Dialogue Box!
                if (!string.IsNullOrWhiteSpace(avatarImgPath) && File.Exists(avatarImgPath))
                {
                    int avSize = 132;
                    int avX = 134;
                    int avY = H - 186;
                    var avRect = new Rectangle(avX, avY, avSize, avSize);
                    using (var avClip = new GraphicsPath())
                    {
                        avClip.AddEllipse(avRect);
                        using (var avBg = new SolidBrush(Color.FromArgb(255, 15, 23, 42)))
                        {
                            g.FillPath(avBg, avClip);
                        }
                        try
                        {
                            using (var avImg = Image.FromFile(avatarImgPath))
                            {
                                var oldClip = g.Clip;
                                g.SetClip(avClip);
                                double sc = Math.Max(avSize / (double)avImg.Width, avSize / (double)avImg.Height);
                                int dw = (int)Math.Ceiling(avImg.Width * sc);
                                int dh = (int)Math.Ceiling(avImg.Height * sc);
                                g.DrawImage(avImg, avX + (avSize - dw) / 2, avY + (avSize - dh) / 4, dw, dh);
                                g.Clip = oldClip;
                            }
                        }
                        catch { }

                        using (var ringPen = new Pen(accent, 3.5f))
                        {
                            g.DrawEllipse(ringPen, avRect);
                        }
                    }
                    textLeft = 288;
                }

                // Speaker Nameplate Pill floating on top edge of dialogue box
                if (!string.IsNullOrWhiteSpace(speakerName))
                {
                    using (var spFont = new Font("Microsoft YaHei", 17.5f, FontStyle.Bold, GraphicsUnit.Pixel))
                    {
                        var spSz = g.MeasureString(speakerName, spFont);
                        int spW = (int)Math.Ceiling(spSz.Width) + 36;
                        var spRect = new Rectangle(textLeft, H - 196, spW, 34);
                        using (var spPath = RoundedRect(spRect, 10))
                        using (var spBg = new SolidBrush(Color.FromArgb(245, accent.R, accent.G, accent.B)))
                        using (var darkText = new SolidBrush(Color.FromArgb(255, 9, 13, 26)))
                        {
                            g.FillPath(spBg, spPath);
                            g.DrawString(speakerName, spFont, darkText, spRect.Left + 18, spRect.Top + 6);
                        }
                    }
                }

                // Memory Timestamp & Location Pill on top-right of dialogue box
                if (!string.IsNullOrWhiteSpace(memoryStamp))
                {
                    using (var msFont = new Font("Microsoft YaHei", 15f, FontStyle.Bold, GraphicsUnit.Pixel))
                    using (var msBrush = new SolidBrush(Color.FromArgb(225, 186, 230, 253)))
                    using (var sfRight = new StringFormat { Alignment = StringAlignment.Far })
                    {
                        g.DrawString("◈ 记忆坐标 · " + CleanGdiText(memoryStamp), msFont, msBrush, new RectangleF(W - 620, H - 166, 480, 28), sfRight);
                    }
                }

                // Spoken Story Dialogue Text
                using (var dlgFont = new Font("Microsoft YaHei", 27f, FontStyle.Bold, GraphicsUnit.Pixel))
                using (var shBrush = new SolidBrush(Color.FromArgb(200, 0, 0, 0)))
                using (var fgBrush = new SolidBrush(Color.FromArgb(255, 250, 250, 252)))
                {
                    var txtRect = new RectangleF(textLeft, H - 134, W - textLeft - 145, 92);
                    var shRect = new RectangleF(textLeft + 2, H - 132, W - textLeft - 145, 92);
                    g.DrawString(dialogueText, dlgFont, shBrush, shRect);
                    g.DrawString(dialogueText, dlgFont, fgBrush, txtRect);
                }
            }

            bmp.Save(outPng, ImageFormat.Png);
        }
    }

    // Chapter Act Card (Anime Episode Eyecatch Style!)
    private static void RenderActCard(string outJpg, string actNum, string title, string questDesc, string bgArtPath, Color accent)
    {
        int W = 2240;
        int H = 1260;
        using (var bmp = new Bitmap(W, H, PixelFormat.Format24bppRgb))
        using (var g = Graphics.FromImage(bmp))
        {
            g.InterpolationMode = InterpolationMode.HighQualityBicubic;
            g.SmoothingMode = SmoothingMode.AntiAlias;
            g.TextRenderingHint = TextRenderingHint.AntiAliasGridFit;
            g.Clear(Color.FromArgb(9, 14, 28));

            if (!string.IsNullOrWhiteSpace(bgArtPath) && File.Exists(bgArtPath))
            {
                using (var bg = Image.FromFile(bgArtPath))
                {
                    double sc = Math.Max(W / (double)bg.Width, H / (double)bg.Height);
                    int dw = (int)Math.Ceiling(bg.Width * sc);
                    int dh = (int)Math.Ceiling(bg.Height * sc);
                    g.DrawImage(bg, (W - dw) / 2, (H - dh) / 2, dw, dh);
                }
                using (var darkOverlay = new SolidBrush(Color.FromArgb(165, 7, 11, 24)))
                {
                    g.FillRectangle(darkOverlay, 0, 0, W, H);
                }
            }
            else
            {
                using (var grad = new LinearGradientBrush(new Rectangle(0, 0, W, H), Color.FromArgb(12, 20, 44), Color.FromArgb(28, 18, 52), 35f))
                {
                    g.FillRectangle(grad, 0, 0, W, H);
                }
            }

            // Anime decorative frame & diamond emblem
            using (var pen = new Pen(Color.FromArgb(140, accent.R, accent.G, accent.B), 2.5f))
            {
                g.DrawRectangle(pen, 96, 84, W - 192, H - 168);
                g.DrawRectangle(pen, 108, 96, W - 216, H - 192);
            }

            using (var sf = new StringFormat { Alignment = StringAlignment.Center, LineAlignment = StringAlignment.Center })
            using (var actFont = new Font("Microsoft YaHei", 26f, FontStyle.Bold, GraphicsUnit.Pixel))
            using (var titleFont = new Font("Microsoft YaHei", 68f, FontStyle.Bold, GraphicsUnit.Pixel))
            using (var subFont = new Font("Microsoft YaHei", 30f, FontStyle.Bold, GraphicsUnit.Pixel))
            using (var accentBrush = new SolidBrush(accent))
            using (var whiteBrush = new SolidBrush(Color.FromArgb(255, 250, 252, 255)))
            using (var goldBrush = new SolidBrush(Color.FromArgb(245, 253, 224, 71)))
            using (var shBrush = new SolidBrush(Color.FromArgb(210, 0, 0, 0)))
            {
                g.DrawString(actNum ?? "", actFont, accentBrush, new RectangleF(160, H / 2 - 175, W - 320, 50), sf);
                g.DrawString(title ?? "", titleFont, shBrush, new RectangleF(163, H / 2 - 77, W - 320, 130), sf);
                g.DrawString(title ?? "", titleFont, whiteBrush, new RectangleF(160, H / 2 - 80, W - 320, 130), sf);
                if (!string.IsNullOrWhiteSpace(questDesc))
                {
                    g.DrawString(questDesc, subFont, goldBrush, new RectangleF(200, H / 2 + 85, W - 400, 100), sf);
                }
            }

            SaveJpeg(bmp, outJpg, 93L);
        }
    }

    public static int Main(string[] args)
    {
        if (args.Length < 1 || !File.Exists(args[0]))
        {
            Console.Error.WriteLine("Usage: animestory.exe <manifest.json>");
            return 1;
        }

        var serializer = new JavaScriptSerializer { MaxJsonLength = int.MaxValue };
        var manifest = serializer.Deserialize<Dictionary<string, object>>(File.ReadAllText(args[0], Encoding.UTF8));
        Color defaultAccent = ParseHex(manifest.ContainsKey("accent") ? Convert.ToString(manifest["accent"]) : "#38bdf8", Color.FromArgb(56, 189, 248));
        string defaultAvatar = manifest.ContainsKey("avatarPath") ? Convert.ToString(manifest["avatarPath"]) : "";

        var items = manifest["items"] as ArrayList;
        if (items == null) return 0;

        foreach (Dictionary<string, object> item in items)
        {
            string kind = Convert.ToString(item["kind"]);
            Color accent = item.ContainsKey("accent") ? ParseHex(Convert.ToString(item["accent"]), defaultAccent) : defaultAccent;

            if (kind == "act_card")
            {
                RenderActCard(
                    Convert.ToString(item["outBg"]),
                    item.ContainsKey("actNum") ? Convert.ToString(item["actNum"]) : "",
                    item.ContainsKey("title") ? Convert.ToString(item["title"]) : "",
                    item.ContainsKey("questDesc") ? Convert.ToString(item["questDesc"]) : "",
                    item.ContainsKey("bgArtPath") ? Convert.ToString(item["bgArtPath"]) : "",
                    accent
                );
            }
            else if (kind == "anime_keyframe")
            {
                // Full 16:9 original anime scene illustration + RPG HUD & Dialogue overlay
                string srcPath = Convert.ToString(item["srcPath"]);
                string outBg = Convert.ToString(item["outBg"]);
                using (var raw = Image.FromFile(srcPath))
                using (var canvas = new Bitmap(2240, 1260, PixelFormat.Format24bppRgb))
                using (var g = Graphics.FromImage(canvas))
                {
                    g.InterpolationMode = InterpolationMode.HighQualityBicubic;
                    double sc = Math.Max(2240.0 / raw.Width, 1260.0 / raw.Height);
                    int dw = (int)Math.Ceiling(raw.Width * sc);
                    int dh = (int)Math.Ceiling(raw.Height * sc);
                    g.DrawImage(raw, (2240 - dw) / 2, (1260 - dh) / 2, dw, dh);
                    SaveJpeg(canvas, outBg, 93L);
                }

                RenderAnimeHudOverlay(
                    Convert.ToString(item["outOverlay"]),
                    item.ContainsKey("questTag") ? Convert.ToString(item["questTag"]) : "",
                    item.ContainsKey("questTitle") ? Convert.ToString(item["questTitle"]) : "",
                    item.ContainsKey("levelBadge") ? Convert.ToString(item["levelBadge"]) : "",
                    item.ContainsKey("unlockBanner") ? Convert.ToString(item["unlockBanner"]) : "",
                    item.ContainsKey("speaker") ? Convert.ToString(item["speaker"]) : "主角",
                    item.ContainsKey("dialogue") ? Convert.ToString(item["dialogue"]) : "",
                    item.ContainsKey("memoryStamp") ? Convert.ToString(item["memoryStamp"]) : "",
                    item.ContainsKey("avatarPath") ? Convert.ToString(item["avatarPath"]) : defaultAvatar,
                    accent
                );
            }
            else if (kind == "memory_portal")
            {
                // Generates BOTH the 2D Anime Cel-Shaded version AND the Real Memory Crystal version + HUD overlay!
                string srcPath = Convert.ToString(item["srcPath"]);
                using (var raw = Image.FromFile(srcPath))
                {
                    ApplyExifOrientation(raw);
                    using (var animeBmp = Build16x9PhotoCanvas(raw, accent, true))
                    {
                        SaveJpeg(animeBmp, Convert.ToString(item["outAnimeBg"]), 92L);
                    }
                    using (var realBmp = Build16x9PhotoCanvas(raw, accent, false))
                    {
                        SaveJpeg(realBmp, Convert.ToString(item["outRealBg"]), 93L);
                    }
                }

                RenderAnimeHudOverlay(
                    Convert.ToString(item["outOverlay"]),
                    item.ContainsKey("questTag") ? Convert.ToString(item["questTag"]) : "",
                    item.ContainsKey("questTitle") ? Convert.ToString(item["questTitle"]) : "",
                    item.ContainsKey("levelBadge") ? Convert.ToString(item["levelBadge"]) : "",
                    item.ContainsKey("unlockBanner") ? Convert.ToString(item["unlockBanner"]) : "",
                    item.ContainsKey("speaker") ? Convert.ToString(item["speaker"]) : "主角",
                    item.ContainsKey("dialogue") ? Convert.ToString(item["dialogue"]) : "",
                    item.ContainsKey("memoryStamp") ? Convert.ToString(item["memoryStamp"]) : "",
                    item.ContainsKey("avatarPath") ? Convert.ToString(item["avatarPath"]) : defaultAvatar,
                    accent
                );
            }
        }

        Console.WriteLine("ANIME_STORY_FRAMES_OK count=" + items.Count);
        return 0;
    }
}
