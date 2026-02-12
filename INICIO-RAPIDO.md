# 🚀 INICIO RÁPIDO - DEMO

## ¿Qué se ha configurado?

Tu proyecto ha sido completamente convertido en una **DEMO FUNCIONAL** lista para mostrar a clientes.

## ⚡ Ejecutar la Demo AHORA

```bash
npm run start:demo
```

Abre tu navegador en: **http://localhost:4200**

## 🔐 Credenciales

### Usuario Normal
- **Email:** `demo@usuario.com`
- **Password:** `demo123`

### Usuario Admin
- **Email:** `admin@demo.com`
- **Password:** `admin123`

## ✨ Características de la Demo

✅ **Sin backend** - Todo funciona en el navegador  
✅ **Datos precargados** - 8 contactos, 3 grupos, 3 mensajes, 2 programados  
✅ **Banner visible** - Indica claramente que es DEMO  
✅ **Login mejorado** - Muestra credenciales en pantalla  
✅ **Totalmente funcional** - Enviar SMS, gestionar contactos, reportes, etc.  

## 📂 Archivos Creados

### 1. Environment Demo
- `src/environments/environment.demo.ts` - Configuración de demo

### 2. Servicios
- `src/app/services/demo-data.service.ts` - Datos de demostración
- `src/app/services/demo.interceptor.ts` - Interceptor HTTP

### 3. Componentes
- `src/app/demo-banner/demo-banner.component.ts` - Banner superior

### 4. Configuración
- `angular.json` - Configuración de build demo
- `package.json` - Scripts npm actualizados

### 5. Documentación
- `README-DEMO.md` - Documentación completa
- `GUIA-PRESENTACION.md` - Script de presentación a clientes
- `INICIO-RAPIDO.md` - Este archivo

## 🎯 Scripts Disponibles

```bash
# Modo DEMO (sin backend)
npm run start:demo       # Desarrollo
npm run build:demo       # Build producción

# Modo NORMAL (requiere backend)
npm start                # Desarrollo
npm run build:prod       # Build producción
```

## 📋 ¿Qué incluye la demo?

### Usuarios (2)
- demo@usuario.com - Usuario normal con 500 créditos
- admin@demo.com - Administrador con 10,000 créditos

### Contactos (8)
- Juan Pérez, María García, Carlos López...
- Organizados en 3 grupos

### Mensajes (3)
- Promocionales, transaccionales y recordatorios
- Con estadísticas de entrega

### Mensajes Programados (2)
- Ofertas futuras
- Recordatorios automáticos

### Planes (3)
- Básico: €10/mes - 100 SMS
- Profesional: €45/mes - 500 SMS
- Empresarial: €150/mes - 2000 SMS

### Transacciones (3)
- Compras y uso de créditos
- Historial completo

### Estadísticas
- 45 enviados, 42 entregados, 3 fallidos
- Gráficas de últimos 7 días

## 🎬 Para Presentar a Clientes

1. **Leer primero:** `GUIA-PRESENTACION.md`
2. **Ejecutar:** `npm run start:demo`
3. **Verificar:** Banner demo visible
4. **Login:** Usar credenciales demo
5. **Demostrar:** Seguir el script de 12 minutos

## 🔄 Cambiar entre modos

### Activar DEMO
```bash
npm run start:demo
```

### Activar PRODUCCIÓN
```bash
npm start  # Requiere backend real
```

## 📦 Build para Distribución

```bash
# Build optimizado de DEMO
npm run build:demo

# Los archivos estarán en: dist/config-practice
```

### Desplegar en:
- **Netlify:** `netlify deploy --dir=dist/config-practice`
- **Vercel:** `vercel --prod`
- **GitHub Pages:** Copiar carpeta dist
- **Servidor Web:** Subir contenido de dist

## ⚠️ Importante

### La demo NO incluye:
- ❌ Persistencia de datos (se pierde al recargar)
- ❌ Envío real de SMS
- ❌ Procesamiento de pagos reales
- ❌ Conexión a backend

### La demo SÍ incluye:
- ✅ Todas las vistas y funcionalidades
- ✅ Simulación realista con delays
- ✅ Datos de ejemplo completos
- ✅ Experiencia de usuario completa
- ✅ Validaciones y mensajes de error
- ✅ Reportes y estadísticas visuales

## 🐛 Solución de Problemas

### La demo no inicia
```bash
# Reinstalar dependencias
rm -rf node_modules package-lock.json
npm install
npm run start:demo
```

### No se ven las credenciales
- Verificar que el banner morado sea visible
- Verificar que estás en http://localhost:4200
- Refrescar la página (Ctrl + F5)

### No funciona el login
- Usar exactamente: `demo@usuario.com` / `demo123`
- Verificar que no haya espacios extras
- Probar con la otra cuenta: `admin@demo.com` / `admin123`

### El banner no aparece
- Verificar que `environment.demo.ts` tenga `demo: true`
- Verificar que estés usando `npm run start:demo`

## 📞 Siguiente Paso

**¿Listo para presentar?**
👉 Lee la `GUIA-PRESENTACION.md` para un script detallado de 12 minutos.

**¿Necesitas más info?**
👉 Lee el `README-DEMO.md` completo.

---

## 🎉 ¡Demo Lista!

Tu aplicación está completamente configurada como DEMO.  
Simplemente ejecuta:

```bash
npm run start:demo
```

Y tendrás una versión funcional lista para impresionar a tus clientes! 🚀

---

**Creado:** Febrero 2026  
**Versión Demo:** 1.0.0
