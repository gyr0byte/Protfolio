Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

Add-Type -AssemblyName System.Drawing

$RootDir = Split-Path -Parent $PSScriptRoot
$OutDir = Join-Path $RootDir 'assets\og'
if (-not (Test-Path $OutDir)) {
    New-Item -ItemType Directory -Path $OutDir -Force | Out-Null
}

function New-Color([string]$hex, [int]$alpha = 255) {
    $h = $hex.TrimStart('#')
    $r = [Convert]::ToInt32($h.Substring(0, 2), 16)
    $g = [Convert]::ToInt32($h.Substring(2, 2), 16)
    $b = [Convert]::ToInt32($h.Substring(4, 2), 16)
    return [System.Drawing.Color]::FromArgb($alpha, $r, $g, $b)
}

function New-RoundedRectPath([float]$x, [float]$y, [float]$w, [float]$h, [float]$r) {
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $d = $r * 2
    $path.AddArc($x, $y, $d, $d, 180, 90)
    $path.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
    $path.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
    $path.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
    $path.CloseFigure()
    return $path
}

function Draw-CardFrame {
    param(
        [System.Drawing.Graphics]$g,
        [string]$WindowTitle,
        [string]$AccentHex = '#3FB950'
    )

    $W = 1200
    $H = 630

    # Background canvas
    $bgBrush = New-Object System.Drawing.SolidBrush (New-Color '#0D1117')
    $g.FillRectangle($bgBrush, 0, 0, $W, $H)
    $bgBrush.Dispose()

    # Subtle ambient terminal grid (very low opacity)
    $gridPen = New-Object System.Drawing.Pen (New-Color '#30363D' 38), 1
    for ($gx = 40; $gx -lt $W; $gx += 40) {
        $g.DrawLine($gridPen, $gx, 0, $gx, $H)
    }
    for ($gy = 40; $gy -lt $H; $gy += 40) {
        $g.DrawLine($gridPen, 0, $gy, $W, $gy)
    }
    $gridPen.Dispose()

    # Subtle radial-like accent glow in top-left corner behind card
    $glowPath = New-Object System.Drawing.Drawing2D.GraphicsPath
    $glowPath.AddEllipse(-180, -160, 720, 480)
    $pgb = New-Object System.Drawing.Drawing2D.PathGradientBrush $glowPath
    $pgb.CenterColor = New-Color $AccentHex 26
    $pgb.SurroundColors = @([System.Drawing.Color]::FromArgb(0, 13, 17, 23))
    $g.FillPath($pgb, $glowPath)
    $pgb.Dispose()
    $glowPath.Dispose()

    # Main terminal window card (56px horizontal, 44px vertical safe margin)
    $cx = 56; $cy = 44; $cw = 1088; $ch = 542
    $cardPath = New-RoundedRectPath $cx $cy $cw $ch 12

    $cardBrush = New-Object System.Drawing.SolidBrush (New-Color '#161B22')
    $g.FillPath($cardBrush, $cardPath)
    $cardBrush.Dispose()

    $headerH = 50
    $g.SetClip($cardPath)

    # Header bar
    $hdrBrush = New-Object System.Drawing.SolidBrush (New-Color '#1C2128')
    $g.FillRectangle($hdrBrush, $cx, $cy, $cw, $headerH)
    $hdrBrush.Dispose()

    # Top accent line
    $accentBrush = New-Object System.Drawing.SolidBrush (New-Color $AccentHex)
    $g.FillRectangle($accentBrush, $cx, $cy, $cw, 4)
    $accentBrush.Dispose()

    # Header divider
    $divPen = New-Object System.Drawing.Pen (New-Color '#30363D'), 1
    $g.DrawLine($divPen, $cx, ($cy + $headerH), ($cx + $cw), ($cy + $headerH))
    $divPen.Dispose()

    $g.ResetClip()

    # Outer card border
    $borderPen = New-Object System.Drawing.Pen (New-Color '#30363D'), 1.5
    $g.DrawPath($borderPen, $cardPath)
    $borderPen.Dispose()
    $cardPath.Dispose()

    # Terminal window traffic-light dots
    $dotY = $cy + 20
    $dotColors = @('#FF5F56', '#FFBD2E', '#27C93F')
    for ($i = 0; $i -lt 3; $i++) {
        $db = New-Object System.Drawing.SolidBrush (New-Color $dotColors[$i])
        $g.FillEllipse($db, ($cx + 22 + $i * 22), $dotY, 12, 12)
        $db.Dispose()
    }

    # Window title & domain
    $monoSm = New-Object System.Drawing.Font('Consolas', 14, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $mutedBrush = New-Object System.Drawing.SolidBrush (New-Color '#8B949E')
    $accentTextBrush = New-Object System.Drawing.SolidBrush (New-Color $AccentHex)
    $g.DrawString($WindowTitle, $monoSm, $mutedBrush, ($cx + 98), ($cy + 17))

    $domainStr = 'www.sirjan-dulal.com.np'
    $domainSize = $g.MeasureString($domainStr, $monoSm)
    $g.DrawString($domainStr, $monoSm, $accentTextBrush, ($cx + $cw - $domainSize.Width - 24), ($cy + 17))

    $monoSm.Dispose()
    $mutedBrush.Dispose()
    $accentTextBrush.Dispose()
}

function Draw-Pill {
    param(
        [System.Drawing.Graphics]$g,
        [float]$x,
        [float]$y,
        [string]$Text,
        [System.Drawing.Font]$Font,
        [string]$BgHex,
        [string]$BorderHex,
        [string]$TextHex,
        [float]$PadX = 16,
        [float]$PadY = 8,
        [bool]$ShowDot = $false,
        [string]$DotHex = '#3FB950'
    )
    $sz = $g.MeasureString($Text, $Font)
    $dotSpace = if ($ShowDot) { 18 } else { 0 }
    $pw = [Math]::Ceiling($sz.Width + $PadX * 2 + $dotSpace)
    $ph = [Math]::Ceiling($sz.Height + $PadY * 2)
    $path = New-RoundedRectPath $x $y $pw $ph 6

    $bg = New-Object System.Drawing.SolidBrush (New-Color $BgHex)
    $bd = New-Object System.Drawing.Pen (New-Color $BorderHex), 1.2
    $tb = New-Object System.Drawing.SolidBrush (New-Color $TextHex)

    $g.FillPath($bg, $path)
    $g.DrawPath($bd, $path)

    $textX = $x + $PadX
    if ($ShowDot) {
        $dotB = New-Object System.Drawing.SolidBrush (New-Color $DotHex)
        $g.FillEllipse($dotB, ($x + $PadX), ($y + ($ph - 10) / 2), 10, 10)
        $dotB.Dispose()
        $textX += $dotSpace
    }

    $g.DrawString($Text, $Font, $tb, $textX, ($y + $PadY))

    $bg.Dispose(); $bd.Dispose(); $tb.Dispose(); $path.Dispose()
    return $pw
}

function New-Canvas {
    $bmp = New-Object System.Drawing.Bitmap 1200, 630, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    return @{ Bitmap = $bmp; Graphics = $g }
}

function Save-Png([System.Drawing.Bitmap]$bmp, [System.Drawing.Graphics]$g, [string]$fileName) {
    $outPath = Join-Path $OutDir $fileName
    $bmp.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $g.Dispose()
    $bmp.Dispose()
    $fi = Get-Item $outPath
    Write-Output "Generated: assets/og/$fileName ($($fi.Length) bytes)"
}

# ─── 1. Main Portfolio Social Preview ───────────────────────────────────────
function Build-MainOg {
    $c = New-Canvas
    $g = $c.Graphics
    Draw-CardFrame -g $g -WindowTitle 'sirjan@gyr0byte: ~' -AccentHex '#3FB950'

    $x = 104
    $monoPrompt = New-Object System.Drawing.Font('Consolas', 20, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $monoAlias  = New-Object System.Drawing.Font('Consolas', 22, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $monoFocus  = New-Object System.Drawing.Font('Consolas', 20, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $monoPill   = New-Object System.Drawing.Font('Consolas', 17, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $monoFoot   = New-Object System.Drawing.Font('Consolas', 18, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $titleFont  = New-Object System.Drawing.Font('Segoe UI', 68, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $descFont   = New-Object System.Drawing.Font('Segoe UI', 30, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)

    $orangeB = New-Object System.Drawing.SolidBrush (New-Color '#F78166')
    $whiteB  = New-Object System.Drawing.SolidBrush (New-Color '#E6EDF3')
    $greenB  = New-Object System.Drawing.SolidBrush (New-Color '#3FB950')
    $mutedB  = New-Object System.Drawing.SolidBrush (New-Color '#8B949E')
    $cyanB   = New-Object System.Drawing.SolidBrush (New-Color '#58A6FF')

    # Command prompt line
    $promptUser = 'sirjan@gyr0byte:~$'
    $pSize = $g.MeasureString($promptUser, $monoPrompt)
    $g.DrawString($promptUser, $monoPrompt, $orangeB, $x, 146)
    $g.DrawString('cat profile.md', $monoPrompt, $whiteB, ($x + $pSize.Width + 6), 146)

    # Primary name + alias pill
    $g.DrawString('Sirjan Dulal', $titleFont, $whiteB, ($x - 4), 190)
    $nameSize = $g.MeasureString('Sirjan Dulal', $titleFont)
    [void](Draw-Pill -g $g -x ($x + $nameSize.Width + 16) -y 216 -Text '@gyr0byte' -Font $monoAlias -BgHex '#0D1117' -BorderHex '#30363D' -TextHex '#58A6FF' -PadX 18 -PadY 9)

    # Descriptor
    $g.DrawString('AI/ML Developer & Computing Student', $descFont, $greenB, $x, 294)

    # Focus areas
    $g.DrawString('Machine Learning  ·  NLP  ·  Generative AI  ·  RAG', $monoFocus, $mutedB, $x, 358)

    # Availability pill
    [void](Draw-Pill -g $g -x $x -y 416 -Text 'Open to remote AI/ML internships' -Font $monoPill -BgHex '#12261E' -BorderHex '#2EA043' -TextHex '#3FB950' -PadX 18 -PadY 10 -ShowDot $true -DotHex '#3FB950')

    # Bottom divider & domain footer
    $divPen = New-Object System.Drawing.Pen (New-Color '#30363D'), 1
    $g.DrawLine($divPen, $x, 502, 1096, 502)
    $divPen.Dispose()

    $g.DrawString('github.com/gyr0byte', $monoFoot, $mutedB, $x, 522)
    $urlText = 'www.sirjan-dulal.com.np'
    $uSz = $g.MeasureString($urlText, $monoFoot)
    $g.DrawString($urlText, $monoFoot, $cyanB, (1096 - $uSz.Width), 522)

    $orangeB.Dispose(); $whiteB.Dispose(); $greenB.Dispose(); $mutedB.Dispose(); $cyanB.Dispose()
    $monoPrompt.Dispose(); $monoAlias.Dispose(); $monoFocus.Dispose(); $monoPill.Dispose(); $monoFoot.Dispose()
    $titleFont.Dispose(); $descFont.Dispose()

    Save-Png -bmp $c.Bitmap -g $g -fileName 'sirjan-dulal-og-v2.png'
}

# ─── 2. Reusable Case Study Preview Template ────────────────────────────────
function Build-CaseStudyOg {
    param(
        [string]$FileName,
        [string]$Slug,
        [string]$TierLabel,
        [string]$StatusLabel,
        [string]$Title,
        [string]$Summary,
        [string[]]$Tags,
        [string]$AccentHex = '#3FB950'
    )
    $c = New-Canvas
    $g = $c.Graphics
    Draw-CardFrame -g $g -WindowTitle "sirjan@gyr0byte: ~/projects/$Slug" -AccentHex $AccentHex

    $x = 104
    $maxW = 992

    $monoPrompt = New-Object System.Drawing.Font('Consolas', 17, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $monoBadge  = New-Object System.Drawing.Font('Consolas', 15, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $monoTag    = New-Object System.Drawing.Font('Consolas', 16, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $monoFoot   = New-Object System.Drawing.Font('Consolas', 18, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $titleSizePx = if ($Title.Length -gt 24) { 48 } elseif ($Title.Length -gt 16) { 54 } else { 62 }
    $titleFont  = New-Object System.Drawing.Font('Segoe UI', $titleSizePx, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $bodyFont   = New-Object System.Drawing.Font('Segoe UI', 24, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)

    $whiteB  = New-Object System.Drawing.SolidBrush (New-Color '#E6EDF3')
    $mutedB  = New-Object System.Drawing.SolidBrush (New-Color '#8B949E')
    $accentB = New-Object System.Drawing.SolidBrush (New-Color $AccentHex)
    $cyanB   = New-Object System.Drawing.SolidBrush (New-Color '#58A6FF')

    # Badges row
    $bx = $x
    $w1 = Draw-Pill -g $g -x $bx -y 134 -Text $TierLabel -Font $monoBadge -BgHex '#12261E' -BorderHex '#2EA043' -TextHex '#3FB950' -PadX 14 -PadY 7
    $bx += $w1 + 12
    [void](Draw-Pill -g $g -x $bx -y 134 -Text $StatusLabel -Font $monoBadge -BgHex '#0D1117' -BorderHex '#30363D' -TextHex '#C9D1D9' -PadX 14 -PadY 7)

    # Project Title
    $g.DrawString($Title, $titleFont, $whiteB, ($x - 3), 192)

    # Wrapped concise summary
    $summaryY = if ($Title.Length -gt 24) { 276 } else { 284 }
    $rect = New-Object System.Drawing.RectangleF $x, $summaryY, $maxW, 118
    $sf = New-Object System.Drawing.StringFormat
    $sf.Trimming = [System.Drawing.StringTrimming]::EllipsisWord
    $g.DrawString($Summary, $bodyFont, $mutedB, $rect, $sf)
    $sf.Dispose()

    # Tech tags row
    $tx = $x
    $ty = 416
    foreach ($tag in $Tags) {
        $tw = Draw-Pill -g $g -x $tx -y $ty -Text $tag -Font $monoTag -BgHex '#0D1117' -BorderHex '#30363D' -TextHex '#58A6FF' -PadX 14 -PadY 8
        $tx += $tw + 10
    }

    # Bottom divider & attribution footer
    $divPen = New-Object System.Drawing.Pen (New-Color '#30363D'), 1
    $g.DrawLine($divPen, $x, 502, 1096, 502)
    $divPen.Dispose()

    $g.DrawString('Case Study  ·  Sirjan Dulal (gyr0byte)', $monoFoot, $whiteB, $x, 522)
    $urlText = 'www.sirjan-dulal.com.np'
    $uSz = $g.MeasureString($urlText, $monoFoot)
    $g.DrawString($urlText, $monoFoot, $cyanB, (1096 - $uSz.Width), 522)

    $whiteB.Dispose(); $mutedB.Dispose(); $accentB.Dispose(); $cyanB.Dispose()
    $monoPrompt.Dispose(); $monoBadge.Dispose(); $monoTag.Dispose(); $monoFoot.Dispose()
    $titleFont.Dispose(); $bodyFont.Dispose()

    Save-Png -bmp $c.Bitmap -g $g -fileName $FileName
}

Build-MainOg

Build-CaseStudyOg -FileName 'case-study-coderoast-v1.png' -Slug 'coderoast' `
    -TierLabel 'PRIMARY FLAGSHIP' -StatusLabel 'Completed Application' `
    -Title 'CodeRoast' `
    -Summary 'AI-assisted code quality analyzer combining static AST analysis, TF-IDF + Random Forest, PyTorch LSTM severity scoring, CodeBERT, and bilingual LLM feedback.' `
    -Tags @('Python', 'PyTorch', 'Scikit-learn', 'CodeBERT', 'Streamlit') `
    -AccentHex '#3FB950'

Build-CaseStudyOg -FileName 'case-study-kundali-v1.png' -Slug 'kundali' `
    -TierLabel 'FEATURED ACTIVE PROJECT' -StatusLabel 'Active Prototype · Academic' `
    -Title 'Kundali' `
    -Summary 'Individual academic prototype separating deterministic Swiss Ephemeris computation from an evidence-grounded bilingual assistant and experimental LLM pilots.' `
    -Tags @('FastAPI', 'Next.js', 'Python', 'Pydantic') `
    -AccentHex '#58A6FF'

Build-CaseStudyOg -FileName 'case-study-flybot-iot-v1.png' -Slug 'flybot-iot' `
    -TierLabel 'FEATURED ACTIVE PROJECT' -StatusLabel 'Active Dev · Simulated' `
    -Title 'FlyBot IoT' `
    -Summary 'Team IoT project (software component by Sirjan Dulal): spiking neural network, Python simulator, MQTT, SQLite logging, Next.js dashboard, and ESP32 firmware.' `
    -Tags @('Python', 'Spiking NN', 'MQTT', 'ESP32', 'Next.js') `
    -AccentHex '#58A6FF'

Build-CaseStudyOg -FileName 'case-study-emotion-classification-engine-v1.png' -Slug 'emotion-classification-engine' `
    -TierLabel 'SELECTED AI/ML APP' -StatusLabel '88.75% Reported Test Accuracy' `
    -Title 'Emotion Classification Engine' `
    -Summary "Six-class NLP emotion classification (16,000-sample dataset, 80/20 split)`nwith 13,361 TF-IDF features and a Stacking Classifier in Streamlit." `
    -Tags @('Python', 'Scikit-learn', 'TF-IDF', 'Stacking Ensemble', 'Streamlit') `
    -AccentHex '#3FB950'

Build-CaseStudyOg -FileName 'case-study-pdf-question-answering-v1.png' -Slug 'pdf-question-answering' `
    -TierLabel 'SELECTED AI/ML APP' -StatusLabel 'Implemented Application' `
    -Title 'PDF Question-Answering' `
    -Summary 'Conversational RAG application using PyPDFLoader, recursive chunking, sentence-transformer embeddings, ChromaDB, MMR retrieval, and Mistral.' `
    -Tags @('Python', 'LangChain', 'ChromaDB', 'Mistral', 'Streamlit') `
    -AccentHex '#3FB950'

Build-CaseStudyOg -FileName 'case-study-next-word-prediction-v1.png' -Slug 'next-word-prediction' `
    -TierLabel 'SELECTED AI/ML APP' -StatusLabel '3,038-Quote Dataset' `
    -Title 'Next Word Prediction' `
    -Summary 'TensorFlow/Keras LSTM language model trained on 3,038 quotes with saved tokenizer artifacts, temperature sampling, and Streamlit UI.' `
    -Tags @('Python', 'TensorFlow', 'Keras', 'LSTM', 'Streamlit') `
    -AccentHex '#3FB950'
