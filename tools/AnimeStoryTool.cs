using System;
using System.Collections;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Drawing.Text;
using System.IO;
using System.Text;
using System.Web.Script.Serialization;

public class AnimeStoryTool
{
    private static Color ParseHex(string hex, Color fallback)
    {
        if (string.IsNullOrWhiteSpace(hex)) return fallback;
        try
        {
            string h = hex.Trim().TrimStart('#');
            if (h.Length == 6)
            {
                return Color.FromArgb(
                    255,
                    Convert.ToInt32(h.Substring(0, 2), 16),
                    Convert.ToInt32(h.Substring(2, 2), 16),
                    Convert.ToInt32(h.Substring(4, 2), 16));
            }
        }
        catch { }
        return fallback;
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

    private static GraphicsPath RoundedRect(Rectangle r, int radius)
    {
        int d = radius * 2;
        var path = new GraphicsPath();
        if (radius <= 0)
        {
            path.AddRectangle(r);
            return path;
        }
        path.AddArc(r.Left, r.Top, d, d, 180, 90);
        path.AddArc(r.Right - d, r.Top, d, d, 270, 90);
        path.AddArc(r.Right - d, r.Bottom - d, d, d, 0, 90);
        path.AddArc(r.Left, r.Bottom - d, d, d, 90, 90);
        path.CloseFigure();
        return path;
    }

    private static void SaveJpeg(Bitmap bmp, string outPath, long quality)
    {
        string dir = Path.GetDirectoryName(outPath);
        if (!string.IsNullOrEmpty(dir) && !Directory.Exists(dir)) Directory.CreateDirectory(dir);

        ImageCodecInfo jpgEncoder = null;
        foreach (var c in ImageCodecInfo.GetImageDecoders())
        {
            if (c.FormatID == ImageFormat.Jpeg.Guid) { jpgEncoder = c; break; }
        }
        if (jpgEncoder == null)
        {
            bmp.Save(outPath, ImageFormat.Jpeg);
            return;
        }
        using (var ep = new EncoderParameters(1))
        {
            ep.Param[0] = new EncoderParameter(System.Drawing.Imaging.Encoder.Quality, quality);
            bmp.Save(outPath, jpgEncoder, ep);
        }
    }

    private static string CleanGdiText(string s)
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

    /// <summary>
    /// Renders full-bleed 2240x1260 16:9 anime scene canvas (clean, zero UI boxes).
    /// </summary>
    private static void SaveAnime16x9Canvas(string srcPath, string outJpg)
    {
        int W = 2240;
        int H = 1260;
        using (var raw = Image.FromFile(srcPath))
        using (var canvas = new Bitmap(W, H, PixelFormat.Format24bppRgb))
        using (var g = Graphics.FromImage(canvas))
        {
            ApplyExifOrientation(raw);
            g.InterpolationMode = InterpolationMode.HighQualityBicubic;
            g.SmoothingMode = SmoothingMode.AntiAlias;
            double sc = Math.Max((double)W / raw.Width, (double)H / raw.Height);
            int dw = (int)Math.Ceiling(raw.Width * sc);
            int dh = (int)Math.Ceiling(raw.Height * sc);
            g.DrawImage(raw, (W - dw) / 2, (H - dh) / 2, dw, dh);
            SaveJpeg(canvas, outJpg, 94L);
        }
    }

    /// <summary>
    /// Renders the warm "Anime World + Real Untouched Polaroid Memory Keepsake" composition (2240x1260).
    /// Left/Background keeps the warm softly-blurred 2D anime scene; Foreground displays the 100% natural,
    /// untouched real family photo framed as a physical white-bordered Polaroid keepsake with date/place note!
    /// </summary>
    private static void RenderPolaroidEchoCanvas(string animeArtPath, string realPhotoPath, string polaroidNote, string outJpg)
    {
        int W = 2240;
        int H = 1260;
        using (var canvas = new Bitmap(W, H, PixelFormat.Format24bppRgb))
        using (var g = Graphics.FromImage(canvas))
        {
            g.InterpolationMode = InterpolationMode.HighQualityBicubic;
            g.SmoothingMode = SmoothingMode.AntiAlias;
            g.TextRenderingHint = TextRenderingHint.AntiAliasGridFit;
            g.Clear(Color.FromArgb(14, 18, 30));

            // 1. Softly blurred warm backdrop from the paired 2D anime scene (or real photo if no anime art)
            string bgSource = (!string.IsNullOrWhiteSpace(animeArtPath) && File.Exists(animeArtPath)) ? animeArtPath : realPhotoPath;
            if (!string.IsNullOrWhiteSpace(bgSource) && File.Exists(bgSource))
            {
                using (var bgRaw = Image.FromFile(bgSource))
                {
                    ApplyExifOrientation(bgRaw);
                    // Medium-soft downscale blur (180x102) preserves recognizable anime colors & silhouettes!
                    using (var soft = new Bitmap(180, 102))
                    {
                        using (var gs = Graphics.FromImage(soft))
                        {
                            gs.InterpolationMode = InterpolationMode.HighQualityBilinear;
                            double bsc = Math.Max(180.0 / bgRaw.Width, 102.0 / bgRaw.Height);
                            int bw = (int)Math.Ceiling(bgRaw.Width * bsc);
                            int bh = (int)Math.Ceiling(bgRaw.Height * bsc);
                            gs.DrawImage(bgRaw, (180 - bw) / 2, (102 - bh) / 2, bw, bh);
                        }
                        g.DrawImage(soft, -24, -24, W + 48, H + 48);
                    }
                }
            }

            // Warm nostalgic cinema dim wash so the crisp real Polaroid pops cleanly
            using (var wash = new SolidBrush(Color.FromArgb(118, 12, 14, 26)))
            {
                g.FillRectangle(wash, 0, 0, W, H);
            }

            // 2. Draw crisp untouched real photo inside a physical tilted white Polaroid / Instant-Film frame!
            using (var photo = Image.FromFile(realPhotoPath))
            {
                ApplyExifOrientation(photo);
                int maxPhotoW = 1180;
                int maxPhotoH = 740;
                double fit = Math.Min((double)maxPhotoW / photo.Width, (double)maxPhotoH / photo.Height);
                int pw = Math.Max(1, (int)Math.Round(photo.Width * fit));
                int ph = Math.Max(1, (int)Math.Round(photo.Height * fit));

                int padSide = 28;
                int padTop = 28;
                int padBottom = string.IsNullOrWhiteSpace(polaroidNote) ? 44 : 84;
                int cardW = pw + padSide * 2;
                int cardH = ph + padTop + padBottom;

                // Center horizontally (slightly right-weighted if portrait so left anime background breathes)
                float cx = W * 0.50f;
                float cy = H * 0.455f;

                var state = g.Save();
                g.TranslateTransform(cx, cy);
                g.RotateTransform(-1.4f);

                var cardRect = new Rectangle(-cardW / 2, -cardH / 2, cardW, cardH);

                // Multi-layer soft physical drop shadow
                for (int s = 28; s >= 4; s -= 6)
                {
                    using (var sh = new SolidBrush(Color.FromArgb(26, 0, 0, 0)))
                    using (var sp = RoundedRect(new Rectangle(cardRect.X - s / 2 + 4, cardRect.Y - s / 2 + 10, cardRect.Width + s, cardRect.Height + s), 10))
                    {
                        g.FillPath(sh, sp);
                    }
                }

                // Warm cream-white Polaroid paper card
                using (var paperBrush = new SolidBrush(Color.FromArgb(255, 252, 250, 245)))
                using (var borderPen = new Pen(Color.FromArgb(90, 200, 195, 185), 1.5f))
                using (var cardPath = RoundedRect(cardRect, 6))
                {
                    g.FillPath(paperBrush, cardPath);
                    g.DrawPath(borderPen, cardPath);
                }

                // Untouched real photograph!
                int imgX = cardRect.X + padSide;
                int imgY = cardRect.Y + padTop;
                g.DrawImage(photo, imgX, imgY, pw, ph);
                using (var innerLine = new Pen(Color.FromArgb(40, 0, 0, 0), 1f))
                {
                    g.DrawRectangle(innerLine, imgX, imgY, pw, ph);
                }

                // Handwritten-style warm ink memory note on the bottom Polaroid margin
                if (!string.IsNullOrWhiteSpace(polaroidNote))
                {
                    string cleanNote = CleanGdiText(polaroidNote);
                    using (var noteFont = new Font("Microsoft YaHei", 22f, FontStyle.Bold, GraphicsUnit.Pixel))
                    using (var inkBrush = new SolidBrush(Color.FromArgb(230, 52, 48, 44)))
                    using (var sf = new StringFormat { Alignment = StringAlignment.Center, LineAlignment = StringAlignment.Center })
                    {
                        var noteRect = new RectangleF(cardRect.X + 20, imgY + ph + 6, cardW - 40, padBottom - 10);
                        g.DrawString(cleanNote, noteFont, inkBrush, noteRect, sf);
                    }
                }

                g.Restore(state);
            }

            SaveJpeg(canvas, outJpg, 94L);
        }
    }

    /// <summary>
    /// Renders clean theatrical widescreen chapter title card (zero RPG/game terms).
    /// </summary>
    private static void RenderCinemaChapterCard(string outJpg, string chapterLabel, string title, string subtitle, string bgArtPath)
    {
        int W = 2240;
        int H = 1260;
        using (var bmp = new Bitmap(W, H, PixelFormat.Format24bppRgb))
        using (var g = Graphics.FromImage(bmp))
        {
            g.SmoothingMode = SmoothingMode.AntiAlias;
            g.TextRenderingHint = TextRenderingHint.AntiAliasGridFit;
            g.InterpolationMode = InterpolationMode.HighQualityBicubic;

            if (!string.IsNullOrWhiteSpace(bgArtPath) && File.Exists(bgArtPath))
            {
                using (var bg = Image.FromFile(bgArtPath))
                using (var soft = new Bitmap(160, 90))
                {
                    ApplyExifOrientation(bg);
                    using (var gs = Graphics.FromImage(soft))
                    {
                        gs.InterpolationMode = InterpolationMode.HighQualityBilinear;
                        double sc = Math.Max(160.0 / bg.Width, 90.0 / bg.Height);
                        int dw = (int)Math.Ceiling(bg.Width * sc);
                        int dh = (int)Math.Ceiling(bg.Height * sc);
                        gs.DrawImage(bg, (160 - dw) / 2, (90 - dh) / 2, dw, dh);
                    }
                    g.DrawImage(soft, -20, -20, W + 40, H + 40);
                }
                using (var dark = new SolidBrush(Color.FromArgb(168, 7, 10, 20)))
                {
                    g.FillRectangle(dark, 0, 0, W, H);
                }
            }
            else
            {
                using (var grad = new LinearGradientBrush(new Rectangle(0, 0, W, H), Color.FromArgb(12, 18, 34), Color.FromArgb(24, 18, 38), LinearGradientMode.ForwardDiagonal))
                {
                    g.FillRectangle(grad, 0, 0, W, H);
                }
            }

            // Theatrical letterbox matte bars (scaled for 2240x1260 -> 44px at 1080p = 51px at 1260p)
            using (var matte = new SolidBrush(Color.FromArgb(245, 4, 5, 10)))
            {
                g.FillRectangle(matte, 0, 0, W, 52);
                g.FillRectangle(matte, 0, H - 52, W, 52);
            }

            using (var sf = new StringFormat { Alignment = StringAlignment.Center, LineAlignment = StringAlignment.Center })
            using (var kickFont = new Font("Microsoft YaHei", 22f, FontStyle.Bold, GraphicsUnit.Pixel))
            using (var titleFont = new Font("Microsoft YaHei", 56f, FontStyle.Bold, GraphicsUnit.Pixel))
            using (var subFont = new Font("Microsoft YaHei", 25f, FontStyle.Regular, GraphicsUnit.Pixel))
            using (var goldBrush = new SolidBrush(Color.FromArgb(235, 253, 224, 140)))
            using (var whiteBrush = new SolidBrush(Color.FromArgb(255, 250, 250, 252)))
            using (var subBrush = new SolidBrush(Color.FromArgb(215, 215, 225, 240)))
            using (var linePen = new Pen(Color.FromArgb(120, 253, 224, 140), 1.5f))
            {
                if (!string.IsNullOrWhiteSpace(chapterLabel))
                {
                    g.DrawString(CleanGdiText(chapterLabel), kickFont, goldBrush, new RectangleF(200, H / 2 - 140, W - 400, 44), sf);
                }
                g.DrawString(CleanGdiText(title), titleFont, whiteBrush, new RectangleF(160, H / 2 - 75, W - 320, 110), sf);
                g.DrawLine(linePen, W / 2 - 180, H / 2 + 52, W / 2 + 180, H / 2 + 52);
                if (!string.IsNullOrWhiteSpace(subtitle))
                {
                    g.DrawString(CleanGdiText(subtitle), subFont, subBrush, new RectangleF(200, H / 2 + 74, W - 400, 80), sf);
                }
            }

            SaveJpeg(bmp, outJpg, 94L);
        }
    }

    /// <summary>
    /// Renders clean 1920x1080 theatrical anime movie letterbox + cinema subtitles (ZERO game boxes!).
    /// </summary>
    private static void RenderCinemaSubtitleOverlay(
        string outPng,
        string dialogueText,
        string locationStamp,
        string voiceRole)
    {
        int W = 1920;
        int H = 1080;
        using (var bmp = new Bitmap(W, H, PixelFormat.Format32bppArgb))
        using (var g = Graphics.FromImage(bmp))
        {
            g.Clear(Color.Transparent);
            g.SmoothingMode = SmoothingMode.AntiAlias;
            g.TextRenderingHint = TextRenderingHint.AntiAliasGridFit;

            // Subtle bottom gradient so white cinema subtitles remain effortlessly readable even over bright snow/sand
            if (!string.IsNullOrWhiteSpace(dialogueText))
            {
                using (var vGrad = new LinearGradientBrush(
                    new Rectangle(0, H - 234, W, 240),
                    Color.FromArgb(0, 4, 6, 12),
                    Color.FromArgb(165, 4, 6, 12),
                    LinearGradientMode.Vertical))
                {
                    vGrad.WrapMode = WrapMode.TileFlipXY;
                    g.FillRectangle(vGrad, 0, H - 230, W, 230);
                }
            }

            // Theatrical 2.0:1 widescreen letterbox bars (top 40px, bottom 40px)
            using (var matte = new SolidBrush(Color.FromArgb(242, 4, 5, 10)))
            {
                g.FillRectangle(matte, 0, 0, W, 40);
                g.FillRectangle(matte, 0, H - 40, W, 40);
            }

            // Subtle top-left location/year film memory stamp (no clunky box, pure cinema typography)
            if (!string.IsNullOrWhiteSpace(locationStamp))
            {
                string stamp = CleanGdiText(locationStamp);
                using (var stFont = new Font("Microsoft YaHei", 16.5f, FontStyle.Bold, GraphicsUnit.Pixel))
                using (var shBrush = new SolidBrush(Color.FromArgb(180, 0, 0, 0)))
                using (var fgBrush = new SolidBrush(Color.FromArgb(215, 245, 247, 252)))
                {
                    g.DrawString(stamp, stFont, shBrush, 46, 56);
                    g.DrawString(stamp, stFont, fgBrush, 44, 54);
                }
            }

            // Clean centered Cinema Movie Subtitles (with smooth dark outline via GraphicsPath!)
            if (!string.IsNullOrWhiteSpace(dialogueText))
            {
                string cleanLine = CleanGdiText(dialogueText);
                bool isWife = (voiceRole == "female" || voiceRole == "wife");
                Color subColor = isWife
                    ? Color.FromArgb(255, 255, 246, 248) // soft warm ivory-rose tint for Wife
                    : Color.FromArgb(255, 250, 252, 255); // crisp warm cinema white for Husband

                using (var sf = new StringFormat { Alignment = StringAlignment.Center, LineAlignment = StringAlignment.Far })
                using (var fontFam = new FontFamily("Microsoft YaHei"))
                using (var path = new GraphicsPath())
                {
                    var layoutRect = new RectangleF(180, H - 185, W - 360, 126);
                    path.AddString(cleanLine, fontFam, (int)FontStyle.Bold, 27.5f, layoutRect, sf);

                    // Soft drop shadow
                    var shadowState = g.Save();
                    g.TranslateTransform(0, 3);
                    using (var shPen = new Pen(Color.FromArgb(145, 0, 0, 0), 6f) { LineJoin = LineJoin.Round })
                    {
                        g.DrawPath(shPen, path);
                    }
                    g.Restore(shadowState);

                    // Crisp theatrical dark stroke + warm fill
                    using (var outlinePen = new Pen(Color.FromArgb(235, 8, 10, 18), 4.6f) { LineJoin = LineJoin.Round })
                    using (var fillBrush = new SolidBrush(subColor))
                    {
                        g.DrawPath(outlinePen, path);
                        g.FillPath(fillBrush, path);
                    }
                }
            }

            string dir = Path.GetDirectoryName(outPng);
            if (!string.IsNullOrEmpty(dir) && !Directory.Exists(dir)) Directory.CreateDirectory(dir);
            bmp.Save(outPng, ImageFormat.Png);
        }
    }

    /// <summary>
    /// Generates 30fps seamless looping atmospheric animation frames on black background (for FFmpeg screen blending!):
    /// Types: ginkgo | sakura | sea_sparkle | warm_bokeh | snow
    /// </summary>
    private static int GenerateParticleLoopFrames(string fxType, string outDir, int totalFrames)
    {
        Directory.CreateDirectory(outDir);
        int W = 1280;
        int H = 720;
        int count = fxType == "warm_bokeh" ? 34 : fxType == "sea_sparkle" ? 55 : 42;
        var rng = new Random(20260115 + fxType.GetHashCode());

        double[] x0 = new double[count];
        double[] y0 = new double[count];
        double[] sz = new double[count];
        double[] phase = new double[count];
        int[] speedX = new int[count]; // integer cycles across loop for seamless wrap!
        int[] speedY = new int[count];
        Color[] cols = new Color[count];

        for (int i = 0; i < count; i++)
        {
            x0[i] = rng.NextDouble();
            y0[i] = rng.NextDouble();
            phase[i] = rng.NextDouble() * Math.PI * 2.0;

            if (fxType == "ginkgo")
            {
                sz[i] = 8 + rng.NextDouble() * 14;
                speedX[i] = rng.Next(1, 3);
                speedY[i] = rng.Next(1, 3);
                cols[i] = i % 3 == 0 ? Color.FromArgb(210, 255, 215, 75) : Color.FromArgb(190, 245, 185, 50);
            }
            else if (fxType == "sakura")
            {
                sz[i] = 7 + rng.NextDouble() * 12;
                speedX[i] = rng.Next(1, 3);
                speedY[i] = rng.Next(1, 3);
                cols[i] = i % 2 == 0 ? Color.FromArgb(215, 255, 205, 222) : Color.FromArgb(195, 255, 235, 242);
            }
            else if (fxType == "sea_sparkle")
            {
                sz[i] = 4 + rng.NextDouble() * 11;
                speedX[i] = 0;
                speedY[i] = 0;
                cols[i] = i % 2 == 0 ? Color.FromArgb(220, 255, 242, 185) : Color.FromArgb(200, 185, 240, 255);
            }
            else if (fxType == "snow")
            {
                sz[i] = 4 + rng.NextDouble() * 9;
                speedX[i] = 1;
                speedY[i] = rng.Next(1, 3);
                cols[i] = Color.FromArgb(210, 240, 248, 255);
            }
            else // warm_bokeh
            {
                sz[i] = 16 + rng.NextDouble() * 38;
                speedX[i] = 0;
                speedY[i] = -1; // floats gently upward!
                cols[i] = i % 3 == 0
                    ? Color.FromArgb(95, 255, 190, 110)
                    : (i % 3 == 1 ? Color.FromArgb(85, 255, 140, 175) : Color.FromArgb(85, 255, 230, 150));
            }
        }

        for (int f = 0; f < totalFrames; f++)
        {
            double u = (double)f / totalFrames; // 0..1 seamless loop progress
            using (var bmp = new Bitmap(W, H, PixelFormat.Format24bppRgb))
            using (var g = Graphics.FromImage(bmp))
            {
                g.SmoothingMode = SmoothingMode.AntiAlias;
                g.Clear(Color.Black);

                for (int i = 0; i < count; i++)
                {
                    double px = (x0[i] + u * speedX[i] + 0.035 * Math.Sin(2 * Math.PI * u + phase[i])) % 1.0;
                    if (px < 0) px += 1.0;
                    double py = (y0[i] + u * speedY[i] + 0.02 * Math.Cos(2 * Math.PI * u + phase[i])) % 1.0;
                    if (py < 0) py += 1.0;

                    float fx = (float)(px * W);
                    float fy = (float)(py * H);
                    float s = (float)sz[i];

                    if (fxType == "sea_sparkle")
                    {
                        // Twinkling sun-glints concentrated mostly on lower 70% & drifting softly
                        double twinkle = 0.5 + 0.5 * Math.Sin(2 * Math.PI * 2.0 * u + phase[i]);
                        int alpha = (int)Math.Round(cols[i].A * Math.Pow(twinkle, 2.2));
                        if (alpha < 12) continue;
                        using (var br = new SolidBrush(Color.FromArgb(alpha, cols[i].R, cols[i].G, cols[i].B)))
                        {
                            float r = s * (float)(0.5 + 0.7 * twinkle);
                            g.FillEllipse(br, fx - r / 2, fy - r / 2, r, r);
                        }
                    }
                    else if (fxType == "ginkgo" || fxType == "sakura")
                    {
                        float angle = (float)(u * 360.0 + phase[i] * 57.3);
                        var st = g.Save();
                        g.TranslateTransform(fx, fy);
                        g.RotateTransform(angle);
                        float flutter = (float)(0.45 + 0.55 * Math.Abs(Math.Cos(2 * Math.PI * u + phase[i])));
                        using (var br = new SolidBrush(cols[i]))
                        {
                            g.FillEllipse(br, -s / 2, -(s * flutter) / 2, s, s * flutter);
                        }
                        g.Restore(st);
                    }
                    else
                    {
                        double pulse = 0.65 + 0.35 * Math.Sin(2 * Math.PI * u + phase[i]);
                        int alpha = Math.Max(10, Math.Min(255, (int)Math.Round(cols[i].A * pulse)));
                        using (var br = new SolidBrush(Color.FromArgb(alpha, cols[i].R, cols[i].G, cols[i].B)))
                        {
                            g.FillEllipse(br, fx - s / 2, fy - s / 2, s, s);
                        }
                    }
                }

                SaveJpeg(bmp, Path.Combine(outDir, string.Format("f_{0:D4}.jpg", f)), 88L);
            }
        }
        return 0;
    }

    public static int Main(string[] args)
    {
        if (args.Length >= 4 && args[0] == "--fx")
        {
            int frames = 150;
            int.TryParse(args[3], out frames);
            return GenerateParticleLoopFrames(args[1], args[2], Math.Max(30, frames));
        }

        if (args.Length < 1 || !File.Exists(args[0]))
        {
            Console.Error.WriteLine("Usage: animestory.exe <manifest.json> | --fx <type> <outDir> <frames>");
            return 1;
        }

        var serializer = new JavaScriptSerializer { MaxJsonLength = int.MaxValue };
        var manifest = serializer.Deserialize<Dictionary<string, object>>(File.ReadAllText(args[0], Encoding.UTF8));
        var items = manifest["items"] as ArrayList;
        if (items == null) return 0;

        foreach (Dictionary<string, object> item in items)
        {
            string kind = Convert.ToString(item["kind"]);

            if (kind == "act_card" || kind == "cinema_chapter")
            {
                RenderCinemaChapterCard(
                    Convert.ToString(item["outBg"]),
                    item.ContainsKey("actNum") ? Convert.ToString(item["actNum"]) : "",
                    item.ContainsKey("title") ? Convert.ToString(item["title"]) : "",
                    item.ContainsKey("questDesc") ? Convert.ToString(item["questDesc"]) : "",
                    item.ContainsKey("bgArtPath") ? Convert.ToString(item["bgArtPath"]) : ""
                );
            }
            else if (kind == "anime_keyframe" || kind == "cinema_anime")
            {
                SaveAnime16x9Canvas(Convert.ToString(item["srcPath"]), Convert.ToString(item["outBg"]));
                RenderCinemaSubtitleOverlay(
                    Convert.ToString(item["outOverlay"]),
                    item.ContainsKey("dialogue") ? Convert.ToString(item["dialogue"]) : "",
                    item.ContainsKey("memoryStamp") ? Convert.ToString(item["memoryStamp"]) : "",
                    item.ContainsKey("voiceRole") ? Convert.ToString(item["voiceRole"]) : "male"
                );
            }
            else if (kind == "memory_portal" || kind == "cinema_story_echo")
            {
                string animeArtPath = item.ContainsKey("animeArtPath") ? Convert.ToString(item["animeArtPath"]) : "";
                string realPhotoPath = Convert.ToString(item["srcPath"]);
                string polaroidNote = item.ContainsKey("polaroidNote")
                    ? Convert.ToString(item["polaroidNote"])
                    : (item.ContainsKey("memoryStamp") ? Convert.ToString(item["memoryStamp"]) : "");

                if (!string.IsNullOrWhiteSpace(animeArtPath) && File.Exists(animeArtPath))
                {
                    SaveAnime16x9Canvas(animeArtPath, Convert.ToString(item["outAnimeBg"]));
                }
                else
                {
                    // If user inserted a custom photo without paired anime art, start on warm wide view and reveal Polaroid keepsake!
                    RenderPolaroidEchoCanvas(realPhotoPath, realPhotoPath, polaroidNote, Convert.ToString(item["outAnimeBg"]));
                }

                RenderPolaroidEchoCanvas(animeArtPath, realPhotoPath, polaroidNote, Convert.ToString(item["outRealBg"]));
                RenderCinemaSubtitleOverlay(
                    Convert.ToString(item["outOverlay"]),
                    item.ContainsKey("dialogue") ? Convert.ToString(item["dialogue"]) : "",
                    item.ContainsKey("memoryStamp") ? Convert.ToString(item["memoryStamp"]) : "",
                    item.ContainsKey("voiceRole") ? Convert.ToString(item["voiceRole"]) : "male"
                );
            }
        }

        return 0;
    }
}
