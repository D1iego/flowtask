# FlowTask

[**Abrir FlowTask en Vercel**](https://flowtask-lac.vercel.app/) · [Pruebas y compilación](https://github.com/D1iego/flowtask/actions/workflows/checks.yml)

FlowTask reúne las tareas, los plazos y el avance de varios proyectos en un panel personal. Está desarrollado con React, TypeScript, Tailwind CSS, Recharts, dnd-kit y Supabase.

Para probarlo sin registrarte, selecciona **Probar la demo**. Abre **Kanban**, mueve una tarjeta a **Completadas** y vuelve a **Resumen** para ver cómo cambian los indicadores.

El selector **EN / ES** está junto al botón de modo oscuro. FlowTask usa el idioma del navegador al inicio y recuerda tu elección en ese dispositivo. Los nombres de los proyectos y las tareas se conservan en su idioma original.

![Panel de FlowTask en modo oscuro](dashboard-dark.png)

## Vista general

El tablero Kanban permite mover tareas con el ratón o desde un selector accesible por teclado. La vista Projects muestra el progreso y permite transferir tareas sin perderlas. El calendario agrupa las entregas por día y aplica el mismo filtro de estado a la agenda y al mes.

![Calendario mensual](calendar.png)

## Ejecutar

Usa Node.js 22.12 o 24. Desde la carpeta del proyecto ejecuta

```sh
npm ci
npm run dev
```

Abre http://localhost:3000. Sin configuración puedes explorar la demo. Para habilitar cuentas en una copia del repositorio, configura la URL del proyecto y su clave publicable en .env. Para usar otra instancia copia .env.example a .env y aplica una sola vez la migración que está en supabase/migrations. Las variables VITE_ se incorporan al navegador. No uses una clave secret o service_role.

## Probar la aplicación

- Selecciona Try demo workspace para usar las 48 tareas de ejemplo sin una cuenta. La demo actualiza solo el almacenamiento local del navegador. Si hay tareas de la versión anterior, las recupera la primera vez que entras.
- Para una cuenta personal usa Create account con un correo del equipo de Supabase, confirma el enlace en el mismo navegador donde está abierta la app y entra con Sign in. El icono de salida está junto al avatar.
- Crea un proyecto con el signo + junto a My projects, crea una tarea y muévela en Kanban. También puedes elegir su estado con el teclado desde el selector de cada tarjeta. Recarga para verificar la persistencia.
- La demo guarda los cambios en este navegador. Los usuarios registrados pueden recuperar sus proyectos desde otro dispositivo.

## Enlaces de correo

La app solicita como destino la dirección desde la que se abre. Agrega la URL exacta con la barra final en Supabase → Authentication → URL Configuration → Redirect URLs. Si Supabase no la reconoce puede usar Site URL como alternativa. Mantén Site URL para la dirección estable. Solo admite vistas previas bajo tu control y quítalas al finalizar las pruebas.

Si el enlace ya se usó, intenta iniciar sesión. Si el correo sigue sin confirmar, pulsa Resend confirmation y utiliza el enlace más reciente. Para recuperar la contraseña, solicita otro enlace en Forgot password.

## Persistencia

La tabla flowtask_workspaces contiene una fila por usuario con sus listas de proyectos y tareas. Las políticas RLS limitan las lecturas y escrituras a su dueño. El primer cambio crea la fila y los siguientes comprueban la revisión anterior. Si otra pestaña guardó primero, recarga la última versión y vuelve a aplicar el cambio. La app espera confirmación de la base antes de mostrar una edición. No hay colaboración en tiempo real.

## Publicación

Ejecuta npm run build para generar dist. En el proveedor de hosting define las dos variables de .env antes de compilar. En Supabase Auth, URL Configuration, configura Site URL y las redirecciones permitidas para la dirección publicada. Para enviar correos de confirmación y recuperación a personas externas configura [SMTP](https://supabase.com/docs/guides/auth/auth-smtp). El correo predeterminado está restringido a integrantes del equipo.

## Estructura

- src/Access.tsx controla la sesión, el registro y la recuperación.
- src/cloud.ts separa la demo del almacenamiento en Supabase.
- src/App.tsx integra la navegación y los formularios de proyectos y tareas.
- src/Board.tsx y src/Overview.tsx implementan el tablero y los gráficos.

## Proyectos y temas

Desde Projects puedes buscar proyectos por estado, ordenarlos por avance o fecha y abrir un tablero filtrado. Usa el lápiz para cambiar un nombre. Para eliminar un proyecto con tareas selecciona el proyecto que las recibirá y confirma. El último proyecto se conserva para que siempre haya un destino. El botón de sol o luna cambia el tema de toda la app. Se usa el tema del sistema hasta que elijas uno.

Ejecuta `npm test` para validar la transferencia de tareas y `npm run build` para comprobar tipos y generar la versión de producción.

## Vercel

1. Usa la carpeta flowtask como raíz del proyecto. El archivo vercel.json configura Vite, el comando de compilación y la salida dist.
2. Copia VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY del archivo .env a Settings → Environment Variables en Vercel. Configúralas para Production y Preview antes de compilar. El archivo .env queda excluido del repositorio y de la subida. Si faltan las variables, la app solo ofrece la demo.
3. Desde esa carpeta, con tu sesión de Vercel, usa `npx vercel` para obtener una vista previa. Verifica la demo y el tema. Para publicar en producción usa `npx vercel --prod`.
4. En Supabase → Authentication → URL Configuration guarda la URL definitiva en Site URL. En Redirect URLs agrega la dirección exacta de la app con la barra final y http://localhost:3000/ si sigues desarrollando en local. Prueba la confirmación y la recuperación con un correo autorizado.
