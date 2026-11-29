// Datos de la pantalla «Tu reporte en PDF»: vista previa y descarga con recompensa

const Etiquetastipoingreso = { fijo: 'Salario fijo', variable: 'Ingresos que cambian', mixto: 'Salario e ingresos variables' };

function Generarvaloresreporte(Calculo) {
  const Estadoactual = this.Estadocomponente;
  if (this.Pantalla !== 'app' || Estadoactual.Panel !== 'reporte') return { Esreporte: false };

  const Partes = [];
  const Primernombre = (Estadoactual.Nombre || '').trim().split(/\s+/)[0];
  if (Primernombre) Partes.push(Primernombre);
  Partes.push(Estadoactual.Ciudad || 'Bogotá');
  Partes.push(Etiquetastipoingreso[Estadoactual.Tipo] || 'Salario fijo');

  const Fechahoy = new Date().toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' }).replace(/\./g, '');
  const Volvertexto = this.Pestana === 'simulador' && Estadoactual.Simuladorpaso === 'result'
    ? 'Tu resultado' : (Nombrespestanas[this.Pestana] || 'Tu resultado');

  const Espro = Boolean(Estadoactual.Pro);
  const Cargando = Boolean(Estadoactual.Descargandopdf);
  const Botontexto = Cargando
    ? 'Cargando video…'
    : (Espro ? 'Descargar reporte en PDF' : 'Ver un video corto y descargar');
  const Pienota = Espro
    ? 'Se abrirá la vista previa para guardarlo en PDF o imprimirlo.'
    : 'Es gratis: solo ves 1 video corto cada vez que descargas tu reporte.';

  return {
    Esreporte: true,
    Reportevolver: Volvertexto,
    Reportefecha: Fechahoy,
    Reporteperfilresumen: Partes.join(' · '),
    Reporteinicio: !Estadoactual.Reportelisto,
    Reportelisto: Boolean(Estadoactual.Reportelisto),
    Reportemuestravideo: !Espro,
    Reportedesbloqueado: Espro,
    Reportebotontexto: Botontexto,
    Reportepienota: Pienota,
    Acciondescargarreporte: () => this.Generarpdf(),
    Abrirreporte: () => Generarcertificadopdf(Estadoactual, Calculo, Mensaje => this.Aviso(Mensaje)),
    Compartirreporte: async () => {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        try {
          await navigator.share({
            title: 'Reporte MiTecho Colombia',
            text: 'Reporte MiTecho: vivienda hasta $' + Formatomillones(Calculo.Preciotecho) + ' M, préstamo $' + Formatomillones(Calculo.Creditotecho) + ' M, cuota estimada ' + Formatoenteropesos(Calculo.Cuotatecho) + '/mes.'
          });
          return;
        } catch (Falla) {}
      }
      Generarcertificadopdf(Estadoactual, Calculo, Mensaje => this.Aviso(Mensaje));
    }
  };
}
