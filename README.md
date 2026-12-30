# Quiebras Ahora — Sitio Web Oficial

Sitio web corporativo de **Quiebras Ahora**, un bufete de abogados **especialistas en derecho de quiebras en Puerto Rico** con más de **33 años de experiencia** brindando asesoría legal, defensa y soluciones financieras reales a individuos, familias y negocios.

## Contexto del Negocio

- **Especialidad principal:** Derecho de quiebras, defensa legal financiera, liquidación de deudas (Capítulo 7) y reorganización de deudas (Capítulo 13) en Puerto Rico.
- **Abogados del bufete:**
  - **Lcdo. Ángel M. Egozcue, CPA**
  - **Lcda. Ada N. Henriquez**
- **Propuesta de valor:**
  - Más de 33 años de trayectoria y excelente *track record* en el tribunal de quiebras.
  - Miles de clientes representados exitosamente.
  - **Consulta inicial gratuita y sin compromiso.**
  - Ética y transparencia total: analizamos cada caso y, si la quiebra no es la mejor opción para el cliente, no se la recomendamos.
- **Servicios clave:**
  - **Liquidación de deudas:** Eliminación de deudas no hipotecarias para recuperar estabilidad y volver a calificar para hogar o vehículo.
  - **Reorganización de deudas:** Reestructuración de compromisos financieros en planes de pago manejables para proteger el hogar, el auto y la tranquilidad familiar.
- **Sedes en Puerto Rico:**
  - **Área Metro (San Juan):** Av. San Patricio 785, San Juan — `(787) 781-5635`
  - **Bayamón:** Urb. Riverview, Calle 25 DD16 — `(787) 787-4747`
  - **Caguas:** Urb. Santa Juana, Calle 19 # R — `(787) 746-5266`
  - Presencia y atención también en **Arecibo**.
- **Línea directa y WhatsApp:** `+1 (787) 634-5208`
- **Horarios:** Lunes a Viernes `8:00 AM - 5:00 PM` · Sábados `8:00 AM - 12:00 PM` · Domingos cerrado.

## Identidad Visual y Tono

- **Tono de comunicación:** Claro, cercano, empático y de alta autoridad legal (español orientado a clientes en Puerto Rico).
- **Dirección visual:** Estética editorial moderna y sobria que transmite confianza y serenidad en momentos financieros clave.
- **Paleta de colores:** Negro profundo / carbón (`#0a0a0a` – `#1a1a1a`), blanco puro (`#ffffff`), grises neutros y rojo corporativo (`#cc0000` / `#990000`).
- **Tipografía:** `Montserrat` (Google Fonts).

## Stack Tecnológico

- **Framework:** [Astro 5](https://astro.build/) + [React 19](https://react.dev/)
- **Estilos:** [Tailwind CSS v4](https://tailwindcss.com/) + componentes `shadcn/ui`
- **Iconografía:** `lucide-react`, `@lucide/astro` y `react-icons`
- **Animaciones:** `motion`

## Estructura del Proyecto

```text
/
├── public/
│   └── images/                  # Logo corporativo e imágenes del hero
├── src/
│   ├── components/
│   │   ├── Hero.astro           # Sección principal (Hero editorial)
│   │   ├── AboutUs.astro        # Presentación de los abogados del bufete
│   │   ├── footer.astro         # Pie de página con mapa, horarios y contacto
│   │   ├── secundary/           # Header, Servicios, Testimonios, Blog, Contacto, Oficinas y WhatsApp
│   │   └── ui/                  # Componentes base (Button, Card, Carousel, Sheet)
│   ├── data/
│   │   └── blog.ts              # Artículos y guías educativas sobre quiebras
│   ├── layouts/
│   │   └── Layout.astro         # Layout principal del sitio
│   ├── pages/
│   │   ├── index.astro          # Directorio rápido de oficinas y orientación gratuita
│   │   ├── home.astro           # Página principal completa del bufete (Hero + secciones)
│   │   └── blog/                # Listado y detalle de artículos del blog
│   └── styles/
│       └── global.css           # Configuración de Tailwind y tokens de diseño
└── package.json
```

## Comandos de Desarrollo

| Comando           | Acción                                              |
| :---------------- | :-------------------------------------------------- |
| `npm install`     | Instala las dependencias del proyecto               |
| `npm run dev`     | Inicia el servidor local en `http://localhost:4321` |
| `npm run build`   | Genera la versión de producción en `./dist/`        |
| `npm run preview` | Previsualiza el build de producción localmente      |
