import { Chunk } from "../types/common.types.js";

/** Corpus inventado de Vitalcore Nutrición Deportiva (un documento = un chunk). */
export const CORPUS: Chunk[] = [
  {
    id: "doc-01",
    title: "Quiénes somos: Vitalcore Nutrición Deportiva",
    source: "web/sobre-nosotros",
    date: "2025-01-15",
    text: "Vitalcore Nutrición Deportiva es una tienda online de suplementos para deportistas fundada en 2019 en Zaragoza. Vendemos proteínas, creatinas, pre-entrenos, aminoácidos y vitaminas, siempre de marca propia o de proveedores auditados. Nuestro equipo de atención al cliente responde de lunes a viernes de 9:00 a 18:00 en hola@vitalcore.example.",
  },
  {
    id: "doc-02",
    title: "Catálogo: proteínas y creatinas",
    source: "catalogo/2025-q1",
    date: "2025-02-01",
    text: "Gama de proteínas: IronWhey Isolate (bote de 1 kg, 29,90 EUR, sabores chocolate y vainilla) y VeganPower (bote de 900 g, 27,50 EUR, proteína de guisante y arroz). Gama de creatinas: Kreator Mono 500 (500 g de creatina monohidrato, 19,90 EUR). Las proteínas IronWhey las suministra el proveedor Nutrilab Iberia. La creatina Kreator Mono 500 la suministra el proveedor Laboratorios Aldemar.",
  },
  {
    id: "doc-03",
    title: "Ficha de proveedor: Laboratorios Aldemar",
    source: "proveedores/aldemar",
    date: "2024-11-20",
    text: "Laboratorios Aldemar es el proveedor de nuestras creatinas desde 2021. Todos los productos que nos entrega se envasan y controlan en su Planta Norte, la única planta del grupo con certificación de calidad Informed Sport. Cada lote sale de fábrica con un código que empieza por AN-. Las incidencias de calidad se gestionan directamente con el responsable de la Planta Norte.",
  },
  {
    id: "doc-04",
    title: "Planta Norte de Aldemar: instalaciones y capacidad",
    source: "proveedores/aldemar-planta-norte",
    date: "2024-11-25",
    text: "La Planta Norte está situada en Vitoria-Gasteiz, en el polígono industrial de Jundiz. Cuenta con 4.200 m2 de producción y un laboratorio propio de análisis de pureza. Produce hasta 60 toneladas de suplementos al mes y abastece a clientes de España, Portugal y Francia.",
  },
  {
    id: "doc-05",
    title: "Política de desistimiento y reembolso",
    source: "legal/desistimiento",
    date: "2025-01-10",
    text: "El consumidor dispone de un plazo de desistimiento de 30 días naturales desde la recepción del pedido para solicitar la resolución del contrato y la restitución del importe abonado. Para ser admitido, el producto debe conservar el precinto de seguridad intacto. La restitución se efectuará por el mismo medio de pago empleado en la compra en un plazo máximo de 10 días hábiles desde la recepción de la mercancía devuelta. Los costes de devolución correrán a cargo del consumidor salvo producto defectuoso.",
  },
  {
    id: "doc-06",
    title: "Envíos y plazos de entrega",
    source: "web/envios",
    date: "2025-01-20",
    text: "Enviamos con transportista urgente a toda la España peninsular en 24-48 horas laborables. Los pedidos superiores a 49 EUR tienen envío gratuito; por debajo, el envío cuesta 3,95 EUR. Los pedidos hechos antes de las 14:00 salen el mismo día. Para Baleares y Canarias el plazo es de 3 a 5 días laborables y el coste es de 7,50 EUR.",
  },
  {
    id: "doc-07",
    title: "Programa de fidelización Vitalcore Club",
    source: "web/club",
    date: "2025-03-05",
    text: "El Vitalcore Club es gratuito. Por cada euro gastado se acumula un punto, y cada 500 puntos se canjean por un cupón de 10 EUR. Al llegar a 2.000 puntos en un año se pasa al nivel Plata, con un 5% de descuento permanente y acceso anticipado a lanzamientos. Los puntos caducan a los 12 meses de su obtención.",
  },
  {
    id: "doc-08",
    title: "Guía de uso de la creatina Kreator Mono 500",
    source: "guias/creatina-kreator",
    date: "2025-02-12",
    text: "La dosis recomendada de Kreator Mono 500 es de 3 a 5 g diarios (una cucharada rasa), todos los días, también los de descanso. No es necesaria una fase de carga. Se disuelve en agua o zumo y conviene beber abundante líquido durante el día. No está indicada para menores de 18 años ni para embarazadas, y las personas con problemas renales deben consultar antes a su médico.",
  },
  {
    id: "doc-09",
    title: "Información de alérgenos y seguridad alimentaria",
    source: "legal/alergenos",
    date: "2025-01-30",
    text: "IronWhey Isolate contiene leche y puede contener trazas de soja. VeganPower no contiene lácteos ni gluten pero se elabora en una instalación que manipula frutos secos. Kreator Mono 500 no contiene alérgenos de declaración obligatoria. Conserve todos los botes en un lugar fresco y seco, y consúmalos dentro de los 60 días siguientes a su apertura.",
  },
  {
    id: "doc-10",
    title: "Garantía de calidad y gestión de lotes defectuosos",
    source: "legal/garantia-calidad",
    date: "2025-02-18",
    text: "Si un producto llega en mal estado, con el precinto roto o con un sabor u olor anómalo, Vitalcore lo repone sin coste y sin necesidad de devolver el bote. Basta con enviar una foto del bote y del código de lote a calidad@vitalcore.example en un plazo de 15 días desde la recepción. Si se confirma un defecto de lote, se retiran todas las unidades afectadas y se avisa a los clientes que las compraron.",
  },
  {
    id: "doc-11",
    title: "Política de desistimiento y reembolso",
    source: "legal/desistimiento",
    date: "2026-02-01",
    text: "A partir del 1 de febrero de 2026, el consumidor dispone de un plazo de desistimiento de 14 días naturales desde la recepción del pedido para solicitar la resolución del contrato y la restitución del importe abonado. El producto debe conservar el precinto de seguridad intacto. La restitución se efectuará por el mismo medio de pago empleado en la compra en un plazo máximo de 5 días hábiles desde la recepción de la mercancía devuelta. Los costes de devolución serán asumidos por Vitalcore en pedidos superiores a 40 EUR; por debajo de ese importe correrán a cargo del consumidor salvo producto defectuoso. Esta versión sustituye a la anterior.",
  },
];
