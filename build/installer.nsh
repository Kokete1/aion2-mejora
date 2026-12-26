; ============================================================================
;  Aion2 · Mejora — personalización del instalador NSIS
;  Comprueba si Npcap está instalado y, si falta, ofrece descargarlo e
;  instalarlo desde la web oficial (npcap.com) con su propio instalador.
; ============================================================================

!ifndef BUILD_UNINSTALLER

!include LogicLib.nsh

!define NPCAP_DOWNLOAD_URL "https://npcap.com/dist/npcap-1.90.exe"
!define NPCAP_DOWNLOAD_PAGE "https://npcap.com/#download"

Var NpcapPresent

; Detecta Npcap (o una instalación compatible con WinPcap) por sus DLL y su registro.
Function CheckNpcapPresent
  StrCpy $NpcapPresent "0"
!ifdef NPCAP_TEST_FORCE_MISSING
  Return
!endif
  ${If} ${FileExists} "$WINDIR\System32\Npcap\wpcap.dll"
    StrCpy $NpcapPresent "1"
    Return
  ${EndIf}
  ${If} ${FileExists} "$WINDIR\SysWOW64\Npcap\wpcap.dll"
    StrCpy $NpcapPresent "1"
    Return
  ${EndIf}
  ${If} ${FileExists} "$WINDIR\System32\wpcap.dll"
    StrCpy $NpcapPresent "1"
    Return
  ${EndIf}
  ${If} ${FileExists} "$WINDIR\SysWOW64\wpcap.dll"
    StrCpy $NpcapPresent "1"
    Return
  ${EndIf}
  ; Registro de Npcap (instalador de 32 bits en WOW6432Node y de 64 bits)
  ReadRegStr $0 HKLM "SOFTWARE\WOW6432Node\Npcap" ""
  ${If} $0 != ""
  ${AndIf} ${FileExists} "$0\wpcap.dll"
    StrCpy $NpcapPresent "1"
    Return
  ${EndIf}
  ReadRegStr $1 HKLM "SOFTWARE\Npcap" ""
  ${If} $1 != ""
  ${AndIf} ${FileExists} "$1\wpcap.dll"
    StrCpy $NpcapPresent "1"
    Return
  ${EndIf}
FunctionEnd

; Descarga el instalador oficial de Npcap con PowerShell y lo ejecuta (interactivo, con UAC).
Function InstallNpcapNow
  DetailPrint "Descargando Npcap desde npcap.com..."
  InitPluginsDir
  Delete "$PLUGINSDIR\npcap-setup.exe"
  nsExec::ExecToStack "powershell.exe -NoProfile -NonInteractive -ExecutionPolicy Bypass -Command $\"try { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; Invoke-WebRequest -UseBasicParsing -Uri '${NPCAP_DOWNLOAD_URL}' -OutFile '$PLUGINSDIR\npcap-setup.exe'; if (Test-Path -LiteralPath '$PLUGINSDIR\npcap-setup.exe') { exit 0 } else { exit 2 } } catch { exit 1 }$\""
  Pop $0
  Pop $1
  ${If} $0 == "0"
  ${AndIf} ${FileExists} "$PLUGINSDIR\npcap-setup.exe"
    DetailPrint "Npcap descargado correctamente."
  ${Else}
    DetailPrint "No se pudo descargar Npcap (código $0)."
    MessageBox MB_YESNO|MB_ICONEXCLAMATION "No se pudo descargar el instalador de Npcap. Comprueba tu conexión a Internet.$\r$\n$\r$\n¿Quieres abrir la página oficial de descarga (npcap.com) en el navegador?" IDNO npcap_open_no
      ExecShell "open" "${NPCAP_DOWNLOAD_PAGE}"
    npcap_open_no:
    Return
  ${EndIf}
!ifdef NPCAP_TEST_SKIP_RUN
  ; Build de pruebas: no lanza el instalador de Npcap (evita el UAC en pruebas automáticas).
  CopyFiles /SILENT "$PLUGINSDIR\npcap-setup.exe" "$TEMP\npcap-test-download.exe"
  DetailPrint "Npcap descargado (modo de prueba; no se ejecuta el instalador)."
  Return
!endif
  DetailPrint "Iniciando el instalador oficial de Npcap..."
  ExecWait '"$PLUGINSDIR\npcap-setup.exe"' $2
  DetailPrint "Instalador de Npcap cerrado (código $2)."
  Call CheckNpcapPresent
  ${If} $NpcapPresent != "1"
    MessageBox MB_OK|MB_ICONINFORMATION "No se ha detectado Npcap después de cerrar su instalador.$\r$\n$\r$\nPuedes instalarlo cuando quieras desde https://npcap.com (gratuito). Aion2 · Mejora funciona sin Npcap, pero la captura en vivo (Party Finder, solicitudes y Mini DPS) lo necesita."
  ${EndIf}
FunctionEnd

; Se ejecuta al final de la copia de archivos del instalador.
!macro customInstall
  Call CheckNpcapPresent
  ${If} $NpcapPresent != "1"
    IfSilent npcap_skip_prompt
    MessageBox MB_YESNO|MB_ICONQUESTION "Npcap no está instalado en este equipo.$\r$\n$\r$\nNpcap es necesario para la captura en vivo de Aion 2 (Party Finder, solicitudes y Mini DPS). Es gratuito y se descarga desde npcap.com.$\r$\n$\r$\n¿Quieres descargar e instalar Npcap ahora?$\r$\nSe abrirá su instalador oficial y Windows pedirá permisos de administrador." IDNO npcap_skip_prompt
      Call InstallNpcapNow
    npcap_skip_prompt:
  ${EndIf}
!macroend

!endif
