# Lance tous les microservices AtlasStay et le frontend (avec XAMPP MySQL deja demarre)
# Ports utilises (evite les conflits avec XAMPP Apache :8080 et autre processus :8081) :
#   discovery-service   : 8761
#   api-gateway         : 8090
#   client-service      : 8091
#   hotel-service       : 8092
#   reservation-service : 8093
#   frontend (Vite)     : 5173

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$java = "C:\Program Files\JetBrains\IntelliJ IDEA 2026.1.3\jbr\bin\java.exe"
if (-not (Test-Path $java)) {
    $java = "java"
}

Write-Host "1/6 - Verification / Creation des bases MySQL (XAMPP)..." -ForegroundColor Cyan
if (Test-Path "C:\xampp\mysql\bin\mysql.exe") {
    Get-Content "$root\docker\mysql\init.sql" | & "C:\xampp\mysql\bin\mysql.exe" -u root
}

Write-Host "2/6 - Demarrage de discovery-service (:8761)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "& '$java' -jar '$root\discovery-service\target\discovery-service-1.0.0.jar'"
Start-Sleep -Seconds 10

Write-Host "3/6 - Demarrage de client-service (:8091)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:SERVER_PORT='8091'; `$env:RABBITMQ_LISTENER_AUTO_STARTUP='false'; `$env:RESERVATION_SERVICE_URL='http://localhost:8093'; & '$java' -jar '$root\client-service\target\client-service-1.0.0.jar' --spring.datasource.password="

Write-Host "4/6 - Demarrage de hotel-service (:8092)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:SERVER_PORT='8092'; `$env:RABBITMQ_LISTENER_AUTO_STARTUP='false'; `$env:CLIENT_SERVICE_URL='http://localhost:8091'; & '$java' -jar '$root\hotel-service\target\hotel-service-1.0.0.jar' --spring.datasource.password="

Write-Host "5/6 - Demarrage de reservation-service (:8093)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:SERVER_PORT='8093'; `$env:HOTEL_SERVICE_URL='http://localhost:8092'; `$env:CLIENT_SERVICE_URL='http://localhost:8091'; & '$java' -jar '$root\reservation-service\target\reservation-service-1.0.0.jar' --spring.datasource.password="

Start-Sleep -Seconds 5
Write-Host "6/6 - Demarrage de api-gateway (:8090) et frontend (:5173)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:SERVER_PORT='8090'; & '$java' -jar '$root\api-gateway\target\api-gateway-1.0.0.jar'"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\frontend'; `$env:VITE_API_GATEWAY_URL='http://localhost:8090'; npm run dev"

Write-Host ""
Write-Host "AtlasStay demarre ! Attendez ~20-30s puis ouvrez :" -ForegroundColor Green
Write-Host "  Frontend    : http://localhost:5173"
Write-Host "  API Gateway : http://localhost:8090/api/hotels"
Write-Host "  Eureka      : http://localhost:8761"
Write-Host "  phpMyAdmin  : http://localhost/phpmyadmin (rafraichir F5)"
