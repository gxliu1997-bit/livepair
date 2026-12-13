using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Drawing.Text;
using System.IO;
using System.Linq;
using System.Text;
using System.Web.Script.Serialization;

public class CinemaFrameTool
{
    private static ImageCodecInfo GetJpegCodec()
    {
        return ImageCodecInfo.GetImageDecoders().First(c => c.FormatID == ImageFormat.Jpeg.Guid);
    }

    private static void SaveJpeg(Bitmap bmp, string path, long quality)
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

    // 1. Render 2240x1260 Ken-Burns source canvas for a photo (with blurred ambient backdrop if portrait/non-16:9!)
    private static void RenderPhotoCanvas(string srcImgPath, string outJpg, Color accentColor)
    {
        int W = 2240;
        int H = 1260;
        using (var raw = Image.FromFile(srcImgPath))
        {
            ApplyExifOrientation(raw);
            using (var canvas = new Bitmap(W, H, PixelFormat.Format24bppRgb))
            using (var g = Graphics.FromImage(canvas))
            {
                g.InterpolationMode = InterpolationMode.HighQualityBicubic;
                g.SmoothingMode = SmoothingMode.AntiAlias;
                g.Clear(Color.FromArgb(10, 15, 28));

                double srcRatio = raw.Width / (double)raw.Height;
                double dstRatio = W / (double)H;

                // Fast soft ambient blur background by downscaling to 96x54 and upscaling smoothly + dark tint
                using (var tiny = new Bitmap(84, 48))
                {
                    using (var gt = Graphics.FromImage(tiny))
                    {
                        gt.InterpolationMode = InterpolationMode.HighQualityBilinear;
                        double bgScale = Math.Max(84.0 / raw.Width, 48.0 / raw.Height);
                        int bw = (int)Math.Ceiling(raw.Width * bgScale);
                        int bh = (int)Math.Ceiling(raw.Height * bgScale);
                        gt.DrawImage(raw, (84 - bw) / 2, (48 - bh) / 2, bw, bh);
                    }
                    // Second pass tiny blur
                    using (var tiny2 = new Bitmap(56, 32))
                    {
                        using (var gt2 = Graphics.FromImage(tiny2))
                        {
                            gt2.InterpolationMode = InterpolationMode.HighQualityBicubic;
                            gt2.DrawImage(tiny, 0, 0, 56, 32);
                        }
                        g.DrawImage(tiny2, -20, -20, W + 40, H + 40);
                    }
                }

                // Dark warm cinema wash over blurred backdrop
                using (var wash = new SolidBrush(Color.FromArgb(158, 8, 13, 24)))
                {
                    g.FillRectangle(wash, 0, 0, W, H);
                }

                // If photo is close to 16:9 (1.48 .. 2.05), fill 16:9 cleanly without cropping heads (bias slightly toward top 38% for faces)
                if (srcRatio >= 1.48 && srcRatio <= 2.15)
                {
                    double coverScale = Math.Max(W / (double)raw.Width, H / (double)raw.Height);
                    int dw = (int)Math.Round(raw.Width * coverScale);
                    int dh = (int)Math.Round(raw.Height * coverScale);
                    int dx = (W - dw) / 2;
                    int dy = (int)Math.Round((H - dh) * 0.34); // protect upper-third heads!
                    g.DrawImage(raw, dx, dy, dw, dh);
                }
                else
                {
                    // Portrait / 4:3 / Square: draw full uncropped photo in center with soft shadow & subtle frame!
                    int padY = 58;
                    int availH = H - padY * 2;
                    int availW = W - 180;
                    double fitScale = Math.Min(availW / (double)raw.Width, availH / (double)raw.Height);
                    int fw = Math.Max(1, (int)Math.Round(raw.Width * fitScale));
                    int fh = Math.Max(1, (int)Math.Round(raw.Height * fitScale));
                    int fx = (W - fw) / 2;
                    int fy = (H - fh) / 2 - 10;

                    // Soft drop shadow layers
                    for (int s = 22; s >= 4; s -= 6)
                    {
                        using (var shBrush = new SolidBrush(Color.FromArgb(32, 0, 0, 0)))
                        using (var shPath = RoundedRect(new Rectangle(fx - s, fy - s + 6, fw + s * 2, fh + s * 2), 20))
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

                        using (var borderPen = new Pen(Color.FromArgb(120, accentColor.R, accentColor.G, accentColor.B), 3f))
                        {
                            g.DrawPath(borderPen, clipPath);
                        }
                    }
                }

                SaveJpeg(canvas, outJpg, 92L);
            }
        }
    }

    // 2. Render 1920x1080 transparent RGBA PNG subtitle & date/location overlay (stays crystal-clear & uncropped during Ken Burns!)
    private static void RenderSubtitleOverlay(string outPng, string badgeText, string captionText, string subCaptionText, Color accentColor)
    {
        int W = 1920;
        int H = 1080;
        using (var bmp = new Bitmap(W, H, PixelFormat.Format32bppArgb))
        using (var g = Graphics.FromImage(bmp))
        {
            g.Clear(Color.Transparent);
            g.SmoothingMode = SmoothingMode.AntiAlias;
            g.TextRenderingHint = TextRenderingHint.AntiAliasGridFit;

            // Subtle bottom cinema gradient vignette for crisp text readability (pad brush rect by 2px to avoid GDI+ wrap seam!)
            using (var grad = new LinearGradientBrush(
                new Rectangle(0, H - 254, W, 258),
                Color.FromArgb(0, 5, 9, 18),
                Color.FromArgb(215, 5, 9, 18),
                LinearGradientMode.Vertical))
            {
                grad.WrapMode = WrapMode.TileFlipXY;
                g.FillRectangle(grad, 0, H - 250, W, 250);
            }

            // Top-left Date & Location glass capsule
            if (!string.IsNullOrWhiteSpace(badgeText))
            {
                using (var badgeFont = new Font("Microsoft YaHei", 17f, FontStyle.Bold, GraphicsUnit.Pixel))
                {
                    var sz = g.MeasureString(badgeText, badgeFont);
                    int bw = (int)Math.Ceiling(sz.Width) + 42;
                    int bh = 42;
                    var bRect = new Rectangle(56, 46, bw, bh);
                    using (var path = RoundedRect(bRect, 21))
                    using (var bg = new SolidBrush(Color.FromArgb(168, 12, 18, 32)))
                    using (var pen = new Pen(Color.FromArgb(170, accentColor.R, accentColor.G, accentColor.B), 1.8f))
                    using (var dotBrush = new SolidBrush(accentColor))
                    using (var txtBrush = new SolidBrush(Color.FromArgb(245, 248, 250, 252)))
                    {
                        g.FillPath(bg, path);
                        g.DrawPath(pen, path);
                        g.FillEllipse(dotBrush, 72, 62, 10, 10);
                        g.DrawString(badgeText, badgeFont, txtBrush, 90, 55);
                    }
                }
            }

            // Bottom centered poetic Chinese subtitle
            if (!string.IsNullOrWhiteSpace(captionText))
            {
                using (var mainFont = new Font("Microsoft YaHei", 33f, FontStyle.Bold, GraphicsUnit.Pixel))
                using (var subFont = new Font("Microsoft YaHei", 20f, FontStyle.Regular, GraphicsUnit.Pixel))
                using (var sf = new StringFormat { Alignment = StringAlignment.Center, LineAlignment = StringAlignment.Near })
                {
                    var layoutRect = new RectangleF(130, H - 142, W - 260, 96);
                    var shadowRect = new RectangleF(132, H - 140, W - 260, 96);
                    using (var sh = new SolidBrush(Color.FromArgb(210, 0, 0, 0)))
                    using (var fg = new SolidBrush(Color.FromArgb(255, 252, 250, 245)))
                    {
                        g.DrawString(captionText, mainFont, sh, shadowRect, sf);
                        g.DrawString(captionText, mainFont, fg, layoutRect, sf);
                    }

                    if (!string.IsNullOrWhiteSpace(subCaptionText))
                    {
                        using (var accentBrush = new SolidBrush(Color.FromArgb(230, accentColor.R, accentColor.G, accentColor.B)))
                        {
                            g.DrawString(subCaptionText, subFont, accentBrush, new RectangleF(140, H - 82, W - 280, 40), sf);
                        }
                    }
                }
            }

            bmp.Save(outPng, ImageFormat.Png);
        }
    }

    // 3. Render 2240x1260 Chapter / Opening / Ending Title Card
    private static void RenderChapterCard(string outJpg, string kicker, string title, string subtitle, Color bgTop, Color bgBottom, Color accent)
    {
        int W = 2240;
        int H = 1260;
        using (var bmp = new Bitmap(W, H, PixelFormat.Format24bppRgb))
        using (var g = Graphics.FromImage(bmp))
        {
            g.SmoothingMode = SmoothingMode.AntiAlias;
            g.TextRenderingHint = TextRenderingHint.AntiAliasGridFit;

            using (var grad = new LinearGradientBrush(new Rectangle(0, 0, W, H), bgTop, bgBottom, 35f))
            {
                g.FillRectangle(grad, 0, 0, W, H);
            }

            // Soft glowing ambient circles
            using (var glow1 = new SolidBrush(Color.FromArgb(26, accent.R, accent.G, accent.B)))
            using (var glow2 = new SolidBrush(Color.FromArgb(16, 255, 255, 255)))
            {
                g.FillEllipse(glow1, W / 2 - 520, H / 2 - 420, 1040, 840);
                g.FillEllipse(glow2, 180, 120, 420, 420);
                g.FillEllipse(glow1, W - 620, H - 500, 460, 460);
            }

            // Decorative double border frame
            using (var framePen = new Pen(Color.FromArgb(75, accent.R, accent.G, accent.B), 2f))
            {
                g.DrawRectangle(framePen, 110, 95, W - 220, H - 190);
            }

            using (var sf = new StringFormat { Alignment = StringAlignment.Center, LineAlignment = StringAlignment.Center })
            using (var kickerFont = new Font("Microsoft YaHei", 24f, FontStyle.Bold, GraphicsUnit.Pixel))
            using (var titleFont = new Font("Microsoft YaHei", 68f, FontStyle.Bold, GraphicsUnit.Pixel))
            using (var subFont = new Font("Microsoft YaHei", 30f, FontStyle.Regular, GraphicsUnit.Pixel))
            using (var accentBrush = new SolidBrush(accent))
            using (var whiteBrush = new SolidBrush(Color.FromArgb(255, 248, 250, 252)))
            using (var subBrush = new SolidBrush(Color.FromArgb(225, 203, 213, 225)))
            {
                if (!string.IsNullOrWhiteSpace(kicker))
                {
                    g.DrawString(kicker, kickerFont, accentBrush, new RectangleF(160, H / 2 - 175, W - 320, 50), sf);
                }

                // Accent divider line
                using (var divPen = new Pen(Color.FromArgb(190, accent.R, accent.G, accent.B), 3f))
                {
                    g.DrawLine(divPen, W / 2 - 110, H / 2 - 108, W / 2 + 110, H / 2 - 108);
                }

                g.DrawString(title ?? "", titleFont, whiteBrush, new RectangleF(160, H / 2 - 80, W - 320, 140), sf);

                if (!string.IsNullOrWhiteSpace(subtitle))
                {
                    g.DrawString(subtitle, subFont, subBrush, new RectangleF(220, H / 2 + 88, W - 440, 120), sf);
                }
            }

            SaveJpeg(bmp, outJpg, 93L);
        }
    }

    // Batch JSON manifest mode: prepares all canvases & subtitle overlays for an entire film in 1 fast process invocation!
    public static int Main(string[] args)
    {
        if (args.Length < 1 || !File.Exists(args[0]))
        {
            Console.Error.WriteLine("Usage: cinemaframe.exe <manifest.json>");
            return 1;
        }
        var serializer = new JavaScriptSerializer { MaxJsonLength = int.MaxValue };
        var manifest = serializer.Deserialize<Dictionary<string, object>>(File.ReadAllText(args[0], Encoding.UTF8));

        Color accent = ParseHex(manifest.ContainsKey("accent") ? Convert.ToString(manifest["accent"]) : "#38bdf8", Color.FromArgb(56, 189, 248));
        Color bgTop = ParseHex(manifest.ContainsKey("bgTop") ? Convert.ToString(manifest["bgTop"]) : "#0b132b", Color.FromArgb(11, 19, 43));
        Color bgBottom = ParseHex(manifest.ContainsKey("bgBottom") ? Convert.ToString(manifest["bgBottom"]) : "#1c2541", Color.FromArgb(28, 37, 65));

        var items = manifest["items"] as System.Collections.ArrayList;
        if (items == null) return 0;

        foreach (Dictionary<string, object> item in items)
        {
            string kind = Convert.ToString(item["kind"]);
            if (kind == "chapter")
            {
                RenderChapterCard(
                    Convert.ToString(item["outBg"]),
                    item.ContainsKey("kicker") ? Convert.ToString(item["kicker"]) : "",
                    item.ContainsKey("title") ? Convert.ToString(item["title"]) : "",
                    item.ContainsKey("subtitle") ? Convert.ToString(item["subtitle"]) : "",
                    bgTop,
                    bgBottom,
                    accent
                );
            }
            else if (kind == "photo")
            {
                RenderPhotoCanvas(
                    Convert.ToString(item["srcPath"]),
                    Convert.ToString(item["outBg"]),
                    accent
                );
                RenderSubtitleOverlay(
                    Convert.ToString(item["outOverlay"]),
                    item.ContainsKey("badge") ? Convert.ToString(item["badge"]) : "",
                    item.ContainsKey("caption") ? Convert.ToString(item["caption"]) : "",
                    item.ContainsKey("subCaption") ? Convert.ToString(item["subCaption"]) : "",
                    accent
                );
            }
        }
        Console.WriteLine("RENDERED_FRAMES_OK count=" + items.Count);
        return 0;
    }
}
