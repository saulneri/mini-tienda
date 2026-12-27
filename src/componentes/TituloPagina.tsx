import Head from 'expo-router/head';

/** Título de la pestaña. Desde Expo 58, `options.title` del Stack ya no lo cambia en web. */
export function TituloPagina({ children }: { children: string }) {
  return (
    <Head>
      <title>{`${children} · Mini Tienda`}</title>
    </Head>
  );
}
