<div align="center">
  <img src="logo_storage_extension.png" alt="DahenaCode Storage Manager" width="100" />

  # DahenaCode Storage Manager

  **Chrome Extension · Manifest V3**

  Visualiza, copia, pega y limpia el `localStorage` y `sessionStorage` de cualquier pestaña activa — sin abrir DevTools.

  [![Version](https://img.shields.io/badge/version-1.0-orange?style=flat-square)](https://github.com/dahenacode/dahenacode-storage-manager)
  [![Manifest](https://img.shields.io/badge/Manifest-V3-blue?style=flat-square)](https://developer.chrome.com/docs/extensions/mv3/intro/)
  [![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)](LICENSE)
  [![Author](https://img.shields.io/badge/by-DahenaCode-orange?style=flat-square)](https://dahenacode.com)

</div>

---

## ¿Qué es?

**DahenaCode Storage Manager** es una extensión de Chrome diseñada para desarrolladores frontend que necesitan inspeccionar y transferir datos de almacenamiento web de forma rápida durante el desarrollo y QA.

En lugar de abrir DevTools → Application → Storage cada vez, con un solo clic tienes acceso completo a todas las keys del sitio activo, puedes copiar todo como JSON y pegarlo en otro entorno en segundos.

---

## ✨ Características

- 🗂 **Vista dual** — cambia entre `LocalStorage` y `SessionStorage` con un click
- 🔍 **Filtro en tiempo real** — busca por key o por value al instante
- 📋 **Copiar JSON** — exporta todas las keys al portapapeles con un solo botón
- 📥 **Pegar JSON** — importa keys directamente desde el portapapeles, sin pasos extra
- 🗑 **Limpiar todo** — elimina todo el storage del sitio activo con confirmación
- 🔒 **Sin backend** — todo corre localmente en el navegador, cero datos enviados a servidores externos
- ⚡ **Manifest V3** — compatible con las últimas políticas de seguridad de Chrome

---

## 📸 Preview

| Vista principal | Copiado exitoso |
|---|---|
| ![Main view](docs/preview-main.png) | ![Copy success](docs/preview-copy.png) |


## 🚀 Instalación

Esta extensión aún no está publicada en la Chrome Web Store. Para usarla en modo desarrollador:

1. **Clona el repositorio**
   ```bash
   git clone https://github.com/dahenacode/dahenacode-storage-manager.git
   ```

2. **Abre Chrome** y ve a `chrome://extensions`

3. **Activa el Modo desarrollador** (toggle en la esquina superior derecha)

4. Haz clic en **"Cargar descomprimida"** y selecciona la carpeta del proyecto

5. El icono aparecerá en tu barra de herramientas. ¡Listo! 🎉

---

## 🛠 Cómo usar

### Visualizar storage
1. Navega al sitio web que quieres inspeccionar
2. Haz clic en el icono de la extensión
3. Usa las pestañas **LocalStorage** / **SessionStorage** para alternar
4. Haz clic en **Cargar** si los datos no aparecen automáticamente

### Transferir datos entre entornos
1. En el entorno **origen**, haz clic en **Copiar JSON** — el JSON queda en tu portapapeles
2. Abre el entorno **destino** en otra pestaña
3. Haz clic en la extensión y presiona **Pegar JSON** — las keys se importan automáticamente
4. Aparece un toast de confirmación con el número de keys aplicadas ✓

### Buscar una key específica
- Escribe en el campo de búsqueda para filtrar por key o por value en tiempo real

---

## 🏗 Estructura del proyecto

```
dahenacode-storage-manager/
├── manifest.json               # Configuración de la extensión (MV3)
├── popup.html                  # UI del popup
├── popup.css                   # Estilos
├── popup.js                    # Lógica principal
└── logo_storage_extension.png  # Icono de la extensión
```

---

## 🔐 Permisos requeridos

| Permiso | Motivo |
|---|---|
| `activeTab` | Acceder al storage de la pestaña activa |
| `scripting` | Ejecutar scripts para leer/escribir el storage en la página |
| `clipboardRead` | Leer el portapapeles al presionar "Pegar JSON" |

> **Privacidad:** Ningún dato sale de tu máquina. No hay tracking, analytics ni llamadas a APIs externas.

---

## 🧱 Stack técnico

- **Vanilla JavaScript (ES2020+)** — sin frameworks, sin dependencias
- **CSS moderno** — custom properties, flexbox, grid, animaciones
- **Chrome Extensions API** — Manifest V3, `chrome.scripting`, `chrome.tabs`
- **Clipboard API** — lectura/escritura del portapapeles nativa del navegador

---

## 🗺 Roadmap

- [ ] Edición inline de valores individuales
- [ ] Exportar a archivo `.json`
- [ ] Importar desde archivo `.json`
- [ ] Soporte para `IndexedDB`
- [ ] Publicación en Chrome Web Store

---

## 📄 Licencia

Distribuido bajo la licencia **MIT**. Consulta el archivo `LICENSE` para más detalles.

---

<div align="center">

  Hecho con ☕ por **[Herrera Edgar](https://dahenacode.com)**

  [![Website](https://img.shields.io/badge/🌐-dahenacode.com-orange?style=flat-square)](https://dahenacode.com)
  [![LinkedIn](https://img.shields.io/badge/LinkedIn-Herrera%20Edgar-blue?style=flat-square&logo=linkedin)](https://linkedin.com/in/herreraedgar)

  *Si te fue útil, dale una ⭐ al repo — ayuda mucho.*

</div>
