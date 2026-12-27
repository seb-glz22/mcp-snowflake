<#
.SYNOPSIS
    Carga la passphrase de rsa_key.p8 unicamente en la RAM de la sesion PowerShell
    y lanza Antigravity CLI (agy) heredando la variable de entorno sin tocar disco.
#>
[CmdletBinding()]
param(
    [switch]$CheckOnly
)

$sec = Read-Host -AsSecureString "Passphrase de rsa_key.p8"
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec)
try {
    $env:SNOWFLAKE_PRIVATE_KEY_FILE_PWD = [Runtime.InteropServices.Marshal]::PtrToStringAuto($bstr)
}
finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
}

Write-Output ("ENV_SET=" + [bool]$env:SNOWFLAKE_PRIVATE_KEY_FILE_PWD)

if (-not $env:SNOWFLAKE_PRIVATE_KEY_FILE_PWD) {
    Write-Error "No se proporciono ninguna passphrase. Abortando."
    exit 1
}

agy mcp list

if (-not $CheckOnly) {
    agy
}
