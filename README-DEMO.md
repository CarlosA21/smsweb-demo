# SMS Web Application - MODO DEMO

![Demo Mode](https://img.shields.io/badge/Version-Demo-purple?style=for-the-badge)
![Angular](https://img.shields.io/badge/Angular-15-red?style=for-the-badge&logo=angular)
![License](https://img.shields.io/badge/License-Demo-blue?style=for-the-badge)

## 🎯 Descripción

Esta es una **versión de demostración** completa y funcional de la SMS Web Application, diseñada para mostrar a clientes potenciales todas las capacidades de la plataforma sin necesidad de un backend real.

## ✨ Características de la Demo

- ✅ **Sin backend requerido** - Funciona completamente en el navegador
- ✅ **Datos de demostración precargados** - Usuarios, contactos, mensajes y transacciones
- ✅ **Simulación realista** - Delays de red y respuestas simuladas
- ✅ **Banner informativo** - Indica claramente que es una versión demo
- ✅ **Credenciales predefinidas** - Acceso inmediato sin registro
- ✅ **Funcionalidad completa** - Todas las características visibles y demostrables

## 🚀 Inicio Rápido

### Prerrequisitos

- Node.js 16.x o superior
- Angular CLI 15.x
- npm o yarn

### Instalación

\`\`\`bash
# Clonar el repositorio
cd smsweb-Copy

# Instalar dependencias
npm install

# Ejecutar en modo DEMO
npm run start:demo
\`\`\`

La aplicación estará disponible en `http://localhost:4200`

### Scripts Disponibles

\`\`\`bash
npm run start:demo     # Ejecuta la aplicación en modo demo
npm run build:demo     # Construye la aplicación para demo
npm run start          # Modo desarrollo (requiere backend)
npm run build:prod     # Build de producción (requiere backend)
\`\`\`

## 🔐 Credenciales de Demo

### Usuario Normal
- **Email:** demo@usuario.com
- **Contraseña:** demo123
- **Rol:** Usuario
- **Créditos:** 500 SMS

### Usuario Administrador
- **Email:** admin@demo.com
- **Contraseña:** admin123
- **Rol:** Administrador
- **Créditos:** 10,000 SMS

## 📋 Datos de Demostración Incluidos

La demo incluye datos precargados para una experiencia completa:

### Contactos (8)
- Juan Pérez (+34611222333)
- María García (+34622333444)
- Carlos López (+34633444555)
- Ana Martínez (+34644555666)
- Y 4 más...

### Grupos (3)
- Clientes VIP (4 contactos)
- Prospectos (3 contactos)
- Equipo (1 contacto)

### Mensajes Enviados (3)
- Mensajes promocionales
- Notificaciones transaccionales
- Recordatorios

### Mensajes Programados (2)
- Ofertas futuras
- Recordatorios de reuniones

### Planes Disponibles (3)
- Plan Básico - 100 SMS - €10/mes
- Plan Profesional - 500 SMS - €45/mes
- Plan Empresarial - 2,000 SMS - €150/mes

### Transacciones (3)
- Compras de planes
- Uso de créditos
- Historial completo

### Estadísticas
- Total enviados: 45
- Total entregados: 42
- Créditos usados: 48
- Créditos restantes: 452
- Gráficas de los últimos 7 días

## 🎨 Funcionalidades Demostrables

### Para Usuarios
- ✉️ **Envío de SMS** - Individual y masivo
- 📱 **Gestión de Contactos** - Crear, editar, eliminar
- 👥 **Grupos de Contactos** - Organización y segmentación
- 📅 **Mensajes Programados** - Envíos diferidos
- 💳 **Compra de Planes** - Checkout simulado
- 📊 **Reportes y Estadísticas** - Visualización de datos
- 👤 **Perfil de Usuario** - Gestión de datos personales
- 💰 **Gestión de Créditos** - Visualización y recarga

### Para Administradores
- 👥 **Gestión de Usuarios** - Ver y administrar usuarios
- 📦 **Gestión de Planes** - Crear y editar planes
- 💵 **Transacciones** - Ver historial completo
- 📨 **Mensajes del Sistema** - Administración de mensajes
- ✅ **Validación KYC** - Revisar documentación

## 🔧 Arquitectura de la Demo

### Interceptor HTTP
El `DemoInterceptor` captura todas las peticiones HTTP y las responde con datos simulados:
- Simula delays de red (200-500ms)
- Retorna datos del `DemoDataService`
- Maneja autenticación sin backend
- Simula errores cuando es apropiado

### Servicio de Datos
`DemoDataService` almacena todos los datos en memoria:
- Usuarios predefinidos
- Contactos y grupos
- Mensajes y transacciones
- Estadísticas y reportes
- Métodos CRUD simulados

### Banner de Demo
Componente visual que indica el modo demo:
- Aparece en la parte superior
- Muestra credenciales de acceso
- Es ocultable por el usuario
- Ajusta el layout automáticamente

## 📦 Construcción para Distribución

### Build Optimizado
\`\`\`bash
npm run build:demo
\`\`\`

Genera una versión optimizada en `/dist` lista para:
- Hosting estático (Netlify, Vercel, GitHub Pages)
- Despliegue en servidor web
- Distribución a clientes
- Presentaciones offline

### Despliegue Recomendado

#### Netlify (Recomendado)
\`\`\`bash
# Instalar Netlify CLI
npm install -g netlify-cli

# Desplegar
cd dist/config-practice
netlify deploy --prod
\`\`\`

#### GitHub Pages
\`\`\`bash
# Build
npm run build:demo -- --base-href=/nombre-repo/

# Desplegar en gh-pages branch
npx angular-cli-ghpages --dir=dist/config-practice
\`\`\`

#### Servidor Web Estático
Simplemente copia el contenido de `/dist/config-practice` a tu servidor.

## 🎯 Casos de Uso

### Para Ventas
- Demostrar características sin setup
- Presentaciones a clientes
- Pruebas de concepto rápidas
- Validación de requerimientos

### Para Marketing
- Videos demostrativos
- Capturas de pantalla
- Tours guiados
- Material promocional

### Para Testing
- Pruebas de UI/UX
- Validación de flujos
- Feedback de usuarios
- Detección de bugs visuales

## ⚠️ Limitaciones de la Demo

- **No persiste datos** - Los cambios se pierden al recargar
- **Sin backend real** - No envía SMS reales
- **Sin pagos reales** - Checkout simulado
- **Datos en memoria** - Limitado por RAM del navegador
- **Sin autenticación real** - Tokens simulados

## 🔄 Cambio entre Modos

Para cambiar de modo demo a producción:

1. Modifica `environment.ts`:
   \`\`\`typescript
   export const environment = {
     production: false,
     demo: false,  // Cambiar a false
     apiUrl: 'https://api.real-backend.com/api'
   };
   \`\`\`

2. O ejecuta con configuración diferente:
   \`\`\`bash
   npm start           # Modo desarrollo
   npm run build:prod  # Modo producción
   \`\`\`

## 📚 Documentación Adicional

- [Backend Configuration](backend-config-example.md) - Configuración del backend real
- [Deploy Guide](DEPLOY-GUIDE.md) - Guía de despliegue completa
- [Angular Documentation](https://angular.io/docs) - Documentación de Angular

## 🤝 Soporte

Para consultas sobre la demo:
- **Email:** support@smsweb.demo
- **Demo URL:** https://demo.smsweb.app
- **Documentación:** https://docs.smsweb.app

## 📄 Licencia

Esta es una versión de demostración. Todos los derechos reservados.

---

**Nota:** Esta es una versión de demostración completa. Para la versión de producción con backend real, contacte al equipo de desarrollo.

---

## 🎬 Video Tutorial

### Cómo Presentar la Demo a Clientes

1. **Inicio** (30 seg)
   - Abrir la aplicación
   - Mostrar el banner de demo
   - Explicar que no requiere instalación

2. **Login** (1 min)
   - Usar credenciales de demo
   - Mostrar la pantalla principal
   - Resaltar el dashboard

3. **Envío de SMS** (2 min)
   - Seleccionar contactos
   - Escribir mensaje
   - Simular envío
   - Mostrar confirmación

4. **Contactos y Grupos** (2 min)
   - Navegar a contactos
   - Crear nuevo contacto
   - Crear grupo
   - Importar contactos (demo)

5. **Mensajes Programados** (1 min)
   - Programar mensaje
   - Mostrar lista de programados
   - Explicar funcionalidad

6. **Reportes** (2 min)
   - Mostrar estadísticas
   - Gráficas de envío
   - Historial de mensajes

7. **Compra de Créditos** (1 min)
   - Navegar a planes
   - Simular compra
   - Mostrar confirmación

8. **Panel Admin** (2 min)
   - Login como admin
   - Gestión de usuarios
   - Ver transacciones

**Duración Total:** ~12 minutos

---

## ✅ Checklist para Demostraciones

Antes de presentar a un cliente:

- [ ] Verificar que la demo esté corriendo
- [ ] Probar login con ambas credenciales
- [ ] Verificar que el banner de demo sea visible
- [ ] Revisar que los datos estén cargados
- [ ] Preparar script de presentación
- [ ] Tener casos de uso específicos listos
- [ ] Preparar respuestas a preguntas frecuentes
- [ ] Tener disponible información de pricing real
- [ ] URL de contacto o formulario listo

---

¡La demo está lista para impresionar a tus clientes! 🚀
