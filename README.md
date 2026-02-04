# GoldPriceWidget (实时金价小组件)

[English](#english) | [中文](#chinese)

---

<a name="english"></a>
## 🇬🇧 English

**GoldPriceWidget** is a lightweight desktop widget for monitoring real-time London Gold (XAU/USD) prices. It features a minimalist design, real-time trend charts, and a "Mini Mode" for unobtrusive monitoring.

> 🤖 **AI-Powered**: This entire project was written by **Gemini-3-Pro**, developed using the **Trae** IDE.

### ✨ Features
*   **Real-time Monitoring**: Fetches London Gold (USD) prices from Sina Finance API.
*   **Trend Visualization**: Displays a sparkline chart of recent price movements (last 200 points).
*   **Day Range Indicators**: Automatically highlights "High Price" (red) or "Low Price" (green) when near daily extremes.
*   **Mini Mode**: One-click toggle (or double-click background) to shrink the widget to a tiny floating bar showing only the price.
*   **Always on Top**: Keeps the widget visible above other windows.
*   **Auto-Launch**: Configured to start automatically on system login.

### 🚀 Installation & Usage

#### For Users (Windows)
1.  Download the latest release package (folder).
2.  Run `GoldPriceWidget.exe` directly from the folder.
3.  **To Move**: Drag the window header (where the title is).
4.  **To Toggle Mini Mode**: Click the `_` button in the top-right corner, or **double-click** anywhere on the background.

#### For Developers
1.  Clone this repository.
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Run in development mode:
    ```bash
    npm start
    ```
4.  Build executable:
    ```bash
    npm run build
    ```

---

<a name="chinese"></a>
## 🇨🇳 中文

**GoldPriceWidget** 是一款轻量级的桌面金价监控小组件，专注于实时显示伦敦金（XAU/USD）价格。它拥有极简的设计、实时的走势图以及“极简模式”，非常适合在办公时挂在屏幕角落盯盘。

> 🤖 **全 AI 生成**：本项目代码完全由 **Gemini-3-Pro** 模型编写，并使用 **Trae** 编译器（IDE）完成开发。

### ✨ 功能特点
*   **实时监控**：接入新浪财经接口，实时更新伦敦金美元报价。
*   **走势图表**：内置迷你折线图，动态展示最近 200 次获取的价格走势。
*   **高低位提示**：当价格接近今日最高价时显示“高价位”（红色），接近今日最低价时显示“低价位”（绿色）。
*   **极简模式**：点击右上角 `_` 按钮或**双击背景**，窗口瞬间变身迷你条，仅保留核心价格信息。
*   **窗口置顶**：始终悬浮在其他窗口之上，不错过任何行情。
*   **开机自启**：支持随系统自动启动。

### 🚀 安装与使用

#### 普通用户 (Windows)
1.  下载最新的发布包（Release）。
2.  解压后进入文件夹，直接运行 `GoldPriceWidget.exe`。
3.  **移动窗口**：按住窗口顶部的标题栏即可拖动。
4.  **切换模式**：点击右上角的 `_` 按钮，或直接**双击窗口空白处**，即可在“完整模式”和“极简模式”之间切换。

#### 开发者
1.  克隆本项目到本地。
2.  安装依赖：
    ```bash
    npm install
    ```
3.  启动开发环境：
    ```bash
    npm start
    ```
4.  打包生成 EXE：
    ```bash
    npm run build
    ```
