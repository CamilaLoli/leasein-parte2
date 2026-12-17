# Leasein - Formulario de contacto

Sección de contacto hecha con HTML, CSS y JavaScript puro, pensada como un bloque personalizado que se puede insertar en Elementor. Los mensajes se guardan en MySQL mediante un backend simple en PHP.

**Demo:** https://leasein-contacto-reto.infinityfreeapp.com/

## Tecnologías

| Capa | Herramientas |
|---|---|
| Frontend | HTML5 - CSS3 - JavaScript (sin frameworks) |
| Backend | PHP 8 con PDO |
| Base de datos | MySQL |
| Despliegue | InfinityFree |

## Estructura

```
├── index.html           # formulario
├── styles.css           # estilos responsive
├── app.js               # validación, ayuda flotante y envío
├── guardar.php          # valida en el servidor y guarda en MySQL
├── schema.sql           # crea la tabla contactos
├── config.example.php   # plantilla de credenciales
└── .gitignore           # excluye config.php
```

## Funcionalidades

- Campos: Nombre, Email, Mensaje y botón **Enviar**.
- **Validación en el navegador:** nombre y mensaje obligatorios y email con formato válido. Los campos con error se resaltan en rojo con su mensaje, y el error se quita al corregirlo.
- Si todo está correcto, se muestra **«Gracias por contactarnos»** y el formulario se limpia.
- **Ayuda flotante:** al escribir en «Mensaje» aparece «No compartas datos sensibles».
- **Diseño responsive:** se adapta a desktop y mobile.
- **Guardado en MySQL:** el envío se hace con `fetch` a `guardar.php`, que responde en JSON.

## Decisiones

- **Validación también en el servidor:** `guardar.php` vuelve a validar los datos (campos vacíos, formato de email y largo máximo), porque la validación del navegador se puede saltar. Si algo falla, responde 422 con el error de cada campo.
- **Consultas preparadas con PDO** para evitar inyección SQL.
- **Errores controlados:** si la base de datos falla, el detalle se registra en el log del servidor y el usuario solo ve un mensaje amable.
- **Credenciales fuera del repositorio:** `config.php` está en `.gitignore`; en el repo solo se sube `config.example.php`.
- **Zona horaria:** la conexión usa la hora de Lima (`-05:00`) para que `fecha_envio` coincida con la hora local.
- **Pensado para Elementor:** todas las clases usan el prefijo `lsn-` y el JavaScript va encapsulado en una función que se ejecuta sola, para no chocar con los estilos ni los scripts del tema de WordPress.
- **SEO:** la página tiene `title`, `description` y etiquetas Open Graph, además de `noindex` por ser una demo. Al integrarla en WordPress, el `<head>` lo gestiona la página (por ejemplo, con Yoast), no el bloque.

## Tabla `contactos`

| Campo | Tipo |
|---|---|
| id | INT, autoincremental, clave primaria |
| nombre | VARCHAR(100) |
| email | VARCHAR(150) |
| mensaje | TEXT |
| fecha_envio | DATETIME |

## Levantar el proyecto en local

Requisitos: PHP 8 con `pdo_mysql` y un servidor MySQL.

1. Clona el repositorio:
   ```bash
   git clone https://github.com/CamilaLoli/leasein-parte2.git
   cd leasein-parte2
   ```
2. Crea una base de datos y ejecuta `schema.sql` (por ejemplo, desde phpMyAdmin o con `mysql -u USUARIO -p BASE < schema.sql`).
3. Copia la plantilla de credenciales y complétala:
   ```bash
   cp config.example.php config.php
   ```
4. Levanta el servidor integrado de PHP:
   ```bash
   php -S localhost:8080
   ```
5. Abre http://localhost:8080

## Despliegue

- Hosting en **InfinityFree**: los archivos van en la carpeta `htdocs` y la tabla se crea desde phpMyAdmin con `schema.sql`.
- `config.php` se sube solo al servidor, nunca al repositorio.
- InfinityFree no permite conexiones remotas a su MySQL, así que el guardado solo funciona con la versión desplegada (o con una base MySQL local).

## Cómo usarlo en Elementor

1. El contenido de `<section class="lsn-contacto">` va en un widget **HTML**.
2. `styles.css` va en el CSS personalizado de la página o del sitio.
3. `app.js` se carga como script del sitio.
4. `guardar.php` y `config.php` van en el servidor.

## Flujo de Git

- `main`: versión estable y desplegada.
- `develop`: integración.
- `feature/formulario` y `fix/zona-horaria`, unidas con `--no-ff`.
- Commits con Conventional Commits (`feat:`, `fix:`, `merge:`, `release:`).
