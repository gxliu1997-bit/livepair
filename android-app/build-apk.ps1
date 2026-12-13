$ErrorActionPreference = "Stop"

$projRoot = Split-Path -Parent $PSScriptRoot
$tcRoot   = Resolve-Path (Join-Path $projRoot "..\.toolchains")
$jdkDir   = Get-ChildItem -Path $tcRoot -Directory -Filter "jdk-17*" | Select-Object -First 1
if (-not $jdkDir) { throw "OpenJDK 17 not found under $tcRoot" }

$sdkRoot  = Join-Path $tcRoot "android-sdk"
$btDir    = Join-Path $sdkRoot "build-tools\34.0.0"
$platJar  = Join-Path $sdkRoot "platforms\android-34\android.jar"

$javac    = Join-Path $jdkDir.FullName "bin\javac.exe"
$jar      = Join-Path $jdkDir.FullName "bin\jar.exe"
$keytool  = Join-Path $jdkDir.FullName "bin\keytool.exe"
$aapt2    = Join-Path $btDir "aapt2.exe"
$d8       = Join-Path $btDir "d8.bat"
$zipalign = Join-Path $btDir "zipalign.exe"
$apksigner= Join-Path $btDir "apksigner.bat"

$env:JAVA_HOME = $jdkDir.FullName

$buildDir = Join-Path $PSScriptRoot "build"
$distDir  = Join-Path $projRoot "dist"
if (Test-Path $buildDir) { Remove-Item -Path $buildDir -Recurse -Force }
New-Item -ItemType Directory -Path "$buildDir\compiled_res","$buildDir\gen","$buildDir\classes","$buildDir\dex",$distDir -Force | Out-Null

Write-Host "[1/6] Compiling Android resources with aapt2..."
& $aapt2 compile --dir "$PSScriptRoot\res" -o "$buildDir\compiled_res\res.zip"
if ($LASTEXITCODE -ne 0) { throw "aapt2 compile failed" }

Write-Host "[2/6] Linking resources and generating R.java..."
& $aapt2 link `
  -I $platJar `
  --manifest "$PSScriptRoot\AndroidManifest.xml" `
  --java "$buildDir\gen" `
  -o "$buildDir\unaligned.apk" `
  "$buildDir\compiled_res\res.zip"
if ($LASTEXITCODE -ne 0) { throw "aapt2 link failed" }

Write-Host "[3/6] Compiling Java sources against Android API 34..."
$javaFiles = @()
$javaFiles += (Get-ChildItem -Path "$PSScriptRoot\src" -Recurse -Filter "*.java").FullName
$javaFiles += (Get-ChildItem -Path "$buildDir\gen" -Recurse -Filter "*.java").FullName

& $javac -encoding UTF-8 -source 1.8 -target 1.8 -bootclasspath $platJar -classpath $platJar -d "$buildDir\classes" $javaFiles
if ($LASTEXITCODE -ne 0) { throw "javac failed" }

Write-Host "[4/6] Converting bytecode to classes.dex with d8..."
$classFiles = (Get-ChildItem -Path "$buildDir\classes" -Recurse -Filter "*.class").FullName
& $d8 --lib $platJar --min-api 26 --output "$buildDir\dex" $classFiles
if ($LASTEXITCODE -ne 0) { throw "d8 failed" }

# Inject classes.dex into the linked APK zip container via JDK jar.exe
& $jar uf "$buildDir\unaligned.apk" -C "$buildDir\dex" classes.dex
if ($LASTEXITCODE -ne 0) { throw "jar uf classes.dex failed" }

Write-Host "[5/6] Running 4-byte zipalign..."
& $zipalign -f -p 4 "$buildDir\unaligned.apk" "$buildDir\aligned.apk"
if ($LASTEXITCODE -ne 0) { throw "zipalign failed" }

$keystore = Join-Path $PSScriptRoot "livepair-release.jks"
if (-not (Test-Path $keystore)) {
  Write-Host "Generating dedicated LivePair signing keystore..."
  & $keytool -genkeypair -v -keystore $keystore -alias livepair -keyalg RSA -keysize 2048 -validity 10000 `
    -storepass livepair2026 -keypass livepair2026 -dname "CN=LivePair Local Vault, O=FamilyHub, C=CN"
  if ($LASTEXITCODE -ne 0) { throw "keytool failed" }
}

$finalApk = Join-Path $distDir "LivePair.apk"
Write-Host "[6/6] Signing LivePair.apk with v1 + v2 + v3 schemes..."
& $apksigner sign --ks $keystore --ks-key-alias livepair --ks-pass pass:livepair2026 --key-pass pass:livepair2026 `
  --v1-signing-enabled true --v2-signing-enabled true --v3-signing-enabled true `
  --out $finalApk "$buildDir\aligned.apk"
if ($LASTEXITCODE -ne 0) { throw "apksigner failed" }

& $apksigner verify --verbose $finalApk
$apkSizeKB = [math]::Round((Get-Item $finalApk).Length / 1KB, 1)
Write-Host "`nSUCCESS! Built and verified $finalApk (${apkSizeKB} KB)"
