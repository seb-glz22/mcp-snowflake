<#
.SYNOPSIS
    Cierre seguro local de la sesion MCP: borra la passphrase de la RAM de PowerShell
    y opcionalmente deshabilita snowflake-labs-mcp en Antigravity CLI (agy).
#>
[CmdletBinding()]
param(
    [switch]$DisableServer
)

Remove-Item Env:SNOWFLAKE_PRIVATE_KEY_FILE_PWD -ErrorAction SilentlyContinue
Write-Output ("ENV_SET=" + [bool]$env:SNOWFLAKE_PRIVATE_KEY_FILE_PWD)

if ($DisableServer) {
    agy mcp disable snowflake-labs-mcp
    agy mcp list
}
