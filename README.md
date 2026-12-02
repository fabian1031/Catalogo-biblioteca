# El refugio de papel - Catálogo virtual de libros

Aplicación web de una sola página (SPA) de la librería **El refugio de papel**, desarrollada como proyecto **PoliShop**. Permite explorar un catálogo de libros, buscar y filtrar, ver la ficha de cada título, comprar directamente o armar un carrito de compras. Funciona completamente en el navegador, sin backend: los libros se leen de un archivo JSON y el estado (usuarios, sesión, carrito y stock) se guarda en `localStorage`.

Proyecto de la asignatura **Desarrollo de Software en Equipo**, desarrollado bajo el marco TSPi.
Facultad de Ingeniería, Diseño e Innovación - Institución Universitaria Politécnico Grancolombiano.

## Equipo

| Integrante | Rol TSP |
|---|---|
| Carlos Andrés Cadena Padilla | Team Leader / Planning Manager |
| Fabián Beltrán Vargas | Development Manager / Support Manager |
| Andrés Mauricio Castillo Silva | Quality / Process Manager |

Tutora: Margarita Avellaneda Vargas.

## Funcionalidades

| Módulo | Qué hace | Requerimiento |
|---|---|---|
| Registro e inicio de sesión | Crea cuentas (nombre, correo y contraseña) y autentica usuarios. La sesión queda guardada en el navegador. | RF-01 |
| Catálogo | Muestra 20 libros en 5 categorías, con portada, título, autor, categoría, precio en COP y stock. | RF-02 |
| Búsqueda básica | Filtra por título mientras se escribe, sin distinguir mayúsculas ni tildes. | RF-03 |
| Búsqueda avanzada | Filtra por categoría, autor, editorial, año y precio máximo, combinando todos los filtros con AND. | RF-04 |
| Detalle del artículo | Ficha con ISBN, editorial, año, stock, sinopsis y precio. Al hacer clic en la portada se amplía. | RF-05 |
| Compra directa y carrito | Compra una cantidad (1 hasta el stock) o agrega al carrito. El carrito permite editar cantidades, quitar ítems y confirmar el pedido, descontando el stock. | RF-06 |

Reglas de negocio principales:

- Solo un usuario con sesión iniciada puede agregar al carrito, comprar o finalizar un pedido.
- No se puede comprar más unidades que el stock disponible.
- Un libro sin stock aparece como "Agotado" y no se puede comprar.
- El stock descontado y el carrito se conservan al recargar la página.

## Tecnologías

- HTML5, CSS3 y JavaScript (módulos ES), sin framework de JavaScript.
- [Bootstrap 5.3](https://getbootstrap.com/) y Bootstrap Icons, cargados por CDN.
- Tipografía Mulish, cargada desde Google Fonts.
- `localStorage` para la persistencia local.

## Estructura del proyecto

```
polishop-equipo-tsp/
├── index.html
├── README.md
├── css/
│   └── styles.css
├── js/
│   ├── app.js
│   ├── almacenamiento.js
│   ├── auth.js
│   ├── busqueda.js
│   ├── carrito.js
│   ├── catalogo.js
│   ├── detalle.js
│   └── utilidades.js
├── data/
│   └── libros.json
└── img/
    └── respaldo.png
```

| Archivo | Responsabilidad |
|---|---|
| `index.html` | Estructura de la página, modales y carga de scripts. |
| `css/styles.css` | Paleta de colores, tipografía y ajustes sobre Bootstrap. |
| `js/app.js` | Controlador de la SPA: estado en memoria, eventos y coordinación entre módulos. |
| `js/almacenamiento.js` | Único punto de acceso a `localStorage` (usuarios, sesión, carrito y stock). |
| `js/auth.js` | Registro, inicio y cierre de sesión, validaciones y hash de contraseña. |
| `js/busqueda.js` | Filtrado básico y avanzado, valores únicos para los filtros y paginación. |
| `js/carrito.js` | Lógica del carrito, compra directa y confirmación del pedido. |
| `js/catalogo.js` | Carga del JSON y renderizado de tarjetas, filtros y paginación. |
| `js/detalle.js` | Modal de detalle y ampliación de portada. |
| `js/utilidades.js` | Formato de precios, escape de HTML y manejo de modales. |
| `data/libros.json` | Fuente maestra de los 20 libros. |
| `img/respaldo.png` | Imagen local que se muestra si una portada no carga. |

## Cómo ejecutarlo

La aplicación usa módulos ES y `fetch()`, por lo que **no funciona abriendo `index.html` con doble clic**. Hay que servirla desde un servidor local.

**Opción 1: Live Server (VS Code)**

1. Instalar la extensión Live Server.
2. Clic derecho sobre `index.html` y elegir "Open with Live Server".

**Opción 2: Python**

```
cd polishop-equipo-tsp
python -m http.server 8000
```

Luego abrir `http://localhost:8000` en el navegador.

Requisitos:

- Navegador moderno (Chrome, Edge, Firefox o Safari actuales).
- Conexión a internet para cargar Bootstrap, Bootstrap Icons, la tipografía y las portadas.

## Datos del catálogo

Cada libro de `data/libros.json` tiene este esquema:

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | número | Identificador único |
| `titulo` | texto | Título del libro |
| `autor` | texto | Autor o autores |
| `editorial` | texto | Editorial |
| `anio` | número | Año de la edición |
| `categoria` | texto | Literatura, Ciencia y Tecnología, Negocios, Autoayuda o Novela |
| `isbn` | texto | ISBN |
| `precio` | número | Precio en pesos colombianos |
| `stock` | número | Unidades disponibles iniciales |
| `portada` | texto | URL o ruta de la imagen de portada |
| `sinopsis` | texto | Descripción del libro |

Para agregar o cambiar libros, se edita el archivo respetando este esquema y las cinco categorías, ya que los filtros comparan el texto exacto.

## Datos guardados en el navegador

| Clave | Contenido |
|---|---|
| `polishop_users_db` | Usuarios registrados (la contraseña se guarda como hash) |
| `polishop_user` | Sesión activa (nombre y correo) |
| `polishop_cart` | Carrito actual |
| `polishop_stock` | Stock actualizado después de las compras |

Para reiniciar la aplicación a su estado inicial, abrir la consola del navegador (F12) y ejecutar:

```
localStorage.clear()
```

y recargar la página.

## Prueba rápida

1. Abrir la aplicación y comprobar que aparecen los libros.
2. Escribir "habits" en el buscador: debe quedar un solo resultado.
3. Elegir una categoría en la barra de navegación para filtrar el catálogo.
4. Abrir "Búsqueda avanzada" y combinar categoría con precio máximo.
5. Abrir el detalle de un libro e intentar agregarlo al carrito sin sesión: debe pedir iniciar sesión.
6. Crear una cuenta, agregar libros al carrito, cambiar cantidades y finalizar la compra.
7. Recargar la página y verificar que el stock descontado se mantiene.

Un libro con stock bajo para probar la validación de cantidades es *Thinking, Fast and Slow* (1 unidad inicial).

## Limitaciones conocidas

- No hay pasarela de pago real ni envío físico de mercancía.
- Al no existir backend, los usuarios, el carrito y el stock son propios de cada navegador y se pierden si se borra el almacenamiento local.
- Hay un único carrito por navegador, compartido entre las cuentas que se usen en él.
- La contraseña se guarda con un hash SHA-256 en `localStorage`. Esto evita guardarla en texto plano, pero no ofrece seguridad real, porque el almacenamiento local puede leerse desde la consola.
- Las portadas se cargan desde Open Library por ISBN. Si una no está disponible, se usa `img/respaldo.png`.


