// Video con recompensa de AdMob únicamente al descargar el reporte en PDF.
// Mientras la app esté en pruebas se usa el ID oficial de prueba de Google; al publicar a producción
// se reemplaza Recompensa aquí, Prueba pasa a false y se actualiza admob_app_id en strings.xml.

const Configuracionanuncios = {
  Recompensa: 'ca-app-pub-3940256099942544/5224354917',
  Prueba: true
};

const Estadoanuncios = { Inicio: null };

// Solo existe dentro del celular; en el computador (pruebas) no hay anuncios
function Pluginanuncios() {
  const Capacitor = typeof window !== 'undefined' ? window.Capacitor : null;
  const Esnativo = Capacitor && typeof Capacitor.isNativePlatform === 'function' && Capacitor.isNativePlatform();
  return Esnativo && Capacitor.Plugins && Capacitor.Plugins.AdMob ? Capacitor.Plugins.AdMob : null;
}

function Iniciaranuncios() {
  if (Estadoanuncios.Inicio) return Estadoanuncios.Inicio;
  const Plugin = Pluginanuncios();
  if (!Plugin) {
    Estadoanuncios.Inicio = Promise.resolve(false);
    return Estadoanuncios.Inicio;
  }
  Estadoanuncios.Inicio = Plugin.initialize({ initializeForTesting: Configuracionanuncios.Prueba })
    .then(() => true)
    .catch(() => false);
  return Estadoanuncios.Inicio;
}

// Muestra 1 video corto y responde { ok: true } solo si la persona lo vio completo
function Verrecompensa() {
  const Plugin = Pluginanuncios();
  if (!Plugin) return Promise.resolve({ ok: true });
  return new Promise(Resolver => {
    let Ganado = false;
    let Terminado = false;
    const Escuchas = [];
    const Terminar = (Resultado) => {
      if (Terminado) return;
      Terminado = true;
      Escuchas.forEach(Escucha => Promise.resolve(Escucha).then(Manejador => Manejador && Manejador.remove()).catch(() => null));
      Resolver(Resultado);
    };
    const Fallo = { ok: false, error: 'No pudimos cargar el video en este momento, intenta de nuevo.' };
    Escuchas.push(Plugin.addListener('onRewardedVideoAdReward', () => { Ganado = true; }));
    Escuchas.push(Plugin.addListener('onRewardedVideoAdDismissed', () => Terminar(Ganado ? { ok: true } : { ok: false, error: 'Mira el video completo para descargar tu reporte.' })));
    Escuchas.push(Plugin.addListener('onRewardedVideoAdFailedToShow', () => Terminar(Fallo)));
    Iniciaranuncios()
      .then(Listo => {
        if (!Listo) throw new Error('sin anuncios');
        return Plugin.prepareRewardVideoAd({ adId: Configuracionanuncios.Recompensa, isTesting: Configuracionanuncios.Prueba });
      })
      .then(() => Plugin.showRewardVideoAd())
      .catch(() => Terminar(Fallo));
  });
}
