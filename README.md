# Camarón Viviendas

Portal inmobiliario en **PHP y MySQL**: catálogo público con buscador y fichas de cada vivienda, más un panel privado para que los agentes publiquen, editen y eliminen viviendas con sus fotos.

![Página de inicio con el buscador](docs/inicio.png)

| Ficha de vivienda | Panel de administración |
| --- | --- |
| ![Ficha](docs/ficha.png) | ![Panel](docs/panel.png) |

## Características

**Parte pública**
- Buscador por localidad, tipo de vivienda, rango de precio y número de habitaciones, con ordenación por precio, superficie o novedad. Los filtros van en la URL, así que una búsqueda se puede compartir.
- Tarjetas con foto, precio y datos clave; ficha detallada con galería, precio por m² y características.
- Diseño propio y adaptable a móvil.

**Panel de agentes** (`/admin`)
- Inicio de sesión contra la base de datos con contraseñas cifradas (`password_hash` / `password_verify`) y regeneración del ID de sesión.
- Alta, edición y borrado de viviendas con validación en el servidor.
- Subida de varias fotos por vivienda, comprobando el tipo real del archivo y guardándolo con un nombre aleatorio.
- Estadísticas rápidas: viviendas publicadas, precio medio y localidades.

## Seguridad

- Todas las consultas usan **sentencias preparadas con PDO**: nada de lo que escribe el usuario se concatena en el SQL.
- Toda la salida se escapa con `htmlspecialchars` para evitar XSS.
- Los formularios del panel llevan **token CSRF**.
- El usuario de la base de datos solo tiene permisos `SELECT, INSERT, UPDATE, DELETE` sobre su propia base.

## Base de datos

Tres tablas: `viviendas`, `imagenes` (relacionada con clave ajena y `ON DELETE CASCADE`) y `administradores`. El script [`database/schema.sql`](database/schema.sql) crea todo e incluye 10 viviendas de ejemplo.

## Tecnologías

PHP 8 · MySQL / MariaDB · PDO · HTML · CSS · JavaScript

## Cómo ejecutarlo

Requisitos: PHP 8.1+ con `pdo_mysql` y `fileinfo`, y MySQL o MariaDB (sirve XAMPP).

```bash
git clone https://github.com/Ramizzz8/camaron-viviendas.git
cd camaron-viviendas
mysql -u root -p < database/schema.sql
php -S localhost:8000
```

Abre <http://localhost:8000>. Para entrar al panel usa **admin / camaron2026**.

Los datos de conexión están en [`includes/config.php`](includes/config.php) y se pueden cambiar con las variables de entorno `CAMARON_DB_HOST`, `CAMARON_DB_NAME`, `CAMARON_DB_USER` y `CAMARON_DB_PASS`.

## Autor

**Andrés Ramírez** — [GitHub](https://github.com/Ramizzz8) · [LinkedIn](https://www.linkedin.com/in/andr%C3%A9s-ram%C3%ADrez-011936349/)
