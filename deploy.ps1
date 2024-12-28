# Stop on error
$ErrorActionPreference = "Stop"

# Check if running as administrator
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
    Write-Error "This script requires administrator privileges. Please:"
    Write-Error "1. Press Windows + X"
    Write-Error "2. Click 'Windows PowerShell (Admin)' or 'Terminal (Admin)'"
    Write-Error "3. Navigate to the project directory"
    Write-Error "4. Run the script again: .\deploy.ps1"
    exit 1
}

Write-Host "Starting deployment process..."

# Function to load environment variables from file
function Load-EnvFile {
    param (
        [string]$envFile
    )
    
    if (Test-Path $envFile) {
        Write-Host "Loading environment variables from $envFile..."
        Get-Content $envFile | ForEach-Object {
            if ($_ -match '^\s*([^#][^=]+)=(.*)$') {
                $key = $matches[1].Trim()
                $value = $matches[2].Trim()
                # Remove surrounding quotes if they exist
                $value = $value -replace '^["'']|["'']$'
                [System.Environment]::SetEnvironmentVariable($key, $value, [System.EnvironmentVariableTarget]::Process)
                Write-Host "Set $key environment variable"
            }
        }
    } else {
        Write-Error "Environment file $envFile not found"
        exit 1
    }
}

# Function to manage Nginx
function Manage-Nginx {
    param (
        [string]$action
    )
    
    # First, check if NSSM is installed
    $nssmInstalled = $false
    try {
        $null = Get-Command nssm -ErrorAction Stop
        $nssmInstalled = $true
    } catch {
        Write-Host "NSSM not found. Installing NSSM..."
        try {
            choco install nssm -y | Out-Null
            Start-Sleep -Seconds 2
            $nssmInstalled = $true
        } catch {
            Write-Error "Failed to install NSSM. Error: $_"
            exit 1
        }
    }

    # Check if Nginx service exists
    $nginxService = Get-Service -Name "nginx" -ErrorAction SilentlyContinue
    
    if (-not $nginxService) {
        Write-Host "Nginx service not found. Installing Nginx and creating service..."
        try {
            # Install Nginx if not already installed
            choco install nginx -y | Out-Null
            Start-Sleep -Seconds 5

            # Get Nginx installation path
            $nginxPath = "C:\tools\nginx\nginx.exe"
            if (-not (Test-Path $nginxPath)) {
                $nginxPath = "${env:ProgramFiles}\nginx\nginx.exe"
            }
            if (-not (Test-Path $nginxPath)) {
                throw "Nginx executable not found after installation"
            }

            # Create Nginx service using NSSM
            Write-Host "Creating Nginx service with NSSM..."
            $nginxDir = Split-Path -Parent $nginxPath
            
            # Remove existing service if any
            nssm remove nginx confirm | Out-Null
            Start-Sleep -Seconds 2

            # Install new service
            nssm install nginx $nginxPath
            nssm set nginx AppDirectory $nginxDir
            nssm set nginx Description "Nginx Web Server"
            nssm set nginx Start SERVICE_AUTO_START
            nssm set nginx ObjectName LocalSystem
            nssm set nginx AppStdout "$nginxDir\logs\service.log"
            nssm set nginx AppStderr "$nginxDir\logs\error.log"
            
            $nginxService = Get-Service -Name "nginx"
        } catch {
            Write-Error "Failed to install Nginx and create service. Error: $_"
            exit 1
        }
    }

    switch ($action) {
        "start" {
            Write-Host "Starting Nginx service..."
            try {
                Start-Service -Name "nginx"
                Start-Sleep -Seconds 2
                $status = Get-Service -Name "nginx"
                if ($status.Status -eq "Running") {
                    Write-Host "Nginx service started successfully"
                } else {
                    throw "Failed to start Nginx service"
                }
            } catch {
                Write-Error "Failed to start Nginx service. Error: $_"
                exit 1
            }
        }
        "stop" {
            Write-Host "Stopping Nginx service..."
            try {
                Stop-Service -Name "nginx" -Force
                Start-Sleep -Seconds 2
                $status = Get-Service -Name "nginx"
                if ($status.Status -eq "Stopped") {
                    Write-Host "Nginx service stopped successfully"
                } else {
                    throw "Failed to stop Nginx service"
                }
            } catch {
                Write-Error "Failed to stop Nginx service. Error: $_"
                exit 1
            }
        }
        "reload" {
            Write-Host "Reloading Nginx configuration..."
            try {
                # For reload, we'll stop and start the service
                Stop-Service -Name "nginx"
                Start-Sleep -Seconds 2
                Start-Service -Name "nginx"
                Write-Host "Nginx service reloaded successfully"
            } catch {
                Write-Error "Failed to reload Nginx service. Error: $_"
                exit 1
            }
        }
    }
}

# 1. Environment Check
if (-not $env:NODE_ENV) {
    Write-Host "NODE_ENV is not set. Setting to production..."
    $env:NODE_ENV = "production"
}

# Load environment variables
Load-EnvFile ".env.production"

# Check required environment variables
$required_vars = @(
    "JWT_SECRET",
    "REDIS_HOST",
    "REDIS_PORT",
    "REDIS_PASSWORD",
    "OAUTH_GOOGLE_CLIENT_ID",
    "OAUTH_GOOGLE_CLIENT_SECRET",
    "OAUTH_GOOGLE_CALLBACK_URL"
)

foreach ($var in $required_vars) {
    if (-not (Get-Item env:$var -ErrorAction SilentlyContinue)) {
        Write-Error "Error: Required environment variable $var is not set"
        exit 1
    }
}

# 2. Stop Nginx
Manage-Nginx -action "stop"

# 3. Install Dependencies
Write-Host "Installing dependencies..."
npm ci --production

# 4. Build Application
Write-Host "Building application..."
npm run build

# 5. Run Tests
Write-Host "Running tests..."
try {
    npm test
    if ($LASTEXITCODE -ne 0) {
        Write-Warning "Some tests failed. Review the test output above."
        $confirmation = Read-Host "Do you want to continue with deployment? (y/n)"
        if ($confirmation -ne 'y') {
            exit 1
        }
    }
} catch {
    Write-Error "Error running tests: $_"
    exit 1
}

# 6. Database Migrations
Write-Host "Running database migrations..."
try {
    # Check if migration script exists
    $packageJson = Get-Content "package.json" | ConvertFrom-Json
    if ($packageJson.scripts.migrate) {
        npm run migrate
    } else {
        Write-Warning "No migration script found in package.json. Skipping migrations."
    }
} catch {
    Write-Error "Error running migrations: $_"
    exit 1
}

# 7. Cache Warmup
Write-Host "Warming up cache..."
try {
    # Check if cache warmup script exists
    if ($packageJson.scripts.'cache:warmup') {
        npm run cache:warmup
    } else {
        Write-Warning "No cache warmup script found in package.json. Skipping cache warmup."
    }
} catch {
    Write-Error "Error warming up cache: $_"
    exit 1
}

# 8. Backup Current Version
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
Write-Host "Creating backup..."
Compress-Archive -Path "dist/*" -DestinationPath "backup_$timestamp.zip" -Force

# 9. Deploy New Version
Write-Host "Deploying new version..."
try {
    # Stop all existing PM2 processes with elevated privileges
    Write-Host "Stopping all PM2 processes..."
    Start-Process powershell -Verb RunAs -ArgumentList "pm2 delete all" -Wait
    Start-Sleep -Seconds 5

    # Clear PM2 saved state with elevated privileges
    Write-Host "Clearing PM2 saved state..."
    Start-Process powershell -Verb RunAs -ArgumentList "pm2 cleardump" -Wait
    Start-Process powershell -Verb RunAs -ArgumentList "pm2 flush" -Wait
    Start-Sleep -Seconds 2

    # Start application in cluster mode with elevated privileges
    Write-Host "Starting application in cluster mode..."
    $startCommand = "pm2 start ecosystem.config.js --env production"
    Start-Process powershell -Verb RunAs -ArgumentList $startCommand -Wait
    Start-Sleep -Seconds 10

    # Check process status
    $pmStatus = Start-Process powershell -Verb RunAs -ArgumentList "pm2 status" -Wait -PassThru
    if ($pmStatus.ExitCode -eq 0) {
        Write-Host "PM2 processes are running"
    } else {
        throw "PM2 processes failed to start properly"
    }

    # Save PM2 state with elevated privileges
    Write-Host "Saving PM2 state..."
    Start-Process powershell -Verb RunAs -ArgumentList "pm2 save --force" -Wait

    Write-Host "PM2 deployment successful"
} catch {
    Write-Error "Failed to deploy with PM2. Error: $_"
    
    # Attempt to show PM2 logs for debugging
    Write-Host "Last PM2 logs:"
    Start-Process powershell -Verb RunAs -ArgumentList "pm2 logs --lines 50" -Wait
    
    exit 1
}

# 10. Start Nginx
Manage-Nginx -action "start"

# 11. Health Check
Write-Host "Performing health check..."
$healthy = $false
for ($i = 1; $i -le 12; $i++) {
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:3000/health" -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            Write-Host "Application is healthy"
            $healthy = $true
            break
        }
    }
    catch {
        if ($i -eq 12) {
            Write-Host "Health check failed after 60 seconds"
            # Rollback
            Write-Host "Rolling back to previous version..."
            Expand-Archive -Path "backup_$timestamp.zip" -DestinationPath "." -Force
            pm2 restart belief-system
            Manage-Nginx -action "stop"
            Manage-Nginx -action "start"
            exit 1
        }
        Write-Host "Waiting for application to become healthy..."
        Start-Sleep -Seconds 5
    }
}

Write-Host "Deployment completed successfully!"

# Add error handling for PM2 installation
if (-not (Get-Command pm2 -ErrorAction SilentlyContinue)) {
    Write-Host "PM2 not found. Installing PM2 globally..."
    try {
        npm install -g pm2
    } catch {
        Write-Error "Failed to install PM2. Error: $_"
        exit 1
    }
}

# Add Redis connection check
function Test-RedisConnection {
    try {
        $redisCheck = npm run redis-check
        if ($LASTEXITCODE -ne 0) {
            throw "Redis connection failed"
        }
        Write-Host "Redis connection successful"
        return $true
    } catch {
        Write-Error "Redis connection failed: $_"
        return $false
    }
}

# Add SSL certificate check
function Test-SSLCertificates {
    $certPath = "path/to/ssl/certs"
    if (-not (Test-Path "$certPath/fullchain.pem") -or 
        -not (Test-Path "$certPath/privkey.pem")) {
        Write-Error "SSL certificates not found in $certPath"
        return $false
    }
    return $true
}

# Add these checks before deployment
if (-not (Test-RedisConnection)) {
    exit 1
}

if (-not (Test-SSLCertificates)) {
    exit 1
} 