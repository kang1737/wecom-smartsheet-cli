@echo off
chcp 65001 >nul
echo.
echo ========================================
echo  企业微信智能表格 CLI - 安装脚本
echo ========================================
echo.

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [错误] 未检测到Node.js,请先安装Node.js
    echo 下载地址: https://nodejs.org/
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('node -v') do set NODE_VERSION=%%i
echo [✓] Node.js版本: %NODE_VERSION%
echo.

cd /d "%~dp0"
echo [信息] 项目目录: %cd%
echo.

echo [步骤1] 正在安装项目依赖...
call npm install
if %errorlevel% neq 0 (
    echo [错误] 依赖安装失败
    pause
    exit /b 1
)

echo.
echo [步骤2] 编译 TypeScript...
call npx tsc
if %errorlevel% neq 0 (
    echo [警告] 编译有警告
)

echo [✓] 编译完成
echo.

echo [步骤3] 创建全局命令...
call npm link
if %errorlevel% neq 0 (
    echo [警告] 全局命令创建失败
) else (
    echo [✓] 全局命令创建成功
)

echo.
echo ========================================
echo  安装完成!
echo ========================================
echo.
echo 快速开始:
echo   1. 初始化配置: wecom-sheet init
echo   2. 创建表格:   wecom-sheet create "表格名" -i
echo   3. 读取表格:   wecom-sheet read 文档ID
echo.

pause
