# Dev-time only: crops the official logo into a small mark (leaf) and a full
# lockup (leaf + wordmark + "desde 2006"), converting the white background to
# real transparency so it works on both light and dark sections of the site.
Add-Type -AssemblyName System.Drawing

$src = "C:\Users\Usuario\Downloads\logo salon de belleza minimalista verde blanco - 4.png"
$outDir = "C:\Users\Usuario\OneDrive\Documentos\CODE\espacio-la-sonada\images\site"

function Export-TransparentCrop($srcBmp, $rect, $outPath) {
  $crop = New-Object System.Drawing.Bitmap($rect.Width, $rect.Height, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($crop)
  $g.DrawImage($srcBmp, (New-Object System.Drawing.Rectangle(0,0,$rect.Width,$rect.Height)), $rect, [System.Drawing.GraphicsUnit]::Pixel)
  $g.Dispose()

  $rectFull = New-Object System.Drawing.Rectangle(0, 0, $crop.Width, $crop.Height)
  $bd = $crop.LockBits($rectFull, [System.Drawing.Imaging.ImageLockMode]::ReadWrite, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $bytes = $bd.Stride * $crop.Height
  $buf = New-Object byte[] $bytes
  [System.Runtime.InteropServices.Marshal]::Copy($bd.Scan0, $buf, 0, $bytes)

  for ($i = 0; $i -lt $bytes; $i += 4) {
    $b = $buf[$i]; $gr = $buf[$i+1]; $r = $buf[$i+2]
    $luminance = (0.299*$r + 0.587*$gr + 0.114*$b)
    $alpha = [Math]::Max(0, [Math]::Min(255, 255 - [int]$luminance))
    $buf[$i] = 0; $buf[$i+1] = 0; $buf[$i+2] = 0; $buf[$i+3] = [byte]$alpha
  }

  [System.Runtime.InteropServices.Marshal]::Copy($buf, 0, $bd.Scan0, $bytes)
  $crop.UnlockBits($bd)
  $crop.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
  $crop.Dispose()
  Write-Host "Saved $outPath ($($rect.Width)x$($rect.Height))"
}

$srcBmp = New-Object System.Drawing.Bitmap($src)

# Leaf mark only, with small padding
$pad = 14
$leafRect = New-Object System.Drawing.Rectangle((812-$pad), (452-$pad), (1220-812+2*$pad), (792-452+2*$pad))
Export-TransparentCrop $srcBmp $leafRect (Join-Path $outDir "logo-mark.png")

# Full lockup: leaf + wordmark + "desde 2006"
$pad2 = 24
$fullRect = New-Object System.Drawing.Rectangle((376-$pad2), (452-$pad2), (1628-376+2*$pad2), (1368-452+2*$pad2))
Export-TransparentCrop $srcBmp $fullRect (Join-Path $outDir "logo-full.png")

$srcBmp.Dispose()
