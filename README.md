# SmartPlant 🌱

Sistema IoT integral para la monitorización y riego automatizado de plantas domésticas.

## 📌 Características Principales
* 📡 **Telemetría en tiempo real:** Monitorización constante de humedad (suelo y aire), temperatura y luminosidad.
* 💧 **Modos de Riego Flexibles:** Control manual, automático mediante reglas lógicas (umbrales definidos) o a través de Inteligencia Artificial (Google Gemini).
* 🛡️ **Seguridad Integrada:** Sistema anti-ahogos para proteger la salud de la planta evitando el exceso de riego.
* 💻 **Dashboard Web:** Interfaz gráfica intuitiva con historial completo, análisis mediante gráficas y panel de control.

## 📂 Estructura del Proyecto
El repositorio está dividido en tres módulos principales y autónomos:
* `/frontend`: Aplicación web interactiva.
* `/backend`: Servidor API REST y base de datos.
* `/iot`: Código fuente para el microcontrolador.

## 🛠️ Stack Tecnológico
* **Frontend:** React, TypeScript, Tailwind CSS, Material-UI.
* **Backend:** Node.js, Express, TypeScript, MongoDB, API de Gemini.
* **IoT (Firmware):** C++, Plataforma Arduino.

## 🔌 Hardware Utilizado
Para el montaje físico del sistema, se han empleado los siguientes componentes electrónicos:
* **Microcontrolador:** ESP32 DevKit V1
* **Sensor de Clima:** DHT22 (Temperatura y Humedad del aire)
* **Sensor de Suelo:** Soil Moisture Sensor Hygrometer Module V1.2 (Capacitivo)
* **Sensor de Luz:** Módulo LDR (Fotorresistencia)
* **Control y Actuadores:** Módulo Relé 5V y Mini Bomba Sumergible de Agua DC 3V# SmartPlant 🌱

Sistema IoT integral para la monitorización y riego automatizado de plantas domésticas.

## 📌 Características Principales
* 📡 **Telemetría en tiempo real:** Monitorización constante de humedad (suelo y aire), temperatura y luminosidad.
* 💧 **Modos de Riego Flexibles:** Control manual, automático mediante reglas lógicas (umbrales definidos) o a través de Inteligencia Artificial (Google Gemini).
* 🛡️ **Seguridad Integrada:** Sistema anti-ahogos para proteger la salud de la planta evitando el exceso de riego.
* 💻 **Dashboard Web:** Interfaz gráfica intuitiva con historial completo, análisis mediante gráficas y panel de control.

## 📂 Estructura del Proyecto
El repositorio está dividido en tres módulos principales y autónomos:
* `/frontend`: Aplicación web interactiva.
* `/backend`: Servidor API REST y base de datos.
* `/iot`: Código fuente para el microcontrolador.

## 🛠️ Stack Tecnológico
* **Frontend:** React, TypeScript, Tailwind CSS, Material-UI.
* **Backend:** Node.js, Express, TypeScript, MongoDB, API de Gemini.
* **IoT (Firmware):** C++, Plataforma Arduino.

## 🔌 Hardware Utilizado
Para el montaje físico del sistema, se han empleado los siguientes componentes electrónicos:
* **Microcontrolador:** ESP32 DevKit V1
* **Sensor de Clima:** DHT22 (Temperatura y Humedad del aire)
* **Sensor de Suelo:** Soil Moisture Sensor Hygrometer Module V1.2 (Capacitivo)
* **Sensor de Luz:** Módulo LDR (Fotorresistencia)
* **Control y Actuadores:** Módulo Relé 5V y Mini Bomba Sumergible de Agua DC 3V

## 📋 Requisitos Previos
Para ejecutar este proyecto en tu ordenador desde cero, necesitarás tener instalado:
* **[Git](https://git-scm.com/)**: Para clonar el repositorio.
* **[Node.js](https://nodejs.org/)**: Versión 18 o superior.
* **[pnpm](https://pnpm.io/es/)**: Gestor de paquetes ultrarrápido. (Puedes instalarlo ejecutando `npm install -g pnpm` tras instalar Node.js).
* **Base de datos**: Una instancia de MongoDB (Local o en la nube mediante MongoDB Atlas).

## 🚀 Guía de Instalación y Ejecución

### 1. Descarga y Configuración Inicial
Clona el repositorio en tu equipo:
```bash
git clone [https://github.com/tu-usuario/SmartPlant.git](https://github.com/tu-usuario/SmartPlant.git)
cd SmartPlant
```
*⚠️ **Importante**: Crea un archivo `.env` en la raíz de la carpeta `/backend` con tus variables de entorno (URI de MongoDB, puerto, API Key de Gemini, etc.).*

### 2. Ejecutar los Servicios (Backend y Frontend)
Para arrancar el sistema completo de forma local, necesitas abrir **dos terminales** independientes en la raíz del proyecto:

**Terminal 1 (Backend):**
```bash
cd backend
pnpm install
pnpm dev
```

**Terminal 2 (Frontend):**
```bash
cd frontend
pnpm install
pnpm dev
```
🌐 *Una vez iniciados ambos, el dashboard web estará disponible en `http://localhost:5173`.*

### 3. Configurar el Hardware (IoT)
1. Abre la carpeta `/iot` utilizando **Arduino IDE** (o PlatformIO en VS Code).
2. Asegúrate de tener instalado el paquete de placas **ESP32** en el Gestor de Tarjetas.
3. Abre el archivo `main.cpp` e introduce las credenciales de tu red WiFi (`SSID` y `PASSWORD`) y la IP/URL de tu servidor Backend.
4. Conecta el ESP32 por USB, selecciona el puerto COM correcto y sube el código.
