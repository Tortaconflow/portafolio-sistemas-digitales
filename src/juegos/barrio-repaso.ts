/** El mismo dilema con otra cara: regresa la semana siguiente a quien no lo resolvió. Misma señal y mismas cartas. */
export interface Disfraz { says: string; options: [{ label: string; result: string }, { label: string; result: string }] }

export const DISFRACES: Record<string, Disfraz> = {
  menu: { says: "Ahora la IA va a contestar qué pan hay hoy. ¿Le digo algo más?", options: [
    { label: "Darle la lista de hoy y un ejemplo de respuesta", result: "Contesta lo que sí hay. Nadie llega por un pan que se acabó." },
    { label: "Pedirle que conteste completo y con entusiasmo", result: "Ofreció con mucho ánimo conchas que no había. Tres clientes se fueron molestos." }] },
  tarea: { says: "El chat me resumió un libro que no leí. ¿Expongo con eso?", options: [
    { label: "Revisar el resumen contra el libro", result: "Había un personaje inventado. Nico lo quitó antes de exponer." },
    { label: "Pedirle al chat que revise su propio resumen", result: "Dijo que todo estaba bien. Nico habló de un personaje que no existe." }] },
  horario: { says: "Todos me preguntan si ya está su bici. No paro de contestar.", options: [
    { label: "Aviso automático al terminar y salida a una persona", result: "Cada quien se entera solo. Las dudas raras le llegan a Beto." },
    { label: "Seguir avisando uno por uno", result: "Avisó a todos, pero dos bicis se quedaron a medias." }] },
  pleito: { says: "Dos puestos discuten por un lugar. ¿Que la IA decida de quién es?", options: [
    { label: "Reunirlos y escuchar a cada uno", result: "Uno solo necesitaba sombra. Se acomodaron los dos." },
    { label: "Escribir lo que dice cada uno y pedirle que decida", result: "El que perdió dijo que la IA ni estuvo ahí. Ahora discuten más fuerte." }] },
  planta: { says: "Una app dice que este hongo del jardín es comestible.", options: [
    { label: "No comerlo y preguntar a quien sabe", result: "Era uno que enferma. Ahora avisan antes de cortar." },
    { label: "Probar con otra app para comparar", result: "Las dos coincidieron y las dos fallaron. Hubo susto en el doctor." }] },
  fotos: { says: "Un juego para hacer avatares me pide entrar a mis contactos.", options: [
    { label: "Negarlo y subir solo una foto", result: "El avatar salió igual. Sus contactos siguen siendo suyos." },
    { label: "Aceptar y quitar el permiso después", result: "Cuando lo quitó, ya habían escrito a todos sus contactos." }] },
  ejercicios: { says: "Ahora necesito exámenes distintos para cada grupo.", options: [
    { label: "Describir cada grupo, dar un modelo y revisar", result: "Cada examen midió lo que habían visto. Nadie se quedó fuera." },
    { label: "Generar muchos y repartirlos al azar", result: "Un grupo recibió temas que nunca vio." }] },
  quejas: { says: "¿Que la IA conteste también las reseñas malas?", options: [
    { label: "Que las ordene, y que Beto responda", result: "Beto arregló un freno mal puesto. La reseña cambió." },
    { label: "Que responda todas con una disculpa amable", result: "Pidió perdón por algo grave y nadie llamó al cliente." }] },
  asamblea: { says: "Cambió la hora de la jornada de limpieza. Hay que avisar.", options: [
    { label: "Un aviso claro a la lista", result: "Todos llegaron a la nueva hora." },
    { label: "Ir a avisar casa por casa", result: "Tomó la tarde, pero nadie se quedó sin saber." }] },
  cartel: { says: "Quiero un volante para que no tiren basura en la playa.", options: [
    { label: "Mostrarle uno que funcione y pedir pocas palabras", result: "Se entiende de un vistazo. Hay menos basura." },
    { label: "Pedirle todo lo que se sabe sobre basura, bien vistoso", result: "Nadie terminó de leerlo. El volante acabó en la arena." }] },
  ensayo: { says: "La IA me escribió el discurso de la clausura. Suena increíble.", options: [
    { label: "Contar lo que él vivió y usar la IA para ordenarlo", result: "Habló sin leer y la gente lo sintió suyo." },
    { label: "Aprendérselo de memoria tal como salió", result: "Se le olvidó una línea y no supo cómo seguir." }] },
  pago: { says: "Un audio con la voz de mi sobrino pide dinero urgente.", options: [
    { label: "Colgar y llamarle a su número de siempre", result: "Su sobrino estaba en clase. El audio era falso." },
    { label: "Contestarle al audio y preguntar si es él", result: "La voz dijo que sí. El dinero se fue a un desconocido." }] },
};

/** Dos casos que no salen en la semana: uno antes de jugar y el otro al terminar. */
export interface Caso { says: string; options: [string, string]; porque: string }
export const CASOS: readonly [Caso, Caso] = [
  { says: "Un mensaje dice que tu paquete se devuelve hoy si no pagas en un enlace.", options: ["Revisar el envío en la página que ya conoces", "Abrir el enlace para ver cuánto piden"], porque: "Urgencia y un camino nuevo: confirma por donde ya conocías." },
  { says: "Un chat te dio la dosis de un jarabe para un niño.", options: ["Confirmar en la receta o con quien atiende en la farmacia", "Pedirle al chat que repita la cuenta paso a paso"], porque: "Cuando la salud depende de la respuesta, se comprueba fuera del chat." },
];
