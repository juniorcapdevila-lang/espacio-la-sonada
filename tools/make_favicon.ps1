# Dev-time only: builds favicon.png from the official logo mark
# (leaf glyph) in cream, over a rounded green brand-color square.
Add-Type -AssemblyName System.Drawing

$markPath = "C:\Users\Usuario\OneDrive\Documentos\CODE\espacio-la-sonada\images\site\logo-mark.png"
$outPath  = "C:\Users\Usuario\OneDrive\Documentos\CODE\espacio-la-sonada\images\site\favicon.png"
$size = 256

$canvas = New-Object System.Drawing.Bitmap($size, $size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$g = [System.Drawing.Graphics]::FromImage($canvas)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality

$accentGreen = [System.Drawing.Color]::FromArgb(255, 0x55, 0x71, 0x3f)
$brush = New-Object System.Drawing.SolidBrush($accentGreen)
$radius = 56
$rect = New-Object System.Drawing.Rectangle(0, 0, $size, $size)
$path = New-Object System.Drawing.Drawing2D.GraphicsPath
$d = $radius * 2
$path.AddArc($rect.X, $rect.Y, $d, $d, 180, 90)
$path.AddArc($rect.Right-$d, $rect.Y, $d, $d, 270, 90)
$path.AddArc($rect.Right-$d, $rect.Bottom-$d, $d, $d, 0, 90)
$path.AddArc($rect.X, $rect.Bottom-$d, $d, $d, 90, 90)
$path.CloseFigure()
$g.FillPath($brush, $path)

# Load the black-ink transparent mark and recolor it to cream, then draw centered
$markSrc = New-Object System.Drawing.Bitmap($markPath)
$mw = $markSrc.Width; $mh = $markSrc.Height
$recolored = New-Object System.Drawing.Bitmap($mw, $mh, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
for ($y = 0; $y -lt $mh; $y++) {
  for ($x = 0; $x -lt $mw; $x++) {
    $a = $markSrc.GetPixel($x, $y).A
    if ($a -gt 0) { $recolored.SetPixel($x, $y, [System.Drawing.Color]::FromArgb($a, 0xf6, 0xf1, 0xe7)) }
  }
}
$markSrc.Dispose()

$pad = 44
$targetW = $size - $pad*2
$targetH = [int]($targetW * $mh / $mw)
$destRect = New-Object System.Drawing.Rectangle($pad, [int](($size-$targetH)/2), $targetW, $targetH)
$g.DrawImage($recolored, $destRect)

$g.Dispose()
$canvas.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
$canvas.Dispose()
$recolored.Dispose()
Write-Host "Saved $outPath"
